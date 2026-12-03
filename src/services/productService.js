import { apiV1 } from "./api";

export const getProducts = (params = {}) =>
  apiV1.get("/products", { params }).then((r) => r.data);
export const getProduct = (id) => apiV1.get(`/products/${id}`).then((r) => r.data);
