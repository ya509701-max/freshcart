import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import { getBrands } from "../services/brandService";
import ProductGrid, { ProductGridSkeleton } from "../components/ProductGrid";
import CategoryCard from "../components/CategoryCard";
import BrandCard from "../components/BrandCard";
import ErrorMessage from "../components/ErrorMessage";
import { SearchIcon, ShieldIcon, TruckIcon, PackageIcon } from "../components/Icons";
import { discountPercent, hasDiscount } from "../utils/format";

function SectionHeader({ title, to, linkLabel = "View all" }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="section-title">{title}</h2>
      {to && <Link to={to} className="text-sm font-semibold text-brand-600 hover:underline">{linkLabel}</Link>}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");

  // One request feeds both "Featured" and "Special offers" (best sellers first).
  const products = useFetch(() => getProducts({ limit: 60, sort: "-sold" }), []);
  const categories = useFetch(() => getCategories(), []);
  const brands = useFetch(() => getBrands({ limit: 12 }), []);

  const all = products.data?.data ?? [];
  const featured = all.slice(0, 8);
  const offers = all
    .filter(hasDiscount)
    .sort((a, b) => discountPercent(b) - discountPercent(a))
    .slice(0, 8);
  const maxDiscount = offers.length ? discountPercent(offers[0]) : 0;
  const heroImages = featured.slice(0, 3);

  const onSearch = (e) => {
    e.preventDefault();
    const k = keyword.trim();
    navigate(k ? `/products?keyword=${encodeURIComponent(k)}` : "/products");
  };

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 text-white">
        <div className="grid items-center gap-8 px-6 py-10 sm:px-10 lg:grid-cols-2 lg:py-14">
          <div>
            <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
              Everything you need, delivered to your door.
            </h1>
            <p className="mt-4 max-w-lg text-brand-50/90">
              Fashion, electronics, home and beauty from top brands. Pay when it arrives or securely online.
            </p>
            <form onSubmit={onSearch} role="search" className="mt-6 flex max-w-lg gap-2 rounded-full bg-white p-1.5 shadow-lg">
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                aria-label="Search products"
                placeholder="Search for shoes, laptops, shirts..."
                className="min-w-0 flex-1 rounded-full bg-white px-4 text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />
              <button className="flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-600">
                <SearchIcon className="h-4 w-4" /> Search
              </button>
            </form>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/products" className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">Shop all products</Link>
              <Link to="/categories" className="rounded-lg border border-white/60 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Browse categories</Link>
            </div>
          </div>

          <div className="hidden grid-cols-3 gap-3 lg:grid">
            {heroImages.map((p, i) => (
              <Link key={p._id} to={`/products/${p._id}`} className={`overflow-hidden rounded-2xl bg-white shadow-xl ${i === 1 ? "translate-y-6" : ""}`} aria-label={p.title}>
                <img src={p.imageCover} alt={p.title} className="aspect-[3/4] w-full object-cover" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="grid gap-4 sm:grid-cols-3" aria-label="Why shop with us">
        {[
          [<TruckIcon key="t" className="h-6 w-6" />, "Cash on delivery", "Pay when your order arrives."],
          [<ShieldIcon key="s" className="h-6 w-6" />, "Secure online payment", "Card payments are handled by Stripe."],
          [<PackageIcon key="p" className="h-6 w-6" />, "Track your orders", "See every order in your account."],
        ].map(([icon, title, text]) => (
          <div key={title} className="card flex items-center gap-4 p-4">
            <div className="rounded-xl bg-brand-50 p-3 text-brand-600">{icon}</div>
            <div>
              <p className="font-semibold text-gray-900">{title}</p>
              <p className="text-sm text-gray-500">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section>
        <SectionHeader title="Shop by category" to="/categories" />
        {categories.loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="card aspect-[4/3] animate-pulse bg-gray-200" />)}
          </div>
        ) : categories.error ? (
          <ErrorMessage message={categories.error} onRetry={categories.reload} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {(categories.data?.data ?? []).slice(0, 10).map((c) => <CategoryCard key={c._id} category={c} />)}
          </div>
        )}
      </section>

      {/* Promo banners */}
      <section className="grid gap-4 md:grid-cols-2">
        <Link to="/products?sort=-price" className="group relative overflow-hidden rounded-2xl bg-gray-900 p-8 text-white">
          <p className="text-sm font-medium text-brand-300">Special offers</p>
          <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            {maxDiscount > 0 ? `Save up to ${maxDiscount}% today` : "Great deals every day"}
          </h3>
          <p className="mt-2 text-sm text-gray-300">Discounted prices on selected products.</p>
          <span className="mt-5 inline-block rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold group-hover:bg-brand-400">Shop deals</span>
        </Link>
        <Link to="/brands" className="group relative overflow-hidden rounded-2xl bg-brand-100 p-8 text-brand-900">
          <p className="text-sm font-medium text-brand-700">Popular brands</p>
          <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">Shop your favourite brands</h3>
          <p className="mt-2 text-sm text-brand-800">From sportswear to electronics.</p>
          <span className="mt-5 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white group-hover:bg-brand-700">Explore brands</span>
        </Link>
      </section>

      {/* Featured */}
      <section>
        <SectionHeader title="Featured products" to="/products" />
        {products.loading ? <ProductGridSkeleton /> : products.error ? <ErrorMessage message={products.error} onRetry={products.reload} /> : <ProductGrid products={featured} />}
      </section>

      {/* Special offers */}
      {!products.loading && offers.length > 0 && (
        <section>
          <SectionHeader title="Special offers" to="/products" />
          <ProductGrid products={offers} />
        </section>
      )}

      {/* Brands */}
      <section>
        <SectionHeader title="Popular brands" to="/brands" />
        {brands.loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-32 animate-pulse bg-gray-200" />)}
          </div>
        ) : brands.error ? (
          <ErrorMessage message={brands.error} onRetry={brands.reload} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {(brands.data?.data ?? []).slice(0, 12).map((b) => <BrandCard key={b._id} brand={b} />)}
          </div>
        )}
      </section>
    </div>
  );
}
