import PeriodTrend from "@/components/admin/PeriodTrend";
import Sparkline from "@/components/admin/charts/Sparkline";
import Icon, { type IconName } from "@/components/ui/Icon";
import { formatVND } from "@/lib/format";
import type { PeriodChange, RangeDays, SalesOverview } from "@/lib/stats";

type Kpi = {
  label: string;
  icon: IconName;
  tone: string; // ô tròn của icon
  spark: string; // tên biến màu của đường xu hướng
  value: string;
  note: string; // dòng phụ dưới số
  change: PeriodChange | null;
  noun: string;
  series: number[];
};

// 4 ô tóm tắt của trang Thống kê, cùng kiểu 5 thẻ ở Tổng quan: icon trong ô tròn, số to, so sánh với kỳ liền trước cùng độ dài
// (chữ "Tăng / Giảm N%", không chỉ dựa vào màu) và đường xu hướng theo kỳ đang xem. Xem "Tất cả" thì không có kỳ trước để so.
export default function AdminStatsKpis({ overview, days }: { overview: SalesOverview; days: RangeDays }) {
  const { current, changes, series } = overview;
  const kpis: Kpi[] = [
    { label: "Doanh số", icon: "chart", tone: "bg-primary-soft text-primary", spark: "--c-primary", value: formatVND(current.revenue), note: "Mọi đơn trừ đơn đã hủy", change: changes?.revenue ?? null, noun: "doanh số", series: series.revenue },
    { label: "Số đơn", icon: "receipt", tone: "bg-che-soft text-che", spark: "--c-che", value: String(current.orders), note: "Không tính đơn đã hủy", change: changes?.orders ?? null, noun: "đơn hàng", series: series.orders },
    { label: "Sản phẩm đã bán", icon: "box", tone: "bg-brown-soft text-brown", spark: "--c-brown", value: String(current.items), note: "Tổng số lượng trong các đơn", change: changes?.items ?? null, noun: "sản phẩm bán ra", series: series.items },
    { label: "Giá trị trung bình mỗi đơn", icon: "ticket", tone: "bg-gold-soft text-gold-ink", spark: "--c-gold", value: formatVND(current.average), note: "Doanh số ÷ số đơn", change: changes?.average ?? null, noun: "đơn hàng", series: series.average },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => (
        <div key={kpi.label} className="flex flex-col rounded-xl border border-line bg-white p-5">
          <span aria-hidden="true" className={`grid h-11 w-11 place-items-center rounded-full ${kpi.tone}`}>
            <Icon name={kpi.icon} size={22} />
          </span>
          <p className="mt-4 text-sm font-semibold text-ink-muted">{kpi.label}</p>
          <p className="mt-1 text-3xl font-bold leading-tight tabular-nums text-ink">{kpi.value}</p>
          <p className="mt-1 text-sm text-ink-muted">{kpi.note}</p>
          <div className="mt-3 flex-1 border-t border-line pt-3">
            {kpi.change && days !== null ? (
              <PeriodTrend change={kpi.change} noun={kpi.noun} against={`${days} ngày trước`} period={`${days} ngày qua`} />
            ) : (
              <p className="text-xs text-ink-muted">Không so sánh khi xem toàn bộ thời gian: chưa có kỳ trước cùng độ dài.</p>
            )}
          </div>
          <div className="mt-3">
            <Sparkline values={kpi.series} color={kpi.spark} height={36} />
          </div>
        </div>
      ))}
    </div>
  );
}
