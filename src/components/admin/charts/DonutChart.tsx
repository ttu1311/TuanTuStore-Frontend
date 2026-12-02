"use client";

export type DonutSegment = {
  id: string;
  label: string;
  value: number;
  color: string; // màu CSS đầy đủ, ví dụ "rgb(var(--c-che))"
};

const STROKE = 20;
const STROKE_ACTIVE = 26;
const GAP = 3; // khe giữa các phần (px dọc theo vòng)

// Biểu đồ vòng (donut) vẽ tay bằng SVG. Mỗi phần là một cung; phần đang chọn (active) dày hơn, các phần khác mờ đi.
// Giữa vòng: chữ do `center` quyết định (tổng số, hoặc số của phần đang chọn).
// Các phần chỉ để rê chuột / bấm (aria-hidden); người dùng bàn phím và trình đọc màn hình đi qua danh sách chú thích bên cạnh.
// Không có phần nào > 0 thì vẽ vòng xám.
export default function DonutChart({
  segments,
  active,
  onActive,
  onSelect,
  center,
  size = 176,
}: {
  segments: DonutSegment[];
  active: string | null;
  onActive: (id: string | null) => void;
  onSelect?: (id: string) => void;
  center: React.ReactNode;
  size?: number;
}) {
  const radius = (size - STROKE_ACTIVE) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const visible = segments.filter((segment) => segment.value > 0);
  const gap = visible.length > 1 ? GAP : 0;

  // Mỗi cung bắt đầu ngay sau cung trước: start = tổng độ dài các cung đứng trước
  const lengths = visible.map((segment) => (segment.value / total) * circumference);
  const arcs = visible.map((segment, index) => ({
    segment,
    dash: Math.max(0, lengths[index] - gap),
    start: lengths.slice(0, index).reduce((sum, length) => sum + length, 0),
  }));

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={STROKE} style={{ stroke: "rgb(var(--c-line))" }} />
        {arcs.map(({ segment, dash, start }) => (
          <circle
            key={segment.id}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={active === segment.id ? STROKE_ACTIVE : STROKE}
            strokeDasharray={`${dash} ${circumference - dash}`}
            strokeDashoffset={-start}
            style={{
              stroke: segment.color,
              opacity: active === null || active === segment.id ? 1 : 0.35,
              transition: "stroke-width 150ms, opacity 150ms",
              cursor: onSelect ? "pointer" : undefined,
            }}
            onPointerEnter={() => onActive(segment.id)}
            onPointerLeave={() => onActive(null)}
            onClick={onSelect ? () => onSelect(segment.id) : undefined}
          />
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">{center}</div>
    </div>
  );
}
