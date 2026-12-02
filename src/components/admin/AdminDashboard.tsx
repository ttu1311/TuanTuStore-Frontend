"use client";

import Link from "next/link";
import AdminOrderStatus from "@/components/admin/AdminOrderStatus";
import AdminRevenue from "@/components/admin/AdminRevenue";
import AdminStatCards from "@/components/admin/AdminStatCards";
import AdminSectionHeader from "@/components/admin/AdminSectionHeader";
import AdminStockPanel from "@/components/admin/AdminStockPanel";
import AdminStockShelves from "@/components/admin/AdminStockShelves";
import AdminTopSellers from "@/components/admin/AdminTopSellers";
import OrderStatusBadge from "@/components/admin/OrderStatusBadge";
import { table, tableWrap, td, th } from "@/components/admin/tableStyles";
import { useStore } from "@/context/StoreContext";
import { formatDate, formatVND } from "@/lib/format";
import { lowStockProducts, productStats, soldOutProducts, stockReport, topSellers } from "@/lib/stats";

// "Tổng quan": mọi con số đều được đếm từ dữ liệu trong localStorage
export default function AdminDashboard() {
  const { products, orders, productViews } = useStore();

  const soldOut = soldOutProducts(products);
  const lowStock = lowStockProducts(products);
  const allStats = productStats(products, orders, productViews);
  const stockInfo = stockReport(allStats, orders);
  const recentOrders = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <>
      {/* 5 thẻ số liệu: Doanh thu là thẻ chính (rộng gấp đôi), xem AdminStatCards */}
      <AdminStatCards />

      <AdminRevenue />

      {/* Hai kệ hàng cần để mắt tới: hết hàng (trái) và sắp hết (phải); một cột trên điện thoại */}
      <AdminStockShelves soldOut={soldOut} lowStock={lowStock} />

      {/* Đơn theo trạng thái và Bán chạy nhất: cạnh nhau từ lg, cùng chiều cao; một cột trên điện thoại */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <AdminOrderStatus orders={orders} />
        <AdminTopSellers sellers={topSellers(allStats)} />
      </div>

      {/* Tồn kho nhiều nhất: 10 món còn nhiều hàng nhất, để biết món nào đang ứ */}
      <section aria-labelledby="most-stock-title" className="mt-6 rounded-xl border border-line bg-white p-5">
        <AdminSectionHeader
          icon="box"
          tone="bg-brown-soft text-brown"
          id="most-stock-title"
          title="Tồn kho nhiều nhất"
          description="10 món còn nhiều hàng nhất. Cùng số tồn thì món đang giữ nhiều tiền hơn (tồn × giá bán) xếp trước."
          action={
            <Link href="/admin/san-pham" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
              Xem tất cả sản phẩm →
            </Link>
          }
        />
        <AdminStockPanel report={stockInfo} images={products.slice(0, 6)} />
      </section>

      <h2 className="mb-4 mt-10 font-display text-xl font-semibold text-ink">Đơn hàng gần đây</h2>
      <div className={tableWrap}>
        <table className={table}>
          <thead>
            <tr>
              <th className={th}>Mã đơn</th>
              <th className={th}>Khách hàng</th>
              <th className={th}>Ngày đặt</th>
              <th className={th}>Tổng tiền</th>
              <th className={th}>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.length === 0 ? (
              <tr>
                <td colSpan={5} className={`${td} py-10 text-center text-ink-muted`}>
                  Chưa có đơn hàng nào.
                </td>
              </tr>
            ) : (
              recentOrders.map((order) => (
                <tr key={order.code} className="group">
                  <td className={`${td} font-medium`}>{order.code}</td>
                  <td className={td}>{order.customerName}</td>
                  <td className={td}>{formatDate(order.createdAt)}</td>
                  <td className={`${td} whitespace-nowrap`}>{formatVND(order.total)}</td>
                  <td className={td}>
                    <OrderStatusBadge status={order.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
