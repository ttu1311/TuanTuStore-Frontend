// Ghi địa chỉ mới bằng history.replaceState (cùng cách với bộ lọc ở /san-pham): Next.js đồng bộ nó với useSearchParams, nên
// danh sách đổi ngay, không thêm mục lịch sử, không cuộn trang. Các tham số khác trên địa chỉ được giữ nguyên.
export function replaceParams(pathname: string, current: URLSearchParams, change: (params: URLSearchParams) => void) {
  const params = new URLSearchParams(current.toString());
  change(params);
  const text = params.toString();
  window.history.replaceState(null, "", text ? `${pathname}?${text}` : pathname);
}
