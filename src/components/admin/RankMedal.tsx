// Hạng trong danh sách xếp hạng: hạng 1–3 là huy chương vàng / bạc / đồng (nền chuyển màu, chữ số đậm màu tối, tương phản ≥ 4,5:1,
// nên có chữ số chứ không chỉ dựa vào màu); các hạng sau là ô tròn xám nhạt.
const medal = [
  "bg-gradient-to-br from-[#F2D27A] to-[#D9A532] text-[#4A3000]", // vàng
  "bg-gradient-to-br from-[#EFEDEB] to-[#B5AFAA] text-ink", // bạc
  "bg-gradient-to-br from-[#E9C19A] to-[#CD8F5A] text-[#3B1D07]", // đồng
];

export default function RankMedal({ rank }: { rank: number }) {
  const top = rank >= 1 && rank <= 3;
  return (
    <span
      className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold tabular-nums ${
        top ? `${medal[rank - 1]} shadow-sm` : "bg-surface text-ink-muted"
      }`}
    >
      <span className="sr-only">Hạng </span>
      {rank}
    </span>
  );
}
