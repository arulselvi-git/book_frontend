import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const { user, logout, fetchOrders, cart, wishlist, changePassword } = useContext(AppContext);
  const [orders, setOrders] = useState([]);
  const [activeSection, setActiveSection] = useState('profile');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    const orderData = await fetchOrders();
    setOrders(orderData);
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/login');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match');
      return;
    }
    const result = await changePassword(passwordData.currentPassword, passwordData.newPassword);
    if (result.success) {
      alert('Password changed successfully');
      setShowPasswordForm(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      alert(result.message);
    }
  };

  if (!user) return null;

  const memberSince = new Date(user.createdAt || Date.now()).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long'
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4 mx-auto shadow-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>

          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Welcome, {user.name}!
          </h1>
          <p className="text-gray-600">Member since {memberSince}</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-xl p-2 shadow-lg">
            {[
              { key: 'profile', label: 'Profile' },
              ...(user.role !== 'admin' ? [{ key: 'activity', label: 'Activity' }] : []),
              { key: 'settings', label: 'Settings' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveSection(tab.key)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                  activeSection === tab.key
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
{tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Sections */}
        <div className="max-w-4xl mx-auto">
          {activeSection === 'profile' && (
            <div>
              {/* Personal Info */}
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  Personal Information
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">

                    <div>
                      <p className="text-sm text-gray-600">Full Name</p>
                      <p className="font-semibold text-gray-800">{user.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">

                    <div>
                      <p className="text-sm text-gray-600">Email Address</p>
                      <p className="font-semibold text-gray-800">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">

                    <div>
                      <p className="text-sm text-gray-600">Account Type</p>
                      <p className="font-semibold text-gray-800 capitalize">{user.role}</p>
                    </div>
                  </div>
                </div>
              </div>


            </div>
          )}



          {activeSection === 'activity' && user.role !== 'admin' && (
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">
                Recent Activity
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center">

                    <div>
                      <p className="font-semibold">Cart Items</p>
                      <p className="text-sm text-gray-600">{cart.items?.length || 0} items in your cart</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigate('/cart')}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    View Cart
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-pink-50 rounded-lg">
                  <div className="flex items-center">

                    <div>
                      <p className="font-semibold">Wishlist</p>
                      <p className="text-sm text-gray-600">{wishlist.books?.length || 0} books in your wishlist</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigate('/wishlist')}
                    className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
                  >
                    View Wishlist
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center">

                    <div>
                      <p className="font-semibold">Order History</p>
                      <p className="text-sm text-gray-600">{orders.length} total orders placed</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigate('/orders')}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                  >
                    View Orders
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'settings' && (
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">
                Account Settings
              </h3>
              <div className="space-y-6">
                <div className="p-6 border border-gray-200 rounded-xl">
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">
                    Account Security
                  </h4>
                  <p className="text-gray-600 mb-4">Manage your account security and privacy settings</p>
                  {!showPasswordForm ? (
                    <button 
                      onClick={() => setShowPasswordForm(true)}
                      className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Change Password
                    </button>
                  ) : (
                    <form onSubmit={handlePasswordChange} className="space-y-4">
                      <input
                        type="password"
                        placeholder="Current Password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                        className="w-full p-3 border rounded-lg"
                        required
                      />
                      <input
                        type="password"
                        placeholder="New Password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                        className="w-full p-3 border rounded-lg"
                        required
                      />
                      <input
                        type="password"
                        placeholder="Confirm New Password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                        className="w-full p-3 border rounded-lg"
                        required
                      />
                      <div className="flex gap-3">
                        <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                          Update Password
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setShowPasswordForm(false)}
                          className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
                

                <div className="p-6 border border-red-200 rounded-xl bg-red-50">
                  <h4 className="text-lg font-semibold text-red-800 mb-2">
                    Sign Out
                  </h4>
                  <p className="text-red-600 mb-4">Sign out of your account on this device</p>
                  <button 
                    onClick={handleLogout}
                    className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg font-semibold transition-all hover:shadow-lg"
                  >
Sign Out
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
