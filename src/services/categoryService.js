import { apiV1 } from "./api";

export const getCategories = (params = {}) =>
  apiV1.get("/categories", { params }).then((r) => r.data);
export const getCategory = (id) => apiV1.get(`/categories/${id}`).then((r) => r.data);
export const getSubcategories = (params = {}) =>
  apiV1.get("/subcategories", { params }).then((r) => r.data);
export const getSubcategory = (id) =>
  apiV1.get(`/subcategories/${id}`).then((r) => r.data);
export const getSubcategoriesOfCategory = (categoryId) =>
  apiV1.get(`/categories/${categoryId}/subcategories`).then((r) => r.data);
