"use client";

import { useId, useState, type ReactNode } from "react";
import { regionTheme } from "@/components/products/regionTheme";
import Icon from "@/components/ui/Icon";
import ShowMoreButton from "@/components/ui/ShowMoreButton";
import { parsePriceParam, priceParamFromInputs, priceQuickOptions } from "@/lib/priceFilter";
import { regionKeys, regions as allRegions } from "@/lib/regions";
import { simplifyText } from "@/lib/text";
import type { Region } from "@/types";

// Nhóm "Tỉnh / thành" mặc định chỉ hiện ngần này tỉnh đầu; phần còn lại mở bằng nút "Xem thêm" (hoặc gõ vào ô tìm tỉnh)
const PROVINCE_PREVIEW = 6;

const optionLabel = "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-1 text-ink";
const optionInput = "h-5 w-5 shrink-0 cursor-pointer accent-primary";
const fieldStyle =
  "h-11 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink placeholder:text-ink-muted transition-colors duration-200 focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary-soft";

// Một nhóm bộ lọc có tiêu đề bấm để thu gọn / mở ra. count: số điều kiện đang chọn trong nhóm (hiện thành chấm số ở tiêu đề).
function Section({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  const id = useId();
  return (
    <section className="border-b border-line py-4 first:pt-0 last:border-b-0 last:pb-0">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="flex min-h-10 w-full items-center justify-between gap-3 rounded-lg text-left text-base font-semibold text-ink"
        >
          <span className="flex items-center gap-2">
            {title}
            {count > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-xs font-bold tabular-nums text-white">
                {count}
                <span className="sr-only"> đang chọn</span>
              </span>
            )}
          </span>
          <Icon name="chevron-down" size={18} className={`text-ink-muted transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
      </h3>
      <div id={id} hidden={!open} className="mt-2">
        {children}
      </div>
    </section>
  );
}

// Hai ô "từ" và "đến". Đổi giá ở nơi khác (chip, mức gợi ý) thì component này được tạo lại (key) nên ô luôn khớp bộ lọc.
function PriceInputs({ price, onApply }: { price: string; onApply: (price: string) => void }) {
  const range = parsePriceParam(price);
  const isCustom = range !== null && !priceQuickOptions.some((option) => option.value === price) && /:/.test(price);
  const [min, setMin] = useState(isCustom && range?.min != null ? String(range.min) : "");
  const [max, setMax] = useState(isCustom && range?.max != null ? String(range.max) : "");
  const idMin = useId();
  const idMax = useId();

  function apply() {
    onApply(priceParamFromInputs(min, max));
  }

  return (
    <form
      className="mt-3"
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
    >
      <p className="mb-2 text-sm text-ink-muted">Hoặc nhập khoảng giá (₫)</p>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor={idMin} className="sr-only">
            Giá từ (₫)
          </label>
          <input id={idMin} value={min} onChange={(event) => setMin(event.target.value)} inputMode="numeric" autoComplete="off" placeholder="Từ" className={fieldStyle} />
        </div>
        <span aria-hidden="true" className="text-ink-muted">
          –
        </span>
        <div className="min-w-0 flex-1">
          <label htmlFor={idMax} className="sr-only">
            Giá đến (₫)
          </label>
          <input id={idMax} value={max} onChange={(event) => setMax(event.target.value)} inputMode="numeric" autoComplete="off" placeholder="Đến" className={fieldStyle} />
        </div>
      </div>
      <button
        type="submit"
        className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-lg border-2 border-primary px-4 text-sm font-semibold text-primary transition-colors duration-200 hover:bg-primary-soft"
      >
        Áp dụng khoảng giá
      </button>
    </form>
  );
}

type ProductFiltersProps = {
  regions: Region[]; // các vùng đã chọn
  regionCounts: Record<Region, number>; // số sản phẩm mỗi miền
  provinceOptions: { name: string; count: number }[]; // các tỉnh có sản phẩm (chỉ thuộc các miền đang chọn, nếu có), kèm số sản phẩm
  provinces: string[]; // các tỉnh đã chọn
  price: string; // giá trị ?price= đang áp dụng ("all" = không lọc)
  onToggleRegion: (region: Region) => void;
  onToggleProvince: (province: string) => void;
  onPriceChange: (price: string) => void;
  onReset: () => void;
};

// Các bộ lọc: Vùng miền (nút màu theo miền), Tỉnh / thành (có ô tìm nhanh), Khoảng giá (mức gợi ý + ô nhập).
// Hiển thị trong sidebar (máy tính) hoặc trong ngăn trượt (điện thoại). State nằm ở ProductListing (và trên địa chỉ trang);
// component này chỉ hiển thị nó, cộng vài trạng thái giao diện nhỏ (nhóm đang thu gọn, ô tìm tỉnh, danh sách tỉnh mở rộng).
export default function ProductFilters({
  regions,
  regionCounts,
  provinceOptions,
  provinces,
  price,
  onToggleRegion,
  onToggleProvince,
  onPriceChange,
  onReset,
}: ProductFiltersProps) {
  const [provinceQuery, setProvinceQuery] = useState("");
  const [provincesExpanded, setProvincesExpanded] = useState(false);
  const listId = useId();
  const searchId = useId();
  const priceActive = price !== "all";
  const activeCount = regions.length + provinces.length + (priceActive ? 1 : 0);

  // Đổi miền (tích, bỏ tích, xóa chip, "Xóa bộ lọc") thì danh sách tỉnh về thu gọn: so với bộ miền của lần hiển thị trước
  // và đặt lại ngay trong lúc render (cách React khuyên dùng thay cho useEffect).
  const regionKey = regions.join(",");
  const [lastRegionKey, setLastRegionKey] = useState(regionKey);
  if (lastRegionKey !== regionKey) {
    setLastRegionKey(regionKey);
    setProvincesExpanded(false);
  }

  const needle = simplifyText(provinceQuery.trim());
  const searching = needle !== "";
  // Tỉnh đang tích luôn hiện kể cả khi thu gọn; nút chỉ cần khi còn tỉnh chưa tích nằm sau PROVINCE_PREVIEW
  const isPreview = (index: number, name: string) => index < PROVINCE_PREVIEW || provinces.includes(name);
  const hiddenCount = provinceOptions.filter((province, index) => !isPreview(index, province.name)).length;
  const shownProvinces = searching
    ? provinceOptions.filter((province) => simplifyText(province.name).includes(needle))
    : provincesExpanded
      ? provinceOptions
      : provinceOptions.filter((province, index) => isPreview(index, province.name));

  return (
    <div>
      <Section title="Vùng miền" count={regions.length}>
        <div role="group" aria-label="Lọc theo vùng miền" className="grid gap-2">
          {regionKeys.map((key) => {
            const theme = regionTheme[key];
            const on = regions.includes(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => onToggleRegion(key)}
                className={`flex min-h-11 items-center gap-3 rounded-xl border-2 px-3 text-left text-sm font-semibold transition-colors duration-200 ${on ? theme.buttonOn : theme.buttonOff}`}
              >
                <Icon name={theme.icon} size={18} />
                <span className="flex-1">{allRegions[key].label}</span>
                <span className={`tabular-nums ${on ? "text-white/90" : "font-normal text-ink-muted"}`}>{regionCounts[key]}</span>
                {on && <Icon name="check" size={16} />}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Tỉnh / thành" count={provinces.length}>
        <div className="relative">
          <label htmlFor={searchId} className="sr-only">
            Tìm tỉnh, thành
          </label>
          <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            id={searchId}
            type="search"
            value={provinceQuery}
            onChange={(event) => setProvinceQuery(event.target.value)}
            placeholder="Tìm tỉnh, thành…"
            autoComplete="off"
            className={`${fieldStyle} pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden`}
          />
          {provinceQuery && (
            <button
              type="button"
              aria-label="Xóa từ khóa tìm tỉnh"
              onClick={() => setProvinceQuery("")}
              className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:bg-surface hover:text-ink"
            >
              <Icon name="x" size={14} />
            </button>
          )}
        </div>
        <div id={listId} className="mt-2" role="group" aria-label="Danh sách tỉnh, thành">
          {shownProvinces.length === 0 ? (
            <p className="py-3 text-sm text-ink-muted">{searching ? `Không có tỉnh nào khớp “${provinceQuery.trim()}”.` : "Chưa có tỉnh nào."}</p>
          ) : (
            shownProvinces.map((province) => (
              <label key={province.name} className={optionLabel}>
                <input
                  type="checkbox"
                  name="province"
                  value={province.name}
                  checked={provinces.includes(province.name)}
                  onChange={() => onToggleProvince(province.name)}
                  className={optionInput}
                />
                <span className="min-w-0 flex-1 [text-wrap:pretty]">{province.name}</span>
                <span className="text-sm tabular-nums text-ink-muted">{province.count}</span>
              </label>
            ))
          )}
        </div>
        {!searching && hiddenCount > 0 && (
          <ShowMoreButton
            expanded={provincesExpanded}
            onToggle={() => setProvincesExpanded(!provincesExpanded)}
            controls={listId}
            moreLabel={`Xem thêm ${hiddenCount} tỉnh`}
          />
        )}
      </Section>

      <Section title="Khoảng giá" count={priceActive ? 1 : 0}>
        <div role="group" aria-label="Mức giá gợi ý" className="flex flex-wrap gap-2">
          {priceQuickOptions.map((option) => {
            const on = price === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={on}
                onClick={() => onPriceChange(on ? "all" : option.value)}
                className={`inline-flex min-h-10 items-center rounded-full border px-3.5 text-sm transition-colors duration-200 ${
                  on ? "border-primary bg-primary-soft font-semibold text-primary" : "border-line bg-white text-ink hover:border-primary"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        <PriceInputs key={price} price={price} onApply={onPriceChange} />
      </Section>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors duration-200 hover:border-primary hover:text-primary"
        >
          <Icon name="x" size={16} />
          Xóa bộ lọc ({activeCount})
        </button>
      )}
    </div>
  );
}
