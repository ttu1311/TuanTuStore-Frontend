// Khung nội dung của trang tài khoản: nền trắng, viền, bo góc. Mỗi khung là một nhóm việc riêng
// (xem AccountPanels.tsx); trang Thông tin cá nhân có hai khung cạnh nhau.
// bareOnPhone: bỏ khung và đệm dưới sm, để lưới thẻ sản phẩm bên trong rộng như ở trang Sản phẩm
export default function AccountCard({ children, bareOnPhone = false }: { children: React.ReactNode; bareOnPhone?: boolean }) {
  return (
    <section className={`min-w-0 rounded-xl border border-line bg-white p-6 md:p-8 ${bareOnPhone ? "max-sm:border-0 max-sm:bg-transparent max-sm:p-0" : ""}`}>
      {children}
    </section>
  );
}
