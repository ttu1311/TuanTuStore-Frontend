"use client";

import { useState } from "react";
import AdminSectionHeader from "@/components/admin/AdminSectionHeader";
import InfoTip from "@/components/admin/InfoTip";
import RankMedal from "@/components/admin/RankMedal";
import RegionChip from "@/components/admin/RegionChip";
import DonutChart from "@/components/admin/charts/DonutChart";
import ProvinceGrid, { HeatLegend } from "@/components/admin/charts/ProvinceGrid";
import { formatVND } from "@/lib/format";
import { provinceCoverage, provinceGrid, type ProvinceSale } from "@/lib/stats";

const TOP = 10;

// Khung "Tỉnh bán chạy": lưới 34 tỉnh tô màu theo doanh thu; bên cạnh là vòng tiến độ "N/34 tỉnh đã có món bán ra" và top 10 tỉnh.
// Theo tỉnh XUẤT XỨ của sản phẩm (không phải nơi người mua), chỉ đơn đã hoàn thành trong kỳ đang xem (provinceSales, src/lib/stats.ts).
export default function AdminProvinceSection({ sales }: { sales: ProvinceSale[] }) {
  const [ringActive, setRingActive] = useState<string | null>(null);
  const grid = provinceGrid(sales);
  const coverage = provinceCoverage(sales);
  const top = sales.slice(0, TOP);
  const best = top[0]?.revenue ?? 1;

  return (
    <section aria-labelledby="provinces-title" className="mt-6 rounded-xl border border-line bg-white p-5">
      <AdminSectionHeader
        icon="pin"
        tone="bg-che-soft text-che"
        id="provinces-title"
        title="Tỉnh bán chạy"
        description="Theo tỉnh xuất xứ của sản phẩm, đơn đã hoàn thành"
        action={
          <InfoTip label="Cách tính Tỉnh bán chạy">
            <p>
              Tính theo <strong>tỉnh xuất xứ của sản phẩm</strong> (không phải nơi người mua), chỉ các đơn đã hoàn thành trong kỳ đang xem.
            </p>
            <p className="mt-2">
              Doanh thu là tiền hàng (giá lúc mua × số lượng), chưa trừ giảm giá và chưa cộng phí vận chuyển. Xếp theo doanh thu; bằng nhau thì theo số
              lượng, rồi theo tên.
            </p>
            <p className="mt-2">Món đã bị xóa khỏi cửa hàng không còn xuất xứ nên được gom vào “Không rõ xuất xứ”.</p>
          </InfoTip>
        }
      />

      <div className="mt-5 grid gap-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div>
          <ProvinceGrid groups={grid.groups} />
          <div className="mt-5">
            <HeatLegend />
          </div>
          {grid.unknown && (
            <p className="mt-3 text-xs text-ink-muted">
              Không rõ xuất xứ (món đã xóa khỏi cửa hàng): <span className="font-semibold tabular-nums text-ink">{formatVND(grid.unknown.revenue)}</span>, không nằm trong lưới.
            </p>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-5 rounded-xl bg-surface p-4">
            <DonutChart
              size={104}
              segments={[
                { id: "sold", label: "Đã có món bán ra", value: coverage.sold, color: "rgb(var(--c-primary))" },
                { id: "none", label: "Chưa bán được", value: coverage.total - coverage.sold, color: "rgb(var(--c-line))" },
              ]}
              active={ringActive}
              onActive={setRingActive}
              center={<span className="text-xl font-bold tabular-nums text-ink">{coverage.sold}/{coverage.total}</span>}
            />
            <div>
              <p className="text-sm font-semibold text-ink">
                <span className="tabular-nums">{coverage.sold}/{coverage.total}</span> tỉnh đã có món bán ra
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {coverage.sold === coverage.total
                  ? "Món của mọi tỉnh đều đã bán được."
                  : `Còn ${coverage.total - coverage.sold} tỉnh chưa bán được món nào (ô xám viền đứt).`}
              </p>
            </div>
          </div>

          <h3 className="mb-1 mt-5 text-sm font-semibold text-ink">Top {TOP} tỉnh theo doanh thu</h3>
          {top.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line bg-surface px-4 py-8 text-center text-sm text-ink-muted">
              Chưa có đơn hoàn thành nào trong kỳ này. Khi có, các tỉnh bán chạy sẽ hiện ở đây.
            </p>
          ) : (
            <ol aria-label={`Top ${TOP} tỉnh theo doanh thu`} className="space-y-0.5">
              {top.map((row, index) => (
                <li
                  key={row.province}
                  className="grid grid-cols-[2rem_minmax(0,1fr)_6.5rem] items-center gap-x-3 rounded-lg px-2 py-2 transition-colors duration-150 hover:bg-surface"
                >
                  <RankMedal rank={index + 1} />
                  <div className="min-w-0">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="min-w-0 break-words text-sm font-medium text-ink">{row.province}</span>
                      {row.region && <RegionChip region={row.region} />}
                    </div>
                    <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-surface" aria-hidden="true">
                      <span className="block h-full rounded-full bg-gradient-to-r from-gold-light to-primary" style={{ width: `${(row.revenue / best) * 100}%` }} />
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="whitespace-nowrap text-sm font-bold tabular-nums text-ink">{formatVND(row.revenue)}</p>
                    <p className="whitespace-nowrap text-xs tabular-nums text-ink-muted">
                      {row.quantity} đã bán · {row.orders} đơn
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
