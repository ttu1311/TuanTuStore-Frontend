import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { SCROLL_WATCHER_SCRIPT } from "@/lib/scrollWatcher";

// Chữ của cả website là Arial (font có sẵn trong máy, không tải font web): xem fontFamily trong tailwind.config.ts.
// Font web DUY NHẤT còn lại là Lora: chữ có chân, dùng cho tên cửa hàng trong logo (src/components/brand/Logo.tsx)
// và dòng chữ nghiêng ở banner trang chủ, vì đó là nhận diện của cửa hàng. Đủ dấu tiếng Việt.
// File phông nằm ngay trong dự án (src/app/fonts, bản variable chính thức của Lora v3.021, giấy phép OFL.txt cạnh file),
// nên lúc build không cần tải gì từ Google Fonts. Chỉ khai báo độ đậm 600–700 (như trước), dùng 600 và 700.
const brandFont = localFont({
  src: [
    { path: "./fonts/Lora-Variable.woff2", weight: "600 700", style: "normal" },
    { path: "./fonts/Lora-Italic-Variable.woff2", weight: "600 700", style: "italic" },
  ],
  variable: "--font-brand",
  display: "swap",
  adjustFontFallback: "Times New Roman", // phông dự phòng lúc chờ tải là phông có chân, như Lora
});

export const metadata: Metadata = {
  title: "Đặc sản 3 Miền — Quà quê từ Bắc vào Nam",
  description: "Đặc sản 3 Miền — cửa hàng quà quê Bắc, Trung, Nam được chọn lọc, rõ nguồn gốc.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-scroll-behavior="smooth": cuộn mượt vẫn giữ cho các liên kết "#section" trong một trang,
    // nhưng Next.js tắt nó khi chuyển trang, nên mỗi trang mới luôn mở ở đầu trang
    <html lang="vi" data-scroll-behavior="smooth" className={brandFont.variable}>
      <body>
        {/* Ghi nhận người dùng tự cuộn từ lúc trình duyệt đọc trang, trước React: xem src/lib/scrollWatcher.ts */}
        <Script id="scroll-watcher" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: SCROLL_WATCHER_SCRIPT }} />
        {/* Toàn bộ dữ liệu website (sản phẩm, người dùng, đơn hàng, giỏ hàng) nằm trong trình duyệt: xem src/context/StoreContext.tsx */}
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
