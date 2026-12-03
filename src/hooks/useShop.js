import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { cartApi, wishlistApi } from "../api/services";
import { errMsg } from "../api/client";
import { useAuth } from "../context/AuthContext";

export function useCart() {
  const { isAuth } = useAuth();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["cart"],
    queryFn: async () => (await cartApi.get()).data,
    enabled: isAuth,
    retry: false,
  });

  // Most cart endpoints return the fresh cart; clear returns only a message.
  const refresh = (res) => {
    if (res?.data?.data) qc.setQueryData(["cart"], res.data);
    else qc.invalidateQueries({ queryKey: ["cart"] });
  };

  const add = useMutation({
    mutationFn: (id) => cartApi.add(id),
    onSuccess: (r) => { refresh(r); toast.success("Added to cart"); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const update = useMutation({
    mutationFn: ({ id, count }) => cartApi.update(id, count),
    onSuccess: refresh,
    onError: (e) => toast.error(errMsg(e)),
  });
  const remove = useMutation({
    mutationFn: (id) => cartApi.remove(id),
    onSuccess: (r) => { refresh(r); toast.success("Removed from cart"); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const clear = useMutation({
    mutationFn: () => cartApi.clear(),
    onSuccess: () => { qc.removeQueries({ queryKey: ["cart"] }); qc.invalidateQueries({ queryKey: ["cart"] }); toast.success("Cart cleared"); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const coupon = useMutation({
    mutationFn: (name) => cartApi.applyCoupon(name),
    onSuccess: (r) => { refresh(r); toast.success("Coupon applied"); },
    onError: (e) => toast.error(errMsg(e)),
  });

  const cart = query.data?.data;
  return {
    ...query,
    cart,
    cartId: query.data?.cartId || cart?._id,
    items: cart?.products || [],
    count: query.data?.numOfCartItems || 0,
    total: cart?.totalCartPrice || 0,
    add, update, remove, clear, coupon,
  };
}

export function useWishlist() {
  const { isAuth } = useAuth();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => (await wishlistApi.get()).data,
    enabled: isAuth,
    retry: false,
  });
  const ids = new Set((query.data?.data || []).map((p) => p._id || p.id));

  const add = useMutation({
    mutationFn: (id) => wishlistApi.add(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["wishlist"] }); toast.success("Saved to wishlist"); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const remove = useMutation({
    mutationFn: (id) => wishlistApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["wishlist"] }); toast.success("Removed from wishlist"); },
    onError: (e) => toast.error(errMsg(e)),
  });

  return {
    ...query,
    items: query.data?.data || [],
    count: query.data?.count || 0,
    has: (id) => ids.has(id),
    toggle: (id) => (ids.has(id) ? remove.mutate(id) : add.mutate(id)),
    add, remove,
  };
}
