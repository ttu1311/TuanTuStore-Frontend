"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { btnBase, btnPrimary, btnSmall } from "@/components/ui/buttons";
import { useStore } from "@/context/StoreContext";

// Nút "Thêm vào giỏ" của thẻ sản phẩm. Thêm 1 sản phẩm vào giỏ trong localStorage,
// rồi hiện "Đã thêm vào giỏ" trong 2 giây để khách thấy đã thành công.
// variant "compact" (thẻ sản phẩm ở trang Sản phẩm): nút viền gọn, không lấn át ảnh; trên máy tính đặc lại khi rê chuột / focus vào thẻ,
// trên điện thoại (không rê chuột được) luôn hiện đủ rõ dạng viền.
export default function AddToCartButton({
  productId,
  productName,
  variant = "solid",
}: {
  productId: string;
  productName: string;
  variant?: "solid" | "compact";
}) {
  const { addToCart, products } = useStore();
  const [added, setAdded] = useState(false);
  // Hết hàng: nút bị khóa và ghi rõ "Hết hàng"
  const soldOut = (products.find((product) => product.id === productId)?.stock ?? 0) <= 0;

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <>
      <button
        type="button"
        disabled={soldOut}
        onClick={() => {
          // Chỉ báo "Đã thêm" khi giỏ thật sự có thêm hàng (giỏ đã đủ số còn lại thì thông báo góc màn hình nói rõ)
          if (addToCart(productId, 1)) setAdded(true);
        }}
        className={
          variant === "compact"
            ? `inline-flex min-h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border-2 px-3 text-sm font-semibold leading-none transition-colors duration-200 ${
                soldOut
                  ? "cursor-not-allowed border-line bg-surface text-ink-muted"
                  : added
                    ? "border-che bg-che text-white"
                    : "border-primary text-primary hover:bg-primary hover:text-white group-focus-within:bg-primary group-focus-within:text-white group-hover:bg-primary group-hover:text-white"
              }`
            : `${btnBase} ${btnPrimary} ${btnSmall} mt-auto w-full disabled:cursor-not-allowed disabled:opacity-50`
        }
      >
        {!soldOut && <Icon name={added ? "check" : "plus"} size={16} />}
        {soldOut ? "Hết hàng" : added ? "Đã thêm vào giỏ" : "Thêm vào giỏ"}
        {/* Trình đọc màn hình đọc được nút này thuộc về sản phẩm nào */}
        <span className="sr-only">: {productName}</span>
      </button>
      {/* Nằm ngoài nút, để được đọc một lần và không trở thành một phần tên của nút */}
      <span className="sr-only" aria-live="polite">
        {added ? `Đã thêm ${productName} vào giỏ hàng` : ""}
      </span>
    </>
  );
}
