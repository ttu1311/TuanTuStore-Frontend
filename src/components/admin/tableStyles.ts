// Các class bảng dùng chung cho các trang admin
export const tableWrap = "overflow-x-auto rounded-xl border border-line bg-white";
export const table = "w-full min-w-[640px] border-collapse text-left text-sm";
export const th = "whitespace-nowrap border-b border-line bg-surface px-4 py-3 font-semibold text-ink";
export const td = "border-b border-line px-4 py-3 text-ink align-middle group-last:border-b-0";
export const actionButton =
  "inline-flex h-9 items-center rounded-lg border px-3 text-sm font-medium transition-colors duration-200";
export const actionEdit = `${actionButton} border-line text-ink hover:bg-surface`;
export const actionDanger = `${actionButton} border-line text-sale hover:bg-surface`;

// Chip lọc (hàng nút phía trên bảng): bộ lọc trạng thái đơn hàng, bộ lọc miền của sản phẩm
export const chipBase =
  "inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-sm transition-colors duration-200";
export const chipOn = "border-primary bg-primary-soft font-semibold text-primary";
export const chipOff = "border-line bg-white text-ink-muted hover:border-primary hover:text-ink";
// Ô chọn (select) cùng chiều cao với chip
export const selectStyle =
  "h-10 rounded-lg border border-line bg-white px-3 text-sm text-ink transition-colors duration-200 focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary-soft";
