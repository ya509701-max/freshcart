export default function Loading({ label = "Loading...", className = "py-16" }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`} role="status">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-500" />
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}
