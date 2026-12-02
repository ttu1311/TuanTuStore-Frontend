import { table, tableWrap, td, th } from "@/components/admin/tableStyles";
import { formatDate, formatVND } from "@/lib/format";
import type { CustomerStat } from "@/lib/stats";

const cardStyle = "rounded-xl border border-line bg-white p-5";
const cardTitle = "font-display text-xl font-semibold text-ink";

// Khung "Khách hàng mua nhiều nhất" ở trang Thống kê. Danh sách đã tính và xếp sẵn bằng topCustomers (src/lib/stats.ts).
export default function AdminTopCustomers({ customers }: { customers: CustomerStat[] }) {
  return (
    <section aria-labelledby="top-customers-title" className={`${cardStyle} mt-6`}>
      <h2 id="top-customers-title" className={cardTitle}>
        Khách hàng mua nhiều nhất
      </h2>
      <p className="mb-3 mt-1 max-w-[52rem] text-sm text-ink-muted">
        Chỉ tính đơn đã hoàn thành trong khoảng đã chọn. Tổng chi tiêu là số tiền khách đã trả (đã cộng phí vận chuyển, đã trừ giảm
        giá). Xếp theo tổng chi tiêu, bằng nhau thì theo số đơn, rồi theo tên. Top 10.
      </p>

      {customers.length === 0 ? (
        <p className="py-6 text-sm text-ink-muted">
          Chưa có khách nào hoàn thành đơn trong khoảng này. Khi một đơn được chuyển sang “Hoàn thành”, khách mua đơn đó sẽ xuất hiện ở đây.
        </p>
      ) : (
        <div className={tableWrap}>
          <table className={`${table} min-w-[760px]`}>
            <thead>
              <tr>
                <th className={th}>Hạng</th>
                <th className={th}>Họ tên</th>
                <th className={th}>Email</th>
                <th className={`${th} text-right`}>Đơn hoàn thành</th>
                <th className={`${th} text-right`}>Sản phẩm đã mua</th>
                <th className={`${th} text-right`}>Tổng chi tiêu</th>
                <th className={th}>Mua gần nhất</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((stat, index) => (
                <tr key={stat.user.id} className="group">
                  <td className={`${td} font-semibold tabular-nums text-ink-muted`}>{index + 1}</td>
                  <td className={`${td} whitespace-nowrap font-medium`}>{stat.user.name}</td>
                  <td className={`${td} whitespace-nowrap`}>{stat.user.email}</td>
                  <td className={`${td} text-right tabular-nums`}>{stat.orders}</td>
                  <td className={`${td} text-right tabular-nums`}>{stat.items}</td>
                  <td className={`${td} whitespace-nowrap text-right font-semibold tabular-nums`}>{formatVND(stat.spent)}</td>
                  <td className={`${td} whitespace-nowrap`}>{stat.lastOrderAt ? formatDate(stat.lastOrderAt) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
