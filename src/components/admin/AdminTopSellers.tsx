import Image from "next/image";
import Link from "next/link";
import AdminSectionHeader from "@/components/admin/AdminSectionHeader";
import RegionChip from "@/components/admin/RegionChip";
import { formatVND } from "@/lib/format";
import type { ProductStat } from "@/lib/stats";

// Huy chương hạng 1–3: nền chuyển màu vàng / bạc / đồng, chữ số đậm màu tối (tương phản ≥ 4,5:1), nên không dựa vào màu đơn thuần
const medal = [
  "bg-gradient-to-br from-[#F2D27A] to-[#D9A532] text-[#4A3000]", // vàng
  "bg-gradient-to-br from-[#EFEDEB] to-[#B5AFAA] text-ink", // bạc
  "bg-gradient-to-br from-[#E9C19A] to-[#CD8F5A] text-[#3B1D07]", // đồng
];

// Cột bên phải (số đã bán và doanh thu) rộng cố định để thẳng hàng giữa các dòng. Chỉ để cạnh tên khi khung đủ rộng
// (dưới sm và ở lg – xl khung hẹp nên hai số xuống hàng dưới tên).
const rowGrid =
  "grid grid-cols-[2rem_2.75rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[2rem_2.75rem_minmax(0,1fr)_7rem] lg:grid-cols-[2rem_2.75rem_minmax(0,1fr)] xl:grid-cols-[2rem_2.75rem_minmax(0,1fr)_7rem]";
const numbersPlace = "col-start-3 sm:col-start-auto lg:col-start-3 xl:col-start-auto";

// Khung "Bán chạy nhất": 5 món bán nhiều nhất. Danh sách đã xếp sẵn bằng topSellers (src/lib/stats.ts).
// Số đã bán không tính đơn hủy; doanh thu là tiền hàng của món trong các đơn đã hoàn thành.
export default function AdminTopSellers({ sellers }: { sellers: ProductStat[] }) {
  const best = sellers[0]?.sold ?? 1;

  return (
    <section aria-labelledby="top-title" className="flex h-full flex-col rounded-xl border border-line bg-white p-5">
      <AdminSectionHeader
        icon="award"
        tone="bg-primary-soft text-primary"
        id="top-title"
        title="Bán chạy nhất"
        description="Đã bán không tính đơn hủy; doanh thu tính đơn hoàn thành"
      />

      {sellers.length === 0 ? (
        <p className="mt-5 rounded-lg border border-dashed border-line bg-surface px-4 py-8 text-center text-sm text-ink-muted">
          Chưa có lượt mua nào. Khi có đơn hàng, 5 món bán chạy nhất sẽ hiện ở đây.
        </p>
      ) : (
        <ol className="mt-4 space-y-1" aria-label="5 món bán chạy nhất">
          {sellers.map((stat, index) => (
            <li
              key={stat.product.id}
              className={`${rowGrid} rounded-lg px-2 py-2.5 transition-colors duration-150 hover:bg-surface has-[a:focus-visible]:bg-surface`}
            >
              <span
                className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold tabular-nums ${
                  index < 3 ? `${medal[index]} shadow-sm` : "bg-surface text-ink-muted"
                }`}
              >
                <span className="sr-only">Hạng </span>
                {index + 1}
              </span>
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

      <p className="mt-auto pt-4">
        <Link href="/admin/thong-ke" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          Xem thống kê theo sản phẩm →
        </Link>
      </p>
    </section>
  );
}
