import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { getImageUrl } from '../utils/images';
import api from '../utils/api';

const BookDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, addToCart, addToWishlist, isInWishlist, isAdmin } = useContext(AppContext);
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    fetchBook();
  }, [id]);

  const fetchBook = async () => {
    try {
      const res = await api.get(`/books/${id}`);
      setBook(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };



  if (loading) return <p className="text-center text-xl py-12">Loading...</p>;
  if (!book) return <p className="text-center text-xl py-12">Book not found</p>;

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <div className="flex justify-center mb-6">
          <img src={getImageUrl(book.image)} alt={book.title} className="w-48 h-64 object-cover rounded-lg shadow-md" />
        </div>
        <h1 className="text-4xl font-bold mb-2 text-gray-800">{book.title}</h1>
        <p className="text-xl text-gray-600 mb-4">by {book.author}</p>
        <p className="text-3xl font-bold text-green-600 mb-4">₹{book.price} per book</p>
        {book.category && <p className="text-gray-700 mb-4"><span className="font-semibold">Category:</span> {book.category}</p>}
        <p className="text-lg leading-relaxed text-gray-700 mb-6">{book.description}</p>
        
        {/* Rating Display - Always visible */}
        <div className="flex items-center mb-4">
          <span className="text-yellow-400 text-2xl mr-2">⭐</span>
          <span className="text-lg font-semibold">{book.rating || 0}</span>
          <span className="text-gray-500 ml-2">({book.reviews?.length || 0} reviews)</span>
        </div>

        {/* Stock Info */}
        <div className="mb-6">
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
            (book.stock || 0) > 10 ? 'bg-green-100 text-green-800' :
            (book.stock || 0) > 0 ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {(book.stock || 0) > 0 ? `${book.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        {user && !isAdmin() && (
          <div className="space-y-4">
            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={async () => {
                  const result = await addToCart(book._id, 1);
                  alert(result.message);
                }}
                disabled={(book.stock || 0) === 0}
                className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white py-3 rounded-lg font-semibold transition-colors"
              >
                🛒 Add to Cart
              </button>
            </div>

            {/* Wishlist Button */}
            <button
              onClick={async () => {
                if (isInWishlist(book._id)) {
                  alert('Already in wishlist!');
                } else {
                  const result = await addToWishlist(book._id);
                  alert(result.message);
                }
              }}
              className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                isInWishlist(book._id)
                  ? 'bg-red-100 text-red-600 border border-red-300'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300'
              }`}
            >
              {isInWishlist(book._id) ? '❤️ In Wishlist' : '🤍 Add to Wishlist'}
            </button>
          </div>
        )}

        {!user && (
          <div className="text-center">
            <p className="text-gray-600 mb-4">Please login to purchase this book</p>
            <button
              onClick={() => navigate('/login')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Login to Buy
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookDetailsPage;
