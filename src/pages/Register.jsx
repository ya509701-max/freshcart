import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import { useAuth } from "../context/AuthContext";
import { signup } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { rules, validate } from "../utils/validators";

export default function Register() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", rePassword: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(
      { name: rules.name, email: rules.email, phone: rules.phone, password: rules.password, rePassword: rules.confirm(form.password) },
      form
    );
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await signup({ ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() });
      toast.success("Account created! Please log in.");
      navigate("/login", { state: { email: form.email.trim() } });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join FreshCart to save your cart, wishlist and orders."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in</Link></>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormInput label="Full name" name="name" autoComplete="name" value={form.name} onChange={onChange} error={errors.name} />
        <FormInput label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} error={errors.email} />
        <FormInput label="Phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={onChange} error={errors.phone} placeholder="01012345678" />
        <FormInput label="Password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={onChange} error={errors.password} hint="At least 6 characters, with letters and numbers." />
        <FormInput label="Confirm password" name="rePassword" type="password" autoComplete="new-password" value={form.rePassword} onChange={onChange} error={errors.rePassword} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
      </form>
    </AuthCard>
  );
}
