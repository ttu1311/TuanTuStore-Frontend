"use client";

import { useRef, useState } from "react";
import ReviewCard from "@/components/home/ReviewCard";
import Stars from "@/components/reviews/Stars";
import Icon from "@/components/ui/Icon";
import { useModalDialog } from "@/hooks/useModalDialog";
import { filterReviews, formatRating, ratingSummary, type ListedReview, type ReviewSort } from "@/lib/reviews";

const sorts: { id: ReviewSort; label: string }[] = [
  { id: "newest", label: "Mới nhất" },
  { id: "highest", label: "Điểm cao nhất" },
];

// Ngăn "Tất cả đánh giá": trượt từ dưới lên trên điện thoại, từ bên phải từ sm. Đầu ngăn là điểm trung bình; các thanh tỷ lệ
// từng mức sao cũng chính là nút lọc. Danh sách cuộn trong ngăn, trang phía sau đứng yên. Đóng bằng ×, Esc hoặc bấm nền.
export default function ReviewsDrawer({ items, onClose }: { items: ListedReview[]; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [stars, setStars] = useState<number | null>(null);
  const [sort, setSort] = useState<ReviewSort>("newest");
  useModalDialog(true, onClose, panelRef);

  const summary = ratingSummary(items.map((item) => item.review));
  const shown = filterReviews(items, stars, sort);
  const levels = [null, 5, 4, 3, 2, 1] as const;

  // Đổi bộ lọc hay cách xếp thì danh sách bắt đầu lại từ đầu
  function change(apply: () => void) {
    apply();
    listRef.current?.scrollTo({ top: 0 });
  }

  return (
    <div className="fixed inset-0 z-[60]">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-ink/50 motion-safe:animate-fade-in" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="all-reviews-title"
        tabIndex={-1}
        className="absolute inset-x-0 bottom-0 flex h-[90dvh] flex-col overflow-clip rounded-t-3xl bg-surface shadow-card outline-none motion-safe:animate-sheet-up sm:inset-y-0 sm:left-auto sm:h-auto sm:w-[30rem] sm:rounded-l-3xl sm:rounded-tr-none sm:motion-safe:animate-sheet-left"
      >
        <div className="flex items-center justify-between gap-3 bg-gold-soft px-5 py-3">
          <div className="min-w-0">
            <h2 id="all-reviews-title" className="font-display text-xl font-bold text-ink">
              Tất cả đánh giá
            </h2>
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink">
              <span className="text-3xl font-bold tabular-nums">{formatRating(summary.average)}</span>
              <Stars value={summary.average} size={18} />
              <span className="sr-only">trên 5 sao</span>
              <span className="text-ink-muted">{summary.count} đánh giá</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng đánh giá"
            className="grid h-11 w-11 shrink-0 place-items-center self-start rounded-full bg-white text-ink transition-colors duration-200 hover:text-primary"
          >
            <Icon name="x" size={22} />
          </button>
        </div>

        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div role="group" aria-label="Lọc theo số sao" className="space-y-1 border-b border-line bg-white px-3 py-3">
            {levels.map((level) => {
              const count = level === null ? summary.count : summary.stars[level];
              const on = stars === level;
              return (
                <button
                  key={level ?? "all"}
                  type="button"
                  aria-pressed={on}
                  disabled={count === 0}
                  onClick={() => change(() => setStars(level))}
                  className={`grid min-h-9 w-full grid-cols-[4rem_minmax(0,1fr)_2rem] items-center gap-3 rounded-lg px-2 text-left text-sm transition-colors duration-200 disabled:cursor-default disabled:opacity-45 ${
                    on ? "bg-primary-soft font-semibold text-primary-dark" : "text-ink enabled:hover:bg-surface"
                  }`}
                >
                  <span className="whitespace-nowrap">{level === null ? "Tất cả" : `${level} sao`}</span>
                  <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-line">
                    <span className={`block h-full rounded-full ${on ? "bg-primary" : "bg-gold"}`} style={{ width: `${(count / summary.count) * 100}%` }} />
                  </span>
                  <span className="text-right tabular-nums">
                    {count}
                    <span className="sr-only"> đánh giá</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-surface/95 px-5 py-2">
            <p role="status" className="text-sm text-ink-muted">
              {shown.length} đánh giá
            </p>
            <div role="group" aria-label="Sắp xếp đánh giá" className="flex gap-1 rounded-full bg-white p-1">
              {sorts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={sort === item.id}
                  onClick={() => change(() => setSort(item.id))}
                  className={`min-h-9 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors duration-200 ${
                    sort === item.id ? "bg-primary text-white" : "text-ink hover:text-primary"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <ul className="space-y-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {shown.map((item) => (
              <li key={item.review.id} className="flex">
                <ReviewCard item={item} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
