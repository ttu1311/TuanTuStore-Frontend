import type { Metadata } from "next";
import { Suspense } from "react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminProductStats from "@/components/admin/AdminProductStats";

export const metadata: Metadata = { title: "Thống kê sản phẩm — Quản trị Đặc sản 3 Miền" };

// Kỳ đang xem nằm trên địa chỉ trang (?ky=7|30|90|tat-ca) và do AdminProductStats đọc (useSearchParams), nên trang không đọc searchParams
// ở server; useSearchParams cần Suspense.
export default function AdminStatsPage() {
  return (
    <>
      <AdminPageHeader title="Thống kê theo sản phẩm" />
      <Suspense fallback={<p className="py-10 text-center text-ink-muted">Đang tải…</p>}>
        <AdminProductStats />
      </Suspense>
    </>
  );
}
