import type { Region } from "@/types";

// Dải đất hình chữ S cách điệu, tự vẽ (không phải bản đồ địa lý chính xác), chia ba khúc theo màu miền,
// có đường chỉ nối ba điểm dừng và hai quần đảo Hoàng Sa, Trường Sa. Chỉ để nhìn và rê chuột / bấm:
// nút chọn miền dùng được bằng bàn phím nằm ở RegionJourney.
const LAND =
  "M62 62C80 30 120 44 138 26C156 10 178 30 196 44C214 56 244 58 238 82C232 100 200 98 188 118C176 138 148 140 146 160C144 186 176 206 198 232C224 262 248 292 252 330C258 372 262 394 238 418C218 438 188 436 168 456C150 474 138 500 112 502C96 502 104 484 106 470C108 456 80 462 84 442C90 424 122 428 142 412C160 398 196 398 210 376C222 352 210 318 190 290C170 262 140 238 122 212C104 186 96 168 108 150C118 134 100 128 80 126C56 124 34 108 44 90C50 80 56 74 62 62Z";

const bands: { region: Region; y: number; height: number; on: string; off: string }[] = [
  { region: "bac", y: 0, height: 164, on: "fill-che", off: "fill-che/45" },
  { region: "trung", y: 168, height: 220, on: "fill-brown", off: "fill-brown/40" },
  { region: "nam", y: 392, height: 128, on: "fill-gold", off: "fill-gold/55" },
];

const islands = [
  { name: "Hoàng Sa", x: 268, y: 214, dots: [[0, 0], [12, -9], [22, 5], [8, 13], [-9, 8]] },
  { name: "Trường Sa", x: 270, y: 462, dots: [[0, 0], [14, 8], [-8, 14], [24, -6], [8, 26]] },
];

export default function RegionMap({ active, onSelect }: { active: Region; onSelect: (region: Region) => void }) {
  return (
    <svg viewBox="0 0 320 520" aria-hidden="true" className="block h-auto w-full">
      <defs>
        <clipPath id="region-map-land">
          <path d={LAND} />
        </clipPath>
      </defs>
      {/* Bóng lệch như một lớp giấy lót phía sau */}
      <path d={LAND} transform="translate(9 9)" className="fill-none stroke-gold-light" strokeWidth={1.5} />
      <g clipPath="url(#region-map-land)">
        {/* Nền trắng đặc dưới các khúc màu nhạt, để đường viền lót phía sau không hiện xuyên qua */}
        <path d={LAND} className="fill-white" />
        {bands.map((band) => (
          <rect
            key={band.region}
            x={0}
            y={band.y}
            width={320}
            height={band.height}
            onClick={() => onSelect(band.region)}
            onPointerEnter={(event) => event.pointerType === "mouse" && onSelect(band.region)}
            className={`cursor-pointer transition-[fill] duration-500 ${active === band.region ? band.on : band.off}`}
          />
        ))}
      </g>
      {/* Đường hành trình đi qua ba điểm */}
      <path d="M138 80C130 140 140 180 176 232S224 316 222 350S190 412 148 438" className="pointer-events-none fill-none stroke-white" strokeWidth={2.5} strokeDasharray="2 8" strokeLinecap="round" />
      {islands.map((island) => (
        <g key={island.name}>
          {island.dots.map(([dx, dy]) => (
            <circle key={`${dx} ${dy}`} cx={island.x + dx} cy={island.y + dy} r={2.6} className="fill-gold" />
          ))}
          <text x={island.x + 8} y={island.y + 44} textAnchor="middle" className="fill-ink-muted text-[12px]">
            {island.name}
          </text>
        </g>
      ))}
    </svg>
  );
}
