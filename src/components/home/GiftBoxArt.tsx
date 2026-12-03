// Hình minh họa tự vẽ: hộp quà mở nắp với ba ô, mỗi miền một món (lá chè, chai mắm, bánh dừa), buộc nơ.
export default function GiftBoxArt() {
  return (
    <svg viewBox="0 0 360 200" aria-hidden="true" className="block h-auto w-full max-w-[24rem]">
      {/* Thân hộp và nơ */}
      <rect x={8} y={44} width={344} height={148} rx={16} className="fill-primary-dark" />
      <path d="M180 44C150 6 112 8 118 28S158 46 180 44C202 46 236 48 242 28S210 6 180 44Z" className="fill-gold-light stroke-gold" strokeWidth={2} />
      <circle cx={180} cy={42} r={9} className="fill-gold" />
      {/* Ba ô */}
      {[
        { x: 22, soft: "fill-che-soft", name: "Bắc", ink: "fill-che" },
        { x: 130, soft: "fill-brown-soft", name: "Trung", ink: "fill-brown" },
        { x: 238, soft: "fill-gold-soft", name: "Nam", ink: "fill-gold-ink" },
      ].map((slot) => (
        <g key={slot.name}>
          <rect x={slot.x} y={60} width={100} height={118} rx={10} className={slot.soft} />
          <text x={slot.x + 50} y={166} textAnchor="middle" className={`${slot.ink} text-[14px] font-bold`}>
            {slot.name}
          </text>
        </g>
      ))}
      {/* Bắc: búp chè */}
      <g className="fill-che">
        <path d="M72 138C46 134 38 112 42 94C62 96 76 112 72 138Z" />
        <path d="M74 138C72 112 86 94 108 90C112 114 98 134 74 138Z" />
        <path d="M73 118C62 104 64 86 73 74C84 86 84 104 73 118Z" opacity={0.75} />
      </g>
      {/* Trung: chai nước mắm */}
      <g>
        <rect x={170} y={74} width={20} height={12} rx={3} className="fill-primary" />
        <path d="M172 86H188V96C198 102 202 108 202 118V138C202 143 198 146 193 146H167C162 146 158 143 158 138V118C158 108 162 102 172 96Z" className="fill-brown" />
        <rect x={158} y={114} width={44} height={18} className="fill-gold-soft" />
        <path d="M168 123q6-7 14 0q-8 7-14 0ZM182 123l8-5v10Z" className="fill-brown" />
      </g>
      {/* Nam: bánh dừa tròn trên lá */}
      <g>
        <path d="M250 128C262 90 308 84 326 100C316 138 276 150 250 128Z" className="fill-che" opacity={0.35} />
        <circle cx={288} cy={112} r={28} className="fill-gold" />
        <circle cx={288} cy={112} r={19} className="fill-none stroke-gold-soft" strokeWidth={2.5} strokeDasharray="3 5" />
        <circle cx={288} cy={112} r={7} className="fill-gold-soft" />
      </g>
    </svg>
  );
}
