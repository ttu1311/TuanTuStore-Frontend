"use client";

import { useId, useState } from "react";
import { BASELINE, GRID, compactVND, niceTicks } from "@/components/admin/charts/chartTheme";
import { useElementWidth } from "@/components/admin/charts/useElementWidth";
import { formatVND } from "@/lib/format";
import type { RevenuePoint } from "@/lib/stats";

const HEIGHT = 280;
const PAD = { top: 28, right: 8, bottom: 30, left: 52 };

// Đường dẫn của một cột bo hai góc trên (SVG <rect> chỉ bo được cả bốn góc)
function barPath(x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h);
  return `M${x},${y + h} V${y + radius} Q${x},${y} ${x + radius},${y} H${x + w - radius} Q${x + w},${y} ${x + w},${y + radius} V${y + h} Z`;
}

// "Doanh thu": mỗi kỳ (ngày / tuần / quý / năm) một cột chuyển màu nghệ → đất nung; cột của kỳ hiện tại (bên phải cùng) đậm hơn.
// Rê chuột, chạm hoặc dùng phím ← → để xem từng kỳ: cột đó nổi lên, các cột khác mờ đi, chú thích hiện ngày, doanh thu, số đơn.
// previous (nếu có): doanh thu của khoảng liền trước, vẽ nét đứt mờ phía sau các cột. Kỳ không có doanh thu có vạch rất mờ sát trục.
export default function RevenueBarChart({
  points,
  previous = null,
  label,
}: {
  points: RevenuePoint[];
  previous?: RevenuePoint[] | null;
  label: string;
}) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const gradientId = useId().replace(/:/g, "");

  const max = Math.max(0, ...points.map((point) => point.value), ...(previous ?? []).map((point) => point.value));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1];
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const slot = points.length > 0 ? plotW / points.length : 0;
  const barW = Math.max(2, Math.min(48, slot * 0.7));
  const cx = (i: number) => PAD.left + slot * (i + 0.5);
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH;
  const lastIndex = points.length - 1;
  const ownMax = Math.max(0, ...points.map((point) => point.value));
  const peak = ownMax > 0 ? points.findIndex((point) => point.value === ownMax) : -1;
  // Nhãn dưới trục: đủ chỗ thì ghi hết, không thì cách đều, đếm lùi từ kỳ mới nhất (kỳ mới nhất luôn có nhãn, không đè nhau).
  // Màn hình hẹp chừa nhiều chỗ hơn cho mỗi nhãn.
  const labelRoom = width < 520 ? 56 : 44;
  const labelEvery = Math.max(1, Math.ceil(points.length / Math.max(1, Math.floor(plotW / labelRoom))));

  function pick(clientX: number, target: Element) {
    const box = target.getBoundingClientRect();
    const i = Math.floor((clientX - box.left - PAD.left) / Math.max(1, slot));
    setActive(i >= 0 && i < points.length ? i : null);
  }

  function handleKey(event: React.KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    setActive((current) => Math.min(points.length - 1, Math.max(0, (current ?? (step > 0 ? -1 : points.length)) + step)));
  }

  const shown = active === null ? null : points[active];
  const shownPrevious = active === null || !previous ? null : previous[active];
  const total = points.reduce((sum, point) => sum + point.value, 0);
  // Chú thích nằm cạnh cột đang xem (bên phải, hết chỗ thì bên trái) để không che chính cột đó
  const TIP_W = 176;
  const tipLeft =
    active === null
      ? 0
      : cx(active) + barW / 2 + 10 + TIP_W <= width
        ? cx(active) + barW / 2 + 10
        : Math.max(0, cx(active) - barW / 2 - 10 - TIP_W);
  const tipTop = shown ? Math.min(Math.max(0, y(shown.value) - 24), HEIGHT - 130) : 0;
  const previousLine =
    previous && previous.length === points.length
      ? previous.map((point, i) => `${i === 0 ? "M" : "L"}${cx(i).toFixed(1)},${y(point.value).toFixed(1)}`).join(" ")
      : null;

  return (
    <div ref={ref} className="relative">
      {width > 0 && (
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`Doanh thu ${label}, tổng ${formatVND(total)}${peak >= 0 ? `, cao nhất ${formatVND(ownMax)} (${points[peak].longLabel})` : ""}. Dùng phím mũi tên để xem từng kỳ.`}
          tabIndex={0}
          onPointerMove={(event) => pick(event.clientX, event.currentTarget)}
          onPointerDown={(event) => pick(event.clientX, event.currentTarget)}
          onPointerLeave={() => setActive(null)}
          onKeyDown={handleKey}
          onBlur={() => setActive(null)}
          className="block touch-pan-y rounded-md focus:outline-none focus-visible:ring-[3px] focus-visible:ring-primary-soft"
        >
          <defs>
            {/* Cột thường: nghệ (trên) → đất nung (dưới). Cột kỳ hiện tại: đất nung → đất nung đậm, nên nổi hơn */}
            <linearGradient id={`${gradientId}-bar`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" style={{ stopColor: "rgb(var(--c-gold-light))" }} />
              <stop offset="100%" style={{ stopColor: "rgb(var(--c-primary))" }} />
            </linearGradient>
            <linearGradient id={`${gradientId}-now`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" style={{ stopColor: "rgb(var(--c-primary))" }} />
              <stop offset="100%" style={{ stopColor: "rgb(var(--c-primary-dark))" }} />
            </linearGradient>
          </defs>

          {/* Lưới ngang và số trên trục dọc */}
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={PAD.left + plotW} y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? BASELINE : GRID} strokeWidth={1} />
              <text x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" fontSize={11} className="fill-ink-muted tabular-nums">
                {compactVND(tick)}
              </text>
            </g>
          ))}

          {/* Dải nền của kỳ đang xem */}
          {active !== null && (
            <rect x={PAD.left + slot * active} y={PAD.top} width={slot} height={plotH} rx={4} style={{ fill: "rgb(var(--c-primary-soft))" }} />
          )}

          {/* Kỳ trước: nét đứt mờ, nằm sau các cột */}
          {previousLine && (
            <path
              d={previousLine}
              fill="none"
              stroke="rgb(var(--c-ink-muted))"
              strokeOpacity={0.55}
              strokeWidth={1.75}
              strokeDasharray="5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Cột: mọc lên từ trục khi mở trang; cột đang xem nổi lên, các cột khác mờ đi */}
          {points.map((point, i) => {
            const dim = active !== null && active !== i;
            if (point.value <= 0) {
              // Không có doanh thu: vạch rất mờ sát trục, để biết là 0 chứ không phải thiếu dữ liệu
              return (
                <rect
                  key={point.key}
                  x={cx(i) - barW / 2}
                  y={y(0) - 2}
                  width={barW}
                  height={2}
                  rx={1}
                  style={{ fill: "rgb(var(--c-ink-muted))" }}
                  fillOpacity={dim ? 0.1 : 0.22}
                />
              );
            }
            return (
              <path
                key={point.key}
                d={barPath(cx(i) - barW / 2, y(point.value), barW, Math.max(1, y(0) - y(point.value)), 5)}
                fill={`url(#${gradientId}-${i === lastIndex ? "now" : "bar"})`}
                fillOpacity={dim ? 0.35 : i === lastIndex || active === i ? 1 : 0.88}
                className="animate-bar-grow motion-reduce:animate-none"
                style={{ transformBox: "fill-box", transformOrigin: "50% 100%", animationDelay: `${Math.min(i, 40) * 14}ms`, transition: "fill-opacity 150ms" }}
              />
            );
          })}

          {/* Nhãn kỳ dưới trục ngang */}
          {points.map((point, i) =>
            (points.length - 1 - i) % labelEvery === 0 ? (
              <text
                key={point.key}
                x={cx(i)}
                y={HEIGHT - 8}
                textAnchor="middle"
                fontSize={11}
                className={active === i ? "fill-ink font-semibold" : "fill-ink-muted"}
              >
                {point.label}
              </text>
            ) : null
          )}

          {/* Kỳ cao nhất: số ngay trên cột (ẩn khi đang xem chú thích để khỏi đè lên nhau) */}
          {peak >= 0 && active === null && (
            <text
              x={Math.min(Math.max(cx(peak), PAD.left + 24), PAD.left + plotW - 24)}
              y={y(ownMax) - 8}
              textAnchor="middle"
              fontSize={12}
              fontWeight={600}
              className="fill-ink"
            >
              {compactVND(ownMax)}
            </text>
          )}
        </svg>
      )}

      {shown && active !== null && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 w-44 rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm shadow-card"
          style={{ left: tipLeft, top: tipTop }}
        >
          <p className="whitespace-nowrap text-xs font-semibold text-ink-muted">{shown.longLabel}</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-primary-dark">{formatVND(shown.value)}</p>
          <p className="text-ink-muted">{shown.orders} đơn</p>
          {shownPrevious && (
            <p className="mt-1 border-t border-line pt-1 text-xs text-ink-muted">
              Kỳ trước: <span className="font-semibold tabular-nums text-ink">{formatVND(shownPrevious.value)}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
