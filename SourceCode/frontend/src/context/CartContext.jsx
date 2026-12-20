import { createContext, useContext, useMemo, useState } from 'react';

const CART_STORAGE_KEY = 'mngames-cart';
const CartContext = createContext(null);

function readStoredCart() {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    const cart = storedCart ? JSON.parse(storedCart) : [];
    return Array.isArray(cart) ? cart : [];
  } catch (error) {
    console.error('Unable to read the saved cart from local storage.', error);
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);

  const persist = (nextItems) => {
    setItems(nextItems);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems));
  };

  const addItem = (product, quantity = 1) => {
    const existing = items.find((item) => item.id === product.id);
    if (product.stockQuantity <= 0) return;

    const nextItems = existing
      ? items.map((item) => (
        item.id === product.id
          ? { ...item, ...product, quantity: Math.min(item.quantity + quantity, product.stockQuantity) }
          : item
      ))
      : [...items, { ...product, quantity: Math.min(quantity, product.stockQuantity) }];

    persist(nextItems);
  };

  const updateQuantity = (productId, quantity) => {
    const item = items.find((cartItem) => cartItem.id === productId);
    if (!item) return;

    const nextQuantity = Math.max(1, Math.min(Number(quantity) || 1, item.stockQuantity));
    persist(items.map((cartItem) => (
      cartItem.id === productId ? { ...cartItem, quantity: nextQuantity } : cartItem
    )));
  };

  const removeItem = (productId) => {
    persist(items.filter((item) => item.id !== productId));
  };

  const value = useMemo(() => ({
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    addItem,
    updateQuantity,
    removeItem,
    clearCart: () => persist([]),
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within a CartProvider.');
  }

  return context;
}
