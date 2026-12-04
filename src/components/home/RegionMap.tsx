import { MAP_HEIGHT, MAP_WIDTH, coastalIslands, hoangSa, regionPaths, truongSa } from "@/data/vietnamMap";
import { regionKeys } from "@/lib/regions";
import type { Region } from "@/types";

// Bản đồ Việt Nam đã đơn giản hóa, tô theo ba miền, gồm các đảo ven bờ và hai quần đảo Hoàng Sa, Trường Sa
// (dữ liệu và nguồn: src/data/vietnamMap.ts). Viền là nét của chính các hình tô màu nên luôn trùng khít.
// Rê chuột hoặc bấm vào đất, đảo của miền nào thì chọn miền đó; rê ra biển hay vào khe giữa hai miền thì giữ nguyên.
// Chỉ để nhìn và dùng bằng chuột / chạm: nút chọn miền dùng được bằng bàn phím nằm ở RegionJourney.

// Màu đậm cho miền đang chọn, cùng màu nhưng nhạt hơn cho hai miền kia. Đảo và quần đảo theo màu miền của nó.
const fills: Record<Region, { on: string; off: string }> = {
  bac: { on: "fill-che", off: "fill-che/50" },
  trung: { on: "fill-brown", off: "fill-brown/45" },
  nam: { on: "fill-gold", off: "fill-gold/55" },
};

export default function RegionMap({ active, onSelect }: { active: Region; onSelect: (region: Region) => void }) {
  return (
    <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true" className="block h-auto w-full select-none">
      {regionKeys.map((region) => (
        <g
          key={region}
          data-region={region}
          onClick={() => onSelect(region)}
          onPointerEnter={(event) => event.pointerType === "mouse" && onSelect(region)}
          className={`cursor-pointer transition-[fill] duration-300 ${active === region ? fills[region].on : fills[region].off}`}
        >
          <path d={regionPaths[region]} className="stroke-white" strokeWidth={0.8} strokeLinejoin="round" />
          {coastalIslands
            .filter((island) => island.region === region)
            .map((island) => (
              <circle key={island.name} cx={island.x} cy={island.y} r={island.r} />
            ))}
          {/* Hoàng Sa (Đà Nẵng) và Trường Sa (Khánh Hòa) thuộc miền Trung. Hình bầu dục trong suốt: vùng rê chuột của cả cụm */}
          {region === "trung" && (
            <>
              <ellipse cx={305} cy={228} rx={38} ry={30} className="fill-transparent" />
              <ellipse cx={341} cy={435} rx={54} ry={62} className="fill-transparent" />
              {[...hoangSa, ...truongSa].map((dot) => (
                <circle key={`${dot.x} ${dot.y}`} cx={dot.x} cy={dot.y} r={dot.r} />
              ))}
            </>
          )}
        </g>
      ))}
      <g className="pointer-events-none fill-ink" textAnchor="middle">
        <g className="text-[14px] font-bold">
          <text x={308} y={272}>
            Hoàng Sa (Đà Nẵng)
          </text>
          <text x={330} y={522}>
            Trường Sa (Khánh Hòa)
          </text>
        </g>
        <g className="fill-ink-muted text-[13.5px]">
          <text x={58} y={390}>
            Phú Quốc
          </text>
          <text x={146} y={488}>
            Côn Đảo
          </text>
        </g>
      </g>
    </svg>
  );
}
