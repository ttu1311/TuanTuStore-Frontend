"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AdminSectionHeader from "@/components/admin/AdminSectionHeader";
import DonutChart from "@/components/admin/charts/DonutChart";
import { adminOrdersUrl, orderStatusColors, orderStatusLabels } from "@/lib/orders";
import { statusShares } from "@/lib/stats";
import type { Order, OrderStatus } from "@/types";

// Khung "Đơn theo trạng thái": biểu đồ vòng (giữa là tổng số đơn) và chú thích bên cạnh: chấm màu, tên, số đơn, phần trăm.
// Bấm vào một trạng thái (chú thích hoặc phần vòng) mở /admin/don-hang đã lọc sẵn theo trạng thái đó (?trang-thai=…, xem adminOrdersUrl).
// Số liệu từ statusShares (src/lib/stats.ts).
export default function AdminOrderStatus({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [active, setActive] = useState<OrderStatus | null>(null);
  const { total, rows } = statusShares(orders);
  const current = rows.find((row) => row.status === active) ?? null;
  const pending = rows.find((row) => row.status === "PENDING")?.count ?? 0;

  return (
    <section aria-labelledby="by-status-title" className="flex h-full flex-col rounded-xl border border-line bg-white p-5">
      <AdminSectionHeader
        icon="receipt"
        tone="bg-che-soft text-che"
        id="by-status-title"
        title="Đơn theo trạng thái"
        description="Mọi đơn đã đặt, kể cả đơn đã hủy"
      />

      <div className="mt-5 flex flex-1 flex-col items-center gap-6 sm:flex-row lg:flex-col xl:flex-row">
        <DonutChart
          segments={rows.map((row) => ({ id: row.status, label: orderStatusLabels[row.status], value: row.count, color: orderStatusColors[row.status] }))}
          active={active}
          onActive={(id) => setActive(id as OrderStatus | null)}
          onSelect={(id) => router.push(adminOrdersUrl({ status: id as OrderStatus }))}
          center={
            total === 0 ? (
              <>
                <span className="text-3xl font-bold tabular-nums text-ink-muted">0</span>
                <span className="text-xs text-ink-muted">Chưa có đơn hàng</span>
              </>
            ) : current ? (
              <>
                <span className="text-3xl font-bold tabular-nums text-ink">{current.count}</span>
                <span className="text-xs font-semibold text-ink-muted">{orderStatusLabels[current.status]}</span>
                <span className="text-xs tabular-nums text-ink-muted">{Math.round(current.share * 100)}%</span>
              </>
            ) : (
              <>
                <span className="text-3xl font-bold tabular-nums text-ink">{total}</span>
                <span className="text-xs text-ink-muted">tổng số đơn</span>
              </>
            )
          }
        />

        <div className="w-full min-w-0 flex-1">
          {total === 0 && <p className="mb-2 text-sm text-ink-muted">Chưa có đơn hàng nào.</p>}
          <ul aria-label="Số đơn theo trạng thái" className="space-y-1">
            {rows.map((row) => {
              const isActive = active === row.status;
              return (
                <li key={row.status}>
                  <Link
                    href={adminOrdersUrl({ status: row.status })}
                    onPointerEnter={() => setActive(row.status)}
                    onPointerLeave={() => setActive(null)}
                    onFocus={() => setActive(row.status)}
                    onBlur={() => setActive(null)}
                    aria-label={`${orderStatusLabels[row.status]}: ${row.count} đơn, ${Math.round(row.share * 100)}%. Xem các đơn này`}
                    className={`grid min-h-11 grid-cols-[0.75rem_minmax(0,1fr)_auto_3rem] items-center gap-x-3 rounded-lg px-2 py-1.5 text-sm transition-colors duration-150 ${
                      isActive ? "bg-surface" : "hover:bg-surface"
                    }`}
                  >
                    <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ backgroundColor: orderStatusColors[row.status] }} />
                    <span className={`flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 ${isActive ? "font-bold text-ink" : "text-ink"}`}>
                      {orderStatusLabels[row.status]}
                      {row.status === "PENDING" && pending > 0 && (
                        <span className="whitespace-nowrap rounded-full bg-gold-soft px-2 py-px text-xs font-semibold text-gold-ink">Cần xử lý</span>
                      )}
                    </span>
                    <span className={`text-right tabular-nums ${isActive ? "font-bold text-ink" : "font-semibold text-ink"}`}>{row.count}</span>
                    <span className={`text-right tabular-nums ${isActive ? "font-semibold text-ink" : "text-ink-muted"}`}>{Math.round(row.share * 100)}%</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
