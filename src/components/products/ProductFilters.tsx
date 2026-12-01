"use client";

import { useState } from "react";
import FilterGroup from "@/components/products/FilterGroup";
import Icon from "@/components/ui/Icon";
import { btnBase, btnGhost, btnSmall } from "@/components/ui/buttons";
import { regions as allRegions } from "@/lib/regions";
import type { Region } from "@/types";

// Các mức giá (quy tắc khớp nằm trong ProductListing; cũng dùng cho nhãn chip lọc ở ProductToolbar)
export const priceRanges = [
  { value: "all", label: "Tất cả mức giá" },
  { value: "under-100", label: "Dưới 100.000₫" },
  { value: "100-200", label: "100.000₫ – 200.000₫" },
  { value: "over-200", label: "Trên 200.000₫" },
];

// Nhóm "Tỉnh / thành" mặc định chỉ hiện ngần này tỉnh đầu; phần còn lại mở bằng nút "Xem thêm"
const PROVINCE_PREVIEW = 6;

const optionLabel = "flex min-h-11 cursor-pointer items-center gap-3 text-ink";
const optionInput = "h-5 w-5 shrink-0 cursor-pointer accent-primary";

type ProductFiltersProps = {
  regions: Region[]; // các vùng đã tích
  provinceOptions: { name: string; count: number }[]; // các tỉnh có sản phẩm (chỉ thuộc các miền đang tích, nếu có), kèm số sản phẩm
  provinces: string[]; // các tỉnh đã tích
  price: string; // giá trị mức giá đang chọn
  onToggleRegion: (region: Region) => void;
  onToggleProvince: (province: string) => void;
  onPriceChange: (price: string) => void;
  onReset: () => void;
};

// Các bộ lọc, hiển thị trong Sidebar của danh sách sản phẩm (ContentSidebar cung cấp thẻ <aside>).
// State nằm ở ProductListing; component này chỉ hiển thị nó.
export default function ProductFilters({
  regions,
  provinceOptions,
  provinces,
  price,
  onToggleRegion,
  onToggleProvince,
  onPriceChange,
  onReset,
}: ProductFiltersProps) {
  // Trên điện thoại, các bộ lọc được gập lại sau nút "Bộ lọc", để sản phẩm không bị đẩy xuống quá xa.
  // Từ cỡ lg trở lên các bộ lọc luôn mở (xem các class lg: bên dưới).
  const [isOpen, setIsOpen] = useState(false);
  const activeCount = regions.length + provinces.length + (price === "all" ? 0 : 1);

  // Thu gọn / mở danh sách tỉnh: chỉ là giao diện, không ghi lên URL, không lưu localStorage.
  // Đổi miền (tích, bỏ tích, xóa chip, "Xóa bộ lọc") thì danh sách về thu gọn: so với bộ miền của lần hiển thị trước
  // và đặt lại ngay trong lúc render (cách React khuyên dùng thay cho useEffect).
  const regionKey = regions.join(",");
  const [provincesExpanded, setProvincesExpanded] = useState(false);
  const [lastRegionKey, setLastRegionKey] = useState(regionKey);
  if (lastRegionKey !== regionKey) {
    setLastRegionKey(regionKey);
    setProvincesExpanded(false);
  }
  // Tỉnh đang tích luôn hiện kể cả khi thu gọn; nút chỉ cần khi còn tỉnh chưa tích nằm sau PROVINCE_PREVIEW
  const isPreview = (index: number, name: string) => index < PROVINCE_PREVIEW || provinces.includes(name);
  const hiddenCount = provinceOptions.filter((province, index) => !isPreview(index, province.name)).length;
  const shownProvinces = provincesExpanded
    ? provinceOptions
    : provinceOptions.filter((province, index) => isPreview(index, province.name));

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="product-filters"
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-11 w-full items-center justify-between rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-surface lg:hidden"
      >
        <span>Bộ lọc{activeCount > 0 ? ` (${activeCount})` : ""}</span>
        <span aria-hidden="true" className="text-lg leading-none text-ink-muted">
          {isOpen ? "−" : "+"}
        </span>
      </button>

      <form
        id="product-filters"
        className={`${isOpen ? "mt-3" : "hidden"} rounded-xl border border-line bg-white p-6 lg:mt-0 lg:block`}
        onReset={(event) => {
          event.preventDefault(); // ta reset state của riêng mình thay vì của trình duyệt
          onReset();
        }}
      >
        <FilterGroup title="Vùng miền">
          {(Object.entries(allRegions) as [Region, (typeof allRegions)[Region]][]).map(([key, region]) => (
            <label key={key} className={optionLabel}>
              <input
                type="checkbox"
                name="region"
                value={key}
                checked={regions.includes(key)}
                onChange={() => onToggleRegion(key)}
                className={optionInput}
              />
              {region.label}
            </label>
          ))}
        </FilterGroup>

        <FilterGroup title="Tỉnh / thành">
          <div id="province-options" className="space-y-1">
            {shownProvinces.map((province) => (
              <label key={province.name} className={optionLabel}>
                <input
                  type="checkbox"
                  name="province"
                  value={province.name}
                  checked={provinces.includes(province.name)}
                  onChange={() => onToggleProvince(province.name)}
                  className={optionInput}
                />
                <span>
                  {province.name} <span className="text-ink-muted">({province.count})</span>
                </span>
              </label>
            ))}
          </div>
          {hiddenCount > 0 && (
            <button
              type="button"
              aria-expanded={provincesExpanded}
              aria-controls="province-options"
              onClick={() => setProvincesExpanded(!provincesExpanded)}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              {provincesExpanded ? "Thu gọn" : `Xem thêm ${hiddenCount} tỉnh`}
              <Icon
                name="chevron-down"
                size={16}
                className={`transition-transform duration-200 motion-reduce:transition-none ${provincesExpanded ? "rotate-180" : ""}`}
              />
            </button>
          )}
        </FilterGroup>

        <FilterGroup title="Khoảng giá">
          {priceRanges.map((range) => (
            <label key={range.value} className={optionLabel}>
              <input
                type="radio"
                name="price"
                value={range.value}
                checked={price === range.value}
                onChange={() => onPriceChange(range.value)}
                className={optionInput}
              />
              {range.label}
            </label>
          ))}
        </FilterGroup>

        <button type="reset" className={`${btnBase} ${btnGhost} ${btnSmall} mt-6 w-full`}>
          Xóa bộ lọc
        </button>
      </form>
    </div>
  );
}
