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
import { getBestSellers, productProvince } from "@/lib/products";
import { regionKeys, regions } from "@/lib/regions";
import type { Region } from "@/types";

const SHOWN = 3;

// Vị trí ba điểm trên hình (phần trăm của khung vẽ 320 × 520 trong RegionMap)
const points: Record<Region, { x: string; y: string }> = {
  bac: { x: "43%", y: "15.4%" },
  trung: { x: "68%", y: "63%" },
  nam: { x: "45%", y: "85%" },
};

const cardSizes = "(min-width: 1280px) 260px, (min-width: 768px) 30vw, 66vw";
// Điện thoại: một hàng cuộn ngang (lộ một phần thẻ kế để gợi ý vuốt); từ md: lưới ba cột
const rowClass =
  "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden";
const cellClass = "flex w-[66%] shrink-0 snap-start flex-col sm:w-[44%] md:w-auto";

// "Hành trình ba miền": dải đất chữ S với ba điểm Bắc, Trung, Nam. Rê chuột hoặc bấm vào một miền thì hiện vài món tiêu biểu
// (còn hàng, bán chạy trước: getBestSellers) và nút sang trang Sản phẩm đã lọc theo miền. Dưới lg: ba tab, không có hình.
// id="san-pham": liên kết "Sản phẩm theo miền" ở Footer.
export default function RegionJourney() {
  const { isReady, products, productViews, sold, cardProps } = useCardStats();
  const [active, setActive] = useState<Region>("bac");

  const inRegion = products.filter((product) => product.region === active);
  const featured = getBestSellers(inRegion, sold, productViews).slice(0, SHOWN);
  const provinceCount = new Set(inRegion.map(productProvince)).size;
  const label = regions[active].label;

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
        <p className="mt-2 max-w-[36rem] text-ink-muted">Chọn một miền để xem vài món tiêu biểu của vùng đất ấy.</p>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[19rem_minmax(0,1fr)] xl:gap-10">
          <div className="relative lg:self-center">
            <div className="hidden lg:block">
              <RegionMap active={active} onSelect={setActive} />
            </div>
            <div role="tablist" aria-label="Chọn miền" onKeyDown={handleKeyDown} className="grid grid-cols-3 gap-2 lg:pointer-events-none lg:absolute lg:inset-0 lg:block">
              {regionKeys.map((key) => {
                const selected = key === active;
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
                    style={{ "--x": points[key].x, "--y": points[key].y } as CSSProperties}
                    className={`inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 px-2 text-sm font-semibold transition-colors duration-200 lg:pointer-events-auto lg:absolute lg:left-[var(--x)] lg:top-[var(--y)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:px-4 lg:shadow-card ${
                      selected ? `${regionTheme[key].buttonOn} lg:ring-4 lg:ring-white` : regionTheme[key].buttonOff
                    }`}
                  >
                    <Icon name={regionTheme[key].icon} size={16} className="max-sm:hidden" />
                    {regions[key].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div id="region-panel" role="tabpanel" aria-labelledby={`region-tab-${active}`} className="flex min-w-0 flex-col justify-center">
            <p className="mb-3 text-ink" aria-live="polite">
              {isReady ? (
                <>
                  <strong className={regions[active].textClass}>{label}</strong> có {inRegion.length} món từ {provinceCount} tỉnh thành.
                </>
              ) : (
                "Đang tải…"
              )}
            </p>
            {isReady && featured.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center text-ink-muted">{label} đang chưa có món còn hàng.</p>
            ) : (
              // key: đổi miền thì hàng thẻ hiện lại và cuộn về đầu
              <ul key={active} className={`${rowClass} motion-safe:animate-fade-in`}>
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
            <Link href={`/san-pham?region=${active}`} className={`${btnBase} ${btnPrimary} mt-5 w-full sm:w-fit sm:self-end`}>
              Xem tất cả đặc sản {label}
              <Icon name="arrow" size={18} />
            </Link>
          </div>
        </div>
      </section>
    </Reveal>
  );
}
