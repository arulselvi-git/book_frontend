import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { getImageUrl } from '../utils/images';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
  const { user, books, cart, wishlist, fetchOrders, isUser } = useContext(AppContext);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentBooks] = useState(books.slice(0, 4));
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !isUser()) {
      navigate('/');
      return;
    }
    loadRecentOrders();
  }, [user, isUser, navigate]);

  const loadRecentOrders = async () => {
    const orders = await fetchOrders();
    setRecentOrders(orders.slice(0, 3));
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (!user || !isUser()) {
    return <div>Access Denied</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Welcome back, {user.name}! 👋</h1>
        <p className="text-gray-600 mt-2">Here's what's happening with your account</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-500 text-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Total Orders</h3>
          <p className="text-3xl font-bold">{recentOrders.length}</p>
        </div>
        <div className="bg-green-500 text-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Books Available</h3>
          <p className="text-3xl font-bold">{books.length}</p>
        </div>
        <div className="bg-purple-500 text-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Wishlist Items</h3>
          <p className="text-3xl font-bold">{wishlist.books?.length || 0}</p>
        </div>
        <div className="bg-orange-500 text-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Cart Items</h3>
          <p className="text-3xl font-bold">{cart.items?.length || 0}</p>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Recent Orders</h2>
            <button
              onClick={() => navigate('/orders')}
              className="text-blue-500 hover:text-blue-700 text-sm font-medium"
            >
              View All
            </button>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No orders yet</p>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-gray-800">{order.bookId?.title}</p>
                      <p className="text-sm text-gray-500">Order #{order._id.slice(-8)}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>₹{order.totalAmount}</span>
                    <span>{new Date(order.orderDate).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recently Viewed Books */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Recently Added Books</h2>
            <button
              onClick={() => navigate('/books')}
              className="text-blue-500 hover:text-blue-700 text-sm font-medium"
            >
              Browse All
            </button>
          </div>
          {recentBooks.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No books available</p>
          ) : (
            <div className="space-y-4">
              {recentBooks.map((book) => (
                <div key={book._id} className="flex items-center space-x-4">
                  <img
                    src={getImageUrl(book.image)}
                    alt={book.title}
                    className="w-12 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800 text-sm">{book.title}</p>
                    <p className="text-xs text-gray-500">{book.author}</p>
                    <p className="text-sm font-semibold text-green-600">₹{book.price}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>


    </div>
  );
};

export default UserDashboard;