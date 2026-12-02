import type { Metadata } from "next";
import { Suspense } from "react";
import AdminOrderTable from "@/components/admin/AdminOrderTable";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const metadata: Metadata = { title: "Đơn hàng — Quản trị Đặc sản 3 Miền" };

// Bộ lọc nằm trên địa chỉ trang (?trang-thai=…, ?thanh-toan=…) và do AdminOrderTable đọc (useSearchParams), nên trang không đọc
// searchParams ở server; useSearchParams cần Suspense.
export default function AdminOrdersPage() {
  return (
    <>
      <AdminPageHeader title="Đơn hàng" />
      <Suspense fallback={<p className="py-10 text-center text-ink-muted">Đang tải…</p>}>
        <AdminOrderTable />
      </Suspense>
    </>
  );
}
