import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext';
import BookList from '../components/BookList';

const HomePage = () => {
  const { books, loading, error, fetchBooks } = useContext(AppContext);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    fetchBooks();
  }, []);

  const categories = [...new Set(books.map(book => book.category))];

  // ✅ SAME FILTER LOGIC AS BOOKS PAGE
  const filteredBooks = books.filter(book => {
    const searchLower = search.toLowerCase().trim();

    const matchesSearch =
      search === '' ||
      book.title?.toLowerCase().includes(searchLower) ||
      book.author?.toLowerCase().includes(searchLower) ||
      book.description?.toLowerCase().includes(searchLower) ||
      book.category?.toLowerCase().includes(searchLower);

    const matchesCategory =
      selectedCategory === '' || book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const searchSuggestions = search
    ? [
        ...books
          .filter(
            book =>
              book.title?.toLowerCase().includes(search.toLowerCase()) ||
              book.author?.toLowerCase().includes(search.toLowerCase()) ||
              book.description?.toLowerCase().includes(search.toLowerCase())
          )
          .slice(0, 3),
        ...categories
          .filter(cat =>
            cat?.toLowerCase().includes(search.toLowerCase())
          )
          .map(category => ({ isCategory: true, category }))
      ].slice(0, 5)
    : [];

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <h1 className="text-4xl font-bold mb-6 text-center text-gray-800">
        Welcome to BookStore
      </h1>

      {/* 🔍 BOOKS PAGE SEARCH – SAME UI */}
      <div className="mb-6">
        <div className="relative mb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search books by category"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              className="w-full p-3 pr-20 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {search && (
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('');
                  setShowSuggestions(false);
                }}
                className="absolute right-10 top-1/2 transform -translate-y-1/2 text-gray-500"
              >
                ✕
              </button>
            )}
          </div>

          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg z-10 mt-1 max-h-80 overflow-y-auto">
              <div className="p-2 bg-gray-50 border-b font-semibold text-gray-700">
                📚 Categories
              </div>

              <div
                className="p-3 hover:bg-blue-50 cursor-pointer"
                onMouseDown={() => {
                  setSelectedCategory('');
                  setSearch('');
                  setShowSuggestions(false);
                }}
              >
                All Categories ({books.length})
              </div>

              {categories.map(category => (
                <div
                  key={category}
                  className="p-3 hover:bg-blue-50 cursor-pointer"
                  onMouseDown={() => {
                    setSelectedCategory(category);
                    setSearch('');
                    setShowSuggestions(false);
                  }}
                >
                  {category}
                </div>
              ))}

              {searchSuggestions.filter(item => !item.isCategory).length > 0 && (
                <>
                  <div className="p-2 bg-gray-50 border-t font-semibold text-gray-700">
                    📖 Books
                  </div>
                  {searchSuggestions
                    .filter(item => !item.isCategory)
                    .map(book => (
                      <div
                        key={book._id}
                        className="p-3 hover:bg-blue-50 cursor-pointer"
                        onMouseDown={() => {
                          setSearch(book.title);
                          setShowSuggestions(false);
                        }}
                      >
                        <div className="font-semibold">{book.title}</div>
                        <div className="text-sm text-gray-600">
                          {book.author} • {book.category}
                        </div>
                      </div>
                    ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {loading && <p className="text-center">Loading...</p>}
      {error && <p className="text-red-500 text-center">{error}</p>}

      <BookList books={filteredBooks} />
    </div>
  );
};

export default HomePage;
