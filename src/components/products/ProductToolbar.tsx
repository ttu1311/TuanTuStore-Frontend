import Icon from "@/components/ui/Icon";

const sortOptions = [
  { value: "newest", label: "Mới nhất" },
  { value: "price-asc", label: "Giá thấp đến cao" },
  { value: "price-desc", label: "Giá cao đến thấp" },
];

// Một điều kiện đang áp dụng (từ khóa, miền, tỉnh, khoảng giá), hiện thành chip có nút × để bỏ riêng nó
export type FilterChip = { key: string; label: string; onRemove: () => void };

type ProductToolbarProps = {
  total: number; // số sản phẩm đang hiển thị
  search: string; // từ khóa đang tìm (từ ô tìm kiếm ở header), "" nếu không có
  chips: FilterChip[];
  onClearAll: () => void;
  sort: string;
  onSortChange: (value: string) => void;
  activeFilterCount: number; // số điều kiện lọc đang chọn (hiện trên nút "Bộ lọc" của điện thoại)
  onOpenFilters: () => void;
};

// Thanh kết quả: số sản phẩm, nút "Bộ lọc (n)" (chỉ điện thoại / máy tính bảng), ô sắp xếp, rồi các chip điều kiện đang áp dụng.
// State nằm ở ProductListing (và trên địa chỉ trang). Ô tìm kiếm duy nhất của trang nằm ở header.
export default function ProductToolbar({ total, search, chips, onClearAll, sort, onSortChange, activeFilterCount, onOpenFilters }: ProductToolbarProps) {
  return (
    <div className="mb-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border border-line bg-white px-4 py-3">
        <p role="status" className="text-ink-muted">
          <strong className="text-lg font-bold tabular-nums text-ink">{total}</strong> sản phẩm
          {search && (
            <>
              {" "}
              cho «<strong className="font-semibold text-ink">{search}</strong>»
            </>
          )}
        </p>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenFilters}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border-2 border-primary px-4 text-sm font-semibold text-primary transition-colors duration-200 hover:bg-primary-soft lg:hidden"
          >
            <Icon name="sliders" size={18} />
            Bộ lọc{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
          <label htmlFor="product-sort" className="hidden text-sm font-medium text-ink-muted sm:block">
            Sắp xếp
          </label>
          <select
            id="product-sort"
            value={sort}
            onChange={(event) => onSortChange(event.target.value)}
            aria-label="Sắp xếp sản phẩm"
            className="h-11 cursor-pointer rounded-lg border border-line bg-white px-3 text-sm text-ink transition-colors duration-200 focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary-soft"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {chips.length > 0 && (
        <ul aria-label="Điều kiện đang áp dụng" className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <li key={chip.key} className="min-w-0 max-w-full">
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={`Bỏ điều kiện: ${chip.label}`}
                title={chip.label}
                className="inline-flex min-h-10 max-w-full items-center gap-1.5 whitespace-nowrap rounded-full border border-primary/40 bg-primary-soft pl-4 pr-3 text-sm font-medium text-primary-dark transition-colors duration-200 hover:border-primary"
              >
                <span className="truncate">{chip.label}</span>
                <Icon name="x" size={14} />
              </button>
            </li>
          ))}
          {chips.length >= 2 && (
            <li>
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex min-h-10 items-center rounded-full px-3 text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                Xóa tất cả
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
