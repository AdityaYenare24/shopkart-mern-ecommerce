import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, qty = 1) => {
    setCartItems(prev => {
      const exists = prev.find(i => i._id === product._id);
      if (exists) {
        const newQty = exists.qty + qty;
        if (newQty > product.stock) { toast.error('Not enough stock'); return prev; }
        toast.success('Cart updated');
        return prev.map(i => i._id === product._id ? { ...i, qty: newQty } : i);
      }
      toast.success('Added to cart!');
      return [...prev, { ...product, qty }];
    });
  };

  const removeFromCart = (id) => {
    setCartItems(prev => prev.filter(i => i._id !== id));
    toast.success('Removed from cart');
  };

  const updateQty = (id, qty) => {
    if (qty < 1) return removeFromCart(id);
    setCartItems(prev => prev.map(i => i._id === id ? { ...i, qty } : i));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cart');
  };

  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const itemsPrice = cartItems.reduce((sum, i) => sum + (i.discountPrice || i.price) * i.qty, 0);
  const shippingPrice = itemsPrice > 499 ? 0 : 49;
  const taxPrice = +(itemsPrice * 0.18).toFixed(2);
  const totalPrice = +(itemsPrice + shippingPrice + taxPrice).toFixed(2);

  return (
    <CartContext.Provider value={{
      cartItems, addToCart, removeFromCart, updateQty, clearCart,
      cartCount, itemsPrice, shippingPrice, taxPrice, totalPrice
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
