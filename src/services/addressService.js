import { apiV1 } from "./api";

export const getAddresses = () => apiV1.get("/addresses").then((r) => r.data);
export const getAddress = (id) => apiV1.get(`/addresses/${id}`).then((r) => r.data);
export const addAddress = (body) => apiV1.post("/addresses", body).then((r) => r.data);
export const removeAddress = (id) =>
  apiV1.delete(`/addresses/${id}`).then((r) => r.data);
