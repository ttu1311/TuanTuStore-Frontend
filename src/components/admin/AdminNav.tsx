"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon, { type IconName } from "@/components/ui/Icon";

type NavItem = { label: string; href: string; icon: IconName };

// Tổng quan đứng đầu, không có tiêu đề; các mục còn lại chia hai nhóm có tiêu đề nhỏ (chỉ hiện ở cột dọc, từ lg)
const groups: { title?: string; items: NavItem[] }[] = [
  { items: [{ label: "Tổng quan", href: "/admin", icon: "dashboard" }] },
  {
    title: "QUẢN LÝ",
    items: [
      { label: "Sản phẩm", href: "/admin/san-pham", icon: "box" },
      { label: "Đơn hàng", href: "/admin/don-hang", icon: "receipt" },
      { label: "Mã giảm giá", href: "/admin/ma-giam-gia", icon: "ticket" },
      { label: "Người dùng", href: "/admin/nguoi-dung", icon: "user" },
    ],
  },
  { title: "BÁO CÁO", items: [{ label: "Thống kê", href: "/admin/thong-ke", icon: "chart" }] },
];

// Vùng bấm cao 48px; chữ 16px trên điện thoại, 17px ở cột dọc. Mục đang chọn có thêm vạch primary ở cạnh trái.
const itemStyle =
  "relative flex min-h-12 items-center gap-3 whitespace-nowrap rounded-lg px-3 text-base transition-colors duration-200 lg:text-[1.0625rem]";
const activeBar = "before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-primary";

// Menu bên của các trang Admin (thanh ngang có thể cuộn trên màn hình nhỏ, cột dọc từ lg)
export default function AdminNav() {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  // Dưới lg: còn mục bị khuất ở bên phải thì hiện vệt mờ để biết kéo ngang được
  const [moreRight, setMoreRight] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => setMoreRight(list.scrollLeft + list.clientWidth < list.scrollWidth - 1);
    // ResizeObserver chạy ngay một lần khi bắt đầu quan sát, nên không cần gọi update() riêng
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, []);

  // Mở trang (hoặc đổi trang) thì cuộn ngang hàng menu để mục đang chọn nằm giữa tầm nhìn (chỉ cuộn hàng menu, không cuộn trang)
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !current) return;
    const offset = current.getBoundingClientRect().left - list.getBoundingClientRect().left - (list.clientWidth - current.offsetWidth) / 2;
    list.scrollTo({ left: list.scrollLeft + offset });
  }, [pathname]);

  return (
    <nav aria-label="Quản trị" className="relative px-3 pb-3 lg:flex-1 lg:overflow-y-auto lg:pb-4">
      {/* Điện thoại: hàng cuộn ngang cắt vòng focus ở ngoài mục, nên có đệm 6px (margin âm bù lại); từ lg là cột dọc, không cắt */}
      <ul
        ref={listRef}
        className="-m-1.5 flex gap-1 overflow-x-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:m-0 lg:flex-col lg:gap-5 lg:overflow-visible lg:p-0"
      >
        {groups.map((group, index) => {
          const titleId = group.title ? `admin-nav-group-${index}` : undefined;
          return (
            <li key={group.title ?? "top"} className="flex shrink-0 gap-1 lg:block">
              {group.title && (
                <p id={titleId} className="mb-1 hidden px-3 text-xs font-semibold tracking-[0.12em] text-ink-muted lg:block">
                  {group.title}
                </p>
              )}
              <ul aria-labelledby={titleId} className="flex gap-1 lg:flex-col">
                {group.items.map((item) => {
                  // "/admin" phải khớp chính xác, nếu không nó sẽ sáng ở mọi trang admin
                  const isActive = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                  return (
                    <li key={item.href} className="shrink-0">
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`${itemStyle} ${
                          isActive
                            ? `${activeBar} bg-primary-soft font-semibold text-primary`
                            : "font-medium text-ink-muted hover:bg-surface hover:text-ink"
                        }`}
                      >
                        <Icon name={item.icon} size={22} />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
      {moreRight && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent lg:hidden" />
      )}
    </nav>
  );
}
