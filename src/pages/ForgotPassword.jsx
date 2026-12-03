import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import { forgotPassword } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { rules } from "../utils/validators";

export const RESET_EMAIL_KEY = "freshcart_reset_email";
export const RESET_VERIFIED_KEY = "freshcart_reset_verified";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const message = rules.email(email);
    setError(message);
    if (message) return;

    setLoading(true);
    try {
      const res = await forgotPassword(email.trim());
      sessionStorage.setItem(RESET_EMAIL_KEY, email.trim());
      sessionStorage.removeItem(RESET_VERIFIED_KEY);
      toast.success(res?.message || "Reset code sent to your email");
      navigate("/verify-reset-code");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a reset code."
      footer={<Link to="/login" className="font-semibold text-brand-600 hover:underline">Back to log in</Link>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormInput label="Email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} error={error} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? "Sending..." : "Send reset code"}</button>
      </form>
    </AuthCard>
  );
}
