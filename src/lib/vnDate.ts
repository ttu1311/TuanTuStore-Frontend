// Ngày theo giờ Việt Nam. Dùng chung cho thống kê (src/lib/stats.ts) và nhãn "Mới" (src/lib/products.ts). Không phụ thuộc gì khác.
const DAY_MS = 86_400_000;
const vnDateKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }); // "2026-11-08"

// Ngày (giờ Việt Nam) của một thời điểm ISO, dạng "YYYY-MM-DD"
export function dayKey(iso: string | Date) {
  return vnDateKey.format(typeof iso === "string" ? new Date(iso) : iso);
}

// "2026-11-08" -> số ngày kể từ 1970 (để cộng trừ ngày mà không lệch múi giờ)
export function dayNumber(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / DAY_MS;
}
