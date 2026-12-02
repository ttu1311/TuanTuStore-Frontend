"use client";

import { useId } from "react";
import { useElementWidth } from "@/components/admin/charts/useElementWidth";

// Đường xu hướng nhỏ (không trục, không số): chỉ để thấy dạng lên xuống của vài ngày gần nhất.
// Số liệu thật nằm ở chữ trong thẻ, nên đường này ẩn với trình đọc màn hình (aria-hidden).
// color: tên biến màu (--c-primary, --c-che…) để đường và vùng tô theo tông của web.
export default function Sparkline({
  values,
  color = "--c-primary",
  height = 40,
}: {
  values: number[];
  color?: string;
  height?: number;
}) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const gradientId = useId();
  const stroke = `rgb(var(${color}))`;
  const pad = 3;
  const max = Math.max(...values);
  const plotW = Math.max(0, width - pad * 2);
  const plotH = height - pad * 2;
  const step = values.length > 1 ? plotW / (values.length - 1) : 0;
  const px = (i: number) => pad + step * i;
  const py = (v: number) => pad + plotH - (max > 0 ? (v / max) * plotH : 0);
  const line = values.map((v, i) => `${i === 0 ? "M" : "L"}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");
  const area = `${line} L${px(values.length - 1).toFixed(1)},${height - pad} L${px(0).toFixed(1)},${height - pad} Z`;
  const last = values.length - 1;

  return (
    <div ref={ref} aria-hidden="true" className="w-full" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} className="block overflow-visible">
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" style={{ stopColor: stroke, stopOpacity: 0.28 }} />
              <stop offset="100%" style={{ stopColor: stroke, stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          {max > 0 ? (
            <>
              <path d={area} fill={`url(#${gradientId})`} />
              <path d={line} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={px(last)} cy={py(values[last])} r={3.5} fill="white" stroke={stroke} strokeWidth={2} />
            </>
          ) : (
            // Chưa có số liệu: đường phẳng nét đứt sát đáy, để biết là 0 chứ không phải thiếu dữ liệu
            <line x1={pad} x2={width - pad} y1={height - pad} y2={height - pad} stroke={stroke} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="4 4" strokeLinecap="round" />
          )}
        </svg>
      )}
    </div>
  );
}
