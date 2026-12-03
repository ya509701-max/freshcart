import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import { forgotPassword, verifyResetCode } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { RESET_EMAIL_KEY, RESET_VERIFIED_KEY } from "./ForgotPassword";

export default function VerifyResetCode() {
  const navigate = useNavigate();
  const email = sessionStorage.getItem(RESET_EMAIL_KEY);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  if (!email) return <Navigate to="/forgot-password" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return setError("Enter the code from your email.");
    setError("");
    setLoading(true);
    try {
      await verifyResetCode(code.trim());
      sessionStorage.setItem(RESET_VERIFIED_KEY, "true");
      toast.success("Code verified");
      navigate("/reset-password");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      await forgotPassword(email);
      toast.success("A new code was sent to your email");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthCard
      title="Enter the reset code"
      subtitle={`We sent a code to ${email}.`}
      footer={<Link to="/forgot-password" className="font-semibold text-brand-600 hover:underline">Use a different email</Link>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormInput label="Reset code" name="resetCode" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => { setCode(e.target.value); setError(""); }} error={error} placeholder="123456" />
        <button className="btn-primary w-full" disabled={loading}>{loading ? "Verifying..." : "Verify code"}</button>
        <button type="button" onClick={resend} disabled={resending} className="btn-ghost w-full">{resending ? "Sending..." : "Send the code again"}</button>
      </form>
    </AuthCard>
  );
}
