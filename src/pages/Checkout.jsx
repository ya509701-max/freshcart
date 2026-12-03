import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import useFetch from "../hooks/useFetch";
import { useCart } from "../context/CartContext";
import { addAddress, getAddresses } from "../services/addressService";
import { createCashOrder, createCheckoutSession } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import FormInput from "../components/FormInput";
import Loading from "../components/Loading";
import EmptyState from "../components/EmptyState";
import { CardIcon, CartIcon, CashIcon, CheckIcon, PinIcon } from "../components/Icons";
import { formatPrice, toArray } from "../utils/format";
import { rules, validate } from "../utils/validators";

export default function Checkout() {
  const { cart, loading: cartLoading, refresh } = useCart();
  const addresses = useFetch(() => getAddresses(), []);
  const saved = toArray(addresses.data);

  const [form, setForm] = useState({ details: "", phone: "", city: "", postalCode: "" });
  const [selected, setSelected] = useState("");
  const [saveAddress, setSaveAddress] = useState(false);
  const [method, setMethod] = useState("cash");
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setSelected("");
  };

  const pickAddress = (a) => {
    setSelected(a._id);
    setForm((f) => ({ ...f, details: a.details, phone: a.phone, city: a.city }));
    setErrors({});
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    const found = validate(
      { details: rules.required("Address details"), phone: rules.phone, city: rules.required("City"), postalCode: rules.required("Postal code") },
      form
    );
    setErrors(found);
    if (Object.keys(found).length) return;
    if (!cart.cartId) return toast.error("Your cart could not be found. Please refresh the page.");

    const shippingAddress = {
      details: form.details.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
    };

    setPlacing(true);
    try {
      if (saveAddress && !selected) {
        try {
          await addAddress({ name: shippingAddress.city, ...shippingAddress });
        } catch {
          /* saving the address is optional, never block the order */
        }
      }

      if (method === "cash") {
        const res = await createCashOrder(cart.cartId, { ...shippingAddress, postalCode: form.postalCode.trim() });
        setConfirmed(res);
        toast.success("Order placed successfully!");
        await refresh();
      } else {
        const res = await createCheckoutSession(cart.cartId, shippingAddress);
        const url = res?.session?.url;
        if (!url) throw new Error("The payment page could not be created. Please try again.");
        window.location.href = url; // Stripe checkout
        return;
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPlacing(false);
    }
  };

  // ----- Order confirmation -----
  if (confirmed) {
    const order = confirmed.data ?? {};
    const pricing = confirmed.pricing ?? {};
    return (
      <div className="mx-auto max-w-lg">
        <div className="card p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-600"><CheckIcon className="h-8 w-8" /></div>
          <h1 className="mt-4 text-2xl font-extrabold text-gray-900">Order confirmed</h1>
          <p className="mt-1 text-gray-500">{confirmed.message === "Order created" ? "Thank you! Your order was placed." : confirmed.message || "Thank you! Your order was placed."}</p>
          {order.id != null && <p className="mt-3 text-sm text-gray-600">Order number: <span className="font-bold text-gray-900">#{order.id}</span></p>}

          <dl className="mt-6 space-y-2 rounded-xl bg-gray-50 p-4 text-left text-sm">
            {pricing.cartPrice != null && <div className="flex justify-between"><dt className="text-gray-600">Items</dt><dd>{formatPrice(pricing.cartPrice)}</dd></div>}
            {pricing.taxPrice != null && <div className="flex justify-between"><dt className="text-gray-600">Tax</dt><dd>{formatPrice(pricing.taxPrice)}</dd></div>}
            {pricing.shippingPrice != null && <div className="flex justify-between"><dt className="text-gray-600">Shipping</dt><dd>{formatPrice(pricing.shippingPrice)}</dd></div>}
            <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold"><dt>Total to pay on delivery</dt><dd>{formatPrice(pricing.totalOrderPrice ?? order.totalOrderPrice)}</dd></div>
          </dl>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/allorders" className="btn-primary">View my orders</Link>
            <Link to="/products" className="btn-outline">Continue shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartLoading && cart.products.length === 0) return <Loading label="Preparing checkout..." />;

  if (cart.products.length === 0) {
    return <EmptyState icon={<CartIcon className="h-8 w-8" />} title="Your cart is empty" text="Add some products before checking out." actionLabel="Start shopping" actionTo="/products" />;
  }

  const total = cart.totalAfterDiscount != null && cart.totalAfterDiscount < cart.total ? cart.totalAfterDiscount : cart.total;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">Checkout</h1>

      <form onSubmit={placeOrder} noValidate className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Shipping */}
          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">1. Shipping address</h2>

            {addresses.loading ? (
              <p className="mt-3 text-sm text-gray-500">Loading your saved addresses...</p>
            ) : saved.length > 0 ? (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-gray-700">Use a saved address</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {saved.map((a) => (
                    <button type="button" key={a._id} onClick={() => pickAddress(a)} aria-pressed={selected === a._id}
                      className={`rounded-xl border p-3 text-left text-sm transition ${selected === a._id ? "border-brand-500 bg-brand-50" : "border-gray-200 hover:border-brand-300"}`}>
                      <p className="flex items-center gap-1.5 font-semibold"><PinIcon className="h-4 w-4 text-brand-600" />{a.name}</p>
                      <p className="mt-1 line-clamp-2 text-gray-600">{a.details}, {a.city}</p>
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-gray-500">Or fill in the details below. <Link to="/addresses" className="font-medium text-brand-600 hover:underline">Manage addresses</Link></p>
              </div>
            ) : null}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FormInput className="sm:col-span-2" label="Address details" name="details" value={form.details} onChange={onChange} error={errors.details} placeholder="Street, building, apartment" />
              <FormInput label="Phone number" name="phone" type="tel" value={form.phone} onChange={onChange} error={errors.phone} placeholder="01012345678" />
              <FormInput label="City" name="city" value={form.city} onChange={onChange} error={errors.city} />
              <FormInput label="Postal code" name="postalCode" value={form.postalCode} onChange={onChange} error={errors.postalCode} inputMode="numeric" />
            </div>

            {!selected && (
              <label className="mt-4 flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="h-4 w-4 accent-brand-500" />
                Save this address for next time
              </label>
            )}
          </section>

          {/* Payment */}
          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">2. Payment method</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
              {[
                ["cash", "Cash on delivery", "Pay when your order arrives.", <CashIcon key="c" className="h-6 w-6" />],
                ["card", "Pay online", "Secure card payment with Stripe.", <CardIcon key="k" className="h-6 w-6" />],
              ].map(([value, title, text, icon]) => (
                <button type="button" key={value} role="radio" aria-checked={method === value} onClick={() => setMethod(value)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${method === value ? "border-brand-500 bg-brand-50" : "border-gray-200 hover:border-brand-300"}`}>
                  <span className={method === value ? "text-brand-600" : "text-gray-500"}>{icon}</span>
                  <span>
                    <span className="block font-semibold text-gray-900">{title}</span>
                    <span className="block text-sm text-gray-500">{text}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <h2 className="text-lg font-bold text-gray-900">Order summary</h2>
            <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {cart.products.map((item) => (
                <li key={item._id} className="flex items-center gap-3">
                  <img src={item.product?.imageCover} alt="" className="h-14 w-14 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-gray-900">{item.product?.title}</p>
                    <p className="text-xs text-gray-500">{item.count} × {formatPrice(item.price)}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatPrice(item.count * item.price)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-gray-600">Subtotal</dt><dd>{formatPrice(cart.total)}</dd></div>
              {total < cart.total && <div className="flex justify-between text-brand-700"><dt>Coupon</dt><dd>-{formatPrice(cart.total - total)}</dd></div>}
              <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            <p className="mt-2 text-xs text-gray-500">Shipping and taxes are added by the store when the order is placed.</p>
            <button className="btn-primary mt-4 w-full" disabled={placing}>
              {placing ? "Please wait..." : method === "cash" ? "Place order" : "Continue to payment"}
            </button>
            <Link to="/cart" className="btn-ghost mt-2 w-full">Back to cart</Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
