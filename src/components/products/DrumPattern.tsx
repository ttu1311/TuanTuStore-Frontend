// Họa tiết trang trí đầu trang Sản phẩm: mặt trống đồng vẽ bằng SVG (vòng tròn đồng tâm, hàng tam giác răng cưa, ngôi sao ở giữa),
// rất mờ, đặt ở góc phải và bị cắt bớt. Không phải ảnh, không mang thông tin (aria-hidden).
export default function DrumPattern({ className = "" }: { className?: string }) {
  const center = 200;
  // Một hàng tam giác tỏa ra từ tâm ở bán kính r (n răng, cao h)
  const teeth = (r: number, n: number, h: number) =>
    Array.from({ length: n }, (_, i) => {
      const a0 = (i / n) * 2 * Math.PI;
      const a1 = ((i + 0.5) / n) * 2 * Math.PI;
      const a2 = ((i + 1) / n) * 2 * Math.PI;
      const p = (angle: number, radius: number) => `${(center + Math.cos(angle) * radius).toFixed(1)},${(center + Math.sin(angle) * radius).toFixed(1)}`;
      return `${p(a0, r)} ${p(a1, r + h)} ${p(a2, r)}`;
    });
  // Ngôi sao 14 cánh ở giữa mặt trống
  const star = Array.from({ length: 28 }, (_, i) => {
    const radius = i % 2 === 0 ? 62 : 28;
    const angle = (i / 28) * 2 * Math.PI - Math.PI / 2;
    return `${(center + Math.cos(angle) * radius).toFixed(1)},${(center + Math.sin(angle) * radius).toFixed(1)}`;
  }).join(" ");

  return (
    <svg viewBox="0 0 400 400" fill="none" aria-hidden="true" className={className} stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round">
      <polygon points={star} />
      {[78, 100, 150, 178, 196].map((r) => (
        <circle key={r} cx={center} cy={center} r={r} />
      ))}
      {teeth(104, 36, 14).map((points, i) => (
        <polygon key={`a${i}`} points={points} />
      ))}
      {teeth(154, 48, 16).map((points, i) => (
        <polygon key={`b${i}`} points={points} />
      ))}
      {Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * 2 * Math.PI;
        return <circle key={`c${i}`} cx={center + Math.cos(angle) * 186} cy={center + Math.sin(angle) * 186} r={3} />;
      })}
    </svg>
  );
}
