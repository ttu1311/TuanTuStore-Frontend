import type { ReactNode } from "react";
import Icon, { type IconName } from "@/components/ui/Icon";

// Tiêu đề của một khung ở trang Tổng quan: icon trong ô tròn màu nhạt (cùng kiểu 5 thẻ số liệu), tiêu đề, dòng mô tả,
// và phần bên phải (nút chuyển, liên kết…) nếu có.
export default function AdminSectionHeader({
  icon,
  tone,
  id,
  title,
  description,
  action,
}: {
  icon: IconName;
  tone: string; // ví dụ "bg-primary-soft text-primary"
  id: string; // id của <h2>, để <section aria-labelledby>
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
      <div className="flex min-w-0 items-center gap-3">
        <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${tone}`}>
          <Icon name={icon} size={20} />
        </span>
        <div className="min-w-0">
          <h2 id={id} className="font-display text-xl font-semibold leading-tight text-ink">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
