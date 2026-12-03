import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import { useAuth } from "../context/AuthContext";
import { changePassword } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { rules, validate } from "../utils/validators";

export default function ChangePassword() {
  const navigate = useNavigate();
  const { login, logout, user } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", password: "", rePassword: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(
      { currentPassword: rules.loginPassword, password: rules.password, rePassword: rules.confirm(form.password) },
      form
    );
    if (!found.password && form.password === form.currentPassword) found.password = "Choose a password different from the current one.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const res = await changePassword(form);
      if (res?.token) {
        // The API issued a fresh token: keep the user logged in with it.
        login(res.token, res.user || user);
        toast.success("Password changed");
        navigate("/profile");
      } else {
        // No new token came back, so the old one may no longer be valid. Ask for a fresh login.
        logout();
        toast.success("Password changed. Please log in again.");
        navigate("/login");
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Change password"
      subtitle="Enter your current password, then choose a new one."
      footer={<Link to="/profile" className="font-semibold text-brand-600 hover:underline">Back to profile</Link>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormInput label="Current password" name="currentPassword" type="password" autoComplete="current-password" value={form.currentPassword} onChange={onChange} error={errors.currentPassword} />
        <FormInput label="New password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={onChange} error={errors.password} hint="At least 6 characters, with letters and numbers." />
        <FormInput label="Confirm new password" name="rePassword" type="password" autoComplete="new-password" value={form.rePassword} onChange={onChange} error={errors.rePassword} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? "Saving..." : "Change password"}</button>
      </form>
    </AuthCard>
  );
}
