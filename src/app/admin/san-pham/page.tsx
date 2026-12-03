import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminProductTable from "@/components/admin/AdminProductTable";
import { btnBase, btnPrimary, btnSmall } from "@/components/ui/buttons";

export const metadata: Metadata = { title: "Sản phẩm — Quản trị Đặc sản 3 Miền" };

export default function AdminProductsPage() {
  return (
    <>
      <AdminPageHeader title="Sản phẩm">
        <Link href="/admin/san-pham/them" className={`${btnBase} ${btnPrimary} ${btnSmall}`}>
          Thêm sản phẩm
        </Link>
      </AdminPageHeader>
      {/* Bộ lọc miền / tỉnh nằm trên địa chỉ trang (?mien=…&tinh=…) và do AdminProductTable đọc (useSearchParams), nên cần Suspense */}
      <Suspense fallback={<p className="py-10 text-center text-ink-muted">Đang tải…</p>}>
        <AdminProductTable />
      </Suspense>
    </>
  );
}
