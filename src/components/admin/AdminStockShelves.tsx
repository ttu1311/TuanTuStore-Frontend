import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import { LOW_STOCK } from "@/lib/cart";
import { productProvince } from "@/lib/products";
import type { Product, Region } from "@/types";

// Hai khung "kệ hàng" ở trang Tổng quan: "Sản phẩm hết hàng" và "Sản phẩm sắp hết hàng" (còn 1..LOW_STOCK).
// Danh sách đã lọc và xếp sẵn ở src/lib/stats.ts (soldOutProducts, lowStockProducts).
// Không dựa vào màu đơn thuần: mỗi dòng luôn có chữ "Hết hàng" hoặc "Còn N".

const VISIBLE_ROWS = 6; // quá số dòng này thì danh sách cuộn trong khung

const cardTitle = "font-display text-xl font-semibold text-ink";
const brandFont = "font-[family-name:var(--font-brand)]"; // Lora, như logo: chỉ dùng cho dòng phụ nghiêng và con dấu

// Nhãn miền: chữ màu của miền trên nền nhạt cùng tông (tương phản 5,2:1 trở lên)
const regionChip: Record<Region, { short: string; className: string }> = {
  bac: { short: "Bắc", className: "bg-che-soft text-che" },
  trung: { short: "Trung", className: "bg-brown-soft text-brown" },
  nam: { short: "Nam", className: "bg-gold-soft text-gold-ink" },
};

export default function AdminStockShelves({ soldOut, lowStock }: { soldOut: Product[]; lowStock: Product[] }) {
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <Shelf
        id="sold-out-title"
        title="Sản phẩm hết hàng"
        tagline="Kệ đã trống, chờ hàng về"
        badge="Hết hàng"
        badgeClass="bg-sale text-white"
        items={soldOut}
        empty="Kho còn đầy đủ, chưa món nào hết hàng."
        emptyIcon="check"
      />
      <Shelf
        id="low-stock-title"
        title="Sản phẩm sắp hết hàng"
        tagline="Mấy món trên kệ đang vơi dần"
        badge="Sắp hết"
        badgeClass="bg-gold-soft text-gold-ink"
        items={lowStock}
        empty={`Mọi sản phẩm còn hơn ${LOW_STOCK} trong kho.`}
        emptyIcon="bag"
      />
    </div>
  );
}

function Shelf({ id, title, tagline, badge, badgeClass, items, empty, emptyIcon }: {
  id: string;
  title: string;
  tagline: string;
  badge: string;
  badgeClass: string;
  items: Product[];
  empty: string;
  emptyIcon: "check" | "bag";
}) {
  const scrolls = items.length > VISIBLE_ROWS;
  const rows = (
    <ul className="space-y-2">
      {items.map((product) => (
        <ShelfRow key={product.id} product={product} />
      ))}
    </ul>
  );

  return (
    <section aria-labelledby={id} className="flex flex-col rounded-xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 id={id} className={cardTitle}>
          {title}
        </h2>
        <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${badgeClass}`}>
          {badge} · {items.length}
        </span>
      </div>
      <p className={`${brandFont} mt-0.5 text-sm italic text-ink-muted`}>{tagline}</p>

      {items.length === 0 ? (
        <EmptyShelf icon={emptyIcon}>{empty}</EmptyShelf>
      ) : scrolls ? (
        <>
          {/* Vùng cuộn nhận được focus để cuộn bằng bàn phím; cao vừa khoảng VISIBLE_ROWS dòng */}
          <div
            role="region"
            aria-label={`${title}: ${items.length} món, cuộn để xem hết`}
            tabIndex={0}
            className="mt-4 max-h-[29rem] overflow-y-auto overscroll-contain rounded-lg bg-surface p-2"
          >
            {rows}
          </div>
          <p className="mt-2 text-xs text-ink-muted">Cuộn trong khung để xem đủ {items.length} món.</p>
        </>
      ) : (
        <div className="mt-4 rounded-lg bg-surface p-2">{rows}</div>
      )}
    </section>
  );
}

// Một món trên kệ: ảnh, tên, nhãn miền + tỉnh, mức kho (hoặc con dấu "Hết hàng") và nút "Nhập thêm".
// Dưới 640px phần mức kho và nút xuống một hàng riêng bên dưới tên, để tên không bị bóp hẹp.
function ShelfRow({ product }: { product: Product }) {
  const soldOut = product.stock <= 0;
  const chip = regionChip[product.region];
  return (
    <li className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-lg border border-line bg-white px-3 py-2.5 shadow-[0_2px_0_rgb(var(--c-brown)/0.12)] transition-[transform,box-shadow,border-color] duration-200 hover:border-primary/30 hover:shadow-card motion-safe:hover:-translate-y-0.5 has-[a:focus-visible]:border-primary/40 sm:grid-cols-[2.75rem_minmax(0,1fr)_auto]">
      <Image
        src={product.image}
        width={44}
        height={44}
        alt=""
        className={`h-11 w-11 max-w-none rounded-md object-cover ${soldOut ? "opacity-60 grayscale" : ""}`}
      />
      <div className="min-w-0">
        <p className="break-words text-sm font-semibold leading-snug text-ink">{product.name}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-ink-muted">
          <span className={`rounded px-1.5 py-px font-semibold ${chip.className}`}>{chip.short}</span>
          <span>{productProvince(product)}</span>
        </p>
        {!soldOut && <StockGauge stock={product.stock} />}
      </div>
      <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:justify-end">
        {soldOut ? <SoldOutStamp /> : <StockLeft stock={product.stock} />}
        <Link
          href={`/admin/san-pham/${product.id}/sua`}
          aria-label={`Nhập thêm ${product.name}`}
          className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-md border border-primary/40 bg-white px-2.5 text-xs font-semibold text-primary transition-colors duration-200 hover:bg-primary-soft"
        >
          <Icon name="plus" size={14} />
          Nhập thêm
        </Link>
      </div>
    </li>
  );
}

// Thanh mức kho: LOW_STOCK ô như các ngăn kệ, tô số ô bằng số hàng còn lại.
// Màu đi từ vàng (còn LOW_STOCK) sang cam đậm (còn 1). Chỉ để nhìn: con số "Còn N" bên cạnh mới là thông tin chính.
function StockGauge({ stock }: { stock: number }) {
  const urgency = LOW_STOCK > 1 ? (LOW_STOCK - stock) / (LOW_STOCK - 1) : 1; // 0 khi còn LOW_STOCK, 1 khi còn 1
  const fill = `color-mix(in srgb, rgb(var(--c-primary-dark)) ${Math.round(urgency * 100)}%, rgb(var(--c-gold-light)))`;
  return (
    <span className="mt-2 flex w-full max-w-[9rem] gap-1" aria-hidden="true">
      {Array.from({ length: LOW_STOCK }, (_, index) => (
        <span
          key={index}
          className={`h-1.5 flex-1 rounded-full ${index < stock ? "" : "bg-line"}`}
          style={index < stock ? { backgroundColor: fill } : undefined}
        />
      ))}
    </span>
  );
}

// "Còn N": cam đậm khi còn ít (nửa dưới của LOW_STOCK), vàng đất khi còn khá hơn; cả hai trên 7:1 với nền trắng
function StockLeft({ stock }: { stock: number }) {
  const urgent = stock <= Math.ceil(LOW_STOCK / 2);
  return (
    <span className={`whitespace-nowrap text-sm font-bold tabular-nums ${urgent ? "text-primary-dark" : "text-gold-ink"}`}>
      Còn {stock}
    </span>
  );
}

// Con dấu mộc "HẾT HÀNG": viền đỏ đôi, hơi nghiêng, chữ in hoa có chân (Lora). Đỏ trên trắng 6,3:1.
function SoldOutStamp() {
  return (
    <span
      className={`${brandFont} inline-block -rotate-6 whitespace-nowrap rounded-[3px] border-2 border-sale px-1.5 py-1 text-[11px] font-bold uppercase leading-none tracking-[0.14em] text-sale ring-1 ring-sale/40 ring-offset-2`}
    >
      Hết hàng
    </span>
  );
}

function EmptyShelf({ icon, children }: { icon: "check" | "bag"; children: ReactNode }) {
  return (
    <div className="mt-4 flex flex-1 items-center gap-3 rounded-lg border border-dashed border-line bg-surface px-4 py-6">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-che-soft text-che" aria-hidden="true">
        <Icon name={icon} size={20} />
      </span>
      <p className="text-sm text-ink">{children}</p>
    </div>
  );
}
