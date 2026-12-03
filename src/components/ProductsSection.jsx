import { useState } from "react";
import useFetch from "../hooks/useFetch";
import { getProducts } from "../services/productService";
import ProductGrid, { ProductGridSkeleton } from "./ProductGrid";
import Pagination from "./Pagination";
import ErrorMessage from "./ErrorMessage";
import EmptyState from "./EmptyState";
import { PackageIcon } from "./Icons";

export const SORT_OPTIONS = [
  { value: "", label: "Featured" },
  { value: "price", label: "Price: low to high" },
  { value: "-price", label: "Price: high to low" },
  { value: "-ratingsAverage", label: "Top rated" },
  { value: "-sold", label: "Best selling" },
  { value: "-createdAt", label: "Newest" },
];

/** Product grid with sorting + pagination, fed by fixed API params (e.g. { brand: id }). */
export default function ProductsSection({ baseParams, limit = 12, emptyText }) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("");
  const key = JSON.stringify(baseParams);

  const { data, loading, error, reload } = useFetch(
    () => getProducts({ ...baseParams, limit, page, ...(sort ? { sort } : {}) }),
    [key, page, sort]
  );

  const products = data?.data ?? [];
  const meta = data?.metadata;

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title">Products</h2>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          Sort by
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="input !w-auto !py-2"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : products.length === 0 ? (
        <EmptyState icon={<PackageIcon className="h-8 w-8" />} title="No products found" text={emptyText || "There are no products here yet."} actionLabel="Browse all products" actionTo="/products" />
      ) : (
        <>
          <ProductGrid products={products} />
          <Pagination currentPage={meta?.currentPage ?? page} numberOfPages={meta?.numberOfPages ?? 1} onChange={setPage} />
        </>
      )}
    </section>
  );
}
