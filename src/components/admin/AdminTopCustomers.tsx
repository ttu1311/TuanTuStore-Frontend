import Link from "next/link";
import AdminSectionHeader from "@/components/admin/AdminSectionHeader";
import RankMedal from "@/components/admin/RankMedal";
import { formatDate, formatVND } from "@/lib/format";
import type { CustomerStat } from "@/lib/stats";

const avatarTones = ["bg-primary-soft text-primary-dark", "bg-che-soft text-che", "bg-brown-soft text-brown", "bg-gold-soft text-gold-ink"];

// Chữ cái đầu của TÊN (từ cuối của họ tên: "Nguyễn Văn An" -> "A")
function initialOf(name: string) {
  const last = name.trim().split(/\s+/).pop() ?? "";
  return last.charAt(0).toUpperCase() || "?";
}

// Khung "Khách hàng mua nhiều nhất" ở trang Thống kê. Danh sách đã tính và xếp sẵn bằng topCustomers (src/lib/stats.ts).
// Bấm tên mở trang Đơn hàng lọc theo khách đó (?khach=<id>).
export default function AdminTopCustomers({ customers }: { customers: CustomerStat[] }) {
  const best = customers[0]?.spent ?? 1;

  return (
    <section aria-labelledby="top-customers-title" className="mt-6 rounded-xl border border-line bg-white p-5">
      <AdminSectionHeader
        icon="user"
        tone="bg-primary-soft text-primary-dark"
        id="top-customers-title"
        title="Khách hàng mua nhiều nhất"
        description="Đơn đã hoàn thành trong kỳ; tổng chi tiêu là số tiền khách đã trả. Top 10"
      />

      {customers.length === 0 ? (
        <p className="mt-5 rounded-lg border border-dashed border-line bg-surface px-4 py-8 text-center text-sm text-ink-muted">
          Chưa có khách nào hoàn thành đơn trong khoảng này. Khi một đơn được chuyển sang “Hoàn thành”, khách mua đơn đó sẽ xuất hiện ở đây.
        </p>
      ) : (
        <ol aria-label="Khách hàng mua nhiều nhất" className="mt-4 grid gap-x-8 lg:grid-flow-col lg:grid-cols-2 lg:grid-rows-5">
          {customers.map((stat, index) => (
            <li
              key={stat.user.id}
              className="grid grid-cols-[2rem_2.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 rounded-lg px-2 py-2.5 transition-colors duration-150 hover:bg-surface has-[a:focus-visible]:bg-surface sm:grid-cols-[2rem_2.5rem_minmax(0,1fr)_8rem]"
            >
              <RankMedal rank={index + 1} />
              <span aria-hidden="true" className={`grid h-10 w-10 place-items-center rounded-full text-base font-bold ${avatarTones[index % avatarTones.length]}`}>
                {initialOf(stat.user.name)}
              </span>

              <div className="min-w-0">
                <Link
                  href={`/admin/don-hang?khach=${encodeURIComponent(stat.user.id)}`}
                  className="block truncate text-sm font-medium text-ink transition-colors duration-200 hover:text-primary focus-visible:text-primary"
                  title={`Xem đơn hàng của ${stat.user.name}`}
                >
                  {stat.user.name}
                </Link>
                <span className="block truncate text-xs text-ink-muted" title={stat.user.email}>
                  {stat.user.email}
                </span>
                <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-surface" aria-hidden="true">
                  <span className="block h-full rounded-full bg-gradient-to-r from-gold-light to-primary" style={{ width: `${(stat.spent / best) * 100}%` }} />
                </span>
              </div>

              <div className="col-start-3 flex items-baseline justify-between gap-3 text-right sm:col-start-auto sm:block">
                <p className="whitespace-nowrap text-sm font-bold tabular-nums text-ink">{formatVND(stat.spent)}</p>
                <p className="whitespace-nowrap text-xs tabular-nums text-ink-muted">
                  {stat.orders} đơn · {stat.items} sản phẩm
                </p>
                <p className="hidden whitespace-nowrap text-xs tabular-nums text-ink-muted sm:block">{stat.lastOrderAt ? `Gần nhất ${formatDate(stat.lastOrderAt)}` : ""}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
