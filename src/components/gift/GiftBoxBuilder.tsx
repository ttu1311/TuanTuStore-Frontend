"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import FreeShippingProgress from "@/components/cart/FreeShippingProgress";
import ContentSidebar from "@/components/layout/PageLayout";
import Icon from "@/components/ui/Icon";
import LoadingState from "@/components/ui/LoadingState";
import { btnBase, btnPrimary, btnSecondary, btnSmall } from "@/components/ui/buttons";
import { useStore } from "@/context/StoreContext";
import { occasions } from "@/data/occasions";
import { formatVND } from "@/lib/format";
import {
  ANY,
  activeCriteria,
  budgets,
  eligibleProducts,
  emptySlotMessage,
  hasAnyMatch,
  noMatchAnywhereMessage,
  offCriteriaNote,
  randomPick,
  suggestBox,
  type BoxCriteria,
} from "@/lib/giftBox";
import { regionKeys, regions } from "@/lib/regions";
import { soldCounts } from "@/lib/reviews";
import type { Product, Region } from "@/types";

// Lựa chọn của khách cho từng miền: null = chưa đụng tới (theo món tự ghép nếu đang bật), EMPTY = khách đã bỏ món khỏi ô
type Choice = Record<Region, string | null>;
const noChoice: Choice = { bac: null, trung: null, nam: null };
// Miền nào đang mở "Xem tất cả món" (khi có tiêu chí, mặc định chỉ hiện món hợp lựa chọn)
const noShowAll: Record<Region, boolean> = { bac: false, trung: false, nam: false };
const EMPTY = "";

const chipBase = "inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors duration-200";

// "Hộp quà Ba Miền": hộp bắt đầu TRỐNG, khách chọn từng món (mỗi miền một món). Hệ thống chỉ ghép sẵn khi khách CHỦ ĐỘNG
// yêu cầu: đến từ trang chủ với dịp / ngân sách, chọn dịp / ngân sách ở đây, hoặc bấm "Gợi ý ngẫu nhiên".
// Khách đổi hay bỏ từng ô tùy ý rồi thêm cả hộp (đủ 3 món) vào giỏ, và được chuyển sang giỏ hàng.
// Ở bước thanh toán, khách tích "Gói quà và kèm thiệp" để được gói chung một hộp và in lời nhắn (miễn phí).
// initial: dịp và ngân sách chọn sẵn từ trang chủ (?dip=…&ngan-sach=…), hoặc "bất kỳ" khi vào thẳng trang này.
export default function GiftBoxBuilder({ initial }: { initial: BoxCriteria }) {
  const router = useRouter();
  const { isReady, products, orders, productViews, addManyToCart } = useStore();
  const [criteria, setCriteria] = useState<BoxCriteria>(initial);
  const byRegion = Object.fromEntries(
    // Món hết hàng không chọn được cho hộp quà
    regionKeys.map((key) => [key, products.filter((p) => p.region === key && p.stock > 0)])
  ) as Record<Region, Product[]>;
  // null = dùng món hệ thống ghép sẵn; khách bấm chọn thì lưu lựa chọn của khách
  const [chosen, setChosen] = useState<Choice>(noChoice);
  // Có dùng món tự ghép (suggestBox) để điền các ô chưa chọn không. Chỉ khi khách yêu cầu: xem chú thích đầu file.
  const [autoFill, setAutoFill] = useState(activeCriteria(initial) > 0);
  const [showAll, setShowAll] = useState(noShowAll);

  if (!isReady) return <LoadingState text="Đang tải đặc sản…" />;

  // Món ghép sẵn theo dịp + ngân sách; đổi dịp hay ngân sách thì ghép lại từ đầu (bỏ các lựa chọn tay)
  const auto = suggestBox(products, criteria, soldCounts(orders), productViews);
  const activeCount = activeCriteria(criteria);
  // Món khớp đủ dịp + ngân sách của từng miền (chưa chọn tiêu chí thì là mọi món còn hàng)
  const eligible = Object.fromEntries(
    regionKeys.map((key) => [key, eligibleProducts(products, key, criteria)])
  ) as Record<Region, Product[]>;
  const picks = regionKeys.map((key) => {
    const id = chosen[key] === EMPTY ? null : (chosen[key] ?? (autoFill ? (auto[key]?.id ?? null) : null));
    return { region: key, product: byRegion[key].find((p) => p.id === id) };
  });
  const count = picks.filter((pick) => pick.product).length;
  const complete = count === picks.length;
  // Miền không có món nào khớp đủ tiêu chí: ô được để trống, hộp vẫn thêm vào giỏ được với các ô đã có món
  const noMatch = (region: Region) => activeCount > 0 && eligible[region].length === 0;
  const canAdd = count > 0 && picks.every((pick) => pick.product || noMatch(pick.region));
  // Cả ba miền đều không có món khớp (ví dụ mở thẳng URL có tổ hợp trống): khung hộp gộp lại thành một câu
  const allEmpty = activeCount > 0 && regionKeys.every(noMatch);
  // Nút dịp / ngân sách nào, nếu chọn, sẽ cho hộp trống cả ba miền thì khóa trước; trả về câu giải thích (title) hoặc null
  function unavailableReason(patch: Partial<BoxCriteria>) {
    const next = { ...criteria, ...patch };
    if (Object.values(patch).every((value) => value === ANY) || hasAnyMatch(products, next)) return null;
    return noMatchAnywhereMessage(next);
  }
  const total = picks.reduce((sum, pick) => sum + (pick.product?.price ?? 0), 0);

  // Chọn một dịp / ngân sách cụ thể thì ghép lại từ đầu (bỏ các lựa chọn tay). Chọn lại "bất kỳ" thì KHÔNG xóa món khách đã
  // tự chọn: còn tiêu chí kia thì chỉ ghép lại các ô chưa có món; cả hai đều "bất kỳ" thì thôi tự ghép, giữ các món tự chọn.
  function changeCriteria(patch: Partial<BoxCriteria>) {
    const next = { ...criteria, ...patch };
    const specific = Object.values(patch).some((value) => value !== ANY);
    setCriteria(next);
    setAutoFill(activeCriteria(next) > 0);
    setChosen(specific ? noChoice : (Object.fromEntries(regionKeys.map((key) => [key, chosen[key] === EMPTY ? null : chosen[key]])) as Choice));
    setShowAll(noShowAll);
  }

  function choose(region: Region, productId: string) {
    setChosen({ ...chosen, [region]: productId });
  }

  // Bỏ món khỏi ô (kể cả món tự ghép): ô trở về trống
  function removePick(region: Region) {
    setChosen({ ...chosen, [region]: EMPTY });
  }

  // Cuộn mượt tới một phần của trang (scroll-padding của html chừa chỗ cho Header dính; dưới lg Header cao hơn
  // nên các đích cuộn có thêm scroll-mt-14)
  function scrollToId(id: string) {
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }

  // "Gợi ý ngẫu nhiên": có dịp / ngân sách thì chỉ bốc trong các món khớp đủ (cố tránh món đang nằm trong ô);
  // chưa chọn tiêu chí nào thì mỗi miền một món còn hàng bất kỳ như cũ
  function surprise() {
    setAutoFill(true);
    const next = {} as Choice;
    for (const { region, product } of picks) {
      const pick = activeCount > 0 ? randomPick(eligible[region], product?.id ?? null) : randomPick(byRegion[region], null);
      next[region] = pick?.id ?? null;
    }
    setChosen(next);
  }

  // Thêm cả hộp rồi chuyển thẳng sang giỏ hàng (các món được tick sẵn)
  function addBox() {
    const ids = picks.flatMap((pick) => (pick.product ? [pick.product.id] : []));
    if (addManyToCart(ids, "Đã thêm Hộp quà Ba Miền vào giỏ hàng")) router.push("/gio-hang");
  }

  // Dòng ghi dưới tên miền (chỉ khi có tiêu chí): món trong ô hợp lựa chọn, món khách tự chọn ngoài khung,
  // hoặc vì sao ô trống. `warn` = câu cần khách để ý (màu vàng đất thay cho màu chè).
  function reasonFor(region: Region, product: Product | undefined) {
    if (activeCount === 0) return null;
    if (product) {
      const note = offCriteriaNote(product, criteria);
      if (note) return { text: note, warn: true };
      const text = ["Đúng dịp", "Đúng ngân sách"]
        .filter((_, index) => (index === 0 ? criteria.occasion !== ANY : criteria.budget !== ANY))
        .join(" · ");
      return { text, warn: false };
    }
    return noMatch(region) ? { text: emptySlotMessage(regions[region].label, criteria), warn: true } : null;
  }

  return (
    <>
      <ContentSidebar
        sticky
        sidebarLabel="Hộp quà của bạn"
        sidebar={
          <div id="gift-box-panel" className="scroll-mt-14 rounded-xl border border-line bg-white p-6">
            <h2 className="font-display text-2xl font-semibold text-ink">Hộp quà của bạn</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Đã chọn {count}/{picks.length} món
            </p>
            {/* Ba ô của hộp quà, mỗi ô một miền: trống cho tới khi khách chọn món */}
            <ul className="mt-4 grid grid-cols-3 gap-2">
              {picks.map(({ region, product }) => (
                <li key={region} className="min-w-0 text-center">
                  {product ? (
                    <div className="relative overflow-hidden rounded-lg border-2 border-dashed border-line bg-surface">
                      {/* key: đổi món thì ảnh hiện lại với hiệu ứng phóng ra */}
                      <Image
                        key={product.id}
                        src={product.image}
                        alt=""
                        width={160}
                        height={160}
                        className="block aspect-square h-auto w-full animate-pop-in object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePick(region)}
                        aria-label={`Bỏ ${product.name} khỏi hộp quà`}
                        className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-ink/75 text-white transition-colors duration-200 hover:bg-ink focus-visible:ring-[3px] focus-visible:ring-primary-soft"
                      >
                        <Icon name="x" size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => scrollToId(`gift-${region}`)}
                      aria-label={`Chọn món ${regions[region].label}`}
                      className="relative flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-line bg-surface text-ink-muted transition-colors duration-200 hover:border-primary hover:text-primary focus-visible:ring-[3px] focus-visible:ring-primary-soft"
                    >
                        <Icon name="plus" size={20} />
                      <span className="text-xs">Chọn món</span>
                    </button>
                  )}
                  <p className="mt-1.5 truncate text-xs text-ink-muted">{regions[region].label}</p>
                </li>
              ))}
            </ul>
            {/* Ô trống vì miền đó không có món khớp đủ lựa chọn; trống cả ba miền thì một câu chung và nút bỏ tiêu chí */}
            {allEmpty ? (
              <div className="mt-3 rounded-lg bg-gold-soft p-3 text-sm text-gold-ink">
                <p>{noMatchAnywhereMessage(criteria, true)}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {criteria.budget !== ANY && (
                    <button type="button" onClick={() => changeCriteria({ budget: ANY })} className={`${btnBase} ${btnSecondary} ${btnSmall}`}>
                      Bỏ ngân sách
                    </button>
                  )}
                  {criteria.occasion !== ANY && (
                    <button type="button" onClick={() => changeCriteria({ occasion: ANY })} className={`${btnBase} ${btnSecondary} ${btnSmall}`}>
                      Bỏ dịp tặng
                    </button>
                  )}
                </div>
              </div>
            ) : picks.some((pick) => !pick.product && noMatch(pick.region)) && (
              <ul className="mt-3 space-y-1 text-xs text-gold-ink">
                {picks
                  .filter((pick) => !pick.product && noMatch(pick.region))
                  .map((pick) => (
                    <li key={pick.region}>{emptySlotMessage(regions[pick.region].label, criteria)}</li>
                  ))}
              </ul>
            )}

            <dl className="mt-4 space-y-2 border-t border-line pt-4">
              {picks.map(({ region, product }) => (
                <div key={region} className="flex justify-between gap-3 text-sm">
                  <dt className={`min-w-0 break-words ${product ? "text-ink" : "text-ink-muted"}`}>
                    {product?.name ?? `Chưa có món ${regions[region].label}`}
                    {/* Món khách tự chọn ngoài dịp / ngân sách: vẫn được, nhưng ghi rõ */}
                    {product && activeCount > 0 && offCriteriaNote(product, criteria) && (
                      <span className="mt-0.5 block text-xs font-medium text-gold-ink">{offCriteriaNote(product, criteria)}</span>
                    )}
                  </dt>
                  <dd className="shrink-0 text-ink-muted">{product ? formatVND(product.price) : "—"}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-3 border-t border-line pt-3">
                <dt className="font-semibold text-ink">Giá cả hộp</dt>
                <dd className="text-xl font-bold text-primary">{count === 0 ? "—" : formatVND(total)}</dd>
              </div>
            </dl>

            <div className="mt-4">
              <FreeShippingProgress subtotal={total} />
            </div>

            {/* Riêng nút này cho chữ xuống dòng (btnBase dùng chung có whitespace-nowrap, nên cần !) để không bị cắt trên điện thoại */}
            <button
              type="button"
              onClick={addBox}
              disabled={!canAdd}
              className={`${btnBase} ${btnPrimary} mt-5 w-full !whitespace-normal py-3 text-center !leading-snug disabled:opacity-60`}
            >
              <Icon name="bag" size={18} className="shrink-0" />
              {complete
                ? "Thêm hộp quà vào giỏ"
                : canAdd
                  ? `Thêm hộp quà (${count} món) vào giỏ`
                  : allEmpty
                    ? "Chưa có món phù hợp"
                    : `Chọn thêm ${picks.length - count} món`}
            </button>
            <p className="mt-4 text-sm text-ink-muted">
              Ở bước thanh toán, tích <span className="font-medium text-ink">“Gói quà và kèm thiệp”</span> để ba món được gói
              chung một hộp kèm lời nhắn của bạn, miễn phí.
            </p>
          </div>
        }
      >
        {/* Hai câu hỏi: đổi bất cứ lúc nào, hộp được ghép lại. Không chọn cũng được. */}
        <section aria-labelledby="box-criteria-title" className="mb-8 rounded-xl bg-surface p-5">
          <h2 id="box-criteria-title" className="font-display text-xl font-semibold text-ink">
            Hộp quà hợp với…
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Chọn dịp và ngân sách, mình ghép sẵn mỗi miền một món hợp nhất. Không chọn cũng được, và bạn đổi món nào cũng được.
          </p>
          <div role="group" aria-label="Dịp tặng" className="mt-4 flex flex-wrap gap-2">
            {[...occasions.map((o) => ({ id: o.id, label: o.label })), { id: ANY, label: "Dịp nào cũng được" }].map((item) => (
              <CriteriaChip
                key={item.id}
                label={item.label}
                pressed={criteria.occasion === item.id}
                unavailable={unavailableReason({ occasion: item.id })}
                onClick={() => changeCriteria({ occasion: item.id })}
              />
            ))}
          </div>
          <div role="group" aria-label="Ngân sách cho mỗi món" className="mt-2 flex flex-wrap gap-2">
            {budgets.map((item) => (
              <CriteriaChip
                key={item.id}
                label={item.id === ANY ? "Ngân sách không giới hạn" : item.label}
                pressed={criteria.budget === item.id}
                unavailable={unavailableReason({ budget: item.id })}
                onClick={() => changeCriteria({ budget: item.id })}
              />
            ))}
          </div>
        </section>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-ink-muted">Mỗi miền một món. Món đang chọn có viền đậm.</p>
          <button type="button" onClick={surprise} className={`${btnBase} ${btnSecondary} ${btnSmall}`}>
            Gợi ý ngẫu nhiên
          </button>
        </div>

        <div className="space-y-10">
          {picks.map(({ region, product: picked }) => {
            const reason = reasonFor(region, picked);
            const eligibleIds = new Set(eligible[region].map((product) => product.id));
            // Có tiêu chí thì mặc định chỉ hiện món hợp lựa chọn (cộng món đang nằm trong ô, để khách không "mất" món của mình)
            const filtered = activeCount > 0 && !showAll[region];
            const list = filtered
              ? byRegion[region].filter((product) => eligibleIds.has(product.id) || product.id === picked?.id)
              : byRegion[region];
            const canExpand = activeCount > 0 && eligible[region].length < byRegion[region].length;
            return (
              <fieldset key={region} id={`gift-${region}`} className="m-0 min-w-0 scroll-mt-14 border-0 p-0 lg:scroll-mt-0">
                <legend className="mb-1 flex items-center gap-2 font-display text-2xl font-semibold text-ink">
                  {regions[region].label}
                </legend>
                {/* Món trong ô có hợp dịp / ngân sách không, hoặc vì sao ô trống */}
                <p className={`mb-4 min-h-5 text-sm font-medium ${reason?.warn ? "text-gold-ink" : "text-che"}`}>{reason?.text}</p>
                {byRegion[region].length === 0 ? (
                  <p className="text-ink-muted">Miền này hiện chưa có sản phẩm.</p>
                ) : (
                  <>
                    <div id={`gift-list-${region}`} className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                      {list.map((product) => {
                        const isPicked = product.id === picked?.id;
                        return (
                          // Mỗi lựa chọn là một radio (bàn phím: Tab vào nhóm, phím mũi tên để đổi món)
                          <label
                            key={product.id}
                            className={`group relative cursor-pointer overflow-hidden rounded-xl border-2 bg-white transition-colors duration-200 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-primary-soft ${
                              isPicked ? "border-primary" : "border-line hover:border-ink-muted"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`gift-${region}`}
                              value={product.id}
                              checked={isPicked}
                              onChange={() => choose(region, product.id)}
                              className="sr-only"
                            />
                            <Image
                              src={product.image}
                              alt=""
                              width={320}
                              height={320}
                              sizes="(min-width: 640px) 200px, 45vw"
                              className="block aspect-square h-auto w-full object-cover"
                            />
                            {isPicked && (
                              <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white">
                                <Icon name="check" size={16} />
                              </span>
                            )}
                            {/* Món hợp với dịp và ngân sách đã chọn */}
                            {activeCount > 0 && eligibleIds.has(product.id) && (
                              <span className="absolute left-2 top-2 rounded-full bg-che-soft px-2.5 py-1 text-xs font-semibold text-che">
                                Hợp lựa chọn
                              </span>
                            )}
                            <span className="block p-3">
                              <span className="block text-balance font-semibold leading-snug text-ink">{product.name}</span>
                              <span className="mt-0.5 block text-balance text-sm text-ink-muted">
                                {formatVND(product.price)} · {product.pack}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {canExpand && (
                      <button
                        type="button"
                        aria-expanded={showAll[region]}
                        aria-controls={`gift-list-${region}`}
                        onClick={() => setShowAll({ ...showAll, [region]: !showAll[region] })}
                        className={`${list.length > 0 ? "mt-3" : ""} inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline`}
                      >
                        {showAll[region] ? "Chỉ xem món hợp lựa chọn" : `Xem tất cả món miền này (${byRegion[region].length})`}
                        <Icon
                          name="chevron-down"
                          size={16}
                          className={`transition-transform duration-200 motion-reduce:transition-none ${showAll[region] ? "rotate-180" : ""}`}
                        />
                      </button>
                    )}
                  </>
                )}
              </fieldset>
            );
          })}
        </div>
      </ContentSidebar>
      <GiftBottomBar count={count} size={picks.length} total={total} onOpen={() => scrollToId("gift-box-panel")} />
    </>
  );
}

// Một nút dịp / ngân sách. `unavailable` = câu giải thích khi chọn nút này sẽ cho hộp trống cả ba miền:
// nút bị khóa, nhạt đi (viền đứt, chữ phụ) và ghi nhỏ "Chưa có món". Nút đang chọn (mở thẳng URL) vẫn giữ màu đã chọn.
function CriteriaChip({ label, pressed, unavailable, onClick }: { label: string; pressed: boolean; unavailable: string | null; onClick: () => void }) {
  const look = pressed
    ? "border-primary bg-primary-soft text-primary"
    : unavailable
      ? "cursor-not-allowed border-dashed border-line bg-surface text-ink-muted"
      : "border-line bg-white text-ink hover:border-primary";
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={unavailable !== null}
      aria-disabled={unavailable !== null || undefined}
      title={unavailable ?? undefined}
      onClick={onClick}
      className={`${chipBase} ${look} ${unavailable && pressed ? "border-dashed" : ""}`}
    >
      {label}
      {unavailable && <span className="ml-1.5 text-xs font-normal">· Chưa có món</span>}
    </button>
  );
}

// Thanh tóm tắt dính ở đáy màn hình điện thoại / máy tính bảng: khung "Hộp quà của bạn" nằm SAU danh sách món nên khách
// không thấy ô được điền. Thanh có z-30, thấp hơn nút "Lên đầu trang" (z-40) và thông báo giỏ (z-50);
// các nút đó được nâng lên trên thanh nhờ biến --bottom-bar (globals.css), bật bằng class has-gift-bar ở <html>.
function GiftBottomBar({ count, size, total, onOpen }: { count: number; size: number; total: number; onOpen: () => void }) {
  useEffect(() => {
    document.documentElement.classList.add("has-gift-bar");
    return () => document.documentElement.classList.remove("has-gift-bar");
  }, []);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur-sm lg:hidden">
      <button type="button" onClick={onOpen} className="flex h-14 w-full items-center justify-between gap-3 px-4 text-sm">
        <span className="text-ink">
          Hộp quà <span className="font-semibold">{count}/{size}</span>
          <span className="text-ink-muted"> · {count === 0 ? "—" : formatVND(total)}</span>
        </span>
        <span className="font-semibold text-primary">Xem hộp ↓</span>
      </button>
    </div>
  );
}
