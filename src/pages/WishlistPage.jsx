import React, { useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { getImageUrl } from '../utils/images';
import { useNavigate } from 'react-router-dom';

const WishlistPage = () => {
  const { 
    user, wishlist, removeFromWishlist, addToCart, 
    fetchWishlist, loading, error 
  } = useContext(AppContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchWishlist();
  }, [user, navigate, fetchWishlist]);

  const handleRemoveFromWishlist = async (bookId) => {
    await removeFromWishlist(bookId);
  };

  const handleAddToCart = async (bookId) => {
    const success = await addToCart(bookId, 1);
    if (success) {
      alert('Book added to cart!');
    }
  };

  if (!user) {
    return <div>Please login to view wishlist</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Wishlist</h1>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

      {loading ? (
        <div className="text-center py-8">Loading wishlist...</div>
      ) : wishlist.books?.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4"></div>
          <h2 className="text-2xl font-semibold text-gray-600 mb-4">Your wishlist is empty</h2>
          <p className="text-gray-500 mb-6">Save books you love for later!</p>
          <button
            onClick={() => navigate('/books')}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Browse Books
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlist.books.map((book) => (
            <div key={book._id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              <div className="relative">
                <img
                  src={getImageUrl(book.image)}
                  alt={book.title}
                  className="w-full h-64 object-cover"
                />
                <button
                  onClick={() => handleRemoveFromWishlist(book._id)}
                  className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors"
                >
Remove
                </button>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">{book.title}</h3>
                <p className="text-gray-600 mb-2">{book.author}</p>
                <p className="text-sm text-gray-500 mb-3 line-clamp-2">{book.description}</p>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-green-600">₹{book.price}</span>
                  {book.rating > 0 && (
                    <div className="flex items-center">
                      <span className="text-yellow-400">★</span>
                      <span className="text-sm text-gray-600 ml-1">{book.rating}</span>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <button
                    onClick={() => handleAddToCart(book._id)}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-semibold transition-colors"
                  >
                    Add to Cart
                  </button>
                  <button
                    onClick={() => navigate(`/books/${book._id}`)}
                    className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 rounded-lg font-semibold transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;