"use client";

import { useId, useState, type ReactNode } from "react";

// Nút "i" nhỏ kèm lời giải thích dài: rê chuột hoặc focus bàn phím thì hiện, bấm để mở / đóng (cho màn hình cảm ứng), Esc để đóng.
export default function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <span className="relative inline-flex" onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setOpen(!open)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
        className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white font-serif text-sm font-bold italic text-ink-muted transition-colors duration-200 hover:border-primary hover:text-primary"
      >
        i
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute right-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-3rem))] rounded-lg border border-line bg-white p-3 text-left text-sm font-normal leading-relaxed text-ink shadow-card"
        >
          {children}
        </span>
      )}
    </span>
  );
}
