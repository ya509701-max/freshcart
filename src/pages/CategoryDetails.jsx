import { Link, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getCategory, getSubcategoriesOfCategory } from "../services/categoryService";
import ProductsSection from "../components/ProductsSection";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import { toArray } from "../utils/format";

export default function CategoryDetails() {
  const { id } = useParams();
  const category = useFetch(() => getCategory(id), [id]);
  const subs = useFetch(() => getSubcategoriesOfCategory(id), [id]);

  if (category.loading) return <Loading label="Loading category..." />;
  if (category.error) return <ErrorMessage message={category.error} onRetry={category.reload} />;

  const c = category.data?.data;
  if (!c) return <ErrorMessage message="Category not found." />;
  const subcategories = toArray(subs.data);

  return (
    <div className="space-y-8">
      <nav className="text-sm text-gray-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-600">Home</Link> / <Link to="/categories" className="hover:text-brand-600">Categories</Link> / {c.name}
      </nav>

      <header className="card flex items-center gap-5 p-5">
        <img src={c.image} alt={c.name} className="h-20 w-20 rounded-xl object-cover sm:h-28 sm:w-28" />
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">{c.name}</h1>
          {subs.loading ? (
            <p className="mt-2 text-sm text-gray-400">Loading subcategories...</p>
          ) : subcategories.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Subcategories">
              {subcategories.map((s) => (
                <Link key={s._id} to={`/subcategories/${s._id}`} className="rounded-full border border-gray-200 bg-white px-3 py-1 text-sm font-medium text-gray-700 hover:border-brand-500 hover:text-brand-700">{s.name}</Link>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-gray-500">No subcategories.</p>
          )}
        </div>
      </header>

      <ProductsSection baseParams={{ "category[in]": id }} emptyText="No products in this category yet." />
    </div>
  );
}
