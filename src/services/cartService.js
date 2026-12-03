// Cart v2 is used for every cart operation (it is the only version with coupons).
import { apiV2 } from "./api";

export const getCart = () => apiV2.get("/cart").then((r) => r.data);
export const addToCart = (productId) =>
  apiV2.post("/cart", { productId }).then((r) => r.data);
export const updateCartCount = (productId, count) =>
  apiV2.put(`/cart/${productId}`, { count }).then((r) => r.data);
export const removeCartItem = (productId) =>
  apiV2.delete(`/cart/${productId}`).then((r) => r.data);
export const clearCart = () => apiV2.delete("/cart").then((r) => r.data);
export const applyCoupon = (couponName) =>
  apiV2.put("/cart/applyCoupon", { couponName }).then((r) => r.data);
