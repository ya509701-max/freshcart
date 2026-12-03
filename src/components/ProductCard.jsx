import { Link } from "react-router-dom";
import StarRating from "./StarRating";
import { HeartIcon, CartIcon } from "./Icons";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import useRequireAuth from "../hooks/useRequireAuth";
import { discountPercent, formatPrice, hasDiscount } from "../utils/format";

export default function ProductCard({ product }) {
  const requireAuth = useRequireAuth();
  const { addToCart, isPending, isInCart } = useCart();
  const { isWished, toggleWishlist, isBusy } = useWishlist();

  const id = product._id ?? product.id;
  const percent = discountPercent(product);
  const wished = isWished(id);
  const outOfStock = product.quantity === 0;

  return (
    <article className="group card flex flex-col overflow-hidden transition hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <Link to={`/products/${id}`} aria-label={product.title}>
          <img
            src={product.imageCover}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>
        {percent > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white">
            -{percent}%
          </span>
        )}
        <button
          onClick={requireAuth(() => toggleWishlist(id))}
          disabled={isBusy(id)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          className={`absolute right-3 top-3 rounded-full bg-white p-2 shadow transition hover:scale-110 disabled:opacity-60 ${
            wished ? "text-red-500" : "text-gray-500 hover:text-red-500"
          }`}
        >
          <HeartIcon filled={wished} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-brand-600">{product.category?.name}</p>
        <Link to={`/products/${id}`} className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold text-gray-900 hover:text-brand-600">
          {product.title}
        </Link>

        <div className="mt-2 flex items-center gap-2">
          <StarRating value={product.ratingsAverage} />
          <span className="text-xs text-gray-500">
            {Number(product.ratingsAverage ?? 0).toFixed(1)} ({product.ratingsQuantity ?? 0})
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            {hasDiscount(product) ? (
              <>
                <p className="text-base font-bold text-gray-900">{formatPrice(product.priceAfterDiscount)}</p>
                <p className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</p>
              </>
            ) : (
              <p className="text-base font-bold text-gray-900">{formatPrice(product.price)}</p>
            )}
          </div>
        </div>

        <button
          onClick={requireAuth(() => addToCart(id))}
          disabled={outOfStock || isPending(id)}
          className="btn-primary mt-4 w-full"
        >
          <CartIcon className="h-4 w-4" />
          {outOfStock ? "Out of stock" : isPending(id) ? "Adding..." : isInCart(id) ? "Add one more" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}
