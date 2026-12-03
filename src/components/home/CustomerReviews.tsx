"use client";

import Image from "next/image";
import Link from "next/link";
import Stars from "@/components/reviews/Stars";
import Reveal from "@/components/ui/Reveal";
import { useStore } from "@/context/StoreContext";
import { formatDate } from "@/lib/format";
import { formatRating, latestReviews, ratingSummary } from "@/lib/reviews";

const SHOWN = 3;

// Đánh giá THẬT đang có trong dữ liệu (khách đã nhận hàng mới viết được), mới nhất trước, mọi mức sao.
// Không có đánh giá nào (hoặc dữ liệu chưa tải xong) thì không hiện gì: cửa hàng không viết sẵn lời khen.
export default function CustomerReviews() {
  const { isReady, products, reviews } = useStore();
  if (!isReady) return null;

  const latest = latestReviews(reviews, products, SHOWN);
  if (latest.length === 0) return null;
  const productIds = new Set(products.map((product) => product.id));
  const summary = ratingSummary(reviews.filter((review) => productIds.has(review.productId)));

  return (
    <Reveal>
      <section aria-labelledby="home-reviews-title">
        <h2 id="home-reviews-title" className="font-display text-3xl/[1.2] font-bold text-ink md:text-title/[1.2]">
          Khách đã mua nói gì
        </h2>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 text-ink-muted">
          <Stars value={summary.average} size={18} />
          <span>
            Trung bình {formatRating(summary.average)} trên 5 sao từ {summary.count} đánh giá.
          </span>
        </p>
        <ul className="mt-6 grid gap-4 md:grid-cols-3 md:gap-5">
          {latest.map(({ review, product }) => (
            <li key={review.id} className="flex min-w-0 flex-col rounded-2xl border border-line bg-white p-5">
              <p className="flex items-center gap-2">
                <Stars value={review.rating} size={16} />
                <span className="sr-only">{review.rating} trên 5 sao</span>
              </p>
              <blockquote className="mt-3 break-words text-lg leading-relaxed text-ink">“{review.comment.trim()}”</blockquote>
              <p className="mt-3 text-sm text-ink-muted">
                <span className="block font-semibold text-ink">{review.userName}</span>
                <span className="block">{formatDate(review.createdAt)}</span>
              </p>
              <div className="mt-auto pt-4">
                <Link href={`/san-pham/${product.id}`} className="group flex min-h-11 items-center gap-3 border-t border-line pt-4">
                  <Image src={product.image} width={48} height={48} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-surface object-cover" />
                  <span className="min-w-0 text-sm font-semibold text-ink group-hover:text-primary">{product.name}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Reveal>
  );
}
