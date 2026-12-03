import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import StarRating from "./StarRating";
import FormInput from "./FormInput";
import { ConfirmModal } from "./Modal";
import { EditIcon, TrashIcon } from "./Icons";
import { useAuth } from "../context/AuthContext";
import { createReview, deleteReview, updateReview } from "../services/reviewService";
import { getErrorMessage } from "../services/api";
import { formatDate, idOf } from "../utils/format";

export default function Reviews({ productId, reviews = [], onChanged }) {
  const { isAuthenticated, userId } = useAuth();
  const location = useLocation();

  const mine = reviews.find((r) => idOf(r.user) === userId);
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const startEdit = (review) => {
    setEditing(review._id);
    setRating(review.rating);
    setText(review.review);
    setErrors({});
  };

  const cancelEdit = () => {
    setEditing(false);
    setRating(0);
    setText("");
    setErrors({});
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!rating) next.rating = "Choose a rating from 1 to 5.";
    if (!text.trim()) next.review = "Write a few words about the product.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const body = { review: text.trim(), rating };
      if (editing) {
        await updateReview(editing, body);
        toast.success("Review updated");
      } else {
        await createReview(productId, body);
        toast.success("Thanks! Your review was added");
      }
      cancelEdit();
      onChanged?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteReview(toDelete._id);
      toast.success("Review deleted");
      setToDelete(null);
      onChanged?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const showForm = isAuthenticated && (!mine || editing);

  return (
    <section className="card mt-10 p-5 sm:p-8" aria-labelledby="reviews-title">
      <h2 id="reviews-title" className="section-title">Customer reviews ({reviews.length})</h2>

      <div className="mt-6">
        {!isAuthenticated ? (
          <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
            <Link to="/login" state={{ from: location.pathname }} className="font-semibold text-brand-600 hover:underline">
              Log in
            </Link>{" "}
            to write a review.
          </p>
        ) : showForm ? (
          <form onSubmit={submit} className="space-y-4 rounded-xl bg-gray-50 p-4 sm:p-5" noValidate>
            <h3 className="font-semibold text-gray-900">{editing ? "Edit your review" : "Write a review"}</h3>
            <div>
              <StarRating value={rating} onChange={setRating} />
              {errors.rating && <p className="mt-1 text-xs text-red-600">{errors.rating}</p>}
            </div>
            <FormInput
              as="textarea"
              rows={3}
              name="review"
              placeholder="What did you think about this product?"
              value={text}
              onChange={(e) => setText(e.target.value)}
              error={errors.review}
            />
            <div className="flex gap-3">
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? "Saving..." : editing ? "Save changes" : "Submit review"}
              </button>
              {editing && (
                <button type="button" onClick={cancelEdit} className="btn-outline">Cancel</button>
              )}
            </div>
          </form>
        ) : (
          <p className="rounded-lg bg-brand-50 p-4 text-sm text-brand-800">You already reviewed this product. You can edit or delete your review below.</p>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-6 text-sm text-gray-500">No reviews yet. Be the first to share your thoughts.</p>
      ) : (
        <ul className="mt-6 divide-y divide-gray-100">
          {reviews.map((r) => {
            const author = typeof r.user === "object" ? r.user?.name : "";
            const isMine = idOf(r.user) === userId;
            return (
              <li key={r._id} className="flex gap-4 py-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
                  {(author || "U").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="font-semibold text-gray-900">{author || (isMine ? "You" : "Customer")}</p>
                    <StarRating value={r.rating} />
                    <span className="text-xs text-gray-400">{formatDate(r.createdAt)}</span>
                  </div>
                  <p className="mt-1.5 break-words text-sm text-gray-600">{r.review}</p>
                  {isMine && (
                    <div className="mt-2 flex gap-3 text-sm">
                      <button onClick={() => startEdit(r)} className="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline">
                        <EditIcon className="h-4 w-4" /> Edit
                      </button>
                      <button onClick={() => setToDelete(r)} className="inline-flex items-center gap-1 font-medium text-red-600 hover:underline">
                        <TrashIcon className="h-4 w-4" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {toDelete && (
        <ConfirmModal
          title="Delete review?"
          text="This will permanently remove your review."
          confirmLabel="Delete review"
          loading={deleting}
          onConfirm={confirmDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </section>
  );
}
