import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/config";
import { useAuth } from "../auth/AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [itemCount, setItemCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const applyCart = (data) => {
    setItems(data?.items || []);
    setTotal(data?.total || 0);
    setItemCount(data?.itemCount || 0);
  };

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      applyCart({ items: [], total: 0, itemCount: 0 });
      return;
    }

    setLoading(true);
    try {
      const data = await api("/carts");
      applyCart(data);
    } catch {
      applyCart({ items: [], total: 0, itemCount: 0 });
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      refreshCart();
    }
  }, [authLoading, refreshCart]);

  const addToCart = async (bookId, quantity = 1) => {
    const data = await api("/carts/items", {
      method: "POST",
      body: JSON.stringify({ bookId, quantity }),
    });
    applyCart(data);
    return data;
  };

  const updateQuantity = async (bookId, quantity) => {
    const data = await api(`/carts/items/${bookId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });
    applyCart(data);
    return data;
  };

  const removeFromCart = async (bookId) => {
    const data = await api(`/carts/items/${bookId}`, { method: "DELETE" });
    applyCart(data);
    return data;
  };

  const clearCart = async () => {
    const data = await api("/carts", { method: "DELETE" });
    applyCart(data);
    return data;
  };

  const checkout = async (shipping) => {
    const data = await api("/carts/checkout", {
      method: "POST",
      body: JSON.stringify(shipping),
    });
    applyCart({ items: [], total: 0, itemCount: 0 });
    return data;
  };

  const value = useMemo(
    () => ({
      items,
      total,
      itemCount,
      loading,
      refreshCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      checkout,
    }),
    [items, total, itemCount, loading, refreshCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
