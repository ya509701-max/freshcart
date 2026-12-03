import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import useRequireAuth from "../hooks/useRequireAuth";
import { getProduct, getProducts } from "../services/productService";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import StarRating from "../components/StarRating";
import Reviews from "../components/Reviews";
import ProductGrid from "../components/ProductGrid";
import { CartIcon, HeartIcon, MinusIcon, PlusIcon } from "../components/Icons";
import { discountPercent, formatPrice, hasDiscount, idOf } from "../utils/format";

export default function ProductDetails() {
  const { id } = useParams();
  const requireAuth = useRequireAuth();
  const { addToCart, updateCount, removeItem, isPending, itemFor } = useCart();
  const { isWished, toggleWishlist, isBusy } = useWishlist();
  const [activeImage, setActiveImage] = useState(0);

  const { data, loading, error, reload } = useFetch(() => getProduct(id), [id]);
  const product = data?.data;
  const categoryId = idOf(product?.category);

  const related = useFetch(
    () => (categoryId ? getProducts({ "category[in]": categoryId, limit: 5 }) : Promise.resolve(null)),
    [categoryId]
  );

  useEffect(() => setActiveImage(0), [id]);

  if (loading) return <Loading label="Loading product..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!product) return <ErrorMessage message="Product not found." />;

  const images = [...new Set([product.imageCover, ...(product.images ?? [])].filter(Boolean))];
  const percent = discountPercent(product);
  const wished = isWished(product._id);
  const inCart = itemFor(product._id);
  const pending = isPending(product._id);
  const stock = product.quantity ?? 0;
  const relatedProducts = (related.data?.data ?? []).filter((p) => p._id !== product._id).slice(0, 4);

  return (
    <div>
      <nav className="mb-5 text-sm text-gray-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-600">Home</Link> /{" "}
        <Link to="/products" className="hover:text-brand-600">Products</Link>
        {product.category && <> / <Link to={`/categories/${product.category._id}`} className="hover:text-brand-600">{product.category.name}</Link></>}
      </nav>

      <div className="card grid gap-8 p-5 sm:p-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl bg-gray-100">
            <img src={images[activeImage]} alt={product.title} className="h-full w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button key={src} onClick={() => setActiveImage(i)} aria-label={`Show image ${i + 1}`} aria-current={i === activeImage}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 sm:h-20 sm:w-20 ${i === activeImage ? "border-brand-500" : "border-transparent hover:border-gray-300"}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="flex flex-wrap gap-2 text-sm">
            {product.brand && <Link to={`/brands/${product.brand._id}`} className="rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-700 hover:bg-brand-100 hover:text-brand-700">{product.brand.name}</Link>}
            {product.category && <Link to={`/categories/${product.category._id}`} className="rounded-full bg-brand-50 px-3 py-1 font-medium text-brand-700 hover:bg-brand-100">{product.category.name}</Link>}
            {(product.subcategory ?? []).map((s) => (
              <Link key={s._id} to={`/subcategories/${s._id}`} className="rounded-full border border-gray-200 px-3 py-1 text-gray-600 hover:border-brand-500 hover:text-brand-700">{s.name}</Link>
            ))}
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-gray-900 sm:text-3xl">{product.title}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StarRating value={product.ratingsAverage} size="h-5 w-5" />
            <span className="text-sm text-gray-600">{Number(product.ratingsAverage ?? 0).toFixed(1)} ({product.ratingsQuantity ?? 0} ratings)</span>
            {product.sold > 0 && <span className="text-sm text-gray-400">· {product.sold.toLocaleString("en-US")} sold</span>}
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <p className="text-3xl font-extrabold text-gray-900">{formatPrice(hasDiscount(product) ? product.priceAfterDiscount : product.price)}</p>
            {hasDiscount(product) && (
              <>
                <p className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</p>
                <span className="rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white">-{percent}%</span>
              </>
            )}
          </div>

          <p className={`mt-3 text-sm font-medium ${stock === 0 ? "text-red-600" : stock < 10 ? "text-amber-600" : "text-brand-600"}`}>
            {stock === 0 ? "Out of stock" : stock < 10 ? `Only ${stock} left in stock` : `In stock (${stock} available)`}
          </p>

          <div className="mt-6">
            <h2 className="text-sm font-semibold text-gray-900">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600 [tab-size:2]">{product.description}</p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {inCart ? (
              <>
                <div className="flex items-center rounded-lg border border-gray-300">
                  <button
                    onClick={() => (inCart.count > 1 ? updateCount(product._id, inCart.count - 1) : removeItem(product._id))}
                    disabled={pending} className="p-3 hover:bg-gray-100 disabled:opacity-50" aria-label="Decrease quantity"><MinusIcon className="h-4 w-4" /></button>
                  <span className="w-10 text-center text-sm font-semibold" aria-live="polite">{inCart.count}</span>
                  <button
                    onClick={() => updateCount(product._id, inCart.count + 1)}
                    disabled={pending || inCart.count >= stock} className="p-3 hover:bg-gray-100 disabled:opacity-50" aria-label="Increase quantity"><PlusIcon className="h-4 w-4" /></button>
                </div>
                <Link to="/cart" className="btn-primary">View cart</Link>
              </>
            ) : (
              <button onClick={requireAuth(() => addToCart(product._id))} disabled={stock === 0 || pending} className="btn-primary px-6">
                <CartIcon className="h-4 w-4" /> {pending ? "Adding..." : stock === 0 ? "Out of stock" : "Add to cart"}
              </button>
            )}
            <button
              onClick={requireAuth(() => toggleWishlist(product._id))}
              disabled={isBusy(product._id)}
              aria-pressed={wished}
              className={`btn-outline ${wished ? "!border-red-300 !text-red-500" : ""}`}
            >
              <HeartIcon filled={wished} className="h-4 w-4" /> {wished ? "In wishlist" : "Add to wishlist"}
            </button>
          </div>
        </div>
      </div>

      <Reviews productId={product._id} reviews={product.reviews ?? []} onChanged={reload} />

      {relatedProducts.length > 0 && (
        <section className="mt-10">
          <h2 className="section-title mb-5">You may also like</h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
}
