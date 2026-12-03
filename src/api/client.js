import axios from "axios";

export const BASE = "https://ecommerce.routemisr.com/api";

// Cart can run on v1 or v2. v2 adds the coupon endpoint.
export const CART_VERSION = "v1";

export const getToken = () => localStorage.getItem("token");

const client = axios.create({ baseURL: BASE });

// The API reads the token from a header named "token" (not Authorization).
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.token = token;
  return config;
});

export const errMsg = (e) =>
  e?.response?.data?.message || e?.response?.data?.errors?.msg || e?.message || "Something went wrong";

export default client;
