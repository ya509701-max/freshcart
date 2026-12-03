import { Link } from "react-router-dom";

export default function BrandCard({ brand }) {
  return (
    <Link
      to={`/brands/${brand._id}`}
      className="group card flex flex-col items-center p-4 text-center transition hover:border-brand-200 hover:shadow-md"
    >
      <div className="flex aspect-[3/2] w-full items-center justify-center overflow-hidden rounded-lg bg-white">
        <img src={brand.image} alt={brand.name} loading="lazy" className="max-h-full max-w-full object-contain bg-white transition duration-300 group-hover:scale-105" />
      </div>
      <p className="mt-3 text-sm font-semibold text-gray-800 group-hover:text-brand-600">{brand.name}</p>
    </Link>
  );
}
