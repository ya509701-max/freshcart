import { Link } from "react-router-dom";

export default function CategoryCard({ category }) {
  return (
    <Link
      to={`/categories/${category._id}`}
      className="group card overflow-hidden text-center transition hover:border-brand-200 hover:shadow-md"
    >
      <div className="aspect-[4/3] overflow-hidden bg-gray-100">
        <img src={category.image} alt={category.name} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
      </div>
      <p className="px-3 py-3 text-sm font-semibold text-gray-800 group-hover:text-brand-600">{category.name}</p>
    </Link>
  );
}
