"use client";

import Icon from "@/components/ui/Icon";
import { regionTheme } from "@/components/products/regionTheme";
import { regionKeys, regions } from "@/lib/regions";
import type { Region } from "@/types";

// Ba thẻ miền lớn ở đầu danh sách sản phẩm. Bấm thẻ = tick / bỏ tick ô miền trong bộ lọc (cùng một trạng thái trên địa chỉ trang,
// nên hai nơi luôn khớp nhau). Mỗi thẻ có màu nhấn riêng, biểu tượng, số sản phẩm và số tỉnh.
// Điện thoại: cuộn ngang, mỗi thẻ dính vào mép khi vuốt.
export default function RegionCards({
  selected,
  summary,
  onToggle,
}: {
  selected: Region[];
  summary: Record<Region, { products: number; provinces: number }>;
  onToggle: (region: Region) => void;
}) {
  return (
    <ul
      aria-label="Chọn nhanh theo miền"
      className="-mx-4 mb-8 flex scroll-px-4 snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
    >
      {regionKeys.map((region) => {
        const theme = regionTheme[region];
        const on = selected.includes(region);
        return (
          <li key={region} className="w-[78%] shrink-0 snap-start min-[480px]:w-[52%] md:w-auto">
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(region)}
              className={`group relative flex h-full w-full items-start gap-4 overflow-hidden rounded-2xl border-2 p-4 text-left transition-[transform,box-shadow,border-color,background-color] duration-200 motion-safe:hover:-translate-y-0.5 hover:shadow-card ${
                on ? theme.cardOn : theme.cardOff
              }`}
            >
              {/* Vệt màu mờ ở góc, chỉ để trang trí */}
              <span aria-hidden="true" className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full ${theme.glow}`} />
              <span aria-hidden="true" className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-xl ${theme.iconTile}`}>
                <Icon name={theme.icon} size={26} />
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-lg font-bold leading-tight text-ink">{regions[region].label}</span>
                  {on && (
                    <span aria-hidden="true" className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${theme.iconTile}`}>
                      <Icon name="check" size={14} />
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-sm text-ink-muted [text-wrap:pretty] md:line-clamp-2">{theme.tagline}</span>
                <span className={`mt-2 block text-sm font-semibold tabular-nums ${theme.text}`}>
                  {summary[region].products} sản phẩm
                  <span className="font-normal text-ink-muted"> · {summary[region].provinces} tỉnh</span>
                </span>
                <span className="sr-only">{on ? "Đang chọn, bấm để bỏ lọc miền này" : "Bấm để chỉ xem sản phẩm miền này"}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
