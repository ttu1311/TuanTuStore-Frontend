import Link from "next/link";
import Icon, { type IconName } from "@/components/ui/Icon";
import { FREE_SHIPPING_MIN } from "@/lib/cart";
import { formatVND } from "@/lib/format";

// Dải cam kết dưới banner. Chỉ ghi điều web thật sự làm: phí vận chuyển tính trong giỏ, tỉnh và thương hiệu ghi ở từng sản phẩm,
// gói quà miễn phí ở trang thanh toán (đóng gói: "Chính sách giao hàng"), thanh toán COD hoặc chuyển khoản VietQR.
const promises: { icon: IconName; title: string; text: string; href: string }[] = [
  { icon: "truck", title: "Miễn phí vận chuyển", text: `Đơn từ ${formatVND(FREE_SHIPPING_MIN)}`, href: "/thong-tin/chinh-sach-giao-hang" },
  { icon: "pin", title: "Nguồn gốc rõ ràng", text: "Ghi tỉnh và thương hiệu", href: "/san-pham" },
  { icon: "box", title: "Đóng gói cẩn thận", text: "Gói quà miễn phí nếu cần", href: "/thong-tin/chinh-sach-giao-hang" },
  { icon: "receipt", title: "COD hoặc VietQR", text: "Trả khi nhận hoặc chuyển khoản", href: "/thong-tin/phuong-thuc-thanh-toan" },
];

export default function ShopPromises() {
  return (
    <section aria-label="Cam kết của cửa hàng" className="mx-auto w-full max-w-container px-4 pt-4 md:px-6 lg:px-8">
      <ul className="grid grid-cols-2 gap-px overflow-clip rounded-2xl border border-line bg-line lg:grid-cols-4">
        {promises.map((item) => (
          <li key={item.title} className="bg-white">
            <Link
              href={item.href}
              className="group flex h-full flex-col items-center gap-2 p-4 text-center transition-colors duration-200 hover:bg-surface focus-visible:-outline-offset-4 sm:flex-row sm:gap-3 sm:text-left"
            >
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                <Icon name={item.icon} size={22} />
              </span>
              <span>
                <span className="block text-sm font-semibold leading-snug text-ink [text-wrap:balance] group-hover:text-primary sm:text-base">{item.title}</span>
                <span className="mt-0.5 block text-sm leading-snug text-ink-muted [text-wrap:balance]">{item.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
