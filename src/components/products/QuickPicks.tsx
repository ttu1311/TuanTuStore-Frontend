"use client";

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
  "chi-dan-dia-ly": { icon: "award", tile: "bg-che-soft text-che" },
};

// Hàng "Gợi ý nhanh" ở đầu danh sách sản phẩm: mỗi bộ sưu tập một chip lớn kèm số sản phẩm (tính ở collectionOptions,
// src/lib/products.ts; bộ rỗng không có mặt). Chỉ chọn một bộ một lúc; bấm lại chip đang chọn thì bỏ.
// Điện thoại: cuộn ngang trong hàng, chữ trên chip không xuống dòng; từ md: xếp hàng, hết chỗ thì xuống hàng.
export default function QuickPicks({
  loading,
  options,
  selected,
  onToggle,
}: {
  loading: boolean;
  options: { id: CollectionId; label: string; count: number }[];
  selected: CollectionId | null;
  onToggle: (id: CollectionId) => void;
}) {
  if (!loading && options.length === 0) return null;

  return (
    <section aria-labelledby="quick-picks-title" className="mb-6">
      <h2 id="quick-picks-title" className="mb-2 text-base font-semibold text-ink">
        Gợi ý nhanh
      </h2>
      <ul className="-mx-4 flex scroll-px-4 gap-2.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        {loading
          ? [1, 2, 3].map((n) => <li key={n} aria-hidden="true" className="h-[3.75rem] w-44 shrink-0 animate-pulse rounded-2xl bg-line/60 motion-reduce:animate-none" />)
          : options.map(({ id, label, count }) => {
              const on = selected === id;
              return (
                <li key={id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => onToggle(id)}
                    className={`flex h-[3.75rem] items-center gap-3 whitespace-nowrap rounded-2xl border-2 pl-2 pr-5 text-left transition-colors duration-200 ${
                      on ? "border-primary bg-primary-soft" : "border-line bg-white hover:border-primary/60"
                    }`}
                  >
                    <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${on ? "bg-primary text-white" : looks[id].tile}`}>
                      <Icon name={on ? "check" : looks[id].icon} size={22} />
                    </span>
                    <span>
                      <span className={`block font-semibold leading-tight ${on ? "text-primary-dark" : "text-ink"}`}>{label}</span>
                      <span className="mt-0.5 block text-sm leading-tight tabular-nums text-ink-muted">{count} sản phẩm</span>
                    </span>
                  </button>
                </li>
              );
            })}
      </ul>
    </section>
  );
}
