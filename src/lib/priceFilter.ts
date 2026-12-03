// Bộ lọc khoảng giá của trang Sản phẩm (/san-pham). Logic thuần, không React.
//
// Giá trị `?price=` trên địa chỉ trang:
//   - mức gợi ý:  under-100 (dưới 100.000₫), 100-300 (100.000–300.000₫), over-300 (trên 300.000₫)
//   - mức của phiên bản cũ, vẫn đọc được để link cũ không hỏng: 100-200 (100.000–200.000₫), over-200 (trên 200.000₫)
//   - tự nhập:  "min:max" tính bằng đồng, bỏ trống một vế là không giới hạn ("150000:" từ 150.000₫ trở lên, ":50000" tới 50.000₫)
// Giá là số nguyên đồng, nên "dưới 100.000₫" là giá ≤ 99.999 và "trên 300.000₫" là giá ≥ 300.001.
import { formatVND } from "@/lib/format";

export type PriceRange = { min: number | null; max: number | null }; // cả hai đầu đều TÍNH, null = không giới hạn

export const PRICE_ALL = "all";

// Các mức gợi ý bấm nhanh (thứ tự hiển thị)
export const priceQuickOptions: { value: string; label: string; range: PriceRange }[] = [
  { value: "under-100", label: "Dưới 100.000₫", range: { min: null, max: 99999 } },
  { value: "100-300", label: "100.000₫ – 300.000₫", range: { min: 100000, max: 300000 } },
  { value: "over-300", label: "Trên 300.000₫", range: { min: 300001, max: null } },
];

// Mức của phiên bản cũ (không còn là mức gợi ý nhưng vẫn lọc đúng như trước)
const legacyOptions: { value: string; label: string; range: PriceRange }[] = [
  { value: "100-200", label: "100.000₫ – 200.000₫", range: { min: 100000, max: 200000 } },
  { value: "over-200", label: "Trên 200.000₫", range: { min: 200001, max: null } },
];

const MAX_PRICE_INPUT = 1_000_000_000; // chặn số nhập quá lớn

// Chữ khách gõ -> số đồng ("150.000", "150000đ", "150,000" đều ra 150000); trống hoặc không phải số thì null
export function parsePriceInput(text: string): number | null {
  const digits = text.replace(/[.,\s₫đĐ]/g, "");
  if (digits === "" || !/^\d+$/.test(digits)) return null;
  const value = Number(digits);
  return Number.isSafeInteger(value) ? Math.min(value, MAX_PRICE_INPUT) : null;
}

// ?price= -> khoảng giá, hoặc null nếu giá trị lạ / "all" (null = không lọc giá)
export function parsePriceParam(value: string | null | undefined): PriceRange | null {
  if (!value || value === PRICE_ALL) return null;
  const known = [...priceQuickOptions, ...legacyOptions].find((option) => option.value === value);
  if (known) return known.range;
  const match = /^(\d*):(\d*)$/.exec(value);
  if (!match || (match[1] === "" && match[2] === "")) return null;
  const min = match[1] === "" ? null : parsePriceInput(match[1]);
  const max = match[2] === "" ? null : parsePriceInput(match[2]);
  if ((match[1] !== "" && min === null) || (match[2] !== "" && max === null)) return null;
  return min !== null && max !== null && min > max ? { min: max, max: min } : { min, max };
}

// Giá trị ?price= chuẩn của một khoảng giá: trùng mức gợi ý thì dùng tên mức, còn lại "min:max"; không giới hạn cả hai đầu = "all"
export function priceParamOf(range: PriceRange | null): string {
  if (!range || (range.min === null && range.max === null)) return PRICE_ALL;
  const known = priceQuickOptions.find((option) => option.range.min === range.min && option.range.max === range.max);
  if (known) return known.value;
  return `${range.min ?? ""}:${range.max ?? ""}`;
}

// Làm sạch ?price= đọc từ địa chỉ: giá trị lạ về "all", giá trị hợp lệ về dạng chuẩn
export function normalizePriceParam(value: string | null | undefined): string {
  const legacy = legacyOptions.find((option) => option.value === value);
  if (legacy) return legacy.value; // giữ nguyên tên cũ để link cũ không đổi
  return priceParamOf(parsePriceParam(value));
}

// Hai ô nhập "từ" và "đến" -> giá trị ?price=; cả hai trống thì "all"; nhập ngược (từ > đến) thì đổi chỗ
export function priceParamFromInputs(minText: string, maxText: string): string {
  const min = parsePriceInput(minText);
  const max = parsePriceInput(maxText);
  if (min !== null && max !== null && min > max) return priceParamOf({ min: max, max: min });
  return priceParamOf({ min, max });
}

export function matchesPriceRange(price: number, range: PriceRange | null): boolean {
  if (!range) return true;
  return (range.min === null || price >= range.min) && (range.max === null || price <= range.max);
}

// Chữ hiện trên chip đang áp dụng: "Dưới 100.000₫", "150.000₫ – 400.000₫", "Từ 150.000₫", "Đến 50.000₫"
export function priceLabel(value: string): string {
  const known = [...priceQuickOptions, ...legacyOptions].find((option) => option.value === value);
  if (known) return known.label;
  const range = parsePriceParam(value);
  if (!range) return value;
  if (range.min !== null && range.max !== null) return `${formatVND(range.min)} – ${formatVND(range.max)}`;
  if (range.min !== null) return `Từ ${formatVND(range.min)}`;
  return `Đến ${formatVND(range.max as number)}`;
}
