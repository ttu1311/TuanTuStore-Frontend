// Một dòng báo ở đầu mọi trang khi trình duyệt không cho lưu dữ liệu (StoreContext, canSaveData)
export default function StorageNotice() {
  return (
    <p role="alert" className="border-b border-gold bg-gold-soft px-4 py-2 text-center text-sm font-medium text-gold-ink">
      Trình duyệt không cho lưu dữ liệu: bạn chỉ xem được, chưa mua được.
    </p>
  );
}
