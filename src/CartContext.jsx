import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "./config";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const stored = localStorage.getItem("cart");
    return stored ? JSON.parse(stored) : [];
  });

  const getAuth = () => {
    const token = localStorage.getItem("authToken");
    const user = localStorage.getItem("userInfo") ? JSON.parse(localStorage.getItem("userInfo")) : null;
    return { token, user };
  };

  const fetchCart = async () => {
    const { token, user } = getAuth();
    if (token && user) {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/cart/${user._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // data is [{ watch: {...}, quantity: ... }]
        // Map to context shape: { id, name, price, img, qty }
        const mapped = data.map(item => ({
          id: item.watch._id,
          name: item.watch.name,
          price: item.watch.price,
          img: item.watch.img,
          qty: item.quantity
        }));
        setCart(mapped);
      } catch (error) {
        console.error(error);
      }
    }
  };

  useEffect(() => {
    fetchCart();

    const handleAuthChange = () => fetchCart();
    window.addEventListener("authChanged", handleAuthChange);
    return () => window.removeEventListener("authChanged", handleAuthChange);
  }, []);

  // persist to localStorage (only if not logged in? Or always for backup? 
  // If logged in, state comes from DB. Saving to local might conflict. 
  // But let's keep it simple: sync state to local always, but fetch from DB overwrites it on load)
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // add item
  const addItem = async (item) => {
    const { token, user } = getAuth();
    if (token && user) {
      try {
        await axios.post(`${API_BASE_URL}/cart/${user._id}/items`,
          { watchId: item.id, quantity: 1 },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        fetchCart();
      } catch (e) { console.error(e); }
    } else {
      setCart((prev) => {
        const existing = prev.find((p) => p.id === item.id);
        if (existing) {
          return prev.map((p) =>
            p.id === item.id ? { ...p, qty: p.qty + 1 } : p
          );
        }
        return [...prev, { ...item, qty: 1 }];
      });
    }
  };

  // increment quantity
  const increment = async (id) => {
    const { token, user } = getAuth();
    if (token && user) {
      // We need current qty to increment? Or API handles it?
      // My API `updateCartItem` sets specific quantity.
      // So I find item in cart, inc qty, send to API.
      const item = cart.find(p => p.id === id);
      if (item) {
        const newQty = item.qty + 1;
        try {
          await axios.put(`${API_BASE_URL}/cart/${user._id}/items/${id}`,
            { quantity: newQty },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          fetchCart();
        } catch (e) { console.error(e); }
      }
    } else {
      setCart((prev) =>
        prev.map((p) => (p.id === id ? { ...p, qty: p.qty + 1 } : p))
      );
    }
  };

  // decrement quantity (remove if hits 0)
  const decrement = async (id) => {
    const { token, user } = getAuth();
    if (token && user) {
      const item = cart.find(p => p.id === id);
      if (item) {
        const newQty = item.qty - 1;
        if (newQty <= 0) {
          await removeItem(id);
        } else {
          try {
            await axios.put(`${API_BASE_URL}/cart/${user._id}/items/${id}`,
              { quantity: newQty },
              { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchCart();
          } catch (e) { console.error(e); }
        }
      }
    } else {
      setCart(
        (prev) =>
          prev
            .map((p) => (p.id === id ? { ...p, qty: p.qty - 1 } : p))
            .filter((p) => p.qty > 0)
      );
    }
  };

  // remove item manually
  const removeItem = async (id) => {
    const { token, user } = getAuth();
    if (token && user) {
      try {
        await axios.delete(`${API_BASE_URL}/cart/${user._id}/items/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        fetchCart();
      } catch (e) { console.error(e); }
    } else {
      setCart((prev) => prev.filter((p) => p.id !== id));
    }
  };

  // clear all items
  const clearCart = async () => {
    const { token, user } = getAuth();
    if (token && user) {
      try {
        await axios.delete(`${API_BASE_URL}/cart/${user._id}/clear`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        fetchCart(); // should be empty
      } catch (e) { console.error(e); }
    } else {
      setCart([]);
    }
  };

  // helper: robust price parser
  const parsePrice = (price) => {
    if (typeof price === "number" && isFinite(price)) return price;
    if (!price) return 0;
    let s = String(price).trim();
    s = s.replace(/[^0-9.\-]/g, "");
    const parts = s.split(".");
    if (parts.length > 2) {
      const first = parts.shift();
      s = first + "." + parts.join("");
    }
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : 0;
  };

  // totals
  const totalItems = cart.reduce((sum, p) => sum + (p.qty || 0), 0);
  const totalPrice = cart.reduce(
    (sum, p) => sum + (p.qty || 0) * parsePrice(p.price),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addItem,
        increment,
        decrement,
        removeItem,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
