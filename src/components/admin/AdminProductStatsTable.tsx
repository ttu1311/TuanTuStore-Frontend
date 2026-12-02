"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import AdminSectionHeader from "@/components/admin/AdminSectionHeader";
import InfoTip from "@/components/admin/InfoTip";
import RegionChip from "@/components/admin/RegionChip";
import SortableTh from "@/components/admin/SortableTh";
import { table, td } from "@/components/admin/tableStyles";
import Icon from "@/components/ui/Icon";
import ShowMoreButton from "@/components/ui/ShowMoreButton";
import { buildCsv } from "@/lib/csv";
import { formatVND } from "@/lib/format";
import { productProvince } from "@/lib/products";
import { regions } from "@/lib/regions";
import { dayKeyOfNumber, type ProductStat } from "@/lib/stats";
import { simplifyText } from "@/lib/text";

// Bảng "Chi tiết theo sản phẩm" mặc định chỉ hiện ngần này dòng đầu (sau khi đã lọc và sắp xếp cả danh sách); phần còn lại mở bằng nút "Xem thêm"
const PRODUCT_ROWS_PREVIEW = 10;

type SortKey = "name" | "sold" | "orderCount" | "revenue" | "views" | "stock";

const columns: { key: SortKey; label: string; numeric: boolean }[] = [
  { key: "name", label: "Sản phẩm", numeric: false },
  { key: "sold", label: "Đã bán", numeric: true },
  { key: "orderCount", label: "Số đơn", numeric: true },
  { key: "revenue", label: "Doanh thu", numeric: true },
  { key: "views", label: "Lượt xem", numeric: true },
  { key: "stock", label: "Tồn kho", numeric: true },
];

function valueOf(stat: ProductStat, key: SortKey) {
  if (key === "name") return stat.product.name;
  if (key === "stock") return stat.product.stock;
  return stat[key];
}

// Số kèm thanh nhỏ để so sánh bằng mắt giữa các dòng (thanh ẩn dưới sm)
function BarCell({ value, max, text, room }: { value: number; max: number; text: string; room: string }) {
  return (
    <span className="flex items-center justify-end gap-2">
      <span className="hidden h-2 w-14 overflow-hidden rounded-full bg-surface sm:block" aria-hidden="true">
        <span className="block h-full rounded-full bg-gradient-to-r from-gold-light to-primary" style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }} />
      </span>
      <span className={`${room} font-semibold tabular-nums`}>{text}</span>
    </span>
  );
}

// Bảng lượt mua theo từng sản phẩm của kỳ đang xem: ô tìm theo tên, bấm tiêu đề cột để sắp xếp (bấm lại đảo chiều), thu gọn 10 dòng,
// hàng tiêu đề dính khi cuộn trong khung bảng, "Tải CSV" cho đúng các dòng đang lọc và sắp xếp.
// Sắp xếp và lọc áp dụng cho CẢ danh sách trước khi cắt 10 dòng; đổi cách sắp xếp thì giữ nguyên trạng thái mở / thu.
export default function AdminProductStatsTable({ stats, from, to }: { stats: ProductStat[]; from: number; to: number }) {
  const [sortKey, setSortKey] = useState<SortKey>("sold");
  const [descending, setDescending] = useState(true);
  // Chỉ là giao diện: không ghi lên URL, không lưu localStorage
  const [rowsExpanded, setRowsExpanded] = useState(false);
  const [query, setQuery] = useState("");

  const needle = simplifyText(query.trim());
  const filtered = needle ? stats.filter((stat) => simplifyText(stat.product.name).includes(needle)) : stats;
  const sorted = [...filtered].sort((a, b) => {
    const x = valueOf(a, sortKey);
    const y = valueOf(b, sortKey);
    const order = typeof x === "string" ? x.localeCompare(String(y), "vi") : x - (y as number);
    // Bằng nhau thì xếp theo tên, để thứ tự luôn ổn định
    return (descending ? -order : order) || a.product.name.localeCompare(b.product.name, "vi");
  });
  const hiddenRows = Math.max(0, sorted.length - PRODUCT_ROWS_PREVIEW);
  const shownRows = rowsExpanded ? sorted : sorted.slice(0, PRODUCT_ROWS_PREVIEW);
  const maxSold = Math.max(1, ...stats.map((stat) => stat.sold));
  const maxRevenue = Math.max(1, ...stats.map((stat) => stat.revenue));
  const totals = filtered.reduce(
    (sum, stat) => ({ sold: sum.sold + stat.sold, revenue: sum.revenue + stat.revenue, views: sum.views + stat.views }),
    { sold: 0, revenue: 0, views: 0 }
  );

  function sortBy(key: SortKey) {
    if (key === sortKey) setDescending(!descending);
    else {
      setSortKey(key);
      setDescending(key !== "name"); // cột số: lớn trước; tên: A → Z
    }
  }

  // Tải đúng các dòng đang lọc và sắp xếp (không chỉ 10 dòng đang hiện)
  function downloadCsv() {
    const csv = buildCsv(
      ["Sản phẩm", "Miền", "Tỉnh", "Đã bán", "Số đơn", "Doanh thu (₫)", "Lượt xem", "Tồn kho"],
      sorted.map((stat) => [
        stat.product.name,
        regions[stat.product.region].label,
        productProvince(stat.product),
        stat.sold,
        stat.orderCount,
        stat.revenue,
        stat.views,
        stat.product.stock,
      ])
    );
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `thong-ke-san-pham_${dayKeyOfNumber(from)}_${dayKeyOfNumber(to)}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section aria-labelledby="product-table-title" className="mt-6 rounded-xl border border-line bg-white p-5">
      <AdminSectionHeader
        icon="receipt"
        tone="bg-brown-soft text-brown"
        id="product-table-title"
        title="Chi tiết theo sản phẩm"
        description="Lượt mua của từng sản phẩm trong kỳ đang xem"
        action={
          <InfoTip label="Cách tính các cột">
            <p>
              <strong>Đã bán</strong> và <strong>Số đơn</strong> tính mọi đơn trừ đơn đã hủy.
            </p>
            <p className="mt-2">
              <strong>Doanh thu</strong> là tiền hàng (giá lúc mua × số lượng) trong các đơn đã hoàn thành, chưa trừ giảm giá và chưa cộng phí vận chuyển, nên có thể khác ô doanh thu ở trang Tổng quan.
            </p>
            <p className="mt-2">
              <strong>Lượt xem</strong> đếm trên trình duyệt này, cho toàn bộ thời gian (lượt xem chưa lưu ngày nên không theo bộ lọc; cần backend để đếm chung mọi khách).
            </p>
          </InfoTip>
        }
      />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 basis-60">
          <label htmlFor="product-search" className="sr-only">
            Tìm sản phẩm theo tên
          </label>
          <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            id="product-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm theo tên sản phẩm…"
            className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary-soft [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => setQuery("")}
              className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-muted transition-colors duration-200 hover:bg-surface hover:text-ink"
            >
              <Icon name="x" size={16} />
            </button>
          )}
        </div>
        <p className="text-sm tabular-nums text-ink-muted" role="status">
          {needle ? `${filtered.length}/${stats.length} sản phẩm` : `${stats.length} sản phẩm`}
        </p>
        <button
          type="button"
          onClick={downloadCsv}
          disabled={sorted.length === 0}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors duration-200 hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="arrow" size={16} className="rotate-90" />
          Tải CSV
        </button>
      </div>

      {/* Bảng cuộn trong khung (ngang khi hẹp, dọc khi mở hết): hàng tiêu đề dính ở đầu khung */}
      <div className="mt-4 max-h-[44rem] overflow-auto rounded-xl border border-line">
        <table className={`${table} min-w-[780px]`}>
          <thead className="[&_th]:sticky [&_th]:top-0 [&_th]:z-10">
            <tr>
              {columns.map((column) => (
                <SortableTh
                  key={column.key}
                  label={column.label}
                  numeric={column.numeric}
                  active={column.key === sortKey}
                  descending={descending}
                  onSort={() => sortBy(column.key)}
                />
              ))}
            </tr>
          </thead>
          <tbody id="product-stats-rows">
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className={`${td} py-10 text-center text-ink-muted`}>
                  {needle ? `Không có sản phẩm nào khớp “${query.trim()}”.` : "Chưa có sản phẩm nào."}
                </td>
              </tr>
            ) : (
              shownRows.map((stat) => (
                <tr key={stat.product.id} className="group even:bg-surface/60">
                  <td className={`${td} min-w-[13rem]`}>
                    <span className="flex items-center gap-3">
                      <Image src={stat.product.image} width={36} height={36} alt="" className="h-9 w-9 max-w-none rounded-md object-cover" />
                      <span className="min-w-0">
                        <Link href={`/admin/san-pham/${stat.product.id}/sua`} className="font-medium transition-colors duration-200 hover:text-primary">
                          {stat.product.name}
                        </Link>
                        <span className="mt-0.5 block">
                          <RegionChip region={stat.product.region} />
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className={`${td} text-right`}>
                    <BarCell value={stat.sold} max={maxSold} text={String(stat.sold)} room="min-w-[2rem]" />
                  </td>
                  <td className={`${td} text-right tabular-nums`}>{stat.orderCount}</td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    <BarCell value={stat.revenue} max={maxRevenue} text={formatVND(stat.revenue)} room="min-w-[5.5rem]" />
                  </td>
                  <td className={`${td} text-right tabular-nums`}>{stat.views}</td>
                  <td className={`${td} text-right tabular-nums ${stat.product.stock <= 0 ? "font-semibold text-sale" : ""}`}>
                    {stat.product.stock <= 0 ? "Hết" : stat.product.stock}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {sorted.length > 0 && (
            <tfoot>
              <tr>
                <td className={`${td} border-t border-line font-semibold`}>
                  {hiddenRows > 0 && !rowsExpanded ? `Tổng cộng (cả ${sorted.length} sản phẩm)` : "Tổng cộng"}
                </td>
                <td className={`${td} border-t border-line text-right font-semibold tabular-nums`}>{totals.sold}</td>
                <td className={`${td} border-t border-line`} />
                <td className={`${td} whitespace-nowrap border-t border-line text-right font-semibold tabular-nums`}>{formatVND(totals.revenue)}</td>
                <td className={`${td} border-t border-line text-right font-semibold tabular-nums`}>{totals.views}</td>
                <td className={`${td} border-t border-line`} />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {hiddenRows > 0 && (
        <div className="mt-2">
          <ShowMoreButton
            expanded={rowsExpanded}
            onToggle={() => setRowsExpanded(!rowsExpanded)}
            controls="product-stats-rows"
            moreLabel={`Xem thêm ${hiddenRows} sản phẩm`}
          />
        </div>
      )}
    </section>
  );
}
