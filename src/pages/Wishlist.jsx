import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import Loading from "../components/Loading";
import EmptyState from "../components/EmptyState";
import StarRating from "../components/StarRating";
import { CartIcon, HeartIcon, TrashIcon } from "../components/Icons";
import { formatPrice, hasDiscount, idOf } from "../utils/format";

export default function Wishlist() {
  const { items, loading, refresh, toggleWishlist, isBusy } = useWishlist();
  const { addToCart, isPending, isInCart } = useCart();

  // Always show fresh data when opening the page.
  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const moveToCart = async (id) => {
    const added = isInCart(id) ? true : await addToCart(id);
    if (added) await toggleWishlist(id);
  };

  if (loading && items.length === 0) return <Loading label="Loading your wishlist..." />;

  if (items.length === 0) {
    return <EmptyState icon={<HeartIcon className="h-8 w-8" />} title="Your wishlist is empty" text="Tap the heart on any product to save it here for later." actionLabel="Discover products" actionTo="/products" />;
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">My wishlist</h1>
      <p className="text-sm text-gray-500">{items.length} saved product{items.length === 1 ? "" : "s"}</p>

      <ul className="mt-6 space-y-3">
        {items.map((p) => {
          const id = idOf(p);
          return (
            <li key={id} className="card flex gap-4 p-4">
              <Link to={`/products/${id}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-28 sm:w-28">
                <img src={p.imageCover} alt={p.title} className="h-full w-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <Link to={`/products/${id}`} className="line-clamp-2 font-semibold text-gray-900 hover:text-brand-600">{p.title}</Link>
                <div className="mt-1 flex items-center gap-2">
                  <StarRating value={p.ratingsAverage} />
                  <span className="text-xs text-gray-500">{Number(p.ratingsAverage ?? 0).toFixed(1)}</span>
                </div>
                <p className="mt-1 font-bold text-gray-900">
                  {formatPrice(hasDiscount(p) ? p.priceAfterDiscount : p.price)}
                  {hasDiscount(p) && <span className="ml-2 text-sm font-normal text-gray-400 line-through">{formatPrice(p.price)}</span>}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <button onClick={() => moveToCart(id)} disabled={p.quantity === 0 || isPending(id) || isBusy(id)} className="btn-primary !px-3 !py-2">
                    <CartIcon className="h-4 w-4" /> {p.quantity === 0 ? "Out of stock" : "Move to cart"}
                  </button>
                  <button onClick={() => toggleWishlist(id)} disabled={isBusy(id)} className="btn-outline !px-3 !py-2 text-red-600 hover:!border-red-300 hover:!text-red-600">
                    <TrashIcon className="h-4 w-4" /> Remove
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
