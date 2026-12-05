"use client";

import { usePathname, useSearchParams } from "next/navigation";
import AdminProductStatsTable from "@/components/admin/AdminProductStatsTable";
import AdminProvinceSection from "@/components/admin/AdminProvinceSection";
import AdminRegionSales from "@/components/admin/AdminRegionSales";
import AdminStatsKpis from "@/components/admin/AdminStatsKpis";
import AdminTopCustomers from "@/components/admin/AdminTopCustomers";
import AdminTopSellers from "@/components/admin/AdminTopSellers";
import { useStore } from "@/context/StoreContext";
import {
  formatDayRange,
  ordersBetween,
  productStats,
  provinceSales,
  rangeFromParam,
  rangeToParam,
  regionBreakdown,
  salesOverview,
  topCustomers,
  topSellers,
  type RangeDays,
} from "@/lib/stats";

const ranges: { days: RangeDays; label: string }[] = [
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
  { days: null, label: "Tất cả" },
];

function Skeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-line/60 motion-reduce:animate-none ${className}`} />;
}

// Trang Thống kê: bộ lọc thời gian dính ở đầu trang, mọi thứ bên dưới (4 ô tóm tắt, theo miền, tỉnh, sản phẩm, khách hàng, bảng chi tiết)
// đều theo khoảng đã chọn. Kỳ đang xem nằm trên địa chỉ trang (?ky=7|30|90|tat-ca; sai thì về 30 ngày), ghi bằng history.replaceState
// như bộ lọc ở /san-pham. Mọi phép tính nằm ở src/lib/stats.ts; component này chỉ ghép các khung.
export default function AdminProductStats() {
  const { isReady, products, orders, users, productViews } = useStore();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rangeDays = rangeFromParam(searchParams.get("ky"));

  function chooseRange(days: RangeDays) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("ky", rangeToParam(days));
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
  }

  if (!isReady) {
    return (
      <div role="status" aria-label="Đang tải thống kê">
        <Skeleton className="h-14" />
        <div className="mt-4 grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-60" />
          ))}
        </div>
        <Skeleton className="mt-6 h-96" />
      </div>
    );
  }

  const overview = salesOverview(orders, rangeDays);
  const inRange = ordersBetween(orders, overview.from, overview.to);
  const stats = productStats(products, inRange, productViews);
  const rangeLabel = ranges.find((range) => range.days === rangeDays)?.label ?? "";

  return (
    <div>
      {/* Bộ lọc thời gian: dính ở đầu trang khi cuộn (từ md; trên điện thoại cuộn theo trang cho đỡ chiếm chỗ), kèm khoảng ngày đang xem và kỳ dùng để so sánh */}
      <div className="z-20 -mx-4 mb-6 md:sticky md:top-0 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div role="group" aria-label="Khoảng thời gian" className="flex gap-1 rounded-full bg-white p-1 shadow-sm">
            {ranges.map((range) => (
              <button
                key={range.label}
                type="button"
                aria-pressed={rangeDays === range.days}
                onClick={() => chooseRange(range.days)}
                className={`inline-flex min-h-9 items-center whitespace-nowrap rounded-full px-3 text-sm transition-colors duration-200 sm:px-4 ${
                  rangeDays === range.days ? "bg-primary-soft font-semibold text-primary" : "text-ink-muted hover:text-ink"
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
          <p className="min-w-0 text-sm text-ink-muted" role="status">
            <span className="font-semibold tabular-nums text-ink">{formatDayRange(overview.from, overview.to)}</span>
            {overview.previous ? (
              <>
                {" "}
                · so với kỳ trước cùng độ dài (<span className="tabular-nums">{formatDayRange(overview.previous.from, overview.previous.to)}</span>)
              </>
            ) : (
              <> · toàn bộ thời gian, không so sánh với kỳ trước</>
            )}
          </p>
        </div>
      </div>

      <AdminStatsKpis overview={overview} days={rangeDays} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <AdminTopSellers
          sellers={topSellers(stats, 10)}
          id="top-products-title"
          title="Sản phẩm bán chạy"
          description={`Top 10 trong ${rangeLabel.toLowerCase()}; đã bán không tính đơn hủy, doanh thu tính đơn hoàn thành`}
          empty="Chưa có lượt mua nào trong khoảng này."
          footer={null}
        />
        <AdminRegionSales rows={regionBreakdown(stats)} />
      </div>

      <AdminProvinceSection sales={provinceSales(products, inRange)} />

      <AdminTopCustomers customers={topCustomers(users, inRange)} />

      <AdminProductStatsTable stats={stats} from={overview.from} to={overview.to} />
    </div>
  );
}
