"use client";

import Link from "next/link";
import { useState } from "react";
import AdminTopCustomers from "@/components/admin/AdminTopCustomers";
import RankedBars, { type BarItem } from "@/components/admin/charts/RankedBars";
import SortableTh from "@/components/admin/SortableTh";
import { table, tableWrap, td } from "@/components/admin/tableStyles";
import ShowMoreButton from "@/components/ui/ShowMoreButton";
import { useStore } from "@/context/StoreContext";
import { formatVND } from "@/lib/format";
import { regionKeys, regions } from "@/lib/regions";
import {
  ordersBetween,
  productStats,
  provinceCoverage,
  provinceSales,
  rangeBounds,
  salesSummary,
  topCustomers,
  type ProductStat,
  type RangeDays,
} from "@/lib/stats";

const ranges: { days: RangeDays; label: string }[] = [
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
  { days: null, label: "Tất cả" },
];

// Bảng "Chi tiết theo sản phẩm" mặc định chỉ hiện ngần này dòng đầu (sau khi đã sắp xếp cả danh sách); phần còn lại mở bằng nút "Xem thêm"
const PRODUCT_ROWS_PREVIEW = 10;

const cardStyle = "rounded-xl border border-line bg-white p-5";
const cardTitle = "font-display text-xl font-semibold text-ink";

// "+12% so với 30 ngày trước" (null khi kỳ trước bằng 0: không có gì để so)
function changeText(now: number, before: number) {
  if (before === 0) return null;
  const percent = Math.round(((now - before) / before) * 100);
  return { percent, up: percent >= 0 };
}

type SortKey = "name" | "sold" | "orderCount" | "revenue" | "views" | "stock";

const columns: { key: SortKey; label: string; numeric: boolean }[] = [
  { key: "name", label: "Sản phẩm", numeric: false },
  { key: "sold", label: "Đã bán", numeric: true },
  { key: "orderCount", label: "Số đơn", numeric: true },
  { key: "revenue", label: "Doanh thu", numeric: true },
  { key: "views", label: "Lượt xem", numeric: true },
  { key: "stock", label: "Tồn kho", numeric: true },
];

function valueOf(stat: ProductStat, key: SortKey) {
  if (key === "name") return stat.product.name;
  if (key === "stock") return stat.product.stock;
  return stat[key];
}

// Trang Thống kê: bộ lọc thời gian ở trên cùng, mọi thứ bên dưới (số liệu, biểu đồ, bảng) đều theo khoảng đã chọn.
// Bảng: lượt mua theo từng sản phẩm; bấm tiêu đề cột để sắp xếp, bấm lại để đảo chiều.
export default function AdminProductStats() {
  const { products, orders, users, productViews } = useStore();
  const [sortKey, setSortKey] = useState<SortKey>("sold");
  const [descending, setDescending] = useState(true);
  const [rangeDays, setRangeDays] = useState<RangeDays>(30);
  // Chỉ là giao diện: không ghi lên URL, không lưu localStorage; đổi cách sắp xếp thì giữ nguyên trạng thái mở / thu
  const [rowsExpanded, setRowsExpanded] = useState(false);

  // Đơn trong khoảng đã chọn, và đơn của kỳ liền trước cùng độ dài (để so sánh tăng/giảm)
  const { from, to } = rangeBounds(orders, rangeDays);
  const inRange = ordersBetween(orders, from, to);
  const summary = salesSummary(inRange);
  const previous = rangeDays === null ? null : salesSummary(ordersBetween(orders, from - rangeDays, from - 1));
  const rangeLabel = ranges.find((range) => range.days === rangeDays)?.label.toLowerCase() ?? "";

  const stats = productStats(products, inRange, productViews);
  const maxSold = Math.max(1, ...stats.map((stat) => stat.sold));
  const sorted = [...stats].sort((a, b) => {
    const x = valueOf(a, sortKey);
    const y = valueOf(b, sortKey);
    const order = typeof x === "string" ? x.localeCompare(String(y), "vi") : x - (y as number);
    // Bằng nhau thì xếp theo tên, để thứ tự luôn ổn định
    return (descending ? -order : order) || a.product.name.localeCompare(b.product.name, "vi");
  });

  const hiddenRows = Math.max(0, sorted.length - PRODUCT_ROWS_PREVIEW);
  const shownRows = rowsExpanded ? sorted : sorted.slice(0, PRODUCT_ROWS_PREVIEW);

  function sortBy(key: SortKey) {
    if (key === sortKey) setDescending(!descending);
    else {
      setSortKey(key);
      setDescending(key !== "name"); // cột số: lớn trước; tên: A → Z
    }
  }

  const totals = stats.reduce(
    (sum, stat) => ({ sold: sum.sold + stat.sold, revenue: sum.revenue + stat.revenue, views: sum.views + stat.views }),
    { sold: 0, revenue: 0, views: 0 }
  );

  // Top 8 sản phẩm bán chạy trong khoảng này (món chưa bán không vẽ)
  const topBars: BarItem[] = [...stats]
    .filter((stat) => stat.sold > 0)
    .sort((a, b) => b.sold - a.sold || b.revenue - a.revenue)
    .slice(0, 8)
    .map((stat) => ({
      id: stat.product.id,
      label: stat.product.name,
      value: stat.sold,
      valueText: String(stat.sold),
      tooltipValue: `${stat.sold} đã bán`,
      details: [`${stat.orderCount} đơn`, `Doanh thu ${formatVND(stat.revenue)}`, `Còn ${stat.product.stock} trong kho`],
    }));

  // Đã bán theo miền, lớn trước
  const regionBars: BarItem[] = regionKeys
    .map((key) => {
      const own = stats.filter((stat) => stat.product.region === key);
      const sold = own.reduce((sum, stat) => sum + stat.sold, 0);
      const revenue = own.reduce((sum, stat) => sum + stat.revenue, 0);
      return {
        id: key,
        label: regions[key].label,
        value: sold,
        valueText: String(sold),
        tooltipValue: `${sold} đã bán`,
        details: [`${own.length} sản phẩm`, `Doanh thu ${formatVND(revenue)}`],
      };
    })
    .sort((a, b) => b.value - a.value);

  // Tỉnh bán chạy: theo tỉnh xuất xứ của sản phẩm, đơn hoàn thành trong khoảng đã chọn, top 10 theo doanh thu
  const sales = provinceSales(products, inRange);
  const coverage = provinceCoverage(sales);
  const provinceBars: BarItem[] = sales.slice(0, 10).map((row) => ({
    id: row.province,
    label: row.province,
    sublabel: row.region ? regions[row.region].label : undefined,
    value: row.revenue,
    valueText: formatVND(row.revenue),
    tooltipValue: `Doanh thu ${formatVND(row.revenue)}`,
    details: [`${row.quantity} đã bán`, `${row.orders} đơn`],
  }));

  // Khách mua nhiều nhất trong khoảng đã chọn (chỉ đơn hoàn thành)
  const customers = topCustomers(users, inRange);

  const kpis = [
    { label: "Doanh số", value: formatVND(summary.revenue), change: previous && changeText(summary.revenue, previous.revenue) },
    { label: "Số đơn", value: String(summary.orders), change: previous && changeText(summary.orders, previous.orders) },
    { label: "Sản phẩm đã bán", value: String(summary.items), change: previous && changeText(summary.items, previous.items) },
    { label: "Giá trị trung bình mỗi đơn", value: formatVND(summary.average), change: null },
  ];

  return (
    <div>
      {/* Bộ lọc thời gian: một hàng, trên mọi biểu đồ */}
      <div role="group" aria-label="Khoảng thời gian" className="mb-6 flex flex-wrap gap-2">
        {ranges.map((range) => (
          <button
            key={range.label}
            type="button"
            aria-pressed={rangeDays === range.days}
            onClick={() => setRangeDays(range.days)}
            className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm transition-colors duration-200 ${
              rangeDays === range.days
                ? "border-primary bg-primary-soft font-semibold text-primary"
                : "border-line bg-white text-ink-muted hover:border-primary hover:text-ink"
            }`}
          >
            {range.label}
          </button>
        ))}
      </div>

      {/* Số liệu chính, kèm tăng/giảm so với kỳ trước cùng độ dài */}
      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className={cardStyle}>
            <p className="text-sm text-ink-muted">{kpi.label}</p>
            <p className="mt-2 text-2xl font-bold text-ink">{kpi.value}</p>
            {kpi.change ? (
              <p className={`mt-1 text-xs font-semibold ${kpi.change.up ? "text-che" : "text-sale"}`}>
                <span aria-hidden="true">{kpi.change.up ? "▲" : "▼"} </span>
                {kpi.change.up ? "Tăng" : "Giảm"} {Math.abs(kpi.change.percent)}%{" "}
                <span className="font-normal text-ink-muted">so với {rangeLabel} trước</span>
              </p>
            ) : (
              <p className="mt-1 text-xs text-ink-muted">{rangeDays === null ? "Toàn bộ thời gian" : `Trong ${rangeLabel} qua`}</p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="top-products-title" className={cardStyle}>
          <h2 id="top-products-title" className={cardTitle}>
            Sản phẩm bán chạy
          </h2>
          <p className="mb-3 mt-1 text-sm text-ink-muted">Số lượng đã bán, không tính đơn hủy</p>
          <RankedBars items={topBars} label="Sản phẩm bán chạy" empty="Chưa có lượt mua nào trong khoảng này." />
        </section>
        <section aria-labelledby="regions-chart-title" className={cardStyle}>
          <h2 id="regions-chart-title" className={cardTitle}>
            Đã bán theo miền
          </h2>
          <p className="mb-3 mt-1 text-sm text-ink-muted">Tổng số lượng đã bán của mỗi miền</p>
          <RankedBars items={regionBars} label="Đã bán theo miền" empty="Chưa có lượt mua nào trong khoảng này." />
        </section>
      </div>

      <section aria-labelledby="provinces-chart-title" className={`${cardStyle} mt-6`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="provinces-chart-title" className={cardTitle}>
            Tỉnh bán chạy
          </h2>
          {sales.length > 0 && (
            <p className="text-sm font-semibold text-ink">
              {coverage.sold}/{coverage.total} tỉnh đã có món bán ra
            </p>
          )}
        </div>
        <p className="mb-3 mt-1 max-w-[52rem] text-sm text-ink-muted">
          Theo tỉnh xuất xứ của sản phẩm (không phải nơi người mua), chỉ tính đơn đã hoàn thành. Doanh thu là tiền hàng (giá lúc mua ×
          số lượng), chưa trừ giảm giá và chưa cộng phí vận chuyển. Top 10 theo doanh thu.
        </p>
        <RankedBars
          items={provinceBars}
          label="Tỉnh bán chạy"
          empty="Chưa có đơn hoàn thành nào trong khoảng này."
          valueRoom="6.5rem"
        />
      </section>

      <AdminTopCustomers customers={customers} />

      <h2 className="mb-2 mt-10 font-display text-xl font-semibold text-ink">Chi tiết theo sản phẩm</h2>
      <p className="mb-4 max-w-[52rem] text-sm text-ink-muted">
        <strong className="font-semibold text-ink">Đã bán</strong> và <strong className="font-semibold text-ink">Số đơn</strong> tính
        mọi đơn trừ đơn đã hủy. <strong className="font-semibold text-ink">Doanh thu</strong> là tiền hàng (giá lúc mua × số lượng)
        trong các đơn đã hoàn thành, chưa trừ giảm giá và chưa cộng phí vận chuyển, nên có thể khác ô doanh thu ở trang Tổng quan.{" "}
        <strong className="font-semibold text-ink">Lượt xem</strong> đếm trên trình duyệt này, cho toàn bộ thời gian (lượt xem chưa lưu
        ngày, nên không theo bộ lọc; cần backend để đếm chung mọi khách).
      </p>

      <div className={tableWrap}>
        <table className={`${table} min-w-[760px]`}>
          <thead>
            <tr>
              {columns.map((column) => (
                <SortableTh
                  key={column.key}
                  label={column.label}
                  numeric={column.numeric}
                  active={column.key === sortKey}
                  descending={descending}
                  onSort={() => sortBy(column.key)}
                />
              ))}
            </tr>
          </thead>
          <tbody id="product-stats-rows">
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className={`${td} py-10 text-center text-ink-muted`}>
                  Chưa có sản phẩm nào.
                </td>
              </tr>
            ) : (
              shownRows.map((stat) => (
                <tr key={stat.product.id} className="group">
                  <td className={td}>
                    <Link href={`/admin/san-pham/${stat.product.id}/sua`} className="font-medium transition-colors duration-200 hover:text-primary">
                      {stat.product.name}
                    </Link>
                  </td>
                  <td className={`${td} text-right`}>
                    {/* Thanh nhỏ: so sánh lượt mua giữa các sản phẩm */}
                    <span className="flex items-center justify-end gap-2">
                      <span className="hidden h-2 w-24 overflow-hidden rounded-full bg-surface sm:block" aria-hidden="true">
                        <span className="block h-full rounded-full bg-primary" style={{ width: `${(stat.sold / maxSold) * 100}%` }} />
                      </span>
                      <span className="w-10 font-semibold tabular-nums">{stat.sold}</span>
                    </span>
                  </td>
                  <td className={`${td} text-right tabular-nums`}>{stat.orderCount}</td>
                  <td className={`${td} whitespace-nowrap text-right tabular-nums`}>{formatVND(stat.revenue)}</td>
                  <td className={`${td} text-right tabular-nums`}>{stat.views}</td>
                  <td className={`${td} text-right tabular-nums ${stat.product.stock <= 0 ? "font-semibold text-sale" : ""}`}>
                    {stat.product.stock <= 0 ? "Hết" : stat.product.stock}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {sorted.length > 0 && (
            <tfoot>
              <tr>
                <td className={`${td} border-t border-line font-semibold`}>{hiddenRows > 0 && !rowsExpanded ? `Tổng cộng (cả ${sorted.length} sản phẩm)` : "Tổng cộng"}</td>
                <td className={`${td} border-t border-line text-right font-semibold tabular-nums`}>{totals.sold}</td>
                <td className={`${td} border-t border-line`} />
                <td className={`${td} whitespace-nowrap border-t border-line text-right font-semibold tabular-nums`}>
                  {formatVND(totals.revenue)}
                </td>
                <td className={`${td} border-t border-line text-right font-semibold tabular-nums`}>{totals.views}</td>
                <td className={`${td} border-t border-line`} />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {hiddenRows > 0 && (
        <div className="mt-2">
          <ShowMoreButton
            expanded={rowsExpanded}
            onToggle={() => setRowsExpanded(!rowsExpanded)}
            controls="product-stats-rows"
            moreLabel={`Xem thêm ${hiddenRows} sản phẩm`}
          />
        </div>
      )}
    </div>
  );
}
