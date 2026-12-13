import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], total_items: 0, subtotal: '0.00' });
  const [wishlistIds, setWishlistIds] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart({ items: [], total_items: 0, subtotal: '0.00' });
      return;
    }
    try {
      const { data } = await api.get('/cart/');
      setCart(data);
    } catch (err) {
      console.error('Failed to load cart', err);
    }
  }, [user]);

  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setWishlistIds([]);
      setWishlistItems([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist/');
      const items = data.results || data;
      setWishlistItems(items);
      setWishlistIds(items.map((w) => w.product));
    } catch (err) {
      console.error('Failed to load wishlist', err);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [fetchCart, fetchWishlist]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      toast.error('Please sign in to add items to your bag');
      return false;
    }
    try {
      const { data } = await api.post('/cart/add/', { product_id: productId, quantity });
      setCart(data);
      setCartOpen(true);
      toast.success('Added to your bag');
      return true;
    } catch (err) {
      toast.error(err.response?.data?.errors?.error || 'Could not add item');
      return false;
    }
  };

  const updateCartQuantity = async (itemId, quantity) => {
    try {
      const { data } = await api.patch(`/cart/items/${itemId}/`, { quantity });
      setCart(data);
    } catch (err) {
      toast.error(err.response?.data?.errors?.error || 'Could not update quantity');
    }
  };

  const removeCartItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/items/${itemId}/`);
      setCart(data);
      toast.success('Removed from bag');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      toast.error('Please sign in to save items');
      return;
    }
    try {
      const { data } = await api.post('/wishlist/toggle/', { product_id: productId });
      await fetchWishlist();
      toast.success(data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Could not update wishlist');
    }
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        fetchCart,
        addToCart,
        updateCartQuantity,
        removeCartItem,
        cartOpen,
        setCartOpen,
        wishlistIds,
        wishlistItems,
        toggleWishlist,
        fetchWishlist,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);