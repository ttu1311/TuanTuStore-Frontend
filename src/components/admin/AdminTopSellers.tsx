import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import AdminSectionHeader from "@/components/admin/AdminSectionHeader";
import RankMedal from "@/components/admin/RankMedal";
import RegionChip from "@/components/admin/RegionChip";
import { formatVND } from "@/lib/format";
import type { ProductStat } from "@/lib/stats";

// Cột bên phải (số đã bán và doanh thu) rộng cố định để thẳng hàng giữa các dòng. Chỉ để cạnh tên khi khung đủ rộng
// (dưới sm và ở lg – xl khung hẹp nên hai số xuống hàng dưới tên).
const rowGrid =
  "grid grid-cols-[2rem_2.75rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[2rem_2.75rem_minmax(0,1fr)_7rem] lg:grid-cols-[2rem_2.75rem_minmax(0,1fr)] xl:grid-cols-[2rem_2.75rem_minmax(0,1fr)_7rem]";
const numbersPlace = "col-start-3 sm:col-start-auto lg:col-start-3 xl:col-start-auto";

// Khung "Bán chạy nhất" (5 món ở trang Tổng quan, 10 món ở trang Thống kê theo kỳ đang chọn). Danh sách đã xếp sẵn bằng topSellers
// (src/lib/stats.ts). Số đã bán không tính đơn hủy; doanh thu là tiền hàng của món trong các đơn đã hoàn thành.
export default function AdminTopSellers({
  sellers,
  id = "top-title",
  title = "Bán chạy nhất",
  description = "Đã bán không tính đơn hủy; doanh thu tính đơn hoàn thành",
  empty = "Chưa có lượt mua nào. Khi có đơn hàng, 5 món bán chạy nhất sẽ hiện ở đây.",
  footer,
}: {
  sellers: ProductStat[];
  id?: string;
  title?: string;
  description?: ReactNode;
  empty?: string;
  footer?: ReactNode; // liên kết ở chân khung (mặc định: "Xem thống kê theo sản phẩm →")
}) {
  const best = sellers[0]?.sold ?? 1;

  return (
    <section aria-labelledby={id} className="flex h-full flex-col rounded-xl border border-line bg-white p-5">
      <AdminSectionHeader icon="award" tone="bg-primary-soft text-primary" id={id} title={title} description={description} />

      {sellers.length === 0 ? (
        <p className="mt-5 rounded-lg border border-dashed border-line bg-surface px-4 py-8 text-center text-sm text-ink-muted">
          {empty}
        </p>
      ) : (
        <ol className="mt-4 space-y-1" aria-label={title}>
          {sellers.map((stat, index) => (
            <li
              key={stat.product.id}
              className={`${rowGrid} rounded-lg px-2 py-2.5 transition-colors duration-150 hover:bg-surface has-[a:focus-visible]:bg-surface`}
            >
              <RankMedal rank={index + 1} />
              <Image src={stat.product.image} width={44} height={44} alt="" className="h-11 w-11 max-w-none rounded-lg object-cover" />

              <div className="min-w-0">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                  <Link
                    href={`/admin/san-pham/${stat.product.id}/sua`}
                    className="min-w-0 break-words text-sm font-medium text-ink transition-colors duration-200 hover:text-primary focus-visible:text-primary"
                  >
                    {stat.product.name}
                  </Link>
                  <RegionChip region={stat.product.region} />
                </div>
                <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-surface" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-gold-light to-primary"
                    style={{ width: `${(stat.sold / best) * 100}%` }}
                  />
                </span>
              </div>

              <div className={`${numbersPlace} flex items-baseline justify-between gap-3 text-right sm:block lg:flex xl:block`}>
                <p className="whitespace-nowrap text-sm font-bold tabular-nums text-ink">{stat.sold} đã bán</p>
                <p className="whitespace-nowrap text-xs tabular-nums text-ink-muted">{formatVND(stat.revenue)}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {footer !== undefined ? (
        footer
      ) : (
        <p className="mt-auto pt-4">
          <Link href="/admin/thong-ke" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Xem thống kê theo sản phẩm →
          </Link>
        </p>
      )}
    </section>
  );
}
