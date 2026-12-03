"use client";

import { useStore } from "@/context/StoreContext";
import { productBadges } from "@/lib/products";
import { ratingsByProduct, soldCounts } from "@/lib/reviews";
import type { Product } from "@/types";

// Dữ liệu cửa hàng cùng số liệu cho thẻ sản phẩm ở trang chủ (đã bán, đánh giá, nhãn "Bán chạy" / "Mới"),
// tính giống trang Sản phẩm nên một món mang cùng nhãn ở cả hai nơi.
export function useCardStats() {
  const { isReady, products, orders, reviews, productViews } = useStore();
  const sold = soldCounts(orders);
  const badges = productBadges(products, sold, productViews);
  const ratings = ratingsByProduct(reviews);
  const cardProps = (product: Product) => ({
    product,
    sold: sold.get(product.id) ?? 0,
    rating: ratings.get(product.id),
    badge: badges.get(product.id),
  });
  return { isReady, products, reviews, productViews, sold, context: { badges, ratings }, cardProps };
}
