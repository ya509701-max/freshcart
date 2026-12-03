export const formatPrice = (n) => `${Number(n ?? 0).toLocaleString("en-US")} EGP`;

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

export const hasDiscount = (p) =>
  Boolean(p?.priceAfterDiscount) && p.priceAfterDiscount < p.price;

export const discountPercent = (p) =>
  hasDiscount(p) ? Math.round((1 - p.priceAfterDiscount / p.price) * 100) : 0;

/** Returns an id whether the value is a string id or a populated object. */
export const idOf = (v) => (v && typeof v === "object" ? v._id ?? v.id : v);

/** Some endpoints return { data: [...] }, others return a bare array. */
export const toArray = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  return [];
};
