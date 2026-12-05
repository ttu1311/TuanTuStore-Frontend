"use client";

import Link from "next/link";
import { useEffect } from "react";
import Icon from "@/components/ui/Icon";

// error: thông báo lỗi (dấu × đỏ thay dấu tích).
// link: liên kết kèm theo. Không truyền thì thông báo thành công có "Xem giỏ" (giỏ hàng), thông báo lỗi không có liên kết.
export type Toast = { id: number; message: string; error?: boolean; link?: { href: string; label: string } };

// Một thông báo nhỏ ở góc dưới bên phải màn hình: "Đã thêm ... vào giỏ hàng" + liên kết tới giỏ hàng, hoặc một lỗi.
// `id` đổi mỗi lần thêm, nên thêm lại cùng một sản phẩm sẽ tính lại 3 giây từ đầu.
export default function CartToast({ toast, onClose }: { toast: Toast | null; onClose: () => void }) {
  const id = toast?.id;
  useEffect(() => {
    if (id === undefined) return;
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  const link = toast?.link ?? (toast?.error ? null : { href: "/gio-hang", label: "Xem giỏ" });

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-[calc(1rem+var(--bottom-bar,0px))] z-50 sm:left-auto sm:right-6 sm:bottom-[calc(1.5rem+var(--bottom-bar,0px))]">
      {toast && (
        <div className="pointer-events-auto ml-auto flex max-w-sm items-center gap-3 rounded-lg bg-ink px-4 py-3 text-sm text-white shadow-lg">
          {toast.error ? (
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sale">
              <Icon name="x" size={14} />
            </span>
          ) : (
            <Icon name="check" size={18} />
          )}
          <span className="flex-1">{toast.message}</span>
          {link && (
            <Link href={link.href} onClick={onClose} className="font-semibold underline underline-offset-4">
              {link.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
