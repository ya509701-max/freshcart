import { Link } from "react-router-dom";

export default function EmptyState({ icon, title, text, actionLabel, actionTo }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      {icon && <div className="mb-4 rounded-full bg-brand-50 p-4 text-brand-500">{icon}</div>}
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      {text && <p className="mt-1 max-w-md text-sm text-gray-500">{text}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
