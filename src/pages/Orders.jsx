import { useEffect } from "react";
import useFetch from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { getUserOrders } from "../services/orderService";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { PackageIcon } from "../components/Icons";
import { formatDate, formatPrice, toArray } from "../utils/format";

const Badge = ({ tone, children }) => {
  const tones = {
    green: "bg-brand-100 text-brand-700",
    amber: "bg-amber-100 text-amber-700",
    gray: "bg-gray-100 text-gray-700",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
};

export default function Orders() {
  const { userId } = useAuth();
  const { refresh } = useCart();
  const { data, loading, error, reload } = useFetch(() => getUserOrders(userId), [userId]);

  // After paying on Stripe the user lands here: make sure the cart reflects the paid order.
  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <Loading label="Loading your orders..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const orders = toArray(data).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (orders.length === 0) {
    return <EmptyState icon={<PackageIcon className="h-8 w-8" />} title="No orders yet" text="When you place an order, it will appear here." actionLabel="Start shopping" actionTo="/products" />;
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">My orders</h1>
      <p className="text-sm text-gray-500">{orders.length} order{orders.length === 1 ? "" : "s"}</p>

      <ul className="mt-6 space-y-5">
        {orders.map((o) => {
          const items = o.cartItems ?? [];
          const itemsTotal = items.reduce((sum, i) => sum + i.price * i.count, 0);
          const a = o.shippingAddress ?? {};
          return (
            <li key={o._id} className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-gray-50 px-5 py-4">
                <div>
                  <p className="font-bold text-gray-900">Order #{o.id ?? o._id.slice(-6)}</p>
                  <p className="text-xs text-gray-500">Placed on {formatDate(o.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone="gray">{o.paymentMethodType === "card" ? "Card payment" : "Cash on delivery"}</Badge>
                  <Badge tone={o.isPaid ? "green" : "amber"}>{o.isPaid ? "Paid" : "Payment pending"}</Badge>
                  <Badge tone={o.isDelivered ? "green" : "amber"}>{o.isDelivered ? "Delivered" : "On its way"}</Badge>
                </div>
              </div>

              <ul className="divide-y divide-gray-100 px-5">
                {items.map((i) => (
                  <li key={i._id} className="flex items-center gap-4 py-4">
                    <img src={i.product?.imageCover} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 font-medium text-gray-900">{i.product?.title}</p>
                      <p className="text-sm text-gray-500">{i.count} × {formatPrice(i.price)}</p>
                    </div>
                    <p className="font-semibold">{formatPrice(i.count * i.price)}</p>
                  </li>
                ))}
              </ul>

              <div className="grid gap-4 border-t border-gray-100 px-5 py-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="font-semibold text-gray-900">Shipping to</p>
                  <p className="mt-1 text-gray-600">{[a.details, a.city, a.postalCode].filter(Boolean).join(", ")}</p>
                  {a.phone && <p className="text-gray-600">{a.phone}</p>}
                </div>
                <dl className="space-y-1">
                  <div className="flex justify-between"><dt className="text-gray-600">Items</dt><dd>{formatPrice(itemsTotal)}</dd></div>
                  {o.taxPrice != null && <div className="flex justify-between"><dt className="text-gray-600">Tax</dt><dd>{formatPrice(o.taxPrice)}</dd></div>}
                  {o.shippingPrice != null && <div className="flex justify-between"><dt className="text-gray-600">Shipping</dt><dd>{formatPrice(o.shippingPrice)}</dd></div>}
                  <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-bold"><dt>Total</dt><dd>{formatPrice(o.totalOrderPrice)}</dd></div>
                </dl>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
