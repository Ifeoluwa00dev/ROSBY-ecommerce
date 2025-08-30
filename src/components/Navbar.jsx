import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, User, Heart, Menu, X, ChevronDown, Star, Tag, Clock, Grid, FileText, House, LifeBuoy, Globe, Package, Settings, LogOut, HelpCircle, MessageSquare, Phone, Mail, Flag, Home } from 'lucide-react';
import { Link, useNavigate } from "react-router-dom";
import CartIndicator from './CartIndicator';
import { collection, query, where, getDocs, orderBy, limit, startAt, endAt } from "firebase/firestore";
import { db } from '../firebase'; 

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState('false');

  const categories = [
    'Automobiles', 'Bags & Shoes', 'Consumer Electronics',
    'Health, Beauty & Hair', 'Home Improvement', 'Home & Kitchen', 'Jewelries & Watches', 'Men\'s Clothing',
    'Women\'s Clothing', 'Toys, Kids & Babies',
  ];

  // Add scroll event listener to detect when to make navbar sticky
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Handle search input changes with debounce
  useEffect(() => {
    if (searchQuery.trim().length > 2) {
      const debounceTimeout = setTimeout(() => {
        performSearch(searchQuery);
      }, 300);
      
      return () => clearTimeout(debounceTimeout);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  }, [searchQuery]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.search-container')) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const performSearch = async (term) => {
  if (term.trim().length < 3) return;
  
  setIsSearching(true);
  try {
    console.log("Searching for:", term);
    const productsRef = collection(db, "products");
    
    // Get all products (with a reasonable limit) and filter them in memory
    const allProductsQuery = query(productsRef, limit(50));
    const querySnapshot = await getDocs(allProductsQuery);
    
    console.log(`Retrieved ${querySnapshot.size} total products`);
    
    // Filter products manually to debug what's happening
    const searchTerm = term.toLowerCase();
    const results = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      // Log the first few documents to see their structure
      if (results.length < 3) {
        console.log("Example document:", doc.id, data);
      }
      
      // Check all text fields for matches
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
    
    console.log(`Found ${results.length} matching products`);
    setSearchResults(results);
    setShowResults(results.length > 0);
  } catch (error) {
    console.error("Error searching products:", error);
  } finally {
    setIsSearching(false);
  }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim().length > 0) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setShowResults(false);
    }
  };

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
    setSearchQuery('');
    setShowResults(false);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  // Format category for URL
  const formatCategoryForUrl = (category) => {
    return category.toLowerCase().replace(/\s+/g, '-').replace(/&/g, '-');
  };

  return (
    <div className="font-sans">
      {/* Top notification bar - not sticky */}
      <div className="bg-orange-500 text-white text-center text-sm py-1">
      Demo Store – Portfolio Only
      </div>

      {/* Placeholder div to prevent content jump when navbar becomes fixed */}
      {isScrolled && <div className="h-16 md:h-28"></div>}

      {/* Main navbar - sticky after scroll */}
      <div className={`bg-white shadow-md w-full z-50 ${
        isScrolled ? 'fixed top-0 left-0 right-0 animate-fadeDown' : ''
      }`}>
        <div className="max-w-7xl mx-auto px-4">
          {/* Upper section - Logo, search & icons */}
          <div className="flex items-center justify-between h-16">
            {/* Mobile menu button */}
            <button
              className="md:hidden flex items-center"
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="text-orange-500 font-bold text-3xl tracking-tighter">
               ROSBY
              </Link>
            </div>

            {/* Quick links between logo and search - Hidden on mobile */}
            <div className="hidden lg:flex items-center space-x-3 ml-6">
              <Link to="/" className="flex flex-row items-center text-xs text-gray-700 hover:text-orange-500 gap-2">
                <Home size={12} />
                <span>Home</span>
              </Link>
              <Link to="/hottestitems" className="flex flex-row items-center text-xs text-gray-700 hover:text-orange-500 gap-2">
                <Tag size={12} />
                <span>Hottest Items</span>
              </Link>
              <Link to="/rated" className="flex flex-row items-center text-xs text-gray-700 hover:text-orange-500 gap-2">
                <Star size={16} />
                <span>5 Star Rated</span>
              </Link>
          
              <Link to="/new" className="flex flex-row items-center text-xs text-gray-700 hover:text-orange-500 gap-2">
                <Clock size={16} />
                <span>New Arrival</span>
              </Link>
            </div>

            {/* Search bar with dropdown results */}
            <div className="hidden md:flex flex-1 max-w-md mx-6 search-container relative">
              <form onSubmit={handleSearchSubmit} className="w-full">
                <div className="relative w-full">
                  <input
                    type="text"
                    placeholder="Search for products"
                    className="w-full pl-3 pr-10 py-2 rounded-full border border-gray-300 focus:outline-none focus:border-orange-500"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => searchResults.length > 0 && setShowResults(true)}
                    aria-label="Search"
                  />
                  <button 
                    type="submit" 
                    className="absolute inset-y-0 right-0 pr-3 flex items-center" 
                    aria-label="Search"
                  >
                    <Search size={20} className="text-gray-500" />
                  </button>
                </div>
              </form>
              
              {/* Search Results Dropdown */}
              {showResults && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-80 overflow-y-auto">
                  {isSearching ? (
                    <div className="p-4 text-center text-gray-500">
                      Searching...
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div>
                      <div className="p-2">
                        {searchResults.map(product => (
                          <div 
                            key={product.id} 
                            className="flex items-center p-2 hover:bg-gray-50 cursor-pointer rounded-md"
                            onClick={() => handleProductClick(product.id)}
                          >
                            {product.imageUrl && (
                              <div className="w-10 h-10 mr-3 flex-shrink-0">
                                <img 
                                  src={product.imageUrl} 
                                  alt={product.name} 
                                  className="w-full h-full object-cover rounded-md"
                                />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {product.name}
                              </p>
                              <p className="text-sm text-gray-500">
                                ${product.price.toFixed(2)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="p-2 border-t border-gray-100">
                        <button
                          className="w-full text-center text-orange-500 text-sm py-1 hover:bg-orange-50 rounded-md"
                          onClick={handleSearchSubmit}
                        >
                          View all results for "{searchQuery}"
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-gray-500">
                      No products found
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Icons after search bar */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Login/Signup Button */}
              <div className="relative group">
                <Link to="/login" className="flex items-center text-gray-700 hover:text-orange-500">
                  <User size={20} className="mr-1" />
                  <span className="text-sm">Login/Signup</span>
                  <ChevronDown size={12} className="ml-1" />
                </Link>
                <div className="absolute right-0 mt-2 w-56 bg-white shadow-lg rounded-md z-50 invisible group-hover:visible transition-all duration-300 opacity-0 group-hover:opacity-100">
                  <div className="py-2">
                    <Link to="/login" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <User size={16} className="mr-2" />
                      <span>Login</span>
                    </Link>
                    <Link to="/signup" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <User size={16} className="mr-2" />
                      <span>Sign Up</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Orders & Account dropdown */}
              <div className="relative group">
                <button className="flex items-center text-gray-700 hover:text-orange-500">
                  <FileText size={20} className="mr-1" />
                  <span className="text-sm">Orders & Account</span>
                  <ChevronDown size={12} className="ml-1" />
                </button>
                <div className="absolute right-0 mt-2 w-56 bg-white shadow-lg rounded-md z-50 invisible group-hover:visible transition-all duration-300 opacity-0 group-hover:opacity-100 max-h-96 overflow-y-auto">
                  <div className="p-3 border-b border-gray-100">
                    <div className="font-semibold text-sm">Your Account</div>
                    <div className="text-xs text-gray-500">Manage your orders and settings</div>
                  </div>
                  <div className="py-2">
                    <Link to="/orders" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <Package size={16} className="mr-2" />
                      <span>My Orders</span>
                    </Link>
                    <Link to="/wishlist" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <Heart size={16} className="mr-2" />
                      <span>Wishlist</span>
                    </Link>
                    <Link to="/profile" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <User size={16} className="mr-2" />
                      <span>Profile Settings</span>
                    </Link>
                    <Link to="/account" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <Settings size={16} className="mr-2" />
                      <span>Account Settings</span>
                    </Link>
                  </div>
                  <div className="border-t border-gray-100 py-2">
                    <Link to="/logout" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <LogOut size={16} className="mr-2" />
                      <span>Sign Out</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Support dropdown */}
              <div className="relative group">
                <button className="flex items-center text-gray-700 hover:text-orange-500">
                  <LifeBuoy size={20} className="mr-1" />
                  <span className="text-sm">Support</span>
                  <ChevronDown size={12} className="ml-1" />
                </button>
                <div className="absolute right-0 mt-2 w-56 bg-white shadow-lg rounded-md z-50 invisible group-hover:visible transition-all duration-300 opacity-0 group-hover:opacity-100 max-h-96 overflow-y-auto">
                  <div className="p-3 border-b border-gray-100">
                    <div className="font-semibold text-sm">Help & Support</div>
                    <div className="text-xs text-gray-500">Get assistance when you need it</div>
                  </div>
                  <div className="py-2">
                    <Link to="/faq" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <HelpCircle size={16} className="mr-2" />
                      <span>FAQs</span>
                    </Link>
                    <Link to="/chat" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <MessageSquare size={16} className="mr-2" />
                      <span>Live Chat</span>
                    </Link>
                    <Link to="/contact" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <Phone size={16} className="mr-2" />
                      <span>Contact Us</span>
                    </Link>
                    <Link to="/email" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                      <Mail size={16} className="mr-2" />
                      <span>Email Support</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Language dropdown */}
              <div className="relative group">
                <button className="flex items-center text-gray-700 hover:text-orange-500">
                  <Globe size={20} className="mr-1" />
                  <span className="text-sm">EN</span>
                  <ChevronDown size={12} className="ml-1" />
                </button>
                <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-md z-50 invisible group-hover:visible transition-all duration-300 opacity-0 group-hover:opacity-100 max-h-96 overflow-y-auto">
                  <div className="py-2">
                    {['English', 'Español', 'Français', 'Deutsch', 'Italiano', 'Português', '日本語', '中文'].map((lang, idx) => (
                      <button key={idx} className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500 w-full text-left">
                        <Flag size={16} className="mr-2" />
                        <span>{lang}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <Link to="/cart">
                <CartIndicator /> {/* 👈 This will show the cart count */}
              </Link>
            </div>

            {/* Mobile icons */}
            <div className="flex md:hidden items-center space-x-4">
              <Link to="/login" className="text-gray-700 hover:text-orange-500" aria-label="Login">
                <User size={24} />
              </Link>
              <Link to="/cart">
                <CartIndicator /> {/* 👈 This will show the cart count */}
              </Link>
            </div>
          </div>

          {/* Mobile search bar with form submission */}
          {/* Mobile Search */}
<div className="md:hidden w-full mt-4 px-4">
  <form onSubmit={handleSearchSubmit} className="w-full">
    <div className="relative w-full">
      <input
        type="text"
        placeholder="Search for products"
        className="w-full pl-3 pr-10 py-2 rounded-full border border-gray-300 focus:outline-none focus:border-orange-500"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onFocus={() => searchResults.length > 0 && setShowResults(true)}
        aria-label="Search"
      />
      <button 
        type="submit" 
        className="absolute inset-y-0 right-0 pr-3 flex items-center" 
        aria-label="Search"
      >
        <Search size={20} className="text-gray-500" />
      </button>
    </div>
  </form>
  
  {/* Mobile Search Results Dropdown */}
  {showResults && (
    <div className="absolute left-0 right-0 mt-1 mx-4 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-80 overflow-y-auto">
      {isSearching ? (
        <div className="p-4 text-center text-gray-500">
          Searching...
        </div>
      ) : searchResults.length > 0 ? (
        <div>
          <div className="p-2">
            {searchResults.map(product => (
              <div 
                key={product.id} 
                className="flex items-center p-2 hover:bg-gray-50 cursor-pointer rounded-md"
                onClick={() => handleProductClick(product.id)}
              >
                {product.imageUrl && (
                  <div className="w-10 h-10 mr-3 flex-shrink-0">
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      className="w-full h-full object-cover rounded-md"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {product.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    ${product.price.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="p-2 border-t border-gray-100">
            <button
              className="w-full text-center text-orange-500 text-sm py-1 hover:bg-orange-50 rounded-md"
              onClick={handleSearchSubmit}
            >
              View all results for "{searchQuery}"
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 text-center text-gray-500">
          No products found
        </div>
      )}
    </div>
  )}
</div>

          {/* Categories navigation - Desktop */}
          <div className="hidden md:flex space-x-1 overflow-x-auto pb-3 text-sm">
  {categories.map((category) => (
    <Link
      key={category}
      onClick={() => setCurrentPage(category)}
      to={`/products/${formatCategoryForUrl(category)}`}
      className={`
        text-gray-700 flex items-center whitespace-nowrap px-3 py-2 rounded-full
        ${currentPage === category ? 'bg-orange-500 text-white' : 'hover:bg-gray-100'}
      `}
    >
      {category}
    </Link>
  ))}
</div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div onClick={() => setMobileMenuOpen(false)} className="md:hidden py-2 pb-4">
              <div className="grid grid-cols-4 gap-4 mb-4">
              <Link to="/" className="flex flex-col items-center text-xs text-gray-700">
                <Home size={16} className="mb-1"  />
                <span>Home</span>
              </Link>
                <Link to="/hottestitems"  className="flex flex-col items-center text-xs text-gray-700">
                  <Tag size={16} className="mb-1" />
                  <span>Hottest</span>
                </Link>
                <Link to="/rated"  className="flex flex-col items-center text-xs text-gray-700">
                  <Star size={16} className="mb-1" />
                  <span>5 Star</span>
                </Link>
                <Link to="/new"  className="flex flex-col items-center text-xs text-gray-700">
                  <Clock size={12} className="mb-1" />
                  <span>New</span>
                </Link>
              </div>
              <div className="flex flex-col space-y-2 max-h-96 overflow-y-auto">
                {/* Login/Signup links for mobile */}
                <Link to="/login"   className="px-3 py-2 hover:bg-gray-100 text-gray-700 border-b border-gray-100">
                  Login
                </Link>
                <Link to="/signup"  className="px-3 py-2 hover:bg-gray-100 text-gray-700 border-b border-gray-100">
                  Sign Up
                </Link>
                {categories.map((category, index) => (
                  <Link
                    key={index}
                    
                    to={`/products/${formatCategoryForUrl(category)}`}
                    className="px-3 py-2 hover:bg-gray-100 text-gray-700 border-b border-gray-100 last:border-0"
                  >
                    {category}
                  </Link>
                ))}
                <Link to="/profile" className="px-3 py-2 hover:bg-gray-100 text-gray-700 border-b border-gray-100">
                  Orders & Account
                </Link>
                
                <div className="px-3 py-2 hover:bg-gray-100 text-gray-700">
                  Language: EN
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;