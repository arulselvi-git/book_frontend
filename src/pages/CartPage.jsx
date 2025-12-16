import React, { useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const CartPage = () => {
  const {
    user, cart, updateCartItem, removeFromCart,
    clearCart, fetchCart, loading
  } = useContext(AppContext);

  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchCart();
  }, [user, navigate, fetchCart]);

  const calculateTotal = () =>
    cart.items?.reduce((sum, item) =>
      sum + (item.bookId?.price || 0) * item.quantity, 0
    ) || 0;

  if (loading) return <p className="text-center">Loading...</p>;

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold">Cart is empty</h2>
        <button
          onClick={() => navigate('/books')}
          className="mt-4 bg-blue-500 text-white px-6 py-2 rounded"
        >
          Browse Books
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Shopping Cart</h1>

      {cart.items.map(item => {
        if (!item.bookId) return null; // 🔥 CRASH FIX

        return (
          <div key={item.bookId._id} className="bg-white p-4 mb-4 shadow rounded flex gap-4">
            <img
              src={item.bookId.image}
              alt={item.bookId.title}
              className="w-20 h-28 object-cover"
            />
            <div className="flex-1">
              <h3 className="font-semibold">{item.bookId.title}</h3>
              <p>₹{item.bookId.price}</p>
              <div className="flex items-center gap-3 mt-2">
                <button
                  onClick={() => updateCartItem(item.bookId._id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                >-</button>
                <span>{item.quantity}</span>
                <button
                  onClick={() => updateCartItem(item.bookId._id, item.quantity + 1)}
                >+</button>
              </div>
            </div>
            <button
              onClick={() => removeFromCart(item.bookId._id)}
              className="text-red-500"
            >
              Remove
            </button>
          </div>
        );
      })}

      <div className="mt-6 bg-white p-4 shadow rounded">
        <p className="text-xl font-bold">Total: ₹{calculateTotal()}</p>
        <button
          onClick={() => navigate('/checkout')}
          className="mt-4 bg-green-500 text-white px-6 py-3 rounded w-full"
        >
          Proceed to Checkout
        </button>
        <button
          onClick={clearCart}
          className="mt-2 text-red-500 w-full"
        >
          Clear Cart
        </button>
      </div>
    </div>
  );
};

export default CartPage;
