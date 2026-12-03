import { apiV1 } from "./api";

export const getProductReviews = (productId) =>
  apiV1.get(`/products/${productId}/reviews`).then((r) => r.data);
export const getAllReviews = () => apiV1.get("/reviews").then((r) => r.data);
export const getReview = (id) => apiV1.get(`/reviews/${id}`).then((r) => r.data);
export const createReview = (productId, body) =>
  apiV1.post(`/products/${productId}/reviews`, body).then((r) => r.data);
export const updateReview = (id, body) =>
  apiV1.put(`/reviews/${id}`, body).then((r) => r.data);
export const deleteReview = (id) => apiV1.delete(`/reviews/${id}`).then((r) => r.data);
