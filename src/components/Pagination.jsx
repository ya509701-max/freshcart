import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";

const getPages = (current, total) => {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("...");
    result.push(p);
  });
  return result;
};

export default function Pagination({ currentPage = 1, numberOfPages = 1, onChange }) {
  if (!numberOfPages || numberOfPages <= 1) return null;

  const go = (page) => {
    if (page < 1 || page > numberOfPages || page === currentPage) return;
    onChange(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
      <button onClick={() => go(currentPage - 1)} disabled={currentPage === 1} className="btn-outline !px-3" aria-label="Previous page">
        <ChevronLeftIcon className="h-4 w-4" />
      </button>
      {getPages(currentPage, numberOfPages).map((p, i) =>
        p === "..." ? (
          <span key={`gap-${i}`} className="px-2 text-gray-400">…</span>
        ) : (
          <button
            key={p}
            onClick={() => go(p)}
            aria-current={p === currentPage ? "page" : undefined}
            className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold transition ${
              p === currentPage ? "bg-brand-500 text-white" : "border border-gray-300 bg-white text-gray-700 hover:border-brand-500 hover:text-brand-600"
            }`}
          >
            {p}
          </button>
        )
      )}
      <button onClick={() => go(currentPage + 1)} disabled={currentPage === numberOfPages} className="btn-outline !px-3" aria-label="Next page">
        <ChevronRightIcon className="h-4 w-4" />
      </button>
    </nav>
  );
}
