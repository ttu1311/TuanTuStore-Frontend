"use client";

import { useState } from "react";
import AdminSectionHeader from "@/components/admin/AdminSectionHeader";
import DonutChart from "@/components/admin/charts/DonutChart";
import { formatVND } from "@/lib/format";
import { regions } from "@/lib/regions";
import type { RegionSale } from "@/lib/stats";
import type { Region } from "@/types";

const regionColor: Record<Region, string> = {
  bac: "rgb(var(--c-che))",
  trung: "rgb(var(--c-brown))",
  nam: "rgb(var(--c-gold))",
};

// Khung "Đã bán theo miền": biểu đồ vòng 3 miền (giữa là tổng số lượng) và chú thích: số lượng, phần trăm, doanh thu.
// Số lượng không tính đơn hủy; doanh thu là tiền hàng trong các đơn đã hoàn thành. Số liệu từ regionBreakdown (src/lib/stats.ts).
export default function AdminRegionSales({ rows }: { rows: RegionSale[] }) {
  const [active, setActive] = useState<Region | null>(null);
  const total = rows.reduce((sum, row) => sum + row.sold, 0);
  const current = rows.find((row) => row.region === active) ?? null;
  const percent = (sold: number) => (total > 0 ? Math.round((sold / total) * 100) : 0);

  return (
    <section aria-labelledby="regions-title" className="flex h-full flex-col rounded-xl border border-line bg-white p-5">
      <AdminSectionHeader
        icon="pin"
        tone="bg-brown-soft text-brown"
        id="regions-title"
        title="Đã bán theo miền"
        description="Số lượng đã bán; doanh thu tính đơn hoàn thành"
      />

      <div className="mt-5 flex flex-1 flex-col items-center gap-6 min-[560px]:flex-row lg:flex-col">
        <DonutChart
          segments={rows.map((row) => ({ id: row.region, label: regions[row.region].label, value: row.sold, color: regionColor[row.region] }))}
          active={active}
          onActive={(id) => setActive(id as Region | null)}
          center={
            total === 0 ? (
              <>
                <span className="text-3xl font-bold tabular-nums text-ink-muted">0</span>
                <span className="text-xs text-ink-muted">Chưa có lượt mua</span>
              </>
            ) : current ? (
              <>
                <span className="text-3xl font-bold tabular-nums text-ink">{current.sold}</span>
                <span className="text-xs font-semibold text-ink-muted">{regions[current.region].label}</span>
                <span className="text-xs tabular-nums text-ink-muted">{percent(current.sold)}%</span>
              </>
            ) : (
              <>
                <span className="text-3xl font-bold tabular-nums text-ink">{total}</span>
                <span className="text-xs text-ink-muted">đã bán</span>
              </>
            )
          }
        />

        <ul aria-label="Đã bán theo miền" className="w-full min-w-0 flex-1 space-y-1">
          {rows.map((row) => {
            const isActive = active === row.region;
            return (
              <li
                key={row.region}
                tabIndex={0}
                onPointerEnter={() => setActive(row.region)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(row.region)}
                onBlur={() => setActive(null)}
                aria-label={`${regions[row.region].label}: ${row.sold} đã bán, ${percent(row.sold)}%, doanh thu ${formatVND(row.revenue)}`}
                className={`grid min-h-11 grid-cols-[0.75rem_minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg px-2 py-2 text-sm transition-colors duration-150 ${isActive ? "bg-surface" : "hover:bg-surface"}`}
              >
                <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ backgroundColor: regionColor[row.region] }} />
                <span className="min-w-0">
                  <span className={`block text-ink ${isActive ? "font-bold" : "font-medium"}`}>{regions[row.region].label}</span>
                  <span className="block text-xs tabular-nums text-ink-muted">Doanh thu {formatVND(row.revenue)}</span>
                </span>
                <span className="text-right">
                  <span className="block font-bold tabular-nums text-ink">{row.sold}</span>
                  <span className="block text-xs tabular-nums text-ink-muted">{percent(row.sold)}%</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
