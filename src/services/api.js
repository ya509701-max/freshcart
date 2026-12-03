import axios from "axios";

export const TOKEN_KEY = "freshcart_token";
export const USER_KEY = "freshcart_user";
export const UNAUTHORIZED_EVENT = "freshcart:unauthorized";

const API_V1_URL =
  import.meta.env.VITE_API_V1_URL || "https://ecommerce.routemisr.com/api/v1";
const API_V2_URL =
  import.meta.env.VITE_API_V2_URL || "https://ecommerce.routemisr.com/api/v2";

const createApiInstance = (baseURL) => {
  const instance = axios.create({
    baseURL,
    timeout: 20000,
    headers: { "Content-Type": "application/json" },
  });

  // The token is read on every request, so it is always the one from the last login.
  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.token = token;
    return config;
  });

  // If the API says the token is invalid/expired, tell the app to log out.
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response?.status;
      const message = String(error.response?.data?.message || "");
      if (
        status === 401 &&
        localStorage.getItem(TOKEN_KEY) &&
        /token|expired|jwt|log ?in|logged/i.test(message)
      ) {
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

export const apiV1 = createApiInstance(API_V1_URL);
export const apiV2 = createApiInstance(API_V2_URL);

/** Converts any Axios error into a readable message. */
export const getErrorMessage = (error) => {
  if (error?.response) {
    const data = error.response.data;
    const errors = data?.errors;
    if (errors) {
      if (typeof errors.msg === "string") return errors.msg;
      if (Array.isArray(errors) && errors[0]?.msg) return errors[0].msg;
    }
    if (typeof data?.message === "string" && data.message !== "fail") {
      return data.message;
    }
    return `Request failed (status ${error.response.status}).`;
  }
  if (error?.request) {
    return "Network error. Please check your internet connection.";
  }
  return error?.message || "Something went wrong.";
};
