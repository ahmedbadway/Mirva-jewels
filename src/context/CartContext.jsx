import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import Config from "../data/Config.js";
import { productsByCode } from "../data/Catalog.js";
import { readStore, writeStore } from "../utils/Storage.js";

/*
 * The cart stores only { code, qty }. Names and prices are always read from
 * products.json, so editing a price in products/<code>/info.txt updates carts too.
 */
const CART_KEY = "mirva.cart.v1";
const clampQty = (q) => Math.max(1, Math.min(Config.maxQuantity || 20, Math.round(Number(q) || 1)));

function load() {
  try {
    const parsed = JSON.parse(readStore(CART_KEY, "[]"));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((i) => i && typeof i.code === "string")
      .map((i) => ({ code: i.code, qty: clampQty(i.qty) }));
  } catch {
    return [];
  }
}

function reducer(items, action) {
  switch (action.type) {
    case "add": {
      const found = items.find((i) => i.code === action.code);
      if (found) return items.map((i) => (i.code === action.code ? { ...i, qty: clampQty(i.qty + action.qty) } : i));
      return [...items, { code: action.code, qty: clampQty(action.qty) }];
    }
    case "set":
      return items.map((i) => (i.code === action.code ? { ...i, qty: clampQty(action.qty) } : i));
    case "remove":
      return items.filter((i) => i.code !== action.code);
    case "clear":
      return [];
    case "replace":
      return action.items;
    default:
      return items;
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, undefined, load);
  const [isOpen, setOpen] = useState(false);
  const [notice, setNotice] = useState(null); // { id, code } for the "added" toast + badge bump
  const noticeId = useRef(0);

  useEffect(() => {
    writeStore(CART_KEY, JSON.stringify(items));
  }, [items]);

  // Keep tabs in sync (cart edited in another tab)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === CART_KEY) dispatch({ type: "replace", items: load() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback((code, qty = 1) => {
    dispatch({ type: "add", code, qty });
    noticeId.current += 1;
    setNotice({ id: noticeId.current, code });
  }, []);
  const setQty = useCallback((code, qty) => dispatch({ type: "set", code, qty }), []);
  const remove = useCallback((code) => dispatch({ type: "remove", code }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);

  const value = useMemo(() => {
    // Join with the live catalog
    const lines = items.map((i) => {
      const product = productsByCode.get(i.code) || null;
      const orderable = !!product && product.available && typeof product.price === "number";
      return { ...i, product, orderable };
    });
    const orderable = lines.filter((l) => l.orderable);
    return {
      lines,
      orderableLines: orderable,
      count: items.reduce((s, i) => s + i.qty, 0),
      total: orderable.reduce((s, l) => s + l.product.price * l.qty, 0),
      isOpen,
      open: () => setOpen(true),
      close: () => setOpen(false),
      add,
      setQty,
      remove,
      clear,
      notice,
    };
  }, [items, isOpen, add, setQty, remove, clear, notice]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
