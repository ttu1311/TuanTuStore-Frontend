"use client";

import Link from "next/link";
import { useCardStats } from "@/components/home/useCardStats";
import CatalogCardSkeleton from "@/components/product/CatalogCardSkeleton";
import CatalogProductCard from "@/components/product/CatalogProductCard";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import { collectionShelf, getBestSellers, productCollections, type CollectionId } from "@/lib/products";

const SHOWN = 4;
const cardSizes = "(min-width: 1280px) 275px, (min-width: 1024px) 22vw, 46vw";
const gridClass = "mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4";

type ShelfText = { title: string; description: string; link: string };
type ShelfData = ReturnType<typeof useShelves>["first"];

const texts = {
  "ban-chay": { title: "Bán chạy", description: "Những món khách mua nhiều nhất, tính theo số lượng đã bán.", link: "Xem tất cả món bán chạy" },
  "qua-bieu": { title: "Quà biếu", description: "Những món hợp làm quà Tết, biếu ông bà, bố mẹ.", link: "Xem tất cả quà biếu" },
  "tru-danh": {
    title: "Đặc sản trứ danh",
    description: `${productCollections.find((item) => item.id === "tru-danh")?.hint}.`,
    link: "Xem tất cả đặc sản trứ danh",
  },
} satisfies Partial<Record<CollectionId, ShelfText>>;

// Kệ "Bán chạy": chỉ gồm món đã bán được. Cửa hàng chưa bán được gì (trình duyệt mới) thì kệ này đổi thành "Quà biếu".
export function BestSellerShelf() {
  return <Shelf {...useShelves().first} />;
}

// Kệ "Đặc sản trứ danh" (thương hiệu thuộc loại "Chỉ dẫn địa lý"), trên nền xanh lá trà nhạt.
// Điện thoại: nền tràn ra hai mép màn hình, để thẻ rộng bằng thẻ ở kệ trên (nhãn không đè lên nút trái tim).
export function FamedShelf() {
  return <Shelf {...useShelves().famed} panel="-mx-4 bg-che-soft px-4 py-6 sm:mx-0 sm:rounded-3xl sm:p-6 lg:p-10" />;
}

// Món của hai kệ, đúng điều kiện của "Gợi ý nhanh" ở trang Sản phẩm (src/lib/products.ts). Để trang không lặp lại cùng
// mấy món, kệ "Quà biếu" và "Đặc sản trứ danh" ưu tiên món chưa bày ở phía trên; kệ "Bán chạy" giữ đúng thứ hạng.
function useShelves() {
  const { isReady, products, productViews, sold, context, cardProps } = useCardStats();
  const shelf = (id: keyof typeof texts, seen?: Set<string>) => ({
    id,
    isReady,
    cardProps,
    items: collectionShelf(products, id, context, sold, productViews, SHOWN, seen),
  });
  // Ba món "Hành trình ba miền" đang bày lúc mới mở trang (Miền Bắc)
  const journey = getBestSellers(products.filter((product) => product.region === "bac"), sold, productViews).slice(0, 3);
  const seen = new Set(journey.map((product) => product.id));
  const best = shelf("ban-chay");
  const first = isReady && best.items.length === 0 ? shelf("qua-bieu", seen) : best;
  first.items.forEach((product) => seen.add(product.id));
  return { first, famed: shelf("tru-danh", seen) };
}

// Một kệ: tiêu đề, liên kết sang trang Sản phẩm đã chọn đúng bộ sưu tập, và tối đa 4 thẻ. Không có món nào thì ẩn cả khối.
function Shelf({ id, isReady, items, cardProps, panel = "" }: ShelfData & { panel?: string }) {
  if (isReady && items.length === 0) return null;
  const text = texts[id];
  return (
    <Reveal>
      <section aria-labelledby={`shelf-${id}`} className={panel}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id={`shelf-${id}`} className="font-display text-3xl/[1.2] font-bold text-ink md:text-title/[1.2]">
              {text.title}
            </h2>
            <p className="mt-2 max-w-[36rem] text-ink-muted">{text.description}</p>
          </div>
          <Link
            href={`/san-pham?bo-suu-tap=${id}`}
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary-dark underline decoration-primary/30 decoration-2 underline-offset-[6px] hover:decoration-primary"
          >
            {text.link}
            <Icon name="arrow" size={16} />
          </Link>
        </div>
        <ul className={gridClass}>
          {isReady
            ? items.map((product) => (
                <li key={product.id} className="flex min-w-0 flex-col">
                  <CatalogProductCard {...cardProps(product)} imageSizes={cardSizes} />
                </li>
              ))
            : [1, 2, 3, 4].map((n) => (
                <li key={n} aria-hidden="true">
                  <CatalogCardSkeleton />
                </li>
              ))}
        </ul>
      </section>
    </Reveal>
  );
}
