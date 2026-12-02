"use client";

import { useRef, useState } from "react";
import { regions } from "@/lib/regions";
import { formatVND } from "@/lib/format";
import { shortProvinceName } from "@/data/provinces";
import type { HeatLevel, ProvinceCell } from "@/lib/stats";

// Thang màu 5 mức, nghệ nhạt → đất nung đậm, pha từ hai màu của web. Chữ đen trên ba mức nhạt (≥ 6:1), chữ trắng trên hai mức đậm (≥ 4,8:1).
const mixes: Record<Exclude<HeatLevel, 0>, { pct: number; light: boolean }> = {
  1: { pct: 15, light: true },
  2: { pct: 35, light: true },
  3: { pct: 55, light: true },
  4: { pct: 80, light: false },
  5: { pct: 100, light: false },
};

function heatColor(level: Exclude<HeatLevel, 0>) {
  return `color-mix(in srgb, rgb(var(--c-primary-dark)) ${mixes[level].pct}%, rgb(var(--c-gold-soft)))`;
}

// Chú thích thang màu: ô "chưa bán" viền đứt, rồi 5 mức từ ít đến nhiều
export function HeatLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted" aria-label="Chú thích màu">
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="h-4 w-4 rounded border border-dashed border-ink-muted/50 bg-surface" />
        Chưa bán được
      </span>
      <span className="flex items-center gap-1.5">
        Ít
        <span aria-hidden="true" className="flex gap-0.5">
          {([1, 2, 3, 4, 5] as const).map((level) => (
            <span key={level} className="h-4 w-6 first:rounded-l last:rounded-r" style={{ backgroundColor: heatColor(level) }} />
          ))}
        </span>
        Nhiều doanh thu
      </span>
    </div>
  );
}

type Active = { index: number; left: number; top: number; below: boolean };

// Lưới tỉnh thành: mỗi tỉnh một ô vuông nhỏ, chia ba nhóm Bắc / Trung / Nam, tô đậm nhạt theo doanh thu; tỉnh chưa bán được là ô xám viền đứt.
// Không vẽ bản đồ địa lý. Rê chuột hoặc focus một ô để xem tên đầy đủ, doanh thu và số lượng. Bàn phím: Tab vào lưới (một điểm dừng),
// mũi tên / Home / End để đi giữa các ô.
export default function ProvinceGrid({ groups }: { groups: { region: keyof typeof regions; cells: ProvinceCell[] }[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Active | null>(null);
  const flat = groups.flatMap((group) => group.cells);
  const indexOf = new Map(flat.map((cell, index) => [cell.province, index]));
  const focusIndex = active?.index ?? 0;

  function show(index: number, element: HTMLElement) {
    const wrapWidth = wrapRef.current?.clientWidth ?? 0;
    const half = 96;
    setActive({
      index,
      left: Math.min(Math.max(element.offsetLeft + element.offsetWidth / 2, half), Math.max(half, wrapWidth - half)),
      top: element.offsetTop,
      below: element.offsetTop < 110,
    });
  }

  function move(event: React.KeyboardEvent) {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let next: number | null = null;
    if (event.key in keys) next = Math.min(flat.length - 1, Math.max(0, focusIndex + keys[event.key]));
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = flat.length - 1;
    if (next === null) return;
    event.preventDefault();
    wrapRef.current?.querySelector<HTMLElement>(`[data-cell="${next}"]`)?.focus();
  }

  const shown = active ? flat[active.index] : null;

  return (
    <div ref={wrapRef} className="relative" role="group" aria-label="Doanh thu theo tỉnh, thành" onKeyDown={move}>
      <div className="space-y-5">
        {groups.map((group) => (
          <div key={group.region}>
            <h3 className="mb-2 text-sm font-semibold text-ink">
              {regions[group.region].label}{" "}
              <span className="font-normal tabular-nums text-ink-muted">
                ({group.cells.filter((cell) => cell.level > 0).length}/{group.cells.length} tỉnh có món bán ra)
              </span>
            </h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-1.5">
              {group.cells.map((cell) => {
                const index = indexOf.get(cell.province) as number;
                const sold = cell.level > 0;
                const heat = sold ? mixes[cell.level as Exclude<HeatLevel, 0>] : null;
                return (
                  <button
                    key={cell.province}
                    type="button"
                    data-cell={index}
                    tabIndex={index === focusIndex ? 0 : -1}
                    aria-label={`${cell.province}, ${regions[cell.region].label}: ${sold ? `doanh thu ${formatVND(cell.revenue)}, ${cell.quantity} đã bán` : "chưa bán được"}`}
                    onPointerEnter={(event) => show(index, event.currentTarget)}
                    onPointerLeave={() => setActive(null)}
                    onFocus={(event) => show(index, event.currentTarget)}
                    onBlur={() => setActive(null)}
                    className={`flex aspect-square items-center justify-center rounded-lg p-1 text-center text-[11px] font-semibold leading-tight transition-[transform,box-shadow] duration-150 hover:z-10 hover:shadow-card focus-visible:z-10 focus-visible:shadow-card motion-safe:hover:-translate-y-0.5 ${
                      sold ? (heat?.light ? "text-ink" : "text-white") : "border border-dashed border-ink-muted/40 bg-surface text-ink-muted"
                    }`}
                    style={sold ? { backgroundColor: heatColor(cell.level as Exclude<HeatLevel, 0>) } : undefined}
                  >
                    {shortProvinceName(cell.province)}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {shown && active && (
        <div
          role="status"
          className="pointer-events-none absolute z-20 w-48 rounded-xl border border-line bg-white px-3 py-2 text-sm shadow-card"
          style={{ left: active.left, top: active.below ? active.top + 76 : active.top - 8, transform: `translate(-50%, ${active.below ? "0" : "-100%"})` }}
        >
          <p className="font-bold text-ink">{shown.province}</p>
          <p className="text-xs text-ink-muted">{regions[shown.region].label}</p>
          {shown.level > 0 ? (
            <>
              <p className="mt-1 text-base font-bold tabular-nums text-primary-dark">{formatVND(shown.revenue)}</p>
              <p className="text-xs tabular-nums text-ink-muted">
                {shown.quantity} đã bán · {shown.orders} đơn
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm text-ink-muted">Chưa bán được món nào</p>
          )}
        </div>
      )}
    </div>
  );
}
