import { TREND_DAYS, type PeriodChange } from "@/lib/stats";

// Dòng so sánh với kỳ trước, dùng ở các thẻ số liệu và khung Doanh thu. Luôn có chữ (không chỉ dựa vào màu):
// "↑ Tăng 12% so với 30 ngày trước" (xanh) / "↓ Giảm 8% ..." (đỏ). Kỳ trước bằng 0 thì không có phần trăm có nghĩa.
// noun: "doanh thu" / "đơn hàng"; against: phần sau "so với" (mặc định "30 ngày trước"); period: nói về kỳ này khi chưa có gì.
export default function PeriodTrend({
  change,
  noun,
  against = `${TREND_DAYS} ngày trước`,
  period = `${TREND_DAYS} ngày qua`,
}: {
  change: PeriodChange;
  noun: string;
  against?: string;
  period?: string;
}) {
  if (change.kind === "first") return <p className="text-xs font-semibold text-che">Kỳ đầu tiên có {noun}</p>;
  if (change.kind === "none") return <p className="text-xs text-ink-muted">Chưa có {noun} trong {period}</p>;
  if (change.kind === "flat") return <p className="text-xs text-ink-muted">Không đổi so với {against}</p>;
  const up = change.kind === "up";
  return (
    <p className="text-xs">
      <span className={`font-semibold ${up ? "text-che" : "text-sale"}`}>
        <span aria-hidden="true">{up ? "↑" : "↓"} </span>
        {up ? "Tăng" : "Giảm"} {change.percent}%
      </span>{" "}
      <span className="text-ink-muted">so với {against}</span>
    </p>
  );
}
