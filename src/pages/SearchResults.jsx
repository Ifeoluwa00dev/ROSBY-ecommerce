import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { collection, query, getDocs, orderBy, startAt, endAt, limit } from "firebase/firestore";
import { db } from '../firebase';
import { Link } from 'react-router-dom';
import { Search, ChevronDown } from 'lucide-react';

const SearchResultsPage = () => {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortOption, setSortOption] = useState('relevance');

  // Extract search query from URL on component mount and when URL changes
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const queryParam = params.get('q');
    
    if (queryParam) {
      setSearchQuery(queryParam);
      performSearch(queryParam);
    } else {
      setProducts([]);
      setLoading(false);
    }
  }, [location.search]);

  const performSearch = async (term) => {
    if (term.trim().length < 2) return;
    
    setLoading(true);
    console.log("Searching for:", term);
    
    try {
      // First, try with the Firebase index-based approach
      const productsRef = collection(db, "products");
      const searchTerm = term.toLowerCase();
      
      // Using the index you've created
      const q = query(
        productsRef,
        orderBy("name"),
        startAt(searchTerm),
        endAt(searchTerm + '\uf8ff'),
        limit(20)
      );
      
      console.log("Executing search query...");
      const querySnapshot = await getDocs(q);
      console.log(`Query returned ${querySnapshot.size} documents`);
      
      if (querySnapshot.empty) {
        console.log("No results with indexed search, trying fallback approach");
        
        // Fallback: Get more products and filter in memory
        const allProductsQuery = query(productsRef, limit(100));
        const allProductsSnapshot = await getDocs(allProductsQuery);
        console.log(`Retrieved ${allProductsSnapshot.size} products for manual filtering`);
        
        const results = [];
        allProductsSnapshot.forEach((doc) => {
          const data = doc.data();
          
          // Check different text fields for matches
          const nameMatch = data.name && typeof data.name === 'string' && 
                           data.name.toLowerCase().includes(searchTerm);
          const descMatch = data.description && typeof data.description === 'string' && 
                           data.description.toLowerCase().includes(searchTerm);
          const titleMatch = data.title && typeof data.title === 'string' && 
                           data.title.toLowerCase().includes(searchTerm);
          
          if (nameMatch || descMatch || titleMatch) {
            results.push({
              id: doc.id,
              ...data
            });
          }
        });
        
        console.log(`Found ${results.length} matching products after manual filtering`);
        setProducts(results);
      } else {
        // Index-based search worked
        const results = [];
        querySnapshot.forEach((doc) => {
          results.push({
            id: doc.id,
            ...doc.data()
          });
        });
        
        console.log("Search results:", results);
        setProducts(results);
      }
    } catch (error) {
      console.error("Error searching products:", error);
      // Provide user feedback
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle new search from the search results page
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim().length > 0) {
      // Update URL without full page reload
      window.history.pushState({}, '', `/search?q=${encodeURIComponent(searchQuery)}`);
      performSearch(searchQuery);
    }
  };

  // Apply sorting to the results
  const sortProducts = (option) => {
    const sortedProducts = [...products];
    
    switch (option) {
      case 'price-low':
        sortedProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        sortedProducts.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
        break;
      // Add more sort options as needed
      default:
        // Default sorting (relevance) - no change needed
        break;
    }
    
    setProducts(sortedProducts);
  };

  useEffect(() => {
    sortProducts(sortOption);
  }, [sortOption]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-4">Search Results for "{searchQuery}"</h1>
        
        {/* Search form */}
        <form onSubmit={handleSearchSubmit} className="mb-6">
          <div className="relative max-w-xl">
            <input
              type="text"
              placeholder="Search for products"
              className="w-full pl-4 pr-10 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button 
              type="submit" 
              className="absolute inset-y-0 right-0 px-4 flex items-center bg-orange-500 text-white rounded-r-lg"
            >
              <Search size={20} />
            </button>
          </div>
        </form>
        
        {/* Results count and sorting */}
        <div className="flex flex-wrap items-center justify-between">
          <p className="text-gray-600 mb-4">
            {loading ? 'Searching...' : `${products.length} products found`}
          </p>
          
          <div className="relative mb-4">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="pl-3 pr-8 py-2 border border-gray-300 rounded-md appearance-none focus:outline-none focus:border-orange-500"
            >
              <option value="relevance">Sort by: Relevance</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name</option>
            </select>
            <ChevronDown size={16} className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Results grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <Link 
              to={`/product/${product.id}`} 
              key={product.id}
              className="group"
            >
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300">
                <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden bg-gray-200">
                  {product.image   ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-48 w-full object-cover object-center group-hover:opacity-75"
                    />
                  ) : (
                    <div className="h-48 w-full flex items-center justify-center bg-gray-200">
                      <span className="text-gray-500">No image</span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
                    {product.name}
                  </h3>
                  <div className="mt-2 flex justify-between items-center">
                    <p className="text-lg font-semibold text-gray-900">
                      ${product.price?.toFixed(2) || '0.00'}
                    </p>
                    {product.rating && (
                      <div className="flex items-center">
                        <span className="text-yellow-400">★</span>
                        <span className="text-sm text-gray-600 ml-1">{product.rating}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-lg text-gray-600">No products found for "{searchQuery}"</p>
          <p className="text-gray-500 mt-2">Try a different search term</p>
        </div>
      )}
    </div>
  );
};

export default SearchResultsPage;