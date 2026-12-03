import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import { getBrands } from "../services/brandService";
import ProductGrid, { ProductGridSkeleton } from "../components/ProductGrid";
import Pagination from "../components/Pagination";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { SORT_OPTIONS } from "../components/ProductsSection";
import { FilterIcon, SearchIcon } from "../components/Icons";

const LIMIT = 12;

export default function Products() {
  const [params, setParams] = useSearchParams();
  const keyword = params.get("keyword") || "";
  const category = params.get("category") || "";
  const brand = params.get("brand") || "";
  const min = params.get("min") || "";
  const max = params.get("max") || "";
  const sort = params.get("sort") || "";
  const page = Number(params.get("page")) || 1;

  const [search, setSearch] = useState(keyword);
  const [minDraft, setMinDraft] = useState(min);
  const [maxDraft, setMaxDraft] = useState(max);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => setSearch(keyword), [keyword]);
  useEffect(() => { setMinDraft(min); setMaxDraft(max); }, [min, max]);

  const categories = useFetch(() => getCategories(), []);
  const brands = useFetch(() => getBrands({ limit: 100 }), []);

  const apiParams = { limit: LIMIT, page };
  if (keyword) apiParams.keyword = keyword;
  if (category) apiParams["category[in]"] = category;
  if (brand) apiParams.brand = brand;
  if (min) apiParams["price[gte]"] = min;
  if (max) apiParams["price[lte]"] = max;
  if (sort) apiParams.sort = sort;

  const { data, loading, error, reload } = useFetch(() => getProducts(apiParams), [params.toString()]);
  const products = data?.data ?? [];
  const meta = data?.metadata;

  const update = (changes, resetPage = true) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (resetPage) next.delete("page");
    setParams(next);
  };

  const applySearch = (e) => {
    e.preventDefault();
    update({ keyword: search.trim() });
  };

  const applyPrice = (e) => {
    e.preventDefault();
    update({ min: minDraft, max: maxDraft });
  };

  const hasFilters = keyword || category || brand || min || max || sort;

  const Filters = (
    <div className="space-y-5">
      <form onSubmit={applySearch} role="search">
        <label htmlFor="kw" className="mb-1.5 block text-sm font-medium text-gray-700">Search</label>
        <div className="relative">
          <input id="kw" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Product name..." className="input !pr-10" />
          <button className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-brand-600" aria-label="Search"><SearchIcon className="h-4 w-4" /></button>
        </div>
      </form>

      <div>
        <label htmlFor="cat" className="mb-1.5 block text-sm font-medium text-gray-700">Category</label>
        <select id="cat" value={category} onChange={(e) => update({ category: e.target.value })} className="input">
          <option value="">All categories</option>
          {(categories.data?.data ?? []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="brand" className="mb-1.5 block text-sm font-medium text-gray-700">Brand</label>
        <select id="brand" value={brand} onChange={(e) => update({ brand: e.target.value })} className="input">
          <option value="">All brands</option>
          {(brands.data?.data ?? []).map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
        </select>
      </div>

      <form onSubmit={applyPrice}>
        <p className="mb-1.5 text-sm font-medium text-gray-700">Price (EGP)</p>
        <div className="flex items-center gap-2">
          <input type="number" min="0" value={minDraft} onChange={(e) => setMinDraft(e.target.value)} placeholder="Min" aria-label="Minimum price" className="input" />
          <span className="text-gray-400">–</span>
          <input type="number" min="0" value={maxDraft} onChange={(e) => setMaxDraft(e.target.value)} placeholder="Max" aria-label="Maximum price" className="input" />
        </div>
        <button className="btn-outline mt-2 w-full">Apply price</button>
      </form>

      {hasFilters && (
        <button onClick={() => setParams({})} className="btn-ghost w-full text-red-600 hover:bg-red-50">Clear all filters</button>
      )}
    </div>
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">{keyword ? `Results for “${keyword}”` : "All products"}</h1>
          {meta && !loading && <p className="mt-1 text-sm text-gray-500">Page {meta.currentPage} of {meta.numberOfPages}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-outline lg:hidden" onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen}>
            <FilterIcon className="h-4 w-4" /> Filters
          </button>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <span className="hidden sm:inline">Sort by</span>
            <select value={sort} onChange={(e) => update({ sort: e.target.value })} className="input !w-auto !py-2" aria-label="Sort by">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className={`${filtersOpen ? "block" : "hidden"} lg:block`}>
          <div className="card p-5 lg:sticky lg:top-24">{Filters}</div>
        </aside>

        <div>
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : error ? (
            <ErrorMessage message={error} onRetry={reload} />
          ) : products.length === 0 ? (
            <EmptyState icon={<SearchIcon className="h-8 w-8" />} title="No products match your filters" text="Try a different keyword, widen the price range or clear the filters." actionLabel="Clear filters" actionTo="/products" />
          ) : (
            <>
              <ProductGrid products={products} />
              <Pagination currentPage={meta?.currentPage ?? page} numberOfPages={meta?.numberOfPages ?? 1} onChange={(p) => update({ page: String(p) }, false)} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
