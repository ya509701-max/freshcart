import client, { CART_VERSION } from "./client";

const cartBase = `/${CART_VERSION}/cart`;

// ---------- Auth ----------
export const authApi = {
  signup: (body) => client.post("/v1/auth/signup", body),
  signin: (body) => client.post("/v1/auth/signin", body),
  forgot: (body) => client.post("/v1/auth/forgotPasswords", body),
  verifyCode: (body) => client.post("/v1/auth/verifyResetCode", body),
  resetPassword: (body) => client.put("/v1/auth/resetPassword", body),
  verifyToken: () => client.get("/v1/auth/verifyToken"),
  changePassword: (body) => client.put("/v1/users/changeMyPassword", body),
  updateMe: (body) => client.put("/v1/users/updateMe/", body),
  allUsers: (params) => client.get("/v1/users", { params }),
};

// ---------- Catalog ----------
export const categoriesApi = {
  all: (params) => client.get("/v1/categories", { params }),
  one: (id) => client.get(`/v1/categories/${id}`),
  subs: (id) => client.get(`/v1/categories/${id}/subcategories`),
};
export const subCategoriesApi = {
  all: (params) => client.get("/v1/subcategories", { params }),
  one: (id) => client.get(`/v1/subcategories/${id}`),
};
export const brandsApi = {
  all: (params) => client.get("/v1/brands", { params }),
  one: (id) => client.get(`/v1/brands/${id}`),
};
export const productsApi = {
  all: (params) => client.get("/v1/products", { params }),
  one: (id) => client.get(`/v1/products/${id}`),
};

// ---------- Cart ----------
export const cartApi = {
  get: () => client.get(cartBase),
  add: (productId) => client.post(cartBase, { productId }),
  update: (productId, count) => client.put(`${cartBase}/${productId}`, { count }),
  remove: (productId) => client.delete(`${cartBase}/${productId}`),
  clear: () => client.delete(cartBase),
  applyCoupon: (couponName) => client.put("/v2/cart/applyCoupon", { couponName }),
};

// ---------- Wishlist ----------
export const wishlistApi = {
  get: () => client.get("/v1/wishlist"),
  add: (productId) => client.post("/v1/wishlist", { productId }),
  remove: (productId) => client.delete(`/v1/wishlist/${productId}`),
};

// ---------- Addresses ----------
export const addressApi = {
  all: () => client.get("/v1/addresses"),
  one: (id) => client.get(`/v1/addresses/${id}`),
  add: (body) => client.post("/v1/addresses", body),
  remove: (id) => client.delete(`/v1/addresses/${id}`),
};

// ---------- Reviews ----------
export const reviewsApi = {
  forProduct: (productId) => client.get(`/v1/products/${productId}/reviews`),
  create: (productId, body) => client.post(`/v1/products/${productId}/reviews`, body),
  all: () => client.get("/v1/reviews"),
  one: (id) => client.get(`/v1/reviews/${id}`),
  update: (id, body) => client.put(`/v1/reviews/${id}`, body),
  remove: (id) => client.delete(`/v1/reviews/${id}`),
};

// ---------- Orders ----------
export const ordersApi = {
  cash: (cartId, shippingAddress) => client.post(`/v1/orders/${cartId}`, { shippingAddress }),
  cashV2: (cartId, shippingAddress) => client.post(`/v2/orders/${cartId}`, { shippingAddress }),
  checkout: (cartId, shippingAddress) =>
    client.post(`/v1/orders/checkout-session/${cartId}`, { shippingAddress }, { params: { url: window.location.origin } }),
  all: () => client.get("/v1/orders/"),
  forUser: (userId) => client.get(`/v1/orders/user/${userId}`),
};
