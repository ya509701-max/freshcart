import { apiV1, apiV2 } from "./api";

// Cash order (v2): body = { shippingAddress: { details, phone, city, postalCode } }
export const createCashOrder = (cartId, shippingAddress) =>
  apiV2.post(`/orders/${cartId}`, { shippingAddress }).then((r) => r.data);

// Online payment: returns { session: { url } } -> redirect the browser to session.url
export const createCheckoutSession = (cartId, shippingAddress) =>
  apiV1
    .post(
      `/orders/checkout-session/${cartId}`,
      { shippingAddress },
      { params: { url: window.location.origin } }
    )
    .then((r) => r.data);

export const getUserOrders = (userId) =>
  apiV1.get(`/orders/user/${userId}`).then((r) => r.data);
export const getAllOrders = () => apiV1.get("/orders/").then((r) => r.data);
