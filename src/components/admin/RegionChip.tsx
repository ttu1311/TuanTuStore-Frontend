import type { Region } from "@/types";

// Nhãn miền: chữ màu của miền trên nền nhạt cùng tông (tương phản 5,2:1 trở lên)
const regionChip: Record<Region, { short: string; className: string }> = {
  bac: { short: "Bắc", className: "bg-che-soft text-che" },
  trung: { short: "Trung", className: "bg-brown-soft text-brown" },
  nam: { short: "Nam", className: "bg-gold-soft text-gold-ink" },
};

export default function RegionChip({ region }: { region: Region }) {
  const chip = regionChip[region];
  return <span className={`rounded px-1.5 py-px text-xs font-semibold ${chip.className}`}>{chip.short}</span>;
}
