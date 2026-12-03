import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";
import * as wishlistService from "../services/wishlistService";
import { getErrorMessage } from "../services/api";
import { idOf, toArray } from "../utils/format";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]); // full product objects (GET /wishlist)
  const [ids, setIds] = useState([]); // product ids (used for the heart buttons)
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState([]);

  const refresh = useCallback(async () => {
    if (!token) {
      setItems([]);
      setIds([]);
      return;
    }
    setLoading(true);
    try {
      const list = toArray(await wishlistService.getWishlist());
      setItems(list);
      setIds(list.map(idOf));
    } catch (err) {
      if (err.response?.status !== 404) toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const toggleWishlist = async (productId) => {
    if (busy.includes(productId)) return;
    setBusy((b) => [...b, productId]);
    const wished = ids.includes(productId);
    try {
      if (wished) {
        const res = await wishlistService.removeFromWishlist(productId);
        setIds(Array.isArray(res?.data) ? res.data.map(idOf) : ids.filter((i) => i !== productId));
        setItems((prev) => prev.filter((p) => idOf(p) !== productId));
        toast.success("Removed from wishlist");
      } else {
        const res = await wishlistService.addToWishlist(productId);
        setIds(Array.isArray(res?.data) ? res.data.map(idOf) : [...ids, productId]);
        toast.success("Added to wishlist");
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy((b) => b.filter((id) => id !== productId));
    }
  };

  const value = useMemo(
    () => ({
      items,
      ids,
      count: ids.length,
      loading,
      refresh,
      isWished: (id) => ids.includes(id),
      isBusy: (id) => busy.includes(id),
      toggleWishlist,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, ids, loading, busy, refresh]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
