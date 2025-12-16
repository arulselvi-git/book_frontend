import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { getImageUrl } from '../utils/images';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const AdminDashboard = () => {
  const { user, isAdmin, fetchStats, books, fetchBooks, fetchAllOrders, fetchTopSellingBooks, loading, error } = useContext(AppContext);
  const [stats, setStats] = useState({ totalUsers: 0, totalBooks: 0, totalOrders: 0 });
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [topBooks, setTopBooks] = useState([]);
  const [activeView, setActiveView] = useState('dashboard');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !isAdmin()) {
      navigate('/');
      return;
    }
    loadStats();
  }, [user, isAdmin, navigate]);

  const loadStats = async () => {
    const statsData = await fetchStats();
    if (statsData) {
      setStats(statsData);
    }
  };

  const loadTopBooks = async () => {
    const topBooksData = await fetchTopSellingBooks();
    setTopBooks(topBooksData);
  };

  const loadUsers = async () => {
    try {
      console.log('Loading users...');
      const res = await api.get('/admin/users');
      console.log('Users response:', res.data);
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
      console.error('Error details:', err.response?.data);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await api.get('/orders/all');
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  if (!user || !isAdmin()) {
    return <div>Access Denied</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div 
          onClick={() => { setActiveView('users'); loadUsers(); }}
          className="bg-blue-500 hover:bg-blue-600 text-white p-6 rounded-lg shadow cursor-pointer transition-colors"
        >
          <h3 className="text-lg font-semibold">Total Users</h3>
          <p className="text-3xl font-bold">{stats.totalUsers}</p>
        </div>
        <div 
          onClick={() => { setActiveView('books'); fetchBooks(); }}
          className="bg-green-500 hover:bg-green-600 text-white p-6 rounded-lg shadow cursor-pointer transition-colors"
        >
          <h3 className="text-lg font-semibold">Total Books</h3>
          <p className="text-3xl font-bold">{stats.totalBooks}</p>
        </div>
        <div 
          onClick={() => { setActiveView('orders'); loadOrders(); }}
          className="bg-purple-500 hover:bg-purple-600 text-white p-6 rounded-lg shadow cursor-pointer transition-colors"
        >
          <h3 className="text-lg font-semibold">Total Orders</h3>
          <p className="text-3xl font-bold">{stats.totalOrders}</p>
        </div>
      </div>

      {activeView !== 'dashboard' && (
        <button 
          onClick={() => setActiveView('dashboard')}
          className="mb-4 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
        >
          Back to Dashboard
        </button>
      )}

      {activeView === 'users' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">All Users ({users.length})</h2>
          {users.length === 0 ? (
            <p>Loading users...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">Email</th>
                    <th className="text-left p-2">Role</th>
                    <th className="text-left p-2">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id} className="border-b">
                      <td className="p-2">{user.name}</td>
                      <td className="p-2">{user.email}</td>
                      <td className="p-2 capitalize">{user.role}</td>
                      <td className="p-2">{new Date(user.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeView === 'books' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">All Books</h2>

          {loading ? (
            <p>Loading books...</p>
          ) : error ? (
            <div className="mb-4">
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-2">{error}</div>
              <button
                onClick={() => fetchBooks()}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
              >
                Retry
              </button>
            </div>
          ) : books.length === 0 ? (
            <p>No books found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {books.map(book => (
                <div key={book._id} className="border rounded-lg p-4">
                  <img src={getImageUrl(book.image)} alt={book.title} className="w-full h-32 object-cover rounded mb-2" />
                  <h3 className="font-semibold">{book.title}</h3>
                  <p className="text-gray-600">{book.author}</p>
                  <p className="text-green-600 font-bold">₹{book.price}</p>
                  <p className="text-sm text-gray-500">Stock: {book.stock}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeView === 'orders' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">All Orders ({orders.length})</h2>
          {orders.length === 0 ? (
            <p>Loading orders...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Order ID</th>
                    <th className="text-left p-2">User</th>
                    <th className="text-left p-2">Book</th>
                    <th className="text-left p-2">Quantity</th>
                    <th className="text-left p-2">Amount</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Review</th>
                    <th className="text-left p-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order._id} className="border-b">
                      <td className="p-2">{order._id.slice(-6)}</td>
                      <td className="p-2">{order.userId?.name || 'Unknown'}</td>
                      <td className="p-2">{order.bookId?.title || 'Book not found'}</td>
                      <td className="p-2">{order.quantity}</td>
                      <td className="p-2">₹{order.totalAmount}</td>
                      <td className="p-2">
                        <span className={`px-2 py-1 rounded text-xs ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-2">
                        {order.review ? (
                          <div className="flex items-center gap-1">
                            <span className="text-yellow-500">⭐</span>
                            <span className="text-sm">{order.review.rating}/5</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">No review</span>
                        )}
                      </td>
                      <td className="p-2">{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}


    </div>
  );
};

export default AdminDashboard;