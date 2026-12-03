"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import { actionEdit, chipBase, chipOff, chipOn, selectStyle, table, tableWrap, td, th } from "@/components/admin/tableStyles";
import RegionBadge from "@/components/product/RegionBadge";
import Icon from "@/components/ui/Icon";
import { useStore } from "@/context/StoreContext";
import { formatVND } from "@/lib/format";
import { filterProductsByRegion, productProvince, provinceCountsOfRegion, regionProductCounts, sortNewestFirst } from "@/lib/products";
import { isRegion, regionKeys, regions } from "@/lib/regions";
import { matchesAdminProductSearch } from "@/lib/search";
import { replaceParams } from "@/lib/urlParams";
import { LOW_STOCK } from "@/lib/cart";
import type { Region } from "@/types";

// Danh sách sản phẩm của Admin, mới nhất lên đầu, mỗi dòng có "Sửa" và "Xóa".
// Ô tìm kiếm (?q=): theo tên, tỉnh / xuất xứ và thương hiệu, không phân biệt hoa thường và dấu (matchesAdminProductSearch). Kết hợp với
// các bộ lọc bên dưới; số ở các chip và ô tỉnh là số sản phẩm khớp từ khóa đang gõ, tỉnh không còn sản phẩm nào thì mờ và không chọn được.
// Lọc theo miền (chip) rồi theo tỉnh (ô chọn, chỉ hiện khi đã chọn miền): miền của sản phẩm xác định THEO TỈNH xuất xứ
// (regionOfProduct trong src/lib/products.ts). Lựa chọn nằm trên địa chỉ trang (?mien=bac|trung|nam&tinh=<tên tỉnh>), nên tải lại
// trang không mất; giá trị lạ thì bỏ qua (hiện tất cả). Đổi miền thì ô tỉnh về "Tất cả tỉnh".
export default function AdminProductTable() {
  const { products } = useStore();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Từ khóa: giữ trong state để gõ mượt, đồng thời ghi lên địa chỉ (?q=) để tải lại trang không mất
  const [query, setQuery] = useState(() => (searchParams.get("q") ?? "").slice(0, 100));
  const searched = products.filter((product) => matchesAdminProductSearch(product, query, productProvince(product)));

  const mienParam = searchParams.get("mien") ?? "";
  const region: Region | null = isRegion(mienParam) ? mienParam : null;
  const provinceOptions = region ? provinceCountsOfRegion(searched, region) : [];
  const tinhParam = searchParams.get("tinh") ?? "";
  const province = provinceOptions.some((option) => option.name === tinhParam) ? tinhParam : null;

  const counts = regionProductCounts(searched);
  const visible = sortNewestFirst(filterProductsByRegion(searched, region, province));
  const filtering = region !== null || query.trim() !== "";

  function changeQuery(next: string) {
    const value = next.slice(0, 100);
    setQuery(value);
    replaceParams(pathname, searchParams, (params) => {
      if (value.trim()) params.set("q", value);
      else params.delete("q");
    });
  }

  // "Xóa bộ lọc": bỏ cả từ khóa, miền và tỉnh
  function clearFilters() {
    setQuery("");
    replaceParams(pathname, searchParams, (params) => {
      params.delete("q");
      params.delete("mien");
      params.delete("tinh");
    });
  }

  function chooseRegion(next: Region | null) {
    replaceParams(pathname, searchParams, (params) => {
      if (next) params.set("mien", next);
      else params.delete("mien");
      params.delete("tinh"); // đổi miền thì ô tỉnh về "Tất cả tỉnh"
    });
  }

  function chooseProvince(next: string) {
    replaceParams(pathname, searchParams, (params) => {
      if (next) params.set("tinh", next);
      else params.delete("tinh");
    });
  }

  return (
    <>
      {/* Ô tìm kiếm: tên, tỉnh, thương hiệu */}
      <div className="relative mb-3 max-w-xl">
        <label htmlFor="admin-product-search" className="sr-only">
          Tìm sản phẩm theo tên, tỉnh hoặc thương hiệu
        </label>
        <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input
          id="admin-product-search"
          type="search"
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          placeholder="Tìm theo tên, tỉnh hoặc thương hiệu…"
          className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary-soft [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            aria-label="Xóa từ khóa tìm kiếm"
            onClick={() => changeQuery("")}
            className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-muted transition-colors duration-200 hover:bg-surface hover:text-ink"
          >
            <Icon name="x" size={16} />
          </button>
        )}
      </div>

      {/* Hàng chip lọc theo miền (kèm số sản phẩm) và ô chọn tỉnh của miền đang chọn */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Lọc sản phẩm theo miền" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={region === null} onClick={() => chooseRegion(null)} className={`${chipBase} ${region === null ? chipOn : chipOff}`}>
            Tất cả <span className="tabular-nums">({counts.total})</span>
          </button>
          {regionKeys.map((key) => (
            <button key={key} type="button" aria-pressed={region === key} onClick={() => chooseRegion(key)} className={`${chipBase} ${region === key ? chipOn : chipOff}`}>
              {regions[key].label} <span className="tabular-nums">({counts[key]})</span>
            </button>
          ))}
        </div>
        {region && (
          <>
            <label htmlFor="admin-product-province" className="sr-only">
              Lọc theo tỉnh của {regions[region].label}
            </label>
            <select id="admin-product-province" value={province ?? ""} onChange={(event) => chooseProvince(event.target.value)} className={`${selectStyle} max-w-full`}>
              <option value="">Tất cả tỉnh</option>
              {provinceOptions.map((option) => (
                <option key={option.name} value={option.name} disabled={option.count === 0} className={option.count === 0 ? "text-ink-muted/50" : undefined}>
                  {option.name} ({option.count})
                </option>
              ))}
            </select>
          </>
        )}
        {filtering && (
          <p className="text-sm tabular-nums text-ink-muted" role="status">
            {visible.length}/{products.length} sản phẩm
          </p>
        )}
      </div>

      <div className={tableWrap}>
        <table className={`${table} min-w-[960px]`}>
          <thead>
            <tr>
              <th className={th}>Ảnh</th>
              <th className={th}>Tên sản phẩm</th>
              <th className={th}>Vùng miền</th>
              <th className={th}>Thương hiệu</th>
              <th className={th}>Giá</th>
              <th className={th}>Tồn kho</th>
              <th className={th}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className={`${td} py-10 text-center text-ink-muted`}>
                  {products.length === 0 ? (
                    "Chưa có sản phẩm nào."
                  ) : (
                    <>
                      <span className="block font-medium text-ink">Không có sản phẩm nào phù hợp</span>
                      <button type="button" onClick={clearFilters} className={`${chipBase} ${chipOff} mt-3`}>
                        Xóa bộ lọc
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ) : (
              visible.map((product) => (
                <tr key={product.id} className="group">
                  <td className={td}>
                    <Image
                      src={product.image}
                      width={48}
                      height={48}
                      alt={product.name}
                      className="h-12 w-12 max-w-none rounded-lg object-cover"
                    />
                  </td>
                  <td className={`${td} font-medium`}>
                    {product.name}
                    <span className="block text-xs font-normal text-ink-muted">
                      {product.pack}
                    </span>
                  </td>
                  <td className={td}>
                    <RegionBadge region={product.region} />
                  </td>
                  <td className={td}>{product.brand}</td>
                  <td className={`${td} whitespace-nowrap`}>{formatVND(product.price)}</td>
                  <td className={`${td} whitespace-nowrap`}>
                    {product.stock <= 0 ? (
                      <span className="font-semibold text-sale">Hết hàng</span>
                    ) : (
                      <span className={product.stock <= LOW_STOCK ? "font-semibold text-gold-ink" : ""}>{product.stock}</span>
                    )}
                  </td>
                  <td className={td}>
                    <div className="flex items-start gap-2">
                      <Link href={`/admin/san-pham/${product.id}/sua`} aria-label={`Sửa ${product.name}`} className={actionEdit}>
                        Sửa
                      </Link>
                      <DeleteProductButton id={product.id} name={product.name} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
