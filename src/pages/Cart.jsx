import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { ConfirmModal } from "../components/Modal";
import { CartIcon, MinusIcon, PlusIcon, TrashIcon } from "../components/Icons";
import { formatPrice, idOf } from "../utils/format";

export default function Cart() {
  const navigate = useNavigate();
  const { cart, loading, error, refresh, updateCount, removeItem, clearCart, applyCoupon, isPending } = useCart();
  const [coupon, setCoupon] = useState("");
  const [applying, setApplying] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  if (loading && cart.products.length === 0) return <Loading label="Loading your cart..." />;
  if (error) return <ErrorMessage message={error} onRetry={refresh} />;

  if (cart.products.length === 0) {
    return (
      <EmptyState icon={<CartIcon className="h-8 w-8" />} title="Your cart is empty" text="Add products to your cart and they will show up here." actionLabel="Start shopping" actionTo="/products" />
    );
  }

  const submitCoupon = async (e) => {
    e.preventDefault();
    if (!coupon.trim()) return;
    setApplying(true);
    const ok = await applyCoupon(coupon.trim());
    setApplying(false);
    if (ok) setCoupon("");
  };

  const doClear = async () => {
    setClearing(true);
    await clearCart();
    setClearing(false);
    setConfirmClear(false);
  };

  const hasCouponTotal = cart.totalAfterDiscount != null && cart.totalAfterDiscount < cart.total;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">Shopping cart</h1>
          <p className="text-sm text-gray-500">{cart.count} item{cart.count === 1 ? "" : "s"}</p>
        </div>
        <button onClick={() => setConfirmClear(true)} className="btn-ghost text-red-600 hover:bg-red-50">
          <TrashIcon className="h-4 w-4" /> Clear cart
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <ul className="space-y-3">
          {cart.products.map((item) => {
            const p = item.product ?? {};
            const pid = idOf(p);
            const busy = isPending(pid);
            const stock = p.quantity ?? Infinity;
            return (
              <li key={item._id ?? pid} className="card flex gap-4 p-4">
                <Link to={`/products/${pid}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-28 sm:w-28">
                  <img src={p.imageCover} alt={p.title} className="h-full w-full object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link to={`/products/${pid}`} className="line-clamp-2 font-semibold text-gray-900 hover:text-brand-600">{p.title}</Link>
                  <p className="mt-0.5 text-xs text-gray-500">{[p.brand?.name, p.category?.name].filter(Boolean).join(" · ")}</p>
                  <p className="mt-1 text-sm text-gray-600">Unit price: {formatPrice(item.price)}</p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <div className="flex items-center rounded-lg border border-gray-300">
                      <button onClick={() => updateCount(pid, item.count - 1)} disabled={busy || item.count <= 1} className="p-2.5 hover:bg-gray-100 disabled:opacity-40" aria-label="Decrease quantity"><MinusIcon className="h-4 w-4" /></button>
                      <span className="w-9 text-center text-sm font-semibold" aria-live="polite">{item.count}</span>
                      <button onClick={() => updateCount(pid, item.count + 1)} disabled={busy || item.count >= stock} className="p-2.5 hover:bg-gray-100 disabled:opacity-40" aria-label="Increase quantity"><PlusIcon className="h-4 w-4" /></button>
                    </div>
                    <p className="font-bold text-gray-900">{formatPrice(item.price * item.count)}</p>
                    <button onClick={() => removeItem(pid)} disabled={busy} className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-40" aria-label={`Remove ${p.title}`}><TrashIcon className="h-5 w-5" /></button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <h2 className="text-lg font-bold text-gray-900">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-600">Subtotal ({cart.count} items)</dt><dd className="font-medium">{formatPrice(cart.total)}</dd></div>
              {hasCouponTotal && (
                <div className="flex justify-between text-brand-700"><dt>Coupon discount</dt><dd className="font-medium">-{formatPrice(cart.total - cart.totalAfterDiscount)}</dd></div>
              )}
              <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-bold">
                <dt>Total</dt><dd>{formatPrice(hasCouponTotal ? cart.totalAfterDiscount : cart.total)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-gray-500">Shipping and taxes are calculated when you place the order.</p>
            <button onClick={() => navigate("/checkout")} className="btn-primary mt-4 w-full">Proceed to checkout</button>
            <Link to="/products" className="btn-ghost mt-2 w-full">Continue shopping</Link>
          </div>

          <form onSubmit={submitCoupon} className="card p-5">
            <label htmlFor="coupon" className="text-sm font-semibold text-gray-900">Have a coupon?</label>
            <div className="mt-2 flex gap-2">
              <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" className="input" />
              <button className="btn-outline shrink-0" disabled={applying || !coupon.trim()}>{applying ? "Applying..." : "Apply"}</button>
            </div>
          </form>
        </aside>
      </div>

      {confirmClear && (
        <ConfirmModal title="Clear your cart?" text="All items will be removed from your cart." confirmLabel="Clear cart" loading={clearing} onConfirm={doClear} onClose={() => setConfirmClear(false)} />
      )}
    </div>
  );
}
