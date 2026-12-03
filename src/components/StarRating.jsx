import { StarIcon } from "./Icons";

/** Read-only stars (supports decimals), or interactive when onChange is passed. */
export default function StarRating({ value = 0, onChange, size = "h-4 w-4" }) {
  if (onChange) {
    return (
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => onChange(n)}
            className={`transition ${n <= value ? "text-amber-400" : "text-gray-300 hover:text-amber-300"}`}
          >
            <StarIcon className="h-7 w-7" />
          </button>
        ))}
      </div>
    );
  }
  const pct = Math.max(0, Math.min(100, (Number(value) / 5) * 100));
  return (
    <div className="relative inline-flex" aria-label={`${value} out of 5`} role="img">
      <div className="flex text-gray-200">
        {[0, 1, 2, 3, 4].map((i) => <StarIcon key={i} className={size} />)}
      </div>
      <div className="absolute inset-0 flex overflow-hidden text-amber-400" style={{ width: `${pct}%` }}>
        {[0, 1, 2, 3, 4].map((i) => <StarIcon key={i} className={`${size} shrink-0`} />)}
      </div>
    </div>
  );
}
