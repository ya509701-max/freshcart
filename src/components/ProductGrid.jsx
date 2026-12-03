import ProductCard from "./ProductCard";

export const gridClass = "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4";

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className={gridClass} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card animate-pulse overflow-hidden">
          <div className="aspect-square bg-gray-200" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-1/3 rounded bg-gray-200" />
            <div className="h-4 w-full rounded bg-gray-200" />
            <div className="h-4 w-1/2 rounded bg-gray-200" />
            <div className="h-10 w-full rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ProductGrid({ products }) {
  return (
    <div className={gridClass}>
      {products.map((p) => (
        <ProductCard key={p._id ?? p.id} product={p} />
      ))}
    </div>
  );
}
