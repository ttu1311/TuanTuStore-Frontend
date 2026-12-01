"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { useStore } from "@/context/StoreContext";
import { occasions } from "@/data/occasions";
import { ANY, budgets, unavailableReason, type BoxCriteria, type BudgetId } from "@/lib/giftBox";

const steps = [
  { title: "Bạn mua quà cho ai, dịp nào?", short: "Dịp" },
  { title: "Ngân sách cho mỗi món?", short: "Ngân sách" },
] as const;

const optionBase = "flex min-h-[5.5rem] w-full flex-col items-start justify-center gap-1 rounded-xl border p-4 text-left transition-all duration-200";
const optionHover = "hover:-translate-y-1 hover:border-primary hover:bg-primary-soft hover:shadow-card";
const noCriteria: BoxCriteria = { occasion: ANY, budget: ANY };

// "Ghép hộp quà ba miền" ở trang chủ: 2 câu hỏi (dịp, ngân sách) rồi chuyển sang /hop-qua với hộp đã ghép sẵn
// (mỗi miền một món hợp nhất, khách đổi từng ô được). Toàn bộ phần chọn món nằm ở trang Hộp quà.
export default function GiftBoxStarter() {
  const router = useRouter();
  const { isReady, products } = useStore();
  const [step, setStep] = useState(0);
  const [occasion, setOccasion] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const touched = useRef(false); // chỉ chuyển con trỏ sau khi khách đã bấm, không giật focus khi mới mở trang

  // Sang câu hỏi mới thì đưa con trỏ tới tiêu đề của nó, để người dùng bàn phím và trình đọc màn hình nghe được câu hỏi
  useEffect(() => {
    if (touched.current) headingRef.current?.focus();
  }, [step]);

  function chooseOccasion(id: string) {
    touched.current = true;
    setOccasion(id);
    setStep(1);
  }

  // Cùng quy tắc với /hop-qua: lựa chọn nào làm hộp trống cả ba miền thì khóa (câu giải thích hoặc null).
  // Trước khi dữ liệu tải xong (isReady === false) danh sách sản phẩm còn rỗng, nên chưa khóa gì.
  function lockReason(patch: Partial<BoxCriteria>) {
    return isReady ? unavailableReason(products, { ...noCriteria, occasion: occasion ?? ANY }, patch) : null;
  }

  // Dịp đang chọn trở thành không còn món nào (ví dụ kho đổi ở tab khác): bỏ chọn và quay về câu hỏi dịp.
  // Đặt lại ngay trong lúc render (có điều kiện nên không lặp), theo cách React khuyên dùng thay cho useEffect.
  if (occasion !== null && occasion !== ANY && lockReason({ occasion })) {
    setOccasion(null);
    setStep(0);
  }

  function chooseBudget(budget: BudgetId) {
    const query = new URLSearchParams({ dip: occasion ?? ANY, "ngan-sach": budget });
    router.push(`/hop-qua?${query.toString()}`);
  }

  return (
    <section
      id="ghep-hop-qua"
      aria-labelledby="gift-box-title"
      className="relative overflow-clip rounded-2xl border border-gold-light/50 bg-gradient-to-br from-gold-soft via-white to-primary-soft p-5 sm:p-8 lg:p-10"
    >
      {/* Hai vòng sáng trang trí (không mang nội dung) */}
      <span aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold-light/40 blur-3xl" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="gift-box-title" className="font-display text-3xl/[1.2] font-bold text-ink md:text-4xl/[1.2]">
            Ghép hộp quà ba miền
          </h2>
          <p className="mt-2 max-w-[38rem] text-ink-muted">
            Trả lời 2 câu, mình ghép sẵn mỗi miền một món hợp nhất. Bạn đổi món nào cũng được.
          </p>
        </div>

        {/* Tiến độ: hai chặng, chặng đã xong có dấu ✓ */}
        <ol aria-label="Tiến độ" className="flex items-center gap-2 text-sm">
          {steps.map((item, index) => {
            const done = step > index;
            const current = step === index;
            return (
              <li
                key={item.short}
                aria-current={current ? "step" : undefined}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium ${
                  current ? "bg-primary text-white" : done ? "bg-primary-soft text-primary" : "bg-white text-ink-muted"
                }`}
              >
                {done ? <Icon name="check" size={14} /> : <span aria-hidden="true">{index + 1}</span>}
                <span>{item.short}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div key={step} className="relative mt-8 animate-fade-up">
        <h3 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold text-ink outline-none">
          {steps[step].title}
        </h3>

        {step === 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {occasions.map((item) => {
              // Bước 1 chưa có ngân sách nên chỉ khóa dịp không còn món nào
              const locked = lockReason({ occasion: item.id });
              return (
                <OptionCard
                  key={item.id}
                  label={item.label}
                  hint={item.description}
                  selected={occasion === item.id}
                  unavailable={locked}
                  onClick={() => chooseOccasion(item.id)}
                />
              );
            })}
            <OptionCard label="Chưa nghĩ ra" hint="Gợi ý giúp mình" selected={occasion === ANY} unavailable={null} onClick={() => chooseOccasion(ANY)} />
          </div>
        )}

        {step === 1 && (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {budgets.map((item) => (
                <OptionCard
                  key={item.id}
                  label={item.label}
                  hint={item.hint}
                  selected={false}
                  unavailable={lockReason({ budget: item.id })}
                  onClick={() => chooseBudget(item.id)}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                touched.current = true;
                setStep(0);
              }}
              className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <Icon name="chevron-left" size={16} />
              Quay lại
            </button>
          </>
        )}
      </div>

      <p className="relative mt-6 text-sm text-ink-muted">
        Muốn tự ghép từ đầu?{" "}
        <Link href="/hop-qua" className="font-semibold text-primary underline underline-offset-4">
          Mở trang Hộp quà
        </Link>
      </p>
    </section>
  );
}

// Một ô lựa chọn (dịp hoặc ngân sách). `unavailable` = câu giải thích khi chọn ô này sẽ cho hộp trống cả ba miền:
// ô bị khóa, nhạt đi (viền đứt, nền surface, chữ phụ), ghi nhỏ "Chưa có món" và hiện câu giải thích khi rê chuột,
// giống các nút dịp / ngân sách ở /hop-qua.
function OptionCard({ label, hint, selected, unavailable, onClick }: {
  label: string;
  hint: string;
  selected: boolean;
  unavailable: string | null;
  onClick: () => void;
}) {
  const look = unavailable
    ? "cursor-not-allowed border-dashed border-line bg-surface"
    : `bg-white ${optionHover} ${selected ? "border-primary bg-primary-soft" : "border-line"}`;
  return (
    <button
      type="button"
      disabled={unavailable !== null}
      aria-disabled={unavailable !== null || undefined}
      title={unavailable ?? undefined}
      onClick={onClick}
      className={`${optionBase} ${look}`}
    >
      {/* Tên ô và "· Chưa có món" là hai phần riêng: thiếu chỗ thì cả cụm ghi chú xuống dòng, không ngắt giữa tên */}
      <span className={`flex flex-wrap items-baseline gap-x-1.5 font-semibold ${unavailable ? "text-ink-muted" : "text-ink"}`}>
        <span>{label}</span>
        {unavailable && <span className="whitespace-nowrap text-xs font-normal">· Chưa có món</span>}
      </span>
      <span className="text-sm text-ink-muted">{hint}</span>
    </button>
  );
}
