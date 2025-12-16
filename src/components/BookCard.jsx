import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { getImageUrl } from '../utils/images';

const BookCard = ({ book }) => {
  const { user, buyBook, addToCart, addToWishlist, isInWishlist, isAdmin, deleteBook } = useContext(AppContext);
  const navigate = useNavigate();
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [address, setAddress] = useState({ name: '', phone: '', address: '', city: '', pincode: '' });
  const [paymentMethod, setPaymentMethod] = useState('cod');

  const handleBuy = async () => {
    if (!user) {
      alert('Please login to buy books');
      navigate('/login');
      return;
    }
    if (book.stock === 0) {
      alert('Sorry, this book is currently out of stock!');
      return;
    }
    setShowBuyModal(true);
  };

  const handleBuyClick = () => {
    setShowAddressForm(true);
  };

  const handleConfirmOrder = async () => {
    if (!address.name || !address.phone || !address.address || !address.city || !address.pincode) {
      alert('Please fill all address fields');
      return;
    }
    const totalAmount = book.price * quantity;
    const orderData = {
      bookId: book._id,
      quantity,
      shippingAddress: address,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'unpaid' : 'paid'
    };
    
    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(orderData)
      });
      
      if (response.ok) {
        alert(`Order Confirmed Successfully!\n\nTotal Amount: ₹${totalAmount}\nQuantity: ${quantity} books\nPayment: ${paymentMethod.toUpperCase()}\n\nYour order will be delivered to:\n${address.name}\n${address.address}, ${address.city} - ${address.pincode}`);
        setShowBuyModal(false);
        setShowAddressForm(false);
        navigate('/orders');
      } else {
        alert('Failed to place order. Please try again.');
      }
    } catch (error) {
      alert('Failed to place order. Please try again.');
    }
  };

  return (
    <>
      <div className="bg-gradient-to-br from-white to-blue-50 border border-blue-200 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 flex flex-col h-full">
        <img 
          src={getImageUrl(book.image) || `https://picsum.photos/300/400?random=${book._id}`} 
          alt={book.title} 
          className="w-full h-48 object-cover" 
          onError={(e) => {
            console.log('Image failed to load:', book.image);
            e.target.src = `https://picsum.photos/300/400?random=${book._id}-fallback`;
          }}
        />
        <div className="p-4 flex flex-col flex-grow">
          <h3 className="text-xl font-bold mb-2 text-gray-800">{book.title}</h3>
          <p className="text-gray-600 mb-2">by {book.author}</p>
          <div className="flex items-center justify-between my-2">
            <p className="text-2xl font-bold text-green-600">₹{book.price}</p>
            {book.stock === 0 && (
              <span className="bg-red-100 text-red-800 text-xs font-semibold px-2 py-1 rounded">
                Out of Stock
              </span>
            )}
          </div>
          <p className="text-gray-700 text-sm mb-4 flex-grow">{book.description.substring(0, 80)}...</p>
          <div className="flex gap-2 mt-auto">
            <button onClick={() => navigate(`/books/${book._id}`)} className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-2 px-4 rounded transition-all">
              Details
            </button>
            {user && isAdmin() ? (
              <button 
                onClick={async () => {
                  if (window.confirm(`Are you sure you want to delete "${book.title}"?`)) {
                    const success = await deleteBook(book._id);
                    if (success) {
                      alert('Book deleted successfully');
                    }
                  }
                }}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-2 px-4 rounded transition-all"
              >
                Delete
              </button>
            ) : !user || !isAdmin() ? (
              <button 
                onClick={handleBuy} 
                disabled={book.stock === 0}
                className={`flex-1 py-2 px-4 rounded transition-all ${
                  book.stock === 0 
                    ? 'bg-gray-400 text-gray-600 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white'
                }`}
              >
                {book.stock === 0 ? 'Out of Stock' : 'Buy Now'}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {showBuyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-end mb-4">
                <button onClick={() => setShowBuyModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">
                  ×
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-center">
                  <img 
                    src={getImageUrl(book.image) || `https://picsum.photos/300/400?random=${book._id}`} 
                    alt={book.title} 
                    className="w-48 h-64 object-cover rounded-lg shadow-md" 
                    onError={(e) => {
                      e.target.src = `https://picsum.photos/300/400?random=${book._id}-modal`;
                    }}
                  />
                </div>
                <div className="text-center">
                  <h1 className="text-2xl font-bold mb-2 text-gray-800">{book.title}</h1>
                  <p className="text-lg text-gray-600 mb-2">by {book.author}</p>
                  <p className="text-2xl font-bold text-green-600 mb-2">₹{book.price} per book</p>
                  {book.category && <p className="text-gray-700 mb-2"><span className="font-semibold">Category:</span> {book.category}</p>}
                  <p className="text-gray-700 mb-3">
                    <span className="font-semibold">Stock:</span> 
                    <span className={book.stock === 0 ? 'text-red-600 font-bold' : 'text-green-600'}>
                      {book.stock === 0 ? 'Out of Stock' : `${book.stock} available`}
                    </span>
                  </p>
                  <p className="text-sm leading-relaxed text-gray-700 mb-4">{book.description}</p>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-lg font-semibold mb-3 text-gray-700">Select Quantity:</label>
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-1 bg-gray-300 hover:bg-gray-400 rounded-lg text-lg font-bold">-</button>
                    <input type="number" value={quantity} onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))} className="w-16 text-center text-lg font-bold border-2 border-gray-300 rounded-lg p-1" min="1" />
                    <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-1 bg-gray-300 hover:bg-gray-400 rounded-lg text-lg font-bold">+</button>
                  </div>
                  <div className="text-xl font-bold text-gray-800 text-center">
                    Total Amount: <span className="text-green-600">₹{book.price * quantity}</span>
                  </div>
                </div>
                
                {/* Buy Now Button */}
                <button onClick={handleBuyClick} className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-lg text-lg font-semibold transition-all shadow-lg hover:shadow-xl">
                  Buy Now - ₹{book.price * quantity}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddressForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Confirm Your Order</h2>
            
            <div className="bg-blue-50 p-4 rounded-lg mb-6">
              <h3 className="font-bold text-lg mb-2">Order Summary:</h3>
              <p className="text-gray-700"><span className="font-semibold">Book:</span> {book.title}</p>
              <p className="text-gray-700"><span className="font-semibold">Quantity:</span> {quantity} books</p>
              <p className="text-gray-700"><span className="font-semibold">Price per book:</span> ₹{book.price}</p>
              <p className="text-xl font-bold text-green-600 mt-2">Total Amount: ₹{book.price * quantity}</p>
            </div>

            <h3 className="text-xl font-bold mb-4 text-gray-800">Shipping Address:</h3>
            <div className="space-y-4">
              <input type="text" placeholder="Full Name" value={address.name} onChange={(e) => setAddress({...address, name: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              <input type="tel" placeholder="Phone Number" value={address.phone} onChange={(e) => setAddress({...address, phone: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              <textarea placeholder="Complete Address" value={address.address} onChange={(e) => setAddress({...address, address: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-24" required />
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="City" value={address.city} onChange={(e) => setAddress({...address, city: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                <input type="text" placeholder="Pincode" value={address.pincode} onChange={(e) => setAddress({...address, pincode: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
            </div>

            <h3 className="text-xl font-bold mb-4 mt-6 text-gray-800">Payment Method:</h3>
            <div className="space-y-3">
              <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <span className="font-semibold">💵 Cash on Delivery (COD)</span>
              </label>
              <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="upi"
                  checked={paymentMethod === 'upi'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <span className="font-semibold">📱 UPI Payment</span>
              </label>
              <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="gpay"
                  checked={paymentMethod === 'gpay'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <span className="font-semibold">🟢 Google Pay</span>
              </label>
            </div>

            {/* UPI Payment Options */}
            {(paymentMethod === 'upi' || paymentMethod === 'gpay') && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-bold mb-3 text-blue-800">Choose UPI Payment Option:</h4>
                <div className="space-y-3">
                  <button 
                    onClick={() => {
                      // Simulate QR Code scanning
                      alert('📱 QR Code Scanner\n\nScan the QR code with your UPI app to pay ₹' + (book.price * quantity));
                      setTimeout(() => {
                        const success = Math.random() > 0.2; // 80% success rate
                        if (success) {
                          alert('✅ Payment Successful!\nTransaction ID: UPI' + Date.now());
                          handleConfirmOrder();
                        } else {
                          alert('❌ Payment Failed!\nPlease try again or use a different payment method.');
                        }
                      }, 2000);
                    }}
                    className="w-full p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors"
                  >
                    📱 Scan QR Code - Pay ₹{book.price * quantity}
                  </button>
                  
                  <div className="text-center text-gray-500">OR</div>
                  
                  <div className="space-y-2">
                    <input 
                      type="text" 
                      placeholder="Enter UPI ID (e.g., user@paytm)" 
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && e.target.value.includes('@')) {
                          alert('💳 UPI Payment Initiated\n\nUPI ID: ' + e.target.value + '\nAmount: ₹' + (book.price * quantity));
                          setTimeout(() => {
                            const success = Math.random() > 0.2;
                            if (success) {
                              alert('✅ Payment Successful!\nTransaction ID: UPI' + Date.now());
                              handleConfirmOrder();
                            } else {
                              alert('❌ Payment Failed!\nPlease check your UPI ID and try again.');
                            }
                          }, 2000);
                        }
                      }}
                    />
                    <button 
                      onClick={(e) => {
                        const input = e.target.previousElementSibling;
                        if (input.value.includes('@')) {
                          alert('💳 UPI Payment Initiated\n\nUPI ID: ' + input.value + '\nAmount: ₹' + (book.price * quantity));
                          setTimeout(() => {
                            const success = Math.random() > 0.2;
                            if (success) {
                              alert('✅ Payment Successful!\nTransaction ID: UPI' + Date.now());
                              handleConfirmOrder();
                            } else {
                              alert('❌ Payment Failed!\nPlease check your UPI ID and try again.');
                            }
                          }, 2000);
                        } else {
                          alert('Please enter a valid UPI ID');
                        }
                      }}
                      className="w-full p-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-colors"
                    >
                      💳 Pay with UPI ID - ₹{book.price * quantity}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 mt-6">
              <button onClick={() => setShowAddressForm(false)} className="flex-1 px-6 py-3 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg font-semibold transition-colors">
                Cancel
              </button>
              {paymentMethod === 'cod' && (
                <button onClick={handleConfirmOrder} className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-lg font-semibold transition-all">
                  Confirm COD Order
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BookCard;
