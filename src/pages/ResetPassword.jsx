import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import { resetPassword } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { rules, validate } from "../utils/validators";
import { RESET_EMAIL_KEY, RESET_VERIFIED_KEY } from "./ForgotPassword";

export default function ResetPassword() {
  const navigate = useNavigate();
  const email = sessionStorage.getItem(RESET_EMAIL_KEY);
  const verified = sessionStorage.getItem(RESET_VERIFIED_KEY) === "true";
  const [form, setForm] = useState({ newPassword: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (!email) return <Navigate to="/forgot-password" replace />;
  if (!verified) return <Navigate to="/verify-reset-code" replace />;

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate({ newPassword: rules.password, confirm: rules.confirm(form.newPassword) }, form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await resetPassword(email, form.newPassword);
      sessionStorage.removeItem(RESET_EMAIL_KEY);
      sessionStorage.removeItem(RESET_VERIFIED_KEY);
      toast.success("Password reset. Log in with your new password.");
      navigate("/login", { state: { email } });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Set a new password" subtitle={`For ${email}`}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormInput label="New password" name="newPassword" type="password" autoComplete="new-password" value={form.newPassword} onChange={onChange} error={errors.newPassword} hint="At least 6 characters, with letters and numbers." />
        <FormInput label="Confirm new password" name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={onChange} error={errors.confirm} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? "Saving..." : "Reset password"}</button>
      </form>
    </AuthCard>
  );
}
