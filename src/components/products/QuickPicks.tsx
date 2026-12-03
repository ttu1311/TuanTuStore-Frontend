"use client";

import { useEffect, useId, useRef, useState } from "react";
import Icon, { type IconName } from "@/components/ui/Icon";
import type { CollectionId } from "@/lib/products";

// Biểu tượng và màu ô biểu tượng của từng bộ sưu tập. "Bán chạy" và "Hàng mới về" cùng màu với nhãn trên thẻ sản phẩm.
const looks: Record<CollectionId, { icon: IconName; tile: string }> = {
  "ban-chay": { icon: "flame", tile: "bg-primary-soft text-primary-dark" },
  "hang-moi": { icon: "sparkles", tile: "bg-che-soft text-che" },
  "danh-gia-cao": { icon: "star", tile: "bg-gold-soft text-gold-ink" },
  "sap-het": { icon: "hourglass", tile: "bg-gold-soft text-gold-ink" },
  "qua-bieu": { icon: "gift", tile: "bg-sale/10 text-sale" },
  "an-vat": { icon: "cookie", tile: "bg-brown-soft text-brown" },
  "tru-danh": { icon: "award", tile: "bg-che-soft text-che" },
};

const HINT_WIDTH = 256; // px, bằng w-64 của khung chú thích

// Hàng "Gợi ý nhanh" ở đầu danh sách sản phẩm: mỗi bộ sưu tập một chip kèm số sản phẩm (tính ở collectionOptions,
// src/lib/products.ts; bộ rỗng không có mặt). Chỉ chọn một bộ một lúc; bấm lại chip đang chọn thì bỏ.
// Luôn chỉ MỘT hàng, không xuống dòng (không để một ô lẻ ở hàng dưới); hết chỗ thì cuộn ngang trong hàng.
// Điện thoại: chip cao, số sản phẩm ở dòng dưới tên. Từ md: chip gọn một dòng "Bán chạy · 6", biểu tượng nhỏ không nền (đủ 7 ô vừa khung rộng nhất);
// khi hàng còn bị khuất thì mép đó mờ dần và có nút mũi tên cho chuột (bàn phím Tab qua chip thì hàng tự cuộn theo).
// Bộ có `hint` hiện chú thích khi rê chuột hoặc focus (Esc để đóng). Khung chú thích nằm NGOÀI hàng cuộn ngang để không bị cắt,
// vị trí đo theo chip và giữ trong bề ngang của khối.
export default function QuickPicks({
  loading,
  options,
  selected,
  onToggle,
}: {
  loading: boolean;
  options: { id: CollectionId; label: string; hint?: string; count: number }[];
  selected: CollectionId | null;
  onToggle: (id: CollectionId) => void;
}) {
  const hintBaseId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const anchorRef = useRef<HTMLButtonElement | null>(null); // chip đang hiện chú thích, để đo lại khi hàng cuộn
  const [tip, setTip] = useState<{ id: CollectionId; left: number; top: number } | null>(null);

  const listRef = useRef<HTMLUListElement>(null);
  const [hidden, setHidden] = useState({ left: false, right: false }); // phía nào của hàng còn chip bị khuất

  function measureRow() {
    const row = listRef.current;
    if (!row) return;
    const left = row.scrollLeft > 1;
    const right = row.scrollLeft + row.clientWidth < row.scrollWidth - 1;
    setHidden((current) => (current.left === left && current.right === right ? current : { left, right }));
  }

  // ResizeObserver gọi ngay khi bắt đầu theo dõi, rồi mỗi khi hàng đổi bề rộng; chạy lại khi các ô thay đổi
  useEffect(() => {
    const row = listRef.current;
    if (!row) return;
    const observer = new ResizeObserver(measureRow);
    observer.observe(row);
    return () => observer.disconnect();
  }, [loading, options.length]);

  function scrollRow(direction: -1 | 1) {
    const row = listRef.current;
    if (!row) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: direction * row.clientWidth * 0.7, behavior: smooth ? "smooth" : "auto" });
  }

  function showTip(id: CollectionId, chip: HTMLButtonElement) {
    const box = sectionRef.current?.getBoundingClientRect();
    if (!box) return;
    anchorRef.current = chip;
    const rect = chip.getBoundingClientRect();
    setTip({ id, left: Math.max(0, Math.min(rect.left - box.left, box.width - HINT_WIDTH)), top: rect.bottom - box.top + 8 });
  }

  function hideTip() {
    anchorRef.current = null;
    setTip(null);
  }

  if (!loading && options.length === 0) return null;

  return (
    <section ref={sectionRef} aria-labelledby="quick-picks-title" className="relative mb-6">
      <h2 id="quick-picks-title" className="mb-2 text-base font-semibold text-ink">
        Gợi ý nhanh
      </h2>
      <div className="relative">
        <ul
          ref={listRef}
          onScroll={() => {
            measureRow();
            if (tip && anchorRef.current) showTip(tip.id, anchorRef.current);
          }}
          className="-mx-4 flex scroll-px-4 gap-2.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:-mx-1 md:scroll-px-14 md:gap-1.5 md:px-1 [&::-webkit-scrollbar]:hidden"
        >
          {loading
            ? [1, 2, 3].map((n) => <li key={n} aria-hidden="true" className="h-[3.75rem] w-44 shrink-0 animate-pulse rounded-2xl bg-line/60 motion-reduce:animate-none md:h-11 md:rounded-xl" />)
            : options.map(({ id, label, hint, count }) => {
                const on = selected === id;
                return (
                  <li key={id} className="relative shrink-0">{/* relative: giữ chữ sr-only của chip khuất nằm trong hàng cuộn, không nới rộng trang */}
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => onToggle(id)}
                      onFocus={(event) => {
                        // Bàn phím: đưa chip ra hẳn khỏi mép mờ. Không làm khi bấm chuột, vì hàng trượt đi sẽ làm hụt cú bấm
                        if (event.currentTarget.matches(":focus-visible")) event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                        if (hint) showTip(id, event.currentTarget);
                      }}
                      {...(hint && {
                        "aria-describedby": `${hintBaseId}-${id}`,
                        onPointerEnter: (event: React.PointerEvent<HTMLButtonElement>) => showTip(id, event.currentTarget),
                        onPointerLeave: hideTip,
                        onBlur: hideTip,
                        onKeyDown: (event: React.KeyboardEvent) => event.key === "Escape" && hideTip(),
                      })}
                      className={`flex h-[3.75rem] items-center gap-3 whitespace-nowrap rounded-2xl border-2 pl-2 pr-5 text-left transition-colors duration-200 md:h-11 md:gap-1.5 md:rounded-xl md:border md:px-2.5 ${
                        on ? "border-primary bg-primary-soft" : "border-line bg-white hover:border-primary/60"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl md:h-4 md:w-4 md:rounded-none md:bg-transparent ${
                          on ? "bg-primary text-white md:text-primary-dark" : looks[id].tile
                        }`}
                      >
                        <Icon name={on ? "check" : looks[id].icon} size={22} className="md:h-4 md:w-4" />
                      </span>
                      <span className="md:flex md:items-baseline md:gap-1 md:text-sm">
                        <span className={`block font-semibold leading-tight ${on ? "text-primary-dark" : "text-ink"}`}>{label}</span>
                        <span className="mt-0.5 block text-sm leading-tight tabular-nums text-ink-muted md:mt-0">
                          <span aria-hidden="true" className="hidden md:inline">
                            ·{" "}
                          </span>
                          {count}
                          <span className="md:sr-only"> sản phẩm</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
        </ul>
        {([-1, 1] as const).map(
          (direction) =>
            (direction < 0 ? hidden.left : hidden.right) && (
              <div
                key={direction}
                className={`pointer-events-none absolute inset-y-0 hidden w-20 items-center md:flex ${
                  direction < 0 ? "-left-1 justify-start bg-gradient-to-r" : "-right-1 justify-end bg-gradient-to-l"
                } from-paper via-paper/80 to-transparent`}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={direction < 0 ? "Cuộn gợi ý sang trái" : "Cuộn gợi ý sang phải"}
                  onClick={() => scrollRow(direction)}
                  className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink shadow-card transition-colors duration-200 hover:border-primary hover:text-primary"
                >
                  <Icon name={direction < 0 ? "chevron-left" : "chevron-right"} size={20} />
                </button>
              </div>
            )
        )}
      </div>
      {options.map(
        ({ id, hint }) =>
          hint && (
            <p
              key={id}
              id={`${hintBaseId}-${id}`}
              role="tooltip"
              hidden={tip?.id !== id}
              style={{ left: tip?.left, top: tip?.top }}
              className="pointer-events-none absolute z-30 w-64 rounded-lg border border-line bg-white p-3 text-sm leading-relaxed text-ink shadow-card [text-wrap:balance]"
            >
              {hint}
            </p>
          )
      )}
    </section>
  );
}
