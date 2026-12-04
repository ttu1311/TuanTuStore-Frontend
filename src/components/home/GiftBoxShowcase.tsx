"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { showcaseBox } from "@/lib/giftBox";
import { regionKeys, regions } from "@/lib/regions";

// Khung vẽ 400 × 290. Ba ngăn vuông rộng 104, cách nhau 6; ảnh đặt lọt trong ngăn (chừa viền 4).
const slots = [38, 148, 258];

// Hộp quà vẽ nét mảnh, nắp hơi nghiêng, ba ngăn chứa ảnh thật của ba món còn hàng (mỗi miền một món), chọn ngẫu nhiên
// mỗi lần tải trang. Món chỉ được chọn sau khi dữ liệu tải xong (isReady), nên server và trình duyệt vẽ giống nhau.
export default function GiftBoxShowcase() {
  const { isReady, products } = useStore();
  const [seeds] = useState(() => regionKeys.map(() => Math.random()));
  const picks = isReady ? showcaseBox(products, seeds) : [];

  return (
    <div className="relative w-full max-w-[27rem]">
      <svg viewBox="0 0 400 290" aria-hidden="true" className="block h-auto w-full">
        {/* Bóng đổ nhẹ */}
        <ellipse cx={200} cy={272} rx={186} ry={9} className="fill-brown/10" />
        <ellipse cx={200} cy={268} rx={150} ry={5} className="fill-brown/10" />
        {/* Nắp hộp, nghiêng nhẹ, hai đường viền và dải ruy băng kép */}
        <g transform="rotate(-5 200 62)" fill="none" className="stroke-brown">
          <rect x={44} y={28} width={312} height={64} rx={7} className="fill-gold-soft" strokeWidth={1.25} />
          <rect x={51} y={35} width={298} height={50} rx={4} className="stroke-brown/35" strokeWidth={0.75} />
          <path d="M193 28V92M207 28V92" className="stroke-gold" strokeWidth={1} />
          <circle cx={200} cy={60} r={13} className="fill-gold-soft stroke-gold" strokeWidth={1} />
          <path d="M200 52L208 60L200 68L192 60Z" className="stroke-gold" strokeWidth={1} />
        </g>
        {/* Thân hộp */}
        <rect x={18} y={108} width={364} height={156} rx={10} className="fill-brown-soft stroke-brown" strokeWidth={1.25} />
        <rect x={26} y={116} width={348} height={140} rx={6} fill="none" className="stroke-brown/35" strokeWidth={0.75} />
        {slots.map((x) => (
          <rect key={x} x={x} y={124} width={104} height={104} rx={5} className="fill-white stroke-brown/60" strokeWidth={0.75} />
        ))}
        <g textAnchor="middle" className="fill-brown text-[11px] font-bold uppercase tracking-[0.25em]">
          {regionKeys.map((region, index) => (
            <text key={region} x={slots[index] + 53} y={246}>
              {regions[region].label.replace("Miền ", "")}
            </text>
          ))}
        </g>
      </svg>
      {picks.map(({ region, product }, index) =>
        product ? (
          <Link
            key={region}
            href={`/san-pham/${product.id}`}
            title={product.name}
            aria-label={`${regions[region].label}: ${product.name}`}
            // Vị trí theo phần trăm của khung vẽ
            style={{ left: `${(slots[index] + 4) / 4}%`, top: `${(128 / 290) * 100}%`, width: "24%" }}
            className="absolute aspect-square overflow-hidden rounded-[3px] motion-safe:animate-fade-in"
          >
            <Image src={product.image} fill alt="" sizes="104px" className="object-cover transition-transform duration-500 ease-out motion-safe:hover:scale-110" />
          </Link>
        ) : null
      )}
    </div>
  );
}
