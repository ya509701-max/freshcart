import { useState } from "react";
import toast from "react-hot-toast";
import useFetch from "../hooks/useFetch";
import { addAddress, getAddresses, removeAddress } from "../services/addressService";
import { getErrorMessage } from "../services/api";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import FormInput from "../components/FormInput";
import Modal, { ConfirmModal } from "../components/Modal";
import { PinIcon, PlusIcon, TrashIcon } from "../components/Icons";
import { toArray } from "../utils/format";
import { rules, validate } from "../utils/validators";

const EMPTY = { name: "", details: "", phone: "", city: "" };

export default function Addresses() {
  const { data, loading, error, reload } = useFetch(() => getAddresses(), []);
  const addresses = toArray(data);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toRemove, setToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const closeForm = () => {
    setShowForm(false);
    setForm(EMPTY);
    setErrors({});
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(
      { name: rules.required("Address name"), details: rules.required("Address details"), phone: rules.phone, city: rules.required("City") },
      form
    );
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await addAddress({ name: form.name.trim(), details: form.details.trim(), phone: form.phone.trim(), city: form.city.trim() });
      toast.success("Address added");
      closeForm();
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmRemove = async () => {
    setRemoving(true);
    try {
      await removeAddress(toRemove._id);
      toast.success("Address removed");
      setToRemove(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">My addresses</h1>
          <p className="text-sm text-gray-500">Saved addresses make checkout faster.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary"><PlusIcon className="h-4 w-4" /> Add address</button>
      </div>

      <div className="mt-6">
        {loading ? <Loading label="Loading addresses..." /> : error ? <ErrorMessage message={error} onRetry={reload} /> : addresses.length === 0 ? (
          <EmptyState icon={<PinIcon className="h-8 w-8" />} title="No saved addresses" text="Add an address to use it at checkout." />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {addresses.map((a) => (
              <li key={a._id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-brand-50 p-2 text-brand-600"><PinIcon className="h-5 w-5" /></span>
                    <h2 className="font-bold text-gray-900">{a.name}</h2>
                  </div>
                  <button onClick={() => setToRemove(a)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label={`Remove address ${a.name}`}><TrashIcon className="h-5 w-5" /></button>
                </div>
                <p className="mt-3 text-sm text-gray-700">{a.details}</p>
                <p className="mt-1 text-sm text-gray-500">{a.city}</p>
                <p className="mt-1 text-sm text-gray-500">{a.phone}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {showForm && (
        <Modal title="Add a new address" onClose={closeForm}>
          <form onSubmit={submit} noValidate className="space-y-4">
            <FormInput label="Address name" name="name" value={form.name} onChange={onChange} error={errors.name} placeholder="Home, Work..." />
            <FormInput label="Address details" name="details" value={form.details} onChange={onChange} error={errors.details} placeholder="Street, building, apartment" />
            <FormInput label="Phone" name="phone" type="tel" value={form.phone} onChange={onChange} error={errors.phone} placeholder="01012345678" />
            <FormInput label="City" name="city" value={form.city} onChange={onChange} error={errors.city} />
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={closeForm} className="btn-outline">Cancel</button>
              <button className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save address"}</button>
            </div>
          </form>
        </Modal>
      )}

      {toRemove && (
        <ConfirmModal title="Remove address?" text={`“${toRemove.name}” will be removed from your saved addresses.`} confirmLabel="Remove" loading={removing} onConfirm={confirmRemove} onClose={() => setToRemove(null)} />
      )}
    </div>
  );
}
