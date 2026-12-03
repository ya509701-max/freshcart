import { Link, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getBrand } from "../services/brandService";
import ProductsSection from "../components/ProductsSection";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

export default function BrandDetails() {
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(() => getBrand(id), [id]);

  if (loading) return <Loading label="Loading brand..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  const b = data?.data;
  if (!b) return <ErrorMessage message="Brand not found." />;

  return (
    <div className="space-y-8">
      <nav className="text-sm text-gray-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-600">Home</Link> / <Link to="/brands" className="hover:text-brand-600">Brands</Link> / {b.name}
      </nav>
      <header className="card flex items-center gap-5 p-5">
        <img src={b.image} alt={b.name} className="h-20 w-32 rounded-xl bg-white object-contain sm:h-24 sm:w-40" />
        <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">{b.name}</h1>
      </header>
      <ProductsSection baseParams={{ brand: id }} emptyText={`No products from ${b.name} yet.`} />
    </div>
  );
}
