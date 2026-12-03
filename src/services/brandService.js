import { apiV1 } from "./api";

export const getBrands = (params = {}) =>
  apiV1.get("/brands", { params }).then((r) => r.data);
export const getBrand = (id) => apiV1.get(`/brands/${id}`).then((r) => r.data);
