import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getCategories, getSubcategories } from "../services/categoryService";
import CategoryCard from "../components/CategoryCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { TagIcon } from "../components/Icons";

export default function Categories() {
  const { data, loading, error, reload } = useFetch(() => getCategories(), []);
  const subs = useFetch(() => getSubcategories({ limit: 200 }), []);

  const categories = data?.data ?? [];
  const subsByCategory = (subs.data?.data ?? []).reduce((acc, s) => {
    (acc[s.category] ||= []).push(s);
    return acc;
  }, {});

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">Categories</h1>
      <p className="mt-1 text-gray-500">Pick a category to see its products and subcategories.</p>

      <div className="mt-6">
        {loading ? <Loading label="Loading categories..." /> : error ? <ErrorMessage message={error} onRetry={reload} /> : categories.length === 0 ? (
          <EmptyState icon={<TagIcon className="h-8 w-8" />} title="No categories yet" text="Check back soon." />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <div key={c._id} className="space-y-3">
                <CategoryCard category={c} />
                {(subsByCategory[c._id] ?? []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {subsByCategory[c._id].map((s) => (
                      <Link key={s._id} to={`/subcategories/${s._id}`} className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600 hover:border-brand-500 hover:text-brand-700">{s.name}</Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
