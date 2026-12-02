"use client";

import Link from "next/link";
import AdminRevenue from "@/components/admin/AdminRevenue";
import AdminStatCards from "@/components/admin/AdminStatCards";
import AdminStockPanel from "@/components/admin/AdminStockPanel";
import AdminStockShelves from "@/components/admin/AdminStockShelves";
import OrderStatusBadge from "@/components/admin/OrderStatusBadge";
import { table, tableWrap, td, th } from "@/components/admin/tableStyles";
import { useStore } from "@/context/StoreContext";
import { formatDate, formatVND } from "@/lib/format";
import { adminOrderStatuses, orderStatusLabels } from "@/lib/orders";
import { lowStockProducts, ordersByStatus, productStats, soldOutProducts, stockReport } from "@/lib/stats";
import type { OrderStatus } from "@/types";

// Màu thanh của từng trạng thái (cùng tông với huy hiệu trạng thái)
const barClass: Record<OrderStatus, string> = {
  PENDING: "bg-gold",
  CONFIRMED: "bg-ink-muted/50",
  SHIPPING: "bg-brown",
  COMPLETED: "bg-che",
  CANCELLED: "bg-sale",
};

const cardTitle = "font-display text-xl font-semibold text-ink";
const linkStyle = "text-sm font-semibold text-primary underline-offset-4 hover:underline";

// "Tổng quan": mọi con số đều được đếm từ dữ liệu trong localStorage
export default function AdminDashboard() {
  const { products, orders, productViews } = useStore();

  const soldOut = soldOutProducts(products);

  const byStatus = ordersByStatus(orders);
  const maxStatus = Math.max(1, ...Object.values(byStatus));
  const lowStock = lowStockProducts(products);
  const allStats = productStats(products, orders, productViews);
  const stockInfo = stockReport(allStats, orders);
  const topSellers = allStats
    .filter((stat) => stat.sold > 0)
    .sort((a, b) => b.sold - a.sold || b.revenue - a.revenue)
    .slice(0, 5);
  const recentOrders = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <>
      {/* 5 thẻ số liệu: Doanh thu là thẻ chính (rộng gấp đôi), xem AdminStatCards */}
      <AdminStatCards />

      <AdminRevenue />

      {/* Hai kệ hàng cần để mắt tới: hết hàng (trái) và sắp hết (phải); một cột trên điện thoại */}
      <AdminStockShelves soldOut={soldOut} lowStock={lowStock} />

      {/* Đơn theo trạng thái và Bán chạy nhất: hai danh sách thanh ngang, cùng chiều cao, đặt cạnh nhau */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Đơn theo trạng thái: thanh ngang, dài theo số đơn */}
        <section aria-labelledby="by-status-title" className="rounded-xl border border-line bg-white p-5">
          <h2 id="by-status-title" className={cardTitle}>
            Đơn theo trạng thái
          </h2>
          <ul className="mt-4 space-y-3">
            {adminOrderStatuses.map((status) => (
              <li key={status} className="grid grid-cols-[8rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm">
                <span className="text-ink">{orderStatusLabels[status]}</span>
                <span className="h-3 overflow-hidden rounded-full bg-surface" aria-hidden="true">
                  <span className={`block h-full rounded-full ${barClass[status]}`} style={{ width: `${(byStatus[status] / maxStatus) * 100}%` }} />
                </span>
                <span className="text-right font-semibold tabular-nums text-ink">{byStatus[status]}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Bán chạy nhất: 5 món đặt nhiều nhất; bảng đầy đủ (sắp xếp được) ở trang Thống kê */}
        <section aria-labelledby="top-title" className="rounded-xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="top-title" className={cardTitle}>
              Bán chạy nhất
            </h2>
            <Link href="/admin/thong-ke" className={linkStyle}>
              Xem thống kê theo sản phẩm →
            </Link>
          </div>
          {topSellers.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">Chưa có lượt mua nào.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {topSellers.map((stat, index) => (
                <li key={stat.product.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 text-sm">
                  <span className="font-semibold text-ink-muted">{index + 1}</span>
                  <span className="min-w-0">
                    <span className="block break-words text-ink">{stat.product.name}</span>
                    <span className="mt-1 block h-2 overflow-hidden rounded-full bg-surface" aria-hidden="true">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${(stat.sold / topSellers[0].sold) * 100}%` }} />
                    </span>
                  </span>
                  <span className="whitespace-nowrap font-semibold tabular-nums text-ink">{stat.sold} đã bán</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {/* Tồn kho nhiều nhất: 10 món còn nhiều hàng nhất, để biết món nào đang ứ */}
      <section aria-labelledby="most-stock-title" className="mt-6 rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="most-stock-title" className={cardTitle}>
            Tồn kho nhiều nhất
          </h2>
          <Link href="/admin/san-pham" className={linkStyle}>
            Xem tất cả sản phẩm →
          </Link>
        </div>
        <p className="mt-1 text-sm text-ink-muted">
          10 món còn nhiều hàng nhất. Cùng số tồn thì món đang giữ nhiều tiền hơn (tồn × giá bán) xếp trước.
        </p>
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
