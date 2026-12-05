import { th } from "@/components/admin/tableStyles";

type SortableThProps = {
  label: string;
  active: boolean; // cột đang được dùng để sắp xếp
  descending: boolean;
  numeric?: boolean; // cột số: căn phải
  onSort: () => void;
};

// Tiêu đề cột bấm để sắp xếp (bấm lại để đảo chiều); dùng cho các bảng ở trang Thống kê và Người dùng
export default function SortableTh({ label, active, descending, numeric = false, onSort }: SortableThProps) {
  return (
    <th aria-sort={active ? (descending ? "descending" : "ascending") : "none"} className={`${th} ${numeric ? "text-right" : ""}`}>
      <button
        type="button"
        onClick={onSort}
        className={`inline-flex items-center gap-1 whitespace-nowrap font-semibold hover:text-primary ${numeric ? "flex-row-reverse" : ""}`}
      >
        {label}
        <span aria-hidden="true" className={active ? "text-primary" : "text-ink-muted"}>
          {active && !descending ? "▲" : "▼"}
        </span>
      </button>
    </th>
  );
}
