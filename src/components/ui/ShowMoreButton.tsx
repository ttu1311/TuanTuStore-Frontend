import Icon from "@/components/ui/Icon";

type ShowMoreButtonProps = {
  expanded: boolean;
  onToggle: () => void;
  controls: string; // id của vùng được mở / thu gọn
  moreLabel: string; // chữ khi đang thu gọn, ví dụ "Xem thêm 12 tỉnh"
};

// Nút "Xem thêm … / Thu gọn" dùng chung cho các danh sách thu gọn (lọc tỉnh ở /san-pham, bảng chi tiết sản phẩm ở trang Thống kê)
export default function ShowMoreButton({ expanded, onToggle, controls, moreLabel }: ShowMoreButtonProps) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onToggle}
      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
    >
      {expanded ? "Thu gọn" : moreLabel}
      <Icon
        name="chevron-down"
        size={16}
        className={`transition-transform duration-200 motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`}
      />
    </button>
  );
}
