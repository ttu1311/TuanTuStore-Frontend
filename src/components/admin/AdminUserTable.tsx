"use client";

import { useState } from "react";
import AdminUserRow from "@/components/admin/AdminUserRow";
import SortableTh from "@/components/admin/SortableTh";
import { table, tableWrap, th } from "@/components/admin/tableStyles";
import { useStore } from "@/context/StoreContext";
import { customerStats, topCustomers, type CustomerStat } from "@/lib/stats";

type SortKey = "createdAt" | "orders" | "spent";

function valueOf(stat: CustomerStat, key: SortKey) {
  return key === "createdAt" ? stat.user.createdAt : stat[key];
}

// Tất cả tài khoản khách hàng (tạo từ trang đăng ký), mặc định cũ nhất lên đầu. Quản trị viên không nằm trong danh sách này.
// Hai cột "Số đơn hoàn thành" và "Tổng chi tiêu" tính trên mọi đơn đã hoàn thành (không theo bộ lọc thời gian); bấm tiêu đề cột để sắp xếp.
// Ba khách đứng đầu (theo thứ tự xếp hạng ở trang Thống kê) có huy hiệu "Top 1/2/3".
export default function AdminUserTable() {
  const { users, orders } = useStore();
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [descending, setDescending] = useState(false);

  const rankById = new Map(topCustomers(users, orders, 3).map((stat, index) => [stat.user.id, index + 1]));
  const sorted = customerStats(users, orders).sort((a, b) => {
    const x = valueOf(a, sortKey);
    const y = valueOf(b, sortKey);
    const order = typeof x === "string" ? x.localeCompare(String(y)) : x - (y as number);
    // Bằng nhau thì xếp theo tên, để thứ tự luôn ổn định
    return (descending ? -order : order) || a.user.name.localeCompare(b.user.name, "vi");
  });

  function sortBy(key: SortKey) {
    if (key === sortKey) setDescending(!descending);
    else {
      setSortKey(key);
      setDescending(key !== "createdAt"); // cột số: lớn trước; ngày tạo: cũ trước
    }
  }

  return (
    <div className={tableWrap}>
      <table className={`${table} min-w-[960px]`}>
        <thead>
          <tr>
            <th className={th}>Họ tên</th>
            <th className={th}>Email</th>
            <th className={th}>Số điện thoại</th>
            <SortableTh label="Ngày tạo" active={sortKey === "createdAt"} descending={descending} onSort={() => sortBy("createdAt")} />
            <SortableTh label="Số đơn hoàn thành" numeric active={sortKey === "orders"} descending={descending} onSort={() => sortBy("orders")} />
            <SortableTh label="Tổng chi tiêu" numeric active={sortKey === "spent"} descending={descending} onSort={() => sortBy("spent")} />
            <th className={th}>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((stat) => (
            <AdminUserRow key={stat.user.id} user={stat.user} orders={stat.orders} spent={stat.spent} rank={rankById.get(stat.user.id)} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
