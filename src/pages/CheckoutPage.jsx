import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const CheckoutPage = () => {
  const { user, cart, clearCart } = useContext(AppContext);
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    name: '', phone: '', address: '', city: '', pincode: ''
  });

  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!user) navigate('/login');
    if (!cart.items || cart.items.length === 0) navigate('/cart');
  }, [user, cart, navigate]);

  const total = cart.items?.reduce(
    (sum, item) => sum + (item.bookId?.price || 0) * item.quantity, 0
  );

  const placeOrder = async () => {
    setPlacing(true);
    try {
      for (const item of cart.items) {
        if (!item.bookId) continue;

        await fetch('http://localhost:5000/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            bookId: item.bookId._id,
            quantity: item.quantity,
            shippingAddress: address,
            paymentMethod: 'cod',
            paymentStatus: 'unpaid'
          })
        });
      }

      await clearCart();
      alert('Order placed successfully');
      navigate('/orders');
    } catch {
      alert('Order failed');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <h2 className="font-semibold mb-3">Shipping Address</h2>
          {Object.keys(address).map(key => (
            <input
              key={key}
              placeholder={key}
              value={address[key]}
              onChange={e => setAddress({ ...address, [key]: e.target.value })}
              className="w-full p-2 mb-2 border"
            />
          ))}
        </div>

        <div>
          <h2 className="font-semibold mb-3">Order Summary</h2>
          {cart.items.map(item =>
            item.bookId ? (
              <div key={item.bookId._id} className="flex justify-between mb-2">
                <span>{item.bookId.title} x {item.quantity}</span>
                <span>₹{item.bookId.price * item.quantity}</span>
              </div>
            ) : null
          )}
          <hr />
          <p className="font-bold mt-2">Total: ₹{total}</p>

          <button
            onClick={placeOrder}
            disabled={placing}
            className="mt-4 bg-green-500 text-white w-full py-3 rounded"
          >
            {placing ? 'Placing Order...' : 'Place Order (COD)'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
