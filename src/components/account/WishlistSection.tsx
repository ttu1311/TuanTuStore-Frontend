"use client";

import Link from "next/link";
import AccountCard from "@/components/account/AccountCard";
import { useCardStats } from "@/components/home/useCardStats";
import CatalogProductCard from "@/components/product/CatalogProductCard";
import { btnBase, btnPrimary } from "@/components/ui/buttons";
import { useStore } from "@/context/StoreContext";

// Bề rộng thẻ ở đây: 1 cột (dưới 360px), 2 cột (điện thoại), 3 cột (md), 4 cột (lg)
const cardSizes = "(min-width: 1280px) 270px, (min-width: 1024px) 22vw, (min-width: 768px) 28vw, (min-width: 360px) 48vw, 100vw";

// "Sản phẩm yêu thích" trong trang tài khoản: các món khách đã bấm ♡, món mới thích đứng đầu.
// Lưu theo tài khoản (localStorage của trình duyệt này), nên đăng nhập lại vẫn còn.
export default function WishlistSection() {
  const { wishlist } = useStore();
  const { products, cardProps } = useCardStats(); // cùng số liệu và nhãn như trang Sản phẩm
  // Sản phẩm Admin đã xóa thì không hiện nữa
  const items = wishlist.flatMap((id) => products.find((product) => product.id === id) ?? []);

  return (
    // Tiêu đề "Sản phẩm yêu thích" là tiêu đề của cả trang (AccountShell), không lặp lại ở đây
    <AccountCard bareOnPhone={items.length > 0}>
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line px-6 py-10 text-center">
          <p className="font-semibold text-ink">Bạn chưa có sản phẩm yêu thích nào</p>
          <p className="mt-1 text-ink-muted">Bấm ♡ trên một sản phẩm để lưu vào đây.</p>
          <Link href="/san-pham" className={`${btnBase} ${btnPrimary} mt-4`}>
            Khám phá đặc sản
          </Link>
        </div>
      ) : (
        // Thẻ của trang Sản phẩm, lưới cột cố định nên một hay hai món không bị kéo giãn
        <ul className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {items.map((product) => (
            <li key={product.id} className="flex min-w-0 flex-col">
              <CatalogProductCard {...cardProps(product)} imageSizes={cardSizes} />
            </li>
          ))}
        </ul>
      )}
    </AccountCard>
  );
}
