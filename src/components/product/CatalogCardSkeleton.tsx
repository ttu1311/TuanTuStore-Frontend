// Khung giữ chỗ cho CatalogProductCard trong lúc sản phẩm tải từ localStorage (trang không bị giật khi thẻ thật xuất hiện)
export default function CatalogCardSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-2xl border border-line bg-white p-2 sm:p-2.5">
      <div className="aspect-square w-full animate-pulse rounded-xl bg-surface motion-reduce:animate-none" />
      <div className="space-y-3 px-1 pb-1 pt-3">
        <div className="h-4 w-1/2 rounded bg-surface" />
        <div className="h-5 w-4/5 rounded bg-surface" />
        <div className="h-5 w-1/3 rounded bg-surface" />
        <div className="h-10 w-full rounded-lg bg-surface" />
      </div>
    </div>
  );
}
