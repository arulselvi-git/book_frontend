import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [showRating, setShowRating] = useState(null);
  const [rating, setRating] = useState(5);
  const { fetchOrders, cancelOrder, loading, user } = useContext(AppContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    const data = await fetchOrders();
    setOrders(data);
  };

  const getOrderProgress = (status) => {
    const steps = [
      { key: 'ordered', name: 'Ordered' },
      { key: 'packed', name: 'Packed' },
      { key: 'shipped', name: 'Shipped' },
      { key: 'delivered', name: 'Delivered' }
    ];
    const currentStep = steps.findIndex(step => step.key === status);
    return steps.map((step, index) => ({
      name: step.name,
      completed: index <= currentStep,
      active: index === currentStep
    }));
  };

  const getActionButtons = (order) => {
    const buttons = [];
    
    if (order.status === 'ordered' || order.status === 'packed' || order.status === 'completed') {
      buttons.push(
        <button
          key="cancel"
          onClick={async () => {
            if (window.confirm('Are you sure you want to cancel this order?')) {
              const result = await cancelOrder(order._id);
              alert(result.message);
              if (result.success) loadOrders();
            }
          }}
          className="px-4 py-2 text-sm border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
        >
          Cancel Order
        </button>
      );
    }
    
    if (order.status === 'shipped') {
      buttons.push(
        <button
          key="track"
          onClick={() => alert('Tracking: Your order is on the way!')}
          className="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          Track Order
        </button>
      );
    }
    
    if (order.status === 'delivered') {
      buttons.push(
        <button
          key="invoice"
          onClick={() => alert('Invoice downloaded!')}
          className="px-4 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          Download Invoice
        </button>,
        <button
          key="return"
          onClick={() => alert('Return request initiated!')}
          className="px-4 py-2 text-sm border border-orange-300 text-orange-700 rounded-lg hover:bg-orange-50 transition-colors"
        >
          Return Order
        </button>,
        !order.review ? (
          <button
            key="review"
            onClick={() => setShowRating(order._id)}
            className="px-4 py-2 text-sm bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
          >
            Write Review
          </button>
        ) : (
          <div key="review-display" className="px-4 py-2 text-sm bg-green-100 text-green-800 rounded-lg">
            ⭐ Reviewed ({order.review.rating}/5)
          </div>
        )
      );
    }
    
    return buttons;
  };

  const submitRating = async (orderId) => {
    try {
      const comment = document.getElementById(`comment-${orderId}`)?.value || '';
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ rating, comment })
      });
      
      if (response.ok) {
        alert(`Thank you for rating ${rating} stars!`);
        setShowRating(null);
        setRating(5);
        loadOrders();
      } else {
        alert('Failed to submit review');
      }
    } catch (error) {
      alert('Failed to submit review');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Orders</h1>
          <p className="text-gray-600">{orders.length} orders found</p>
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading orders...</p>
          </div>
        )}

        {!loading && orders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
              <p className="text-gray-500 mb-6">Start shopping to see your orders here</p>
              <button 
                onClick={() => navigate('/')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Browse Books
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => {
              const orderDate = new Date(order.orderDate);
              const deliveryDate = new Date(orderDate.getTime() + 2 * 24 * 60 * 60 * 1000);
              const progressSteps = getOrderProgress(order.status);
              
              return (
                <div key={order._id} className="bg-white rounded-xl shadow-sm border border-gray-200">
                  {/* Order Header */}
                  <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 rounded-t-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Order ID</p>
                          <p className="text-sm font-bold text-gray-900">ORD{order._id.slice(-6)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Order Date</p>
                          <p className="text-sm font-medium text-gray-900">{orderDate.toLocaleDateString('en-GB')}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Total Amount</p>
                          <p className="text-sm font-bold text-green-600">₹{order.totalAmount}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Payment Method</p>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-gray-900">{order.paymentMethod?.toUpperCase() || 'COD'}</p>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              order.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 sm:mt-0">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          order.status === 'ordered' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'packed' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'completed' ? 'bg-green-100 text-green-800' :
                          order.status === 'shipped' ? 'bg-purple-100 text-purple-800' :
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Order Content */}
                  <div className="p-6">
                    {/* Book Details */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Ordered Books</h3>
                      <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                        <img 
                          src={order.bookId?.image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop'} 
                          alt={order.bookId?.title || 'Book'} 
                          className="w-16 h-22 object-cover rounded-lg border border-gray-200"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop';
                          }}
                        />
                        <div className="flex-grow">
                          <h4 className="font-medium text-gray-900">{order.bookId?.title || 'Unknown Book'}</h4>
                          <p className="text-sm text-gray-600">by {order.bookId?.author || 'Unknown Author'}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className="text-gray-600">Price: ₹{order.bookId?.price || 0}</span>
                            <span className="text-gray-600">Quantity: {order.quantity}</span>
                          </div>
                        </div>
                      </div>
                    </div>



                    {/* Order Tracking */}
                    {order.status !== 'cancelled' && (
                      <div className="mb-6">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-semibold text-gray-900">Order Tracking</h3>
                          <p className="text-sm text-gray-600">
                            Expected Delivery: <span className="font-medium text-gray-900">{deliveryDate.toLocaleDateString('en-GB')}</span>
                          </p>
                        </div>
                        <div className="relative">
                          <div className="flex justify-between items-center">
                            {progressSteps.map((step, index) => (
                              <div key={step.name} className="flex flex-col items-center relative z-10 flex-1">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium border-2 ${
                                  step.completed ? 'bg-green-500 border-green-500 text-white' :
                                  step.active ? 'bg-blue-500 border-blue-500 text-white' :
                                  'bg-white border-gray-300 text-gray-500'
                                }`}>
                                  {step.completed ? '✓' : index + 1}
                                </div>
                                <p className={`text-sm mt-2 text-center font-medium ${
                                  step.completed || step.active ? 'text-gray-900' : 'text-gray-500'
                                }`}>
                                  {step.name}
                                </p>
                                {/* Connecting Line */}
                                {index < progressSteps.length - 1 && (
                                  <div className={`absolute top-5 left-1/2 h-0.5 ${
                                    step.completed ? 'bg-green-500' : 'bg-gray-200'
                                  }`} style={{ transform: 'translateX(20px)', width: 'calc(100% - 40px)' }}></div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Delivery Details */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Details</h3>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide">Receiver Name</p>
                            <p className="text-sm font-medium text-gray-900">{order.shippingAddress?.name || user.name}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide">Mobile Number</p>
                            <p className="text-sm font-medium text-gray-900">{order.shippingAddress?.phone || '+91 9876543210'}</p>
                          </div>
                          <div className="md:col-span-2">
                            <p className="text-xs text-gray-500 uppercase tracking-wide">Delivery Address</p>
                            <p className="text-sm font-medium text-gray-900">
                              {order.shippingAddress?.address || 'Default Address'}, {order.shippingAddress?.city || 'City'} - {order.shippingAddress?.pincode || '123456'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide">Expected Delivery</p>
                            <p className="text-sm font-medium text-gray-900">{deliveryDate.toLocaleDateString('en-GB')}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3">
                      {getActionButtons(order)}
                    </div>

                    {/* Rating Modal */}
                    {showRating === order._id && (
                      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-3">Rate "{order.bookId?.title}"</h4>
                        <div className="flex items-center gap-2 mb-4">
                          {[1, 2, 3, 4, 5].map(star => (
                            <button
                              key={star}
                              onClick={() => setRating(star)}
                              className={`text-2xl ${
                                star <= rating ? 'text-yellow-400' : 'text-gray-300'
                              }`}
                            >
                              ★
                            </button>
                          ))}
                          <span className="ml-2 text-sm text-gray-600">({rating} stars)</span>
                        </div>
                        <textarea
                          id={`comment-${order._id}`}
                          placeholder="Write your review (optional)..."
                          className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                          rows="3"
                        ></textarea>
                        <div className="flex gap-3">
                          <button
                            onClick={() => submitRating(order._id)}
                            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                          >
                            Submit Review
                          </button>
                          <button
                            onClick={() => setShowRating(null)}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Show existing review */}
                    {order.review && (
                      <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-2">Your Review</h4>
                        <div className="flex items-center gap-2 mb-2">
                          {[1, 2, 3, 4, 5].map(star => (
                            <span
                              key={star}
                              className={`text-lg ${
                                star <= order.review.rating ? 'text-yellow-400' : 'text-gray-300'
                              }`}
                            >
                              ★
                            </span>
                          ))}
                          <span className="text-sm text-gray-600">({order.review.rating}/5)</span>
                        </div>
                        {order.review.comment && (
                          <p className="text-gray-700 text-sm">{order.review.comment}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-2">
                          Reviewed on {new Date(order.review.reviewDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;