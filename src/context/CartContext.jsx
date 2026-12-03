import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";
import * as cartService from "../services/cartService";
import { getErrorMessage } from "../services/api";
import { idOf } from "../utils/format";

const CartContext = createContext(null);

const EMPTY_CART = { cartId: null, count: 0, products: [], total: 0, totalAfterDiscount: null };

// Cart v2 shape: { cartId, numOfCartItems, data: { products, totalCartPrice } }
const normalize = (res) => {
  const d = res?.data ?? {};
  return {
    cartId: res?.cartId ?? d._id ?? null,
    count: res?.numOfCartItems ?? d.products?.length ?? 0,
    products: Array.isArray(d.products) ? d.products : [],
    total: d.totalCartPrice ?? 0,
    totalAfterDiscount: d.totalAfterDiscount ?? res?.totalAfterDiscount ?? null,
  };
};

export function CartProvider({ children }) {
  const { token } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState([]); // product ids with a request in flight

  const refresh = useCallback(async () => {
    if (!token) {
      setCart(EMPTY_CART);
      setError("");
      return;
    }
    setLoading(true);
    setError("");
    try {
      setCart(normalize(await cartService.getCart()));
    } catch (err) {
      setCart(EMPTY_CART);
      // 404 simply means "this user has no cart yet".
      if (err.response?.status !== 404) setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const withPending = async (productId, task) => {
    setPending((p) => [...p, productId]);
    try {
      return await task();
    } finally {
      setPending((p) => {
        const i = p.indexOf(productId);
        return i === -1 ? p : [...p.slice(0, i), ...p.slice(i + 1)];
      });
    }
  };

  const addToCart = (productId) =>
    withPending(productId, async () => {
      try {
        setCart(normalize(await cartService.addToCart(productId)));
        toast.success("Added to cart");
        return true;
      } catch (err) {
        toast.error(getErrorMessage(err));
        return false;
      }
    });

  const updateCount = (productId, count) =>
    withPending(productId, async () => {
      try {
        setCart(normalize(await cartService.updateCartCount(productId, count)));
        return true;
      } catch (err) {
        toast.error(getErrorMessage(err));
        return false;
      }
    });

  const removeItem = (productId) =>
    withPending(productId, async () => {
      try {
        setCart(normalize(await cartService.removeCartItem(productId)));
        toast.success("Item removed from cart");
        return true;
      } catch (err) {
        toast.error(getErrorMessage(err));
        return false;
      }
    });

  const clearCart = async () => {
    try {
      await cartService.clearCart();
      setCart(EMPTY_CART);
      toast.success("Cart cleared");
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  };

  const applyCoupon = async (couponName) => {
    try {
      const res = await cartService.applyCoupon(couponName);
      toast.success(typeof res?.message === "string" && res.message ? res.message : "Coupon applied");
      await refresh();
      // If the coupon response carries the discounted total, keep it.
      const discounted = res?.data?.totalAfterDiscount ?? res?.totalAfterDiscount;
      if (discounted != null) setCart((c) => ({ ...c, totalAfterDiscount: discounted }));
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  };

  const itemFor = (productId) => cart.products.find((p) => idOf(p.product) === productId);

  const value = useMemo(
    () => ({
      cart,
      loading,
      error,
      refresh,
      addToCart,
      updateCount,
      removeItem,
      clearCart,
      applyCoupon,
      isPending: (id) => pending.includes(id),
      itemFor,
      isInCart: (id) => Boolean(itemFor(id)),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cart, loading, error, pending, refresh]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
