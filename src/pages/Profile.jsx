import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import FormInput from "../components/FormInput";
import { useAuth } from "../context/AuthContext";
import { updateMe } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { rules, validate } from "../utils/validators";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", phone: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const schema = { name: rules.name, email: rules.email };
    if (form.phone.trim()) schema.phone = rules.phone;
    const found = validate(schema, form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const body = { name: form.name.trim(), email: form.email.trim() };
      if (form.phone.trim()) body.phone = form.phone.trim();
      const res = await updateMe(body);
      updateUser(res?.user || body);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">My profile</h1>

      <div className="card mt-6 p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
            {(user?.name || "U").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-gray-900">{user?.name}</p>
            <p className="truncate text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormInput label="Full name" name="name" value={form.name} onChange={onChange} error={errors.name} />
          <FormInput label="Email" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} />
          <FormInput label="Phone (optional)" name="phone" type="tel" value={form.phone} onChange={onChange} error={errors.phone} placeholder="01012345678" hint="Leave empty to keep your current phone number." />
          <button className="btn-primary" disabled={loading}>{loading ? "Saving..." : "Save changes"}</button>
        </form>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link to="/allorders" className="card p-4 text-center text-sm font-semibold hover:border-brand-300 hover:text-brand-700">My orders</Link>
        <Link to="/addresses" className="card p-4 text-center text-sm font-semibold hover:border-brand-300 hover:text-brand-700">My addresses</Link>
        <Link to="/change-password" className="card p-4 text-center text-sm font-semibold hover:border-brand-300 hover:text-brand-700">Change password</Link>
      </div>
    </div>
  );
}
