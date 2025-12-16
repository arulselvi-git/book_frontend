import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/api';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [books, setBooks] = useState([]);
  const [cart, setCart] = useState({ items: [] });
  const [wishlist, setWishlist] = useState({ books: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBooks();
    if (token) {
      fetchUserProfile();
      fetchCart();
      fetchWishlist();
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const res = await api.get('/auth/profile');
      setUser(res.data);
    } catch (err) {
      console.error(err);
      logout();
    }
  };

  const fetchBooks = async (params = {}) => {
    try {
      setLoading(true);
      console.log('Fetching books...');
      const res = await api.get('/books', { params });
      console.log('Books received:', res.data);
      setBooks(res.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching books:', err);
      setError(err.response?.data?.message || 'Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      const res = await api.post('/auth/login', { email, password });
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setError(null);
      return res.data.user;
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    try {
      setLoading(true);
      const res = await api.post('/auth/register', { name, email, password });
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('token', res.data.token);
      setError(null);
      return { success: true, shouldRedirect: false };
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      return { success: false, shouldRedirect: false };
    } finally {
      setLoading(false);
    }
  };

  const deleteBook = async (bookId) => {
    try {
      setLoading(true);
      await api.delete(`/books/${bookId}`);
      setBooks(books.filter(book => book._id !== bookId));
      setError(null);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete book');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const fetchAllOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders/all');
      setError(null);
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch orders');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = () => user?.role === 'admin';
  const isUser = () => user?.role === 'user';

  const fetchCart = async () => {
    if (!token) return;
    try {
      const res = await api.get('/cart');
      setCart(res.data);
    } catch (err) {
      console.error('Error fetching cart:', err);
      setCart({ items: [] });
    }
  };

  const addToCart = async (bookId, quantity = 1) => {
    if (!user) {
      return { success: false, message: 'Please login to add items to cart' };
    }
    try {
      const res = await api.post('/cart/add', { bookId, quantity });
      setCart(res.data);
      return { success: true, message: 'Added to cart successfully!' };
    } catch (err) {
      console.error('Cart error:', err);
      return { success: false, message: 'Failed to add to cart' };
    }
  };

  const updateCartItem = async (bookId, quantity) => {
    try {
      const res = await api.put('/cart/update', { bookId, quantity });
      setCart(res.data);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update cart');
      return false;
    }
  };

  const removeFromCart = async (bookId) => {
    try {
      const res = await api.delete(`/cart/remove/${bookId}`);
      setCart(res.data);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove from cart');
      return false;
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart/clear');
      setCart({ items: [] });
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clear cart');
      return false;
    }
  };

  const fetchWishlist = async () => {
    if (!token) return;
    try {
      const res = await api.get('/wishlist');
      setWishlist(res.data);
    } catch (err) {
      console.error('Error fetching wishlist:', err);
      setWishlist({ books: [] });
    }
  };

  const addToWishlist = async (bookId) => {
    if (!user) {
      return { success: false, message: 'Please login to add items to wishlist' };
    }
    try {
      const res = await api.post('/wishlist/add', { bookId });
      setWishlist(res.data);
      return { success: true, message: 'Added to wishlist successfully!' };
    } catch (err) {
      console.error('Wishlist error:', err);
      return { success: false, message: 'Failed to add to wishlist' };
    }
  };

  const removeFromWishlist = async (bookId) => {
    try {
      const res = await api.delete(`/wishlist/remove/${bookId}`);
      setWishlist(res.data);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove from wishlist');
      return false;
    }
  };

  const isInWishlist = (bookId) => {
    return wishlist.books?.some(book => book._id === bookId);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const addBook = async (bookData) => {
    try {
      setLoading(true);
      const res = await api.post('/books', bookData);
      setBooks([res.data, ...books]);
      setError(null);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add book');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const buyBook = async (bookId, quantity = 1, shippingAddress) => {
    try {
      setLoading(true);
      await api.post('/orders', { bookId, quantity, shippingAddress });
      setError(null);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders/my');
      setError(null);
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch orders');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      const res = await api.put(`/orders/cancel/${orderId}`);
      return { success: true, message: 'Order cancelled successfully!' };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to cancel order' };
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch stats');
      return null;
    }
  };

  const fetchTopSellingBooks = async () => {
    try {
      const res = await api.get('/admin/top-selling');
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch top selling books');
      return [];
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      setLoading(true);
      await api.put('/auth/change-password', { currentPassword, newPassword });
      setError(null);
      return { success: true, message: 'Password changed successfully' };
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
      return { success: false, message: err.response?.data?.message || 'Failed to change password' };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppContext.Provider value={{
      user, token, books, cart, wishlist, loading, error,
      login, register, logout, addBook, buyBook, fetchBooks, fetchOrders, setError,
      deleteBook, fetchAllOrders, isAdmin, isUser, fetchStats, changePassword, fetchTopSellingBooks,
      addToCart, updateCartItem, removeFromCart, clearCart, fetchCart,
      addToWishlist, removeFromWishlist, fetchWishlist, isInWishlist, cancelOrder
    }}>
      {children}
    </AppContext.Provider>
  );
};
