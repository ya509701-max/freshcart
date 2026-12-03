import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getSubcategory } from "../services/categoryService";
import { getProducts } from "../services/productService";
import ProductGrid, { ProductGridSkeleton } from "../components/ProductGrid";
import Pagination from "../components/Pagination";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { PackageIcon } from "../components/Icons";
import { idOf } from "../utils/format";

const PER_PAGE = 12;

export default function SubcategoryDetails() {
  const { id } = useParams();
  const [page, setPage] = useState(1);

  const sub = useFetch(() => getSubcategory(id), [id]);
  const categoryId = idOf(sub.data?.data?.category);

  // The products endpoint filters by category, so the subcategory filter is applied on the loaded products.
  const products = useFetch(
    () => (categoryId ? getProducts({ "category[in]": categoryId, limit: 200 }) : Promise.resolve(null)),
    [categoryId]
  );

  if (sub.loading) return <Loading label="Loading subcategory..." />;
  if (sub.error) return <ErrorMessage message={sub.error} onRetry={sub.reload} />;
  const s = sub.data?.data;
  if (!s) return <ErrorMessage message="Subcategory not found." />;

  const list = (products.data?.data ?? []).filter((p) => (p.subcategory ?? []).some((x) => idOf(x) === id));
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const visible = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="space-y-6">
      <nav className="text-sm text-gray-500" aria-label="Breadcrumb">
        <Link to="/categories" className="hover:text-brand-600">Categories</Link> /{" "}
        {categoryId && <Link to={`/categories/${categoryId}`} className="hover:text-brand-600">Category</Link>} / {s.name}
      </nav>
      <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">{s.name}</h1>

      {products.loading ? <ProductGridSkeleton count={4} /> : products.error ? (
        <ErrorMessage message={products.error} onRetry={products.reload} />
      ) : list.length === 0 ? (
        <EmptyState icon={<PackageIcon className="h-8 w-8" />} title="No products in this subcategory" text="Try another subcategory or browse everything." actionLabel="Browse all products" actionTo="/products" />
      ) : (
        <>
          <ProductGrid products={visible} />
          <Pagination currentPage={page} numberOfPages={pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
