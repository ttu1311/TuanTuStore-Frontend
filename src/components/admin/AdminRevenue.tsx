"use client";

import { useState } from "react";
import AdminSectionHeader from "@/components/admin/AdminSectionHeader";
import PeriodTrend from "@/components/admin/PeriodTrend";
import RevenueBarChart from "@/components/admin/charts/RevenueBarChart";
import { useStore } from "@/context/StoreContext";
import { formatVND } from "@/lib/format";
import { periodChange, revenueSeries, revenueWindow, type RevenueUnit } from "@/lib/stats";

const units: { unit: RevenueUnit; label: string; range: string }[] = [
  { unit: "day", label: "Ngày", range: `${revenueWindow.day} ngày gần nhất` },
  { unit: "week", label: "Tuần", range: `${revenueWindow.week} tuần gần nhất` },
  { unit: "quarter", label: "Quý", range: `${revenueWindow.quarter} quý gần nhất` },
  { unit: "year", label: "Năm", range: "các năm có bán hàng" },
];

function Tile({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-lg bg-surface px-3.5 py-3">
      <p className="text-xs font-semibold text-ink-muted">{label}</p>
      <p className="mt-0.5 break-words text-lg font-bold tabular-nums leading-snug text-ink">{value}</p>
      {children}
    </div>
  );
}

// Hình minh họa nhỏ cho lúc chưa có doanh thu: trục và vài cột nét đứt
function EmptyIllustration() {
  return (
    <svg width="132" height="84" viewBox="0 0 132 84" fill="none" aria-hidden="true">
      <path d="M12 8v66h112" stroke="rgb(var(--c-line))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {[28, 52, 76, 100].map((x, i) => (
        <rect
          key={x}
          x={x}
          y={[48, 36, 54, 42][i]}
          width="14"
          height={[24, 36, 18, 30][i]}
          rx="3"
          stroke="rgb(var(--c-primary))"
          strokeOpacity="0.45"
          strokeWidth="1.75"
          strokeDasharray="4 3"
        />
      ))}
      <circle cx="104" cy="16" r="9" fill="rgb(var(--c-gold-soft))" stroke="rgb(var(--c-gold))" strokeWidth="1.75" />
      <path d="M104 12v8M101 14.5h5a1.5 1.5 0 0 1 0 3h-4a1.5 1.5 0 0 0 0 3h5" stroke="rgb(var(--c-gold-ink))" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

// "Doanh thu" ở trang Tổng quan: biểu đồ cột theo ngày / tuần / quý / năm.
// Doanh thu = tổng tiền khách trả của các đơn ĐÃ HOÀN THÀNH, xếp vào kỳ theo ngày đặt hàng (giống ô "Doanh thu" phía trên).
export default function AdminRevenue() {
  const { isReady, orders } = useStore();
  const [unit, setUnit] = useState<RevenueUnit>("day");
  const [comparePrevious, setComparePrevious] = useState(true);

  if (!isReady) {
    return (
      <section aria-hidden="true" className="mt-6 rounded-xl border border-line bg-white p-5">
        <div className="h-6 w-28 animate-pulse rounded bg-line motion-reduce:animate-none" />
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[4.5rem] animate-pulse rounded-lg bg-line/60 motion-reduce:animate-none" />
          ))}
        </div>
        <div className="mt-4 h-[17.5rem] animate-pulse rounded-lg bg-line/40 motion-reduce:animate-none" />
      </section>
    );
  }

  const current = units.find((item) => item.unit === unit) ?? units[0];
  const points = revenueSeries(orders, unit);
  // Khoảng liền trước cùng độ dài (không có cho "Năm": số năm hiển thị thay đổi theo dữ liệu)
  const canCompare = unit !== "year";
  const previous = canCompare ? revenueSeries(orders, unit, new Date(), 1) : null;
  const total = points.reduce((sum, point) => sum + point.value, 0);
  const orderCount = points.reduce((sum, point) => sum + point.orders, 0);
  const previousTotal = previous?.reduce((sum, point) => sum + point.value, 0) ?? 0;
  const best = points.reduce((top, point) => (point.value > top.value ? point : top), points[0]);
  const showPrevious = canCompare && comparePrevious;

  return (
    <section aria-labelledby="revenue-title" className="mt-6 rounded-xl border border-line bg-white p-5">
      <AdminSectionHeader
        icon="chart"
        tone="bg-primary-soft text-primary"
        id="revenue-title"
        title="Doanh thu"
        description="Đơn đã hoàn thành, theo ngày đặt hàng · rê chuột để xem từng kỳ"
        action={
          <div role="group" aria-label="Xem doanh thu theo" className="flex gap-1 rounded-full bg-surface p-1">
            {units.map((item) => (
              <button
                key={item.unit}
                type="button"
                aria-pressed={unit === item.unit}
                onClick={() => setUnit(item.unit)}
                className={`inline-flex min-h-9 items-center rounded-full px-4 text-sm transition-colors duration-200 ${
                  unit === item.unit ? "bg-white font-semibold text-primary shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      />

      {total === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-lg border border-dashed border-line bg-surface px-4 py-10 text-center">
          <EmptyIllustration />
          <p className="text-sm font-semibold text-ink">Chưa có đơn hoàn thành trong kỳ này</p>
          <p className="max-w-sm text-sm text-ink-muted">
            Khi một đơn được chuyển sang “Hoàn thành”, doanh thu của đơn đó sẽ hiện ở biểu đồ này ({current.range}).
          </p>
        </div>
      ) : (
        <>
          {/* Bốn ô tóm tắt của khoảng đang xem */}
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Tile label="Tổng doanh thu" value={formatVND(total)}>
              {canCompare && <PeriodTrend change={periodChange(total, previousTotal)} noun="doanh thu" against="kỳ trước" period="kỳ này" />}
            </Tile>
            <Tile label="Số đơn" value={String(orderCount)} />
            <Tile label="Trung bình mỗi đơn" value={formatVND(orderCount > 0 ? Math.round(total / orderCount) : 0)} />
            <Tile label={`${current.label} cao nhất`} value={formatVND(best.value)}>
              <p className="text-xs text-ink-muted">{best.longLabel}</p>
            </Tile>
          </div>

          {/* Chú thích: cột là kỳ này; đường nét đứt là kỳ trước, bật / tắt được */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
            <p className="flex items-center gap-2 text-ink-muted">
              <span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm bg-gradient-to-b from-gold-light to-primary" />
              {current.range}
            </p>
            {canCompare ? (
              <button
                type="button"
                aria-pressed={comparePrevious}
                onClick={() => setComparePrevious(!comparePrevious)}
                className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-sm transition-colors duration-200 ${
                  comparePrevious ? "border-primary bg-primary-soft font-semibold text-primary" : "border-line bg-white text-ink-muted hover:border-primary hover:text-ink"
                }`}
              >
                <svg width="22" height="6" viewBox="0 0 22 6" aria-hidden="true">
                  <line x1="1" y1="3" x2="21" y2="3" stroke="currentColor" strokeWidth="1.75" strokeDasharray="5 4" strokeLinecap="round" />
                </svg>
                Kỳ trước
              </button>
            ) : (
              <p className="text-xs text-ink-muted">Xem theo năm không có đường “Kỳ trước”.</p>
            )}
          </div>

          <div className="mt-2">
            <RevenueBarChart points={points} previous={showPrevious ? previous : null} label={`theo ${current.label.toLowerCase()}, ${current.range}`} />
          </div>

          {/* Cùng số liệu ở dạng bảng (cho người không xem được biểu đồ) */}
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-medium text-primary">Xem dạng bảng</summary>
            <table className="mt-2 w-full max-w-md text-left">
              <thead>
                <tr className="text-ink-muted">
                  <th className="py-1 font-medium">{current.label}</th>
                  <th className="py-1 text-right font-medium">Số đơn</th>
                  <th className="py-1 text-right font-medium">Doanh thu</th>
                </tr>
              </thead>
              <tbody>
                {points
                  .filter((point) => point.orders > 0)
                  .map((point) => (
                    <tr key={point.key} className="border-t border-line">
                      <td className="py-1">{point.longLabel}</td>
                      <td className="py-1 text-right tabular-nums">{point.orders}</td>
                      <td className="py-1 text-right tabular-nums">{formatVND(point.value)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
