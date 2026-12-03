import { apiV1 } from "./api";

export const signup = (body) => apiV1.post("/auth/signup", body).then((r) => r.data);
export const signin = (body) => apiV1.post("/auth/signin", body).then((r) => r.data);
export const forgotPassword = (email) =>
  apiV1.post("/auth/forgotPasswords", { email }).then((r) => r.data);
export const verifyResetCode = (resetCode) =>
  apiV1.post("/auth/verifyResetCode", { resetCode }).then((r) => r.data);
export const resetPassword = (email, newPassword) =>
  apiV1.put("/auth/resetPassword", { email, newPassword }).then((r) => r.data);
export const verifyToken = () => apiV1.get("/auth/verifyToken").then((r) => r.data);
export const changePassword = (body) =>
  apiV1.put("/users/changeMyPassword", body).then((r) => r.data);
export const updateMe = (body) => apiV1.put("/users/updateMe/", body).then((r) => r.data);
