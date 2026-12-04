import Image from "next/image";
import Link from "next/link";
import Stars from "@/components/reviews/Stars";
import { formatDate } from "@/lib/format";
import type { ListedReview } from "@/lib/reviews";

// Một đánh giá kèm sản phẩm được đánh giá: sao, lời nhận xét, tên khách, ngày, ảnh và tên món (liên kết sang trang món đó).
// Dùng cho ba đánh giá mới nhất ở trang chủ và ngăn "Xem tất cả đánh giá".
export default function ReviewCard({ item: { review, product } }: { item: ListedReview }) {
  return (
    <article className="flex min-w-0 flex-1 flex-col rounded-2xl border border-line bg-white p-5">
      <p className="flex items-center gap-2">
        <Stars value={review.rating} size={16} />
        <span className="sr-only">{review.rating} trên 5 sao</span>
      </p>
      {review.comment.trim() && <blockquote className="mt-3 break-words text-lg leading-relaxed text-ink">“{review.comment.trim()}”</blockquote>}
      <p className="mt-3 text-sm text-ink-muted">
        <span className="block break-words font-semibold text-ink">{review.userName}</span>
        <span className="block">{formatDate(review.createdAt)}</span>
      </p>
      <div className="mt-auto pt-4">
        <Link href={`/san-pham/${product.id}`} className="group flex min-h-11 items-center gap-3 border-t border-line pt-4">
          <Image src={product.image} width={48} height={48} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-surface object-cover" />
          <span className="min-w-0 text-sm font-semibold text-ink group-hover:text-primary">{product.name}</span>
        </Link>
      </div>
    </article>
  );
}
