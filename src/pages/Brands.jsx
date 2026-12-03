import { useState } from "react";
import useFetch from "../hooks/useFetch";
import { getBrands } from "../services/brandService";
import BrandCard from "../components/BrandCard";
import Pagination from "../components/Pagination";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { TagIcon } from "../components/Icons";

export default function Brands() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch(() => getBrands({ page, limit: 24 }), [page]);
  const brands = data?.data ?? [];
  const meta = data?.metadata;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">Brands</h1>
      <p className="mt-1 text-gray-500">Shop products from the brands you trust.</p>
      <div className="mt-6">
        {loading ? <Loading label="Loading brands..." /> : error ? <ErrorMessage message={error} onRetry={reload} /> : brands.length === 0 ? (
          <EmptyState icon={<TagIcon className="h-8 w-8" />} title="No brands yet" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {brands.map((b) => <BrandCard key={b._id} brand={b} />)}
            </div>
            <Pagination currentPage={meta?.currentPage ?? page} numberOfPages={meta?.numberOfPages ?? 1} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
