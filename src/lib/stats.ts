// Số liệu cho trang Admin (Tổng quan và Thống kê sản phẩm). Mọi con số đếm từ dữ liệu trong localStorage.
import { provinces, provincesByRegion } from "@/data/provinces";
import { isKnownProvince } from "@/lib/address";
import { INITIAL_STOCK, LOW_STOCK } from "@/lib/cart";
import { adminOrderStatuses } from "@/lib/orders";
import { productProvince } from "@/lib/products";
import { regionKeys } from "@/lib/regions";
import type { Order, OrderStatus, Product, Region, User } from "@/types";

export type ProductStat = {
  product: Product;
  sold: number; // số lượng đã đặt, không tính đơn đã hủy
  orderCount: number; // số đơn (không hủy) có sản phẩm này
  revenue: number; // tiền hàng của sản phẩm trong các đơn ĐÃ HOÀN THÀNH (giá lúc mua × số lượng)
  views: number; // số lần trang chi tiết được mở (trên trình duyệt này)
};

export function productStats(products: Product[], orders: Order[], views: Record<string, number>): ProductStat[] {
  return products.map((product) => {
    let sold = 0;
    let orderCount = 0;
    let revenue = 0;
    for (const order of orders) {
      if (order.status === "CANCELLED") continue;
      const lines = order.items.filter((item) => item.productId === product.id);
      if (lines.length === 0) continue;
      orderCount += 1;
      for (const line of lines) {
        sold += line.quantity;
        if (order.status === "COMPLETED") revenue += line.price * line.quantity;
      }
    }
    return { product, sold, orderCount, revenue, views: views[product.id] ?? 0 };
  });
}

// Số đơn theo từng trạng thái (cả "Đã hủy"), theo thứ tự của adminOrderStatuses
export function ordersByStatus(orders: Order[]) {
  const counts = Object.fromEntries(adminOrderStatuses.map((status) => [status, 0])) as Record<OrderStatus, number>;
  for (const order of orders) counts[order.status] += 1;
  return counts;
}

// Bán chạy nhất: chỉ món đã có lượt mua (không tính đơn hủy), nhiều nhất trước; bằng nhau thì doanh thu cao hơn, rồi theo tên
export function topSellers(stats: ProductStat[], count = 5) {
  return stats
    .filter((stat) => stat.sold > 0)
    .sort((a, b) => b.sold - a.sold || b.revenue - a.revenue || a.product.name.localeCompare(b.product.name, "vi"))
    .slice(0, count);
}

export type StatusShare = {
  status: OrderStatus;
  count: number;
  share: number; // 0–1: count / tổng số đơn (0 khi chưa có đơn nào)
};

// Số đơn và tỷ lệ của từng trạng thái (cả "Đã hủy"), theo thứ tự của adminOrderStatuses, kể cả trạng thái có 0 đơn
export function statusShares(orders: Order[]): { total: number; rows: StatusShare[] } {
  const counts = ordersByStatus(orders);
  const total = orders.length;
  return {
    total,
    rows: adminOrderStatuses.map((status) => ({ status, count: counts[status], share: total > 0 ? counts[status] / total : 0 })),
  };
}

// Giá trị hàng đang tồn của một món = số còn trong kho × giá bán hiện tại (vốn bị "đọng" ở món đó, tính theo giá bán)
export function stockValue(product: Product) {
  return product.stock * product.price;
}

// 10 sản phẩm tồn kho nhiều nhất. Bằng nhau thì món có giá trị tồn cao hơn lên trước (đọng nhiều tiền hơn), rồi theo tên.
export function topStock(stats: ProductStat[], count = 10) {
  return [...stats]
    .filter((stat) => stat.product.stock > 0)
    .sort(
      (a, b) =>
        b.product.stock - a.product.stock ||
        stockValue(b.product) - stockValue(a.product) ||
        a.product.name.localeCompare(b.product.name, "vi")
    )
    .slice(0, count);
}

export type StockRow = ProductStat & {
  stockValue: number; // còn trong kho × giá bán
  soldShare: number; // 0–1: đã bán / (đã bán + còn trong kho)
  lastSoldAt: string | null; // ngày của đơn (không hủy) gần nhất có món này; null = chưa bán được
};

export type StockReport = {
  rows: StockRow[]; // topStock, kèm các số liệu thêm
  productCount: number; // số món đang bán (kể cả món hết hàng)
  totalUnits: number; // tổng số sản phẩm còn trong kho
  totalValue: number; // tổng giá trị hàng tồn
  unsoldCount: number; // số món chưa bán được cái nào
  unsoldTopCount: number; // số món trong `rows` (tồn nhiều nhất) mà chưa có lượt bán nào: món nên kích cầu
  scale: number; // mốc chung cho độ dài mọi thanh: tối đa của (INITIAL_STOCK, tồn + đã bán của món lớn nhất)
  uniform: boolean; // mọi món cùng số tồn và chưa có lượt bán nào (xếp hạng không có gì để so sánh)
};

// Số liệu cho khối "Tồn kho nhiều nhất" ở trang Tổng quan
export function stockReport(stats: ProductStat[], orders: Order[], count = 10): StockReport {
  const lastSold = new Map<string, string>();
  for (const order of orders) {
    if (order.status === "CANCELLED") continue;
    for (const item of order.items) {
      const known = lastSold.get(item.productId);
      if (!known || order.createdAt > known) lastSold.set(item.productId, order.createdAt);
    }
  }

  const rows = topStock(stats, count).map((stat) => ({
    ...stat,
    stockValue: stockValue(stat.product),
    soldShare: stat.sold > 0 ? stat.sold / (stat.sold + stat.product.stock) : 0,
    lastSoldAt: lastSold.get(stat.product.id) ?? null,
  }));

  const firstStock = stats[0]?.product.stock ?? 0;
  return {
    rows,
    productCount: stats.length,
    totalUnits: stats.reduce((sum, stat) => sum + Math.max(0, stat.product.stock), 0),
    totalValue: stats.reduce((sum, stat) => sum + Math.max(0, stockValue(stat.product)), 0),
    unsoldCount: stats.filter((stat) => stat.sold === 0).length,
    unsoldTopCount: rows.filter((row) => row.sold === 0).length,
    scale: Math.max(INITIAL_STOCK, ...rows.map((row) => row.product.stock + row.sold)),
    uniform: firstStock > 0 && stats.every((stat) => stat.sold === 0 && stat.product.stock === firstStock),
  };
}

// Sản phẩm sắp hết hàng: còn từ 1 đến LOW_STOCK (món đã hết nằm ở soldOutProducts), ít nhất lên đầu
export function lowStockProducts(products: Product[]) {
  return products
    .filter((product) => product.stock > 0 && product.stock <= LOW_STOCK)
    .sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name, "vi"));
}

// Sản phẩm đã hết hàng (stock <= 0), xếp theo tên tiếng Việt
export function soldOutProducts(products: Product[]) {
  return products.filter((product) => product.stock <= 0).sort((a, b) => a.name.localeCompare(b.name, "vi"));
}

// ---------- Tỉnh bán chạy (trang Thống kê) ----------

// Món đã bị xóa khỏi cửa hàng: đơn chỉ lưu tên và giá, không lưu xuất xứ, nên không biết tỉnh
export const UNKNOWN_PROVINCE = "Không rõ xuất xứ";

export type ProvinceSale = {
  province: string; // tỉnh xuất xứ của sản phẩm (tên sau sáp nhập), hoặc UNKNOWN_PROVINCE
  region: Region | null; // miền của sản phẩm thuộc tỉnh này (null với UNKNOWN_PROVINCE)
  revenue: number; // tiền hàng: giá lúc mua × số lượng (không tính phí vận chuyển, giảm giá của đơn)
  quantity: number; // số lượng đã bán
  orders: number; // số đơn có ít nhất một món của tỉnh này
};

// Bán theo TỈNH XUẤT XỨ của sản phẩm (không phải tỉnh của người mua), chỉ đơn ĐÃ HOÀN THÀNH.
// orders: đã lọc theo khoảng thời gian ở trang. Xếp doanh thu giảm dần, bằng nhau thì số lượng, rồi tên.
export function provinceSales(products: Product[], orders: Order[]): ProvinceSale[] {
  const byId = new Map(products.map((product) => [product.id, product]));
  const rows = new Map<string, ProvinceSale & { codes: Set<string> }>();
  for (const order of orders) {
    if (order.status !== "COMPLETED") continue;
    for (const item of order.items) {
      const product = byId.get(item.productId);
      const province = product ? productProvince(product) : UNKNOWN_PROVINCE;
      const row = rows.get(province) ?? { province, region: product?.region ?? null, revenue: 0, quantity: 0, orders: 0, codes: new Set<string>() };
      row.revenue += item.price * item.quantity;
      row.quantity += item.quantity;
      row.codes.add(order.code);
      rows.set(province, row);
    }
  }
  return Array.from(rows.values(), ({ codes, ...row }) => ({ ...row, orders: codes.size })).sort(
    (a, b) => b.revenue - a.revenue || b.quantity - a.quantity || a.province.localeCompare(b.province, "vi")
  );
}

// "X/34 tỉnh đã có món bán ra": chỉ đếm các tỉnh trong danh sách 34 tỉnh (không tính "Không rõ xuất xứ")
export function provinceCoverage(sales: ProvinceSale[]) {
  return { sold: sales.filter((row) => row.quantity > 0 && isKnownProvince(row.province)).length, total: provinces.length };
}

// ---------- Theo thời gian (trang Thống kê) ----------

const DAY_MS = 86_400_000;
const vnDateKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }); // "2026-11-08"

// Ngày (giờ Việt Nam) của một thời điểm ISO, dạng "YYYY-MM-DD"
export function dayKey(iso: string | Date) {
  return vnDateKey.format(typeof iso === "string" ? new Date(iso) : iso);
}

// "2026-11-08" -> số ngày kể từ 1970 (để cộng trừ ngày mà không lệch múi giờ)
function dayNumber(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / DAY_MS;
}

function keyFromNumber(n: number) {
  return new Date(n * DAY_MS).toISOString().slice(0, 10);
}

// "2026-11-08" -> "08/11"
export function shortDay(key: string) {
  return `${key.slice(8, 10)}/${key.slice(5, 7)}`;
}

// "Hôm nay", "Hôm qua", "12 ngày trước" (đếm theo ngày giờ Việt Nam)
export function daysAgoLabel(iso: string, now = new Date()) {
  const days = Math.max(0, dayNumber(dayKey(now)) - dayNumber(dayKey(iso)));
  if (days === 0) return "Hôm nay";
  if (days === 1) return "Hôm qua";
  return `${days} ngày trước`;
}

export type RangeDays = 7 | 30 | 90 | null; // null = tất cả

// Khoảng ngày [from, to] (tính cả hai đầu) của bộ lọc. "Tất cả": từ đơn đầu tiên tới hôm nay.
export function rangeBounds(orders: Order[], days: RangeDays, now = new Date()) {
  const to = dayNumber(dayKey(now));
  if (days !== null) return { from: to - days + 1, to };
  const first = orders.reduce((min, order) => Math.min(min, dayNumber(dayKey(order.createdAt))), to);
  return { from: first, to };
}

// Đơn đặt trong khoảng [from, to]
export function ordersBetween(orders: Order[], from: number, to: number) {
  return orders.filter((order) => {
    const n = dayNumber(dayKey(order.createdAt));
    return n >= from && n <= to;
  });
}

// Số liệu chính của một nhóm đơn (đơn đã hủy không tính)
export function salesSummary(orders: Order[]) {
  const live = orders.filter((order) => order.status !== "CANCELLED");
  const revenue = live.reduce((sum, order) => sum + order.total, 0);
  const items = live.reduce((sum, order) => sum + order.items.reduce((s, item) => s + item.quantity, 0), 0);
  return { revenue, orders: live.length, items, average: live.length > 0 ? Math.round(revenue / live.length) : 0 };
}

// ---------- Doanh thu theo ngày / tuần / quý / năm (trang Tổng quan) ----------

export type RevenueUnit = "day" | "week" | "quarter" | "year";

export type RevenuePoint = {
  key: string; // ngày "2026-11-08", thứ Hai đầu tuần "2026-11-02", quý "2026-Q4", năm "2026"
  label: string; // nhãn ngắn dưới trục: "08/11", "02/11", "Q4/26", "2026"
  longLabel: string; // trong chú thích và bảng: "08/11/2026", "02/11–08/11/2026", "Quý 4/2026", "Năm 2026"
  value: number; // doanh thu: tổng tiền (khách trả) của các đơn ĐÃ HOÀN THÀNH đặt trong kỳ này
  orders: number; // số đơn hoàn thành
};

// Số kỳ hiển thị của mỗi đơn vị (năm: từ năm có đơn đầu tiên tới nay)
export const revenueWindow: Record<Exclude<RevenueUnit, "year">, number> = { day: 30, week: 12, quarter: 8 };

// Thứ Hai của tuần chứa ngày n (ngày 0 = 01/01/1970 là thứ Năm)
function mondayOf(n: number) {
  return n - ((((n + 3) % 7) + 7) % 7);
}

function yearOf(key: string) {
  return Number(key.slice(0, 4));
}

function quarterOf(key: string) {
  return Math.floor((Number(key.slice(5, 7)) - 1) / 3) + 1;
}

// Kỳ (của đơn vị unit) chứa ngày "YYYY-MM-DD"
function bucketKey(unit: RevenueUnit, key: string) {
  if (unit === "day") return key;
  if (unit === "week") return keyFromNumber(mondayOf(dayNumber(key)));
  if (unit === "quarter") return `${yearOf(key)}-Q${quarterOf(key)}`;
  return String(yearOf(key));
}

// Doanh thu theo kỳ, kỳ cũ nhất bên trái, kỳ hiện tại bên phải (kỳ không có đơn = 0).
// back = số "cửa sổ" lùi về trước: 0 là hiện tại, 1 là khoảng liền trước có cùng số kỳ (30 ngày, 12 tuần, 8 quý) để vẽ đường "Kỳ trước".
// Đơn vị "year" không có kỳ trước cùng độ dài (số năm hiển thị thay đổi theo dữ liệu), nên với "year" back bị bỏ qua.
export function revenueSeries(orders: Order[], unit: RevenueUnit, now = new Date(), back = 0): RevenuePoint[] {
  let todayKey = dayKey(now);
  if (back > 0) {
    if (unit === "day") todayKey = keyFromNumber(dayNumber(todayKey) - back * revenueWindow.day);
    else if (unit === "week") todayKey = keyFromNumber(dayNumber(todayKey) - back * revenueWindow.week * 7);
    else if (unit === "quarter") todayKey = `${yearOf(todayKey) - back * (revenueWindow.quarter / 4)}${todayKey.slice(4)}`;
  }
  const today = dayNumber(todayKey);
  const points: RevenuePoint[] = [];

  if (unit === "day") {
    for (let n = today - revenueWindow.day + 1; n <= today; n++) {
      const key = keyFromNumber(n);
      points.push({ key, label: shortDay(key), longLabel: `${shortDay(key)}/${key.slice(0, 4)}`, value: 0, orders: 0 });
    }
  } else if (unit === "week") {
    const thisMonday = mondayOf(today);
    for (let i = revenueWindow.week - 1; i >= 0; i--) {
      const start = keyFromNumber(thisMonday - i * 7);
      const end = keyFromNumber(thisMonday - i * 7 + 6);
      points.push({ key: start, label: shortDay(start), longLabel: `Tuần ${shortDay(start)}–${shortDay(end)}/${end.slice(0, 4)}`, value: 0, orders: 0 });
    }
  } else if (unit === "quarter") {
    let year = yearOf(todayKey);
    let quarter = quarterOf(todayKey);
    for (let i = 0; i < revenueWindow.quarter; i++) {
      points.unshift({ key: `${year}-Q${quarter}`, label: `Q${quarter}/${String(year).slice(2)}`, longLabel: `Quý ${quarter}/${year}`, value: 0, orders: 0 });
      quarter -= 1;
      if (quarter === 0) {
        quarter = 4;
        year -= 1;
      }
    }
  } else {
    const thisYear = yearOf(todayKey);
    const firstYear = orders.reduce((min, order) => Math.min(min, yearOf(dayKey(order.createdAt))), thisYear);
    for (let year = firstYear; year <= thisYear; year++) {
      points.push({ key: String(year), label: String(year), longLabel: `Năm ${year}`, value: 0, orders: 0 });
    }
  }

  const byKey = new Map(points.map((point) => [point.key, point]));
  for (const order of orders) {
    if (order.status !== "COMPLETED") continue;
    const point = byKey.get(bucketKey(unit, dayKey(order.createdAt)));
    if (!point) continue; // ngoài khoảng đang xem
    point.value += order.total;
    point.orders += 1;
  }
  return points;
}

// ---------- Khách hàng mua nhiều (trang Thống kê và trang Người dùng) ----------

export type CustomerStat = {
  user: User;
  orders: number; // số đơn ĐÃ HOÀN THÀNH
  items: number; // số sản phẩm (tổng số lượng) trong các đơn đó
  spent: number; // tổng chi tiêu = tổng `total` của các đơn đó (giống cách tính doanh thu)
  lastOrderAt: string | null; // ngày của đơn hoàn thành gần nhất; null = chưa có đơn nào
};

// Mỗi tài khoản một dòng (kể cả tài khoản chưa mua gì). Chỉ tính đơn COMPLETED.
// Bỏ qua đơn không có userId (khách vãng lai cũ) và đơn của tài khoản đã bị xóa (không còn trong `users`).
// orders: để tính theo khoảng thời gian thì truyền đơn đã lọc (ordersBetween), còn không thì truyền tất cả.
export function customerStats(users: User[], orders: Order[]): CustomerStat[] {
  const rows = new Map<string, CustomerStat>(
    users.map((user) => [user.id, { user, orders: 0, items: 0, spent: 0, lastOrderAt: null }])
  );
  for (const order of orders) {
    if (order.status !== "COMPLETED" || !order.userId) continue;
    const row = rows.get(order.userId);
    if (!row) continue;
    row.orders += 1;
    row.items += order.items.reduce((sum, item) => sum + item.quantity, 0);
    row.spent += order.total;
    if (!row.lastOrderAt || order.createdAt > row.lastOrderAt) row.lastOrderAt = order.createdAt;
  }
  return Array.from(rows.values());
}

// Thứ tự xếp hạng: tổng chi tiêu cao trước, bằng nhau thì nhiều đơn hơn, rồi theo tên
export function compareCustomers(a: CustomerStat, b: CustomerStat) {
  return b.spent - a.spent || b.orders - a.orders || a.user.name.localeCompare(b.user.name, "vi");
}

// Top khách mua nhiều nhất (chỉ người đã có ít nhất một đơn hoàn thành)
export function topCustomers(users: User[], orders: Order[], count = 10): CustomerStat[] {
  return customerStats(users, orders)
    .filter((stat) => stat.orders > 0)
    .sort(compareCustomers)
    .slice(0, count);
}

// ---------- So sánh với kỳ trước và đường xu hướng ngắn (các thẻ số liệu ở trang Tổng quan) ----------

export const TREND_DAYS = 30; // kỳ so sánh: 30 ngày gần nhất với 30 ngày liền trước
export const SPARK_DAYS = 14; // số ngày vẽ trên đường xu hướng nhỏ (sparkline)

// Từ mức tăng này trở lên (1000% = gấp 11 lần) không ghi phần trăm nữa mà ghi "gấp N lần"
export const TIMES_THRESHOLD_PERCENT = 1000;

export type PeriodChange = {
  kind: "up" | "down" | "flat" | "first" | "none";
  percent: number; // phần trăm tăng / giảm (làm tròn, luôn dương: kind cho biết hướng); 0 với flat / first / none
  times: number | null; // chỉ khi kind = "up" và tăng từ TIMES_THRESHOLD_PERCENT: kỳ này gấp bao nhiêu lần kỳ trước (làm tròn); còn lại null
};

// So kỳ này với kỳ trước. Kỳ trước bằng 0 thì không có phần trăm có nghĩa: "first" = kỳ đầu tiên có số liệu, "none" = cả hai đều 0.
// Tăng từ 1000% trở lên thì có thêm `times` ("gấp N lần"), nơi hiển thị dùng nó thay cho phần trăm.
export function periodChange(current: number, previous: number): PeriodChange {
  if (previous === 0) return { kind: current > 0 ? "first" : "none", percent: 0, times: null };
  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent === 0) return { kind: "flat", percent: 0, times: null };
  if (percent >= TIMES_THRESHOLD_PERCENT) return { kind: "up", percent, times: Math.round(current / previous) };
  return { kind: percent > 0 ? "up" : "down", percent: Math.abs(percent), times: null };
}

export type TrendSummary = {
  daily: number[]; // SPARK_DAYS ngày gần nhất, ngày cũ nhất đứng đầu, hôm nay đứng cuối (ngày giờ Việt Nam)
  current: number; // tổng TREND_DAYS ngày gần nhất
  previous: number; // tổng TREND_DAYS ngày liền trước đó
  change: PeriodChange;
};

// valueOf cho biết mỗi đơn đóng góp bao nhiêu (0 = bỏ qua): doanh thu thì `status === "COMPLETED" ? total : 0`, số đơn thì `1`.
export function trendSummary(orders: Order[], valueOf: (order: Order) => number, now = new Date()): TrendSummary {
  const today = dayNumber(dayKey(now));
  const perDay = new Map<number, number>();
  for (const order of orders) {
    const value = valueOf(order);
    if (value === 0) continue;
    const day = dayNumber(dayKey(order.createdAt));
    perDay.set(day, (perDay.get(day) ?? 0) + value);
  }
  const sum = (from: number, to: number) => {
    let total = 0;
    for (let day = from; day <= to; day++) total += perDay.get(day) ?? 0;
    return total;
  };
  const current = sum(today - TREND_DAYS + 1, today);
  const previous = sum(today - 2 * TREND_DAYS + 1, today - TREND_DAYS);
  const daily = Array.from({ length: SPARK_DAYS }, (_, index) => perDay.get(today - SPARK_DAYS + 1 + index) ?? 0);
  return { daily, current, previous, change: periodChange(current, previous) };
}

// ---------- Trang Thống kê: kỳ xem, tóm tắt kèm so sánh, theo miền, lưới tỉnh ----------

// ?ky=7|30|90|tat-ca. Giá trị lạ hoặc không có thì về 30 ngày.
export function rangeFromParam(value: string | null): RangeDays {
  if (value === "7") return 7;
  if (value === "90") return 90;
  if (value === "tat-ca") return null;
  return 30;
}

export function rangeToParam(days: RangeDays) {
  return days === null ? "tat-ca" : String(days);
}

// Ngày "YYYY-MM-DD" của số ngày n (xem dayNumber)
export function dayKeyOfNumber(n: number) {
  return keyFromNumber(n);
}

// "03/11 – 02/12/2026" (khác năm thì ghi năm ở cả hai đầu)
export function formatDayRange(from: number, to: number) {
  const a = keyFromNumber(from);
  const b = keyFromNumber(to);
  const full = (key: string) => `${shortDay(key)}/${key.slice(0, 4)}`;
  // Dấu gạch nối dính liền hai ngày (khoảng trắng không ngắt dòng) để khoảng ngày không bị tách giữa chừng khi xuống dòng
  const dash = "\u00a0–\u00a0";
  return a.slice(0, 4) === b.slice(0, 4) ? `${shortDay(a)}${dash}${full(b)}` : `${full(a)}${dash}${full(b)}`;
}

// Chia khoảng [from, to] thành tối đa maxPoints nhóm ngày liên tiếp và cộng giá trị của từng nhóm (cho đường xu hướng nhỏ)
export function periodSeries(orders: Order[], from: number, to: number, valueOf: (order: Order) => number, maxPoints = 40): number[] {
  const days = Math.max(1, to - from + 1);
  const size = Math.ceil(days / maxPoints);
  const buckets = Array.from({ length: Math.ceil(days / size) }, () => 0);
  for (const order of orders) {
    const day = dayNumber(dayKey(order.createdAt));
    if (day < from || day > to) continue;
    buckets[Math.floor((day - from) / size)] += valueOf(order);
  }
  return buckets;
}

export type SalesSummary = ReturnType<typeof salesSummary>;

export type SalesOverview = {
  from: number;
  to: number;
  previous: { from: number; to: number } | null; // khoảng liền trước cùng độ dài; null khi xem "Tất cả"
  current: SalesSummary;
  before: SalesSummary | null;
  series: { revenue: number[]; orders: number[]; items: number[]; average: number[] };
  changes: { revenue: PeriodChange; orders: PeriodChange; items: PeriodChange; average: PeriodChange } | null;
};

// Doanh số, số đơn, sản phẩm đã bán, giá trị trung bình mỗi đơn của kỳ đang xem, so với kỳ liền trước cùng độ dài.
// Quy tắc như salesSummary: mọi đơn trừ đơn đã hủy, theo ngày đặt hàng giờ Việt Nam.
export function salesOverview(orders: Order[], days: RangeDays, now = new Date()): SalesOverview {
  const { from, to } = rangeBounds(orders, days, now);
  const current = salesSummary(ordersBetween(orders, from, to));
  const live = (order: Order) => order.status !== "CANCELLED";
  const revenue = periodSeries(orders, from, to, (order) => (live(order) ? order.total : 0));
  const count = periodSeries(orders, from, to, (order) => (live(order) ? 1 : 0));
  const items = periodSeries(orders, from, to, (order) => (live(order) ? order.items.reduce((sum, item) => sum + item.quantity, 0) : 0));
  const series = { revenue, orders: count, items, average: revenue.map((value, index) => (count[index] > 0 ? Math.round(value / count[index]) : 0)) };
  if (days === null) return { from, to, previous: null, current, before: null, series, changes: null };
  const previous = { from: from - days, to: from - 1 };
  const before = salesSummary(ordersBetween(orders, previous.from, previous.to));
  return {
    from,
    to,
    previous,
    current,
    before,
    series,
    changes: {
      revenue: periodChange(current.revenue, before.revenue),
      orders: periodChange(current.orders, before.orders),
      items: periodChange(current.items, before.items),
      average: periodChange(current.average, before.average),
    },
  };
}

export type RegionSale = {
  region: Region;
  sold: number; // số lượng đã đặt, không tính đơn hủy
  revenue: number; // tiền hàng trong các đơn đã hoàn thành
  products: number; // số sản phẩm của miền
};

// Đã bán theo miền (Bắc, Trung, Nam) từ thống kê từng sản phẩm của kỳ đang xem
export function regionBreakdown(stats: ProductStat[]): RegionSale[] {
  return regionKeys.map((region) => {
    const own = stats.filter((stat) => stat.product.region === region);
    return {
      region,
      sold: own.reduce((sum, stat) => sum + stat.sold, 0),
      revenue: own.reduce((sum, stat) => sum + stat.revenue, 0),
      products: own.length,
    };
  });
}

export type HeatLevel = 0 | 1 | 2 | 3 | 4 | 5; // 0 = chưa bán được; 1 (nhạt) … 5 (đậm) theo doanh thu so với tỉnh cao nhất

export type ProvinceCell = {
  province: string;
  region: Region;
  revenue: number;
  quantity: number;
  orders: number;
  level: HeatLevel;
};

export function heatLevel(revenue: number, max: number, sold: boolean): HeatLevel {
  if (!sold) return 0;
  const ratio = max > 0 ? revenue / max : 0;
  if (ratio > 0.8) return 5;
  if (ratio > 0.6) return 4;
  if (ratio > 0.4) return 3;
  if (ratio > 0.2) return 2;
  return 1;
}

// Đủ 34 tỉnh chia theo miền, mỗi tỉnh một ô kèm mức màu theo doanh thu (từ provinceSales). Món đã xóa khỏi cửa hàng
// (không rõ xuất xứ) không có ô nào: trả riêng trong `unknown`.
export function provinceGrid(sales: ProvinceSale[]) {
  const byName = new Map(sales.map((row) => [row.province, row]));
  const max = Math.max(0, ...sales.filter((row) => isKnownProvince(row.province)).map((row) => row.revenue));
  const groups = regionKeys.map((region) => ({
    region,
    cells: provincesByRegion[region].map((province): ProvinceCell => {
      const row = byName.get(province);
      const sold = (row?.quantity ?? 0) > 0;
      return {
        province,
        region,
        revenue: row?.revenue ?? 0,
        quantity: row?.quantity ?? 0,
        orders: row?.orders ?? 0,
        level: heatLevel(row?.revenue ?? 0, max, sold),
      };
    }),
  }));
  return { groups, unknown: byName.get(UNKNOWN_PROVINCE) ?? null };
}
