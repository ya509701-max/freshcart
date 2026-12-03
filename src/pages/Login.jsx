import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import { useAuth } from "../context/AuthContext";
import { signin } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { rules, validate } from "../utils/validators";

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to={from} replace />;

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate({ email: rules.email, password: rules.loginPassword }, form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const res = await signin({ email: form.email.trim(), password: form.password });
      login(res.token, res.user);
      toast.success(`Welcome back, ${res.user?.name?.split(" ")[0] || ""}!`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Log in"
      subtitle="Welcome back. Enter your details to continue."
      footer={<>New to FreshCart? <Link to="/register" className="font-semibold text-brand-600 hover:underline">Create an account</Link></>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormInput label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} error={errors.email} placeholder="you@example.com" />
        <FormInput label="Password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={onChange} error={errors.password} placeholder="Your password" />
        <div className="text-right">
          <Link to="/forgot-password" className="text-sm font-medium text-brand-600 hover:underline">Forgot password?</Link>
        </div>
        <button className="btn-primary w-full" disabled={loading}>{loading ? "Logging in..." : "Log in"}</button>
      </form>
    </AuthCard>
  );
}
