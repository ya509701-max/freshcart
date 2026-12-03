import { Star, ChevronLeft, ChevronRight, Loader2, PackageOpen } from "lucide-react";
import { Link } from "react-router-dom";

export const Loader = ({ label = "Loading" }) => (
  <div className="grid place-items-center py-24 text-leaf" role="status" aria-label={label}>
    <Loader2 className="animate-spin" size={36} />
  </div>
);

export const ErrorBox = ({ message = "Something went wrong.", onRetry }) => (
  <div className="container-x py-16 text-center">
    <p className="font-bold text-red-600">{message}</p>
    {onRetry && <button className="btn-outline mt-4" onClick={onRetry}>Try again</button>}
  </div>
);

export const Empty = ({ title, text, to = "/products", cta = "Browse products" }) => (
  <div className="container-x grid place-items-center py-20 text-center">
    <PackageOpen size={48} className="text-leaf" />
    <h2 className="mt-4 text-2xl font-bold">{title}</h2>
    {text && <p className="mt-1 text-ink/70">{text}</p>}
    <Link to={to} className="btn-primary mt-6">{cta}</Link>
  </div>
);

export const PageTitle = ({ children, sub }) => (
  <div className="container-x pb-6 pt-10">
    <h1 className="text-3xl font-extrabold md:text-4xl">{children}</h1>
    {sub && <p className="mt-1 text-ink/70">{sub}</p>}
  </div>
);

export const Stars = ({ value = 0, size = 14 }) => (
  <span className="inline-flex" aria-label={`${value} out of 5`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} size={size} className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-line"} />
    ))}
  </span>
);

export function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1);
  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-1" aria-label="Pagination">
      <button className="btn-outline px-2" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
      {nums.map((n) => (
        <button key={n} onClick={() => onChange(n)} aria-current={n === page ? "page" : undefined}
          className={`h-10 w-10 rounded-lg text-sm font-bold ${n === page ? "bg-leaf text-white" : "border border-line hover:bg-mist"}`}>{n}</button>
      ))}
      <button className="btn-outline px-2" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
    </nav>
  );
}

export const Field = ({ label, error, touched, children }) => (
  <label className="block">
    <span className="mb-1 block text-sm font-bold">{label}</span>
    {children}
    {touched && error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
  </label>
);

export const money = (n) => `${Number(n || 0).toLocaleString("en-EG")} EGP`;
