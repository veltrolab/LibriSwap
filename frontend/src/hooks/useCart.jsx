import { createContext, useContext, useState, useEffect } from 'react';
import { apiCall } from '../lib/api';
import { useAuth } from './useAuth';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('libriswap_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    localStorage.setItem('libriswap_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!user) {
      setWishlist([]);
      return;
    }
    apiCall('/wishlist')
      .then((items) => setWishlist(Array.isArray(items) ? items : []))
      .catch(() => setWishlist([]));
  }, [user]);

  const addToCart = (book) => {
    const bookId = book.id || book._id;
    if (cart.some((item) => (item.id || item._id) === bookId)) {
      toast('Already in your cart');
      return;
    }
    const normalized = {
      ...book,
      id: bookId,
      sellerId: book.sellerId?._id || book.sellerId,
      coverUrl: book.coverUrl || book.images?.[0] || '',
    };
    setCart((prev) => [...prev, normalized]);
    toast.success(`${book.title} added to cart`);
  };

  const removeFromCart = (bookId) => {
    setCart((prev) => prev.filter((item) => (item.id || item._id) !== bookId));
    toast.success('Removed from cart');
  };

  const clearCart = () => {
    setCart([]);
  };

  const isInWishlist = (bookId) => {
    return wishlist.some((item) => (item.id || item._id || item) === bookId);
  };

  const toggleWishlist = async (bookId) => {
    if (!user) {
      toast.error('Please sign in to save books to your vault');
      return;
    }

    try {
      const res = await apiCall('/wishlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ bookId }),
      });
      setWishlist(res.wishlist || []);
      toast.success(res.added ? 'Saved to your Vault' : 'Removed from Vault');
    } catch (error) {
      toast.error('Failed to update Vault');
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
