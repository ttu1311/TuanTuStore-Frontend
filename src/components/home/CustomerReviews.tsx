"use client";

import { useCallback, useState } from "react";
import ReviewCard from "@/components/home/ReviewCard";
import ReviewsDrawer from "@/components/home/ReviewsDrawer";
import Stars from "@/components/reviews/Stars";
import Reveal from "@/components/ui/Reveal";
import { btnBase, btnSecondary } from "@/components/ui/buttons";
import { useStore } from "@/context/StoreContext";
import { formatRating, listedReviews, ratingSummary } from "@/lib/reviews";

const SHOWN = 3;

// Đánh giá THẬT đang có trong dữ liệu (khách đã nhận hàng mới viết được): ba đánh giá mới nhất có lời nhận xét, mọi mức sao,
// và nút mở ngăn xem tất cả. Không có đánh giá nào (hoặc dữ liệu chưa tải xong) thì không hiện gì: cửa hàng không viết sẵn lời khen.
export default function CustomerReviews() {
  const { isReady, products, reviews } = useStore();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  if (!isReady) return null;

  const all = listedReviews(reviews, products);
  if (all.length === 0) return null;
  const latest = all.filter((item) => item.review.comment.trim()).slice(0, SHOWN);
  const summary = ratingSummary(all.map((item) => item.review));

  return (
    <>
      <Reveal>
        <section aria-labelledby="home-reviews-title">
          <h2 id="home-reviews-title" className="font-display text-3xl/[1.2] font-bold text-ink md:text-title/[1.2]">
            Cảm nhận của khách hàng
          </h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-ink-muted">
            <Stars value={summary.average} size={18} />
            <span>
              Trung bình {formatRating(summary.average)} trên 5 sao từ {summary.count} đánh giá.
            </span>
          </p>
          <ul className="mt-6 grid gap-4 md:grid-cols-3 md:gap-5">
            {latest.map((item) => (
              <li key={item.review.id} className="flex min-w-0">
                <ReviewCard item={item} />
              </li>
            ))}
          </ul>
          <div className="mt-6 flex justify-center">
            <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={`${btnBase} ${btnSecondary}`}>
              Xem tất cả {summary.count} đánh giá
            </button>
          </div>
        </section>
      </Reveal>
      {/* Ngăn nằm ngoài Reveal: lớp transform của Reveal sẽ giữ phần tử "fixed" lại bên trong khối */}
      {open && <ReviewsDrawer items={all} onClose={close} />}
    </>
  );
}
