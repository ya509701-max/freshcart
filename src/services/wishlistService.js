import { apiV1 } from "./api";

export const getWishlist = () => apiV1.get("/wishlist").then((r) => r.data);
export const addToWishlist = (productId) =>
  apiV1.post("/wishlist", { productId }).then((r) => r.data);
export const removeFromWishlist = (productId) =>
  apiV1.delete(`/wishlist/${productId}`).then((r) => r.data);
