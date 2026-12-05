"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import RegionMap from "@/components/home/RegionMap";
import { useCardStats } from "@/components/home/useCardStats";
import CatalogCardSkeleton from "@/components/product/CatalogCardSkeleton";
import CatalogProductCard from "@/components/product/CatalogProductCard";
import { regionTheme } from "@/components/products/regionTheme";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import { btnBase, btnPrimary } from "@/components/ui/buttons";
import { MAP_HEIGHT, MAP_WIDTH } from "@/data/vietnamMap";
import { getBestSellers, productProvince } from "@/lib/products";
import { regionKeys, regions } from "@/lib/regions";
import type { Region } from "@/types";

const SHOWN = 3;

// Nút chọn miền trên bản đồ (từ lg), đặt ở vùng trống cạnh đất liền; một đường chỉ mảnh nối nút với miền của nó.
// Tọa độ theo khung vẽ của bản đồ: pill = mép trái và giữa theo chiều dọc của nút, from → to = đường chỉ.
const markers: Record<Region, { pill: [number, number]; from: [number, number]; to: [number, number] }> = {
  bac: { pill: [214, 140], from: [226, 124], to: [128, 72] },
  trung: { pill: [0, 224], from: [112, 232], to: [188, 256] },
  nam: { pill: [0, 350], from: [66, 366], to: [140, 402] },
};

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

const cardSizes = "(min-width: 1280px) 230px, (min-width: 768px) 30vw, 66vw";
// Điện thoại: một hàng cuộn ngang (lộ một phần thẻ kế để gợi ý vuốt); từ md: lưới ba cột
const rowClass =
  "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden";
const cellClass = "flex w-[66%] shrink-0 snap-start flex-col sm:w-[44%] md:w-auto";

// "Hành trình ba miền": bản đồ Việt Nam và vài món tiêu biểu (còn hàng, bán chạy trước: getBestSellers) của miền đang chọn,
// cùng nút sang trang Sản phẩm đã lọc theo miền. Luôn có đúng một miền được chọn (mặc định Miền Bắc).
// Dưới lg: ba tab, bản đồ nằm dưới tab. id="san-pham": liên kết "Hành trình ba miền" ở Footer.
export default function RegionJourney() {
  const { isReady, products, productViews, sold, cardProps } = useCardStats();
  const [active, setActive] = useState<Region>("bac");

  // Mũi tên đổi miền (Home/End: miền đầu/cuối), đưa con trỏ theo
  function handleKeyDown(event: React.KeyboardEvent) {
    const index = regionKeys.indexOf(active);
    const count = regionKeys.length;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? (index + 1) % count
      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? (index - 1 + count) % count
      : event.key === "Home" ? 0
      : event.key === "End" ? count - 1
      : -1;
    if (next < 0) return;
    event.preventDefault();
    setActive(regionKeys[next]);
    document.getElementById(`region-tab-${regionKeys[next]}`)?.focus();
  }

  return (
    <Reveal>
      <section id="san-pham" aria-labelledby="journey-title" className="rounded-3xl bg-surface p-4 sm:p-6 xl:p-10">
        <h2 id="journey-title" className="font-display text-3xl/[1.2] font-bold text-ink md:text-title/[1.2]">
          Hành trình ba miền
        </h2>

        <div className="mt-5 grid grid-cols-[minmax(0,1fr)] items-center gap-4 lg:mt-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[25rem_minmax(0,1fr)] xl:gap-8">
          <div className="relative flex flex-col gap-3">
            <div role="tablist" aria-label="Chọn miền" onKeyDown={handleKeyDown} className="grid grid-cols-3 gap-2 lg:pointer-events-none lg:absolute lg:inset-0 lg:z-10 lg:block">
              {regionKeys.map((key) => {
                const selected = key === active;
                const [x, y] = markers[key].pill;
                return (
                  <button
                    key={key}
                    id={`region-tab-${key}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="region-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(key)}
                    onPointerEnter={(event) => event.pointerType === "mouse" && setActive(key)}
                    style={{ "--x": percent(x, MAP_WIDTH), "--y": percent(y, MAP_HEIGHT) } as CSSProperties}
                    className={`inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 px-2 text-sm font-semibold transition-colors duration-200 lg:pointer-events-auto lg:absolute lg:left-[var(--x)] lg:top-[var(--y)] lg:-translate-y-1/2 lg:px-3 lg:shadow-card xl:px-4 ${
                      selected ? regionTheme[key].buttonOn : "border-line bg-white text-ink"
                    }`}
                  >
                    <Icon name={regionTheme[key].icon} size={16} className="max-sm:hidden" />
                    {regions[key].label}
                  </button>
                );
              })}
            </div>
            <div className="relative mx-auto w-full max-w-[21rem] lg:max-w-none">
              <RegionMap active={active} onSelect={setActive} />
              {/* Đường chỉ từ nút tới miền (chỉ khi nút nằm trên bản đồ) */}
              <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true" className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block">
                {regionKeys.map((key) => {
                  const { from, to } = markers[key];
                  return (
                    <g key={key} className="stroke-ink/60">
                      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} strokeWidth={1} />
                      <circle cx={to[0]} cy={to[1]} r={3.5} strokeWidth={1.5} className="fill-white" />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Ba bảng chồng trong cùng một ô lưới, chỉ bảng của miền đang chọn nhìn thấy: chiều cao không đổi khi đổi miền,
              nên bản đồ không xê dịch dưới con trỏ (xê dịch sẽ làm miền được chọn nhảy qua lại ở ranh giới). */}
          <div id="region-panel" role="tabpanel" aria-labelledby={`region-tab-${active}`} className="grid min-w-0 grid-cols-[minmax(0,1fr)]">
            {regionKeys.map((key) => {
              const inRegion = products.filter((product) => product.region === key);
              const featured = getBestSellers(inRegion, sold, productViews).slice(0, SHOWN);
              const label = regions[key].label;
              return (
                <div key={key} data-panel={key} className={`flex min-w-0 flex-col [grid-area:1/1] ${key === active ? "" : "invisible"}`}>
                  <p className="mb-3 text-ink">
                    {isReady ? (
                      <>
                        <strong className={regions[key].textClass}>{label}</strong> có {inRegion.length} món từ {new Set(inRegion.map(productProvince)).size} tỉnh thành.
                      </>
                    ) : (
                      "Đang tải…"
                    )}
                  </p>
                  {isReady && featured.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center text-ink-muted">{label} đang chưa có món còn hàng.</p>
                  ) : (
                    <ul className={rowClass}>
                      {isReady
                        ? featured.map((product) => (
                            <li key={product.id} className={cellClass}>
                              <CatalogProductCard {...cardProps(product)} imageSizes={cardSizes} />
                            </li>
                          ))
                        : [1, 2, 3].map((n) => (
                            <li key={n} className={cellClass} aria-hidden="true">
                              <CatalogCardSkeleton />
                            </li>
                          ))}
                    </ul>
                  )}
                  <Link href={`/san-pham?region=${key}`} className={`${btnBase} ${btnPrimary} mt-4 w-full sm:w-fit sm:self-end`}>
                    Xem tất cả đặc sản {label}
                    <Icon name="arrow" size={18} />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </Reveal>
  );
}
