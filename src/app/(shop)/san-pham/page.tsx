import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageContainer } from "@/components/layout/PageLayout";
import CatalogCardSkeleton from "@/components/product/CatalogCardSkeleton";
import DrumPattern from "@/components/products/DrumPattern";
import ProductListing from "@/components/products/ProductListing";
import Icon from "@/components/ui/Icon";

export const metadata: Metadata = {
  title: "Sản phẩm — Đặc sản 3 Miền",
  description: "Tất cả sản phẩm của Đặc sản 3 Miền: quà quê Bắc, Trung, Nam.",
};

// Từ khóa và bộ lọc nằm trên địa chỉ trang và do ProductListing đọc (useSearchParams), nên trang không cần đọc searchParams
// và KHÔNG đặt key theo từ khóa: tìm từ khóa mới ở header không làm mất các bộ lọc đang chọn.
// Địa chỉ: ?q=<từ khóa> (ô tìm kiếm ở header), ?bo-suu-tap=ban-chay|hang-moi|danh-gia-cao|sap-het|qua-bieu|an-vat|chi-dan-dia-ly ("Gợi ý nhanh"),
// ?region=bac (lặp được: tab miền ở trang chủ, nút miền trong bộ lọc),
// ?province=Cà Mau (lặp được: hành trình đặc sản), ?sort=price-asc|price-desc,
// ?price=under-100|100-300|over-300 (mức gợi ý) | min:max (tự nhập, đồng; xem src/lib/priceFilter.ts; link cũ 100-200 và over-200 vẫn dùng được).
export default function ProductListingPage() {
  return (
    <PageContainer className="py-8 lg:py-12">
      {/* Dải tiêu đề: breadcrumb, tiêu đề, mô tả; nền chuyển màu nghệ nhạt với họa tiết mặt trống đồng rất mờ (SVG tự vẽ) */}
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-gold-soft via-white to-primary-soft px-6 py-8 md:px-10 md:py-10">
        <DrumPattern className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 text-primary opacity-[0.09] md:-right-14 md:-top-28 md:h-96 md:w-96" />
        <div className="relative">
          <nav aria-label="Đường dẫn">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
              <li>
                <Link href="/" className="rounded px-1 py-0.5 transition-colors duration-200 hover:text-primary">
                  Trang chủ
                </Link>
              </li>
              <li aria-hidden="true">
                <Icon name="chevron-right" size={14} />
              </li>
              <li aria-current="page" className="font-semibold text-ink">
                Sản phẩm
              </li>
            </ol>
          </nav>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink md:text-title">Tất cả sản phẩm</h1>
          <p className="mt-3 max-w-[560px] text-ink-muted [text-wrap:pretty]">
            Đặc sản chọn lọc từ ba miền Bắc, Trung, Nam: chọn một miền để đi dọc đất nước qua từng hương vị.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <CatalogCardSkeleton key={n} />
            ))}
          </div>
        }
      >
        <ProductListing />
      </Suspense>
    </PageContainer>
  );
}
