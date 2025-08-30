import React, { useState ,  useEffect} from "react";

import { db } from "../firebase"; 
import { collection, getDocs } from "firebase/firestore";

import { Link } from "react-router-dom";
import { Flame, ChevronLeft, ChevronRight, Star, Heart, ShoppingCart } from "lucide-react";


const TemuTrendingProducts = () => {
  const categories = [
    "All Products", "Home & Kitchen", "Fashion", "Electronics",
    "Beauty", "Toys", "Sports", "Jewelry", "Pets"
  ];

  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "products"));
        const productList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setProducts(productList);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    fetchProducts();
  }, []);

  const [activeCategory, setActiveCategory] = useState("All Products");
  const [visibleProductCount, setVisibleProductCount] = useState(8);

  // Calculate discount percentage
  const calculateDiscount = (oldPrice, newPrice) => {
    return oldPrice ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0;
  };

  // Format large numbers
  const formatNumber = (num) => {
    return num > 999 ? (num / 1000).toFixed(1) + "k" : num;
  };

  // Handle category change
  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setVisibleProductCount(8);
  };

  // Handle view more button click
  const handleViewMore = () => {
    setVisibleProductCount((prev) => Math.min(prev + 8, filteredProducts.length));
  };

  // Filter products based on selected category
  const filteredProducts = activeCategory === "All Products"
    ? products
    : products.filter((product) => product.category === activeCategory);

  // Get visible products
  const visibleProducts = filteredProducts.slice(0, visibleProductCount);

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      {/* Heading */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold flex items-center">
          <Flame className="mr-2 text-orange-500" size={20} />
          Trending Products
        </h2>
        <span className="text-sm text-orange-500 font-medium">See All</span>
      </div>

      {/* Categories */}
      <div className="flex overflow-x-auto scrollbar-hide py-2 px-6 -mx-1">
        {categories.map((category, index) => (
          <button
            key={index}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium mx-1 min-w-fit transition-all ${
              activeCategory === category
                ? "bg-orange-500 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            onClick={() => handleCategoryChange(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {visibleProducts.length > 0 ? (
          visibleProducts.map((product) => (
            <Link key={product.id} to={`/product/${product.id}`}>
              <div className="bg-white border border-gray-100 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                {/* Product Image */}
                <div className="relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full aspect-square object-cover"
                  />
                  {product.tag && (
                    <span className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded">
                      {product.tag}
                    </span>
                  )}
                  <button className="absolute top-2 right-2 bg-white/80 rounded-full p-1.5 hover:bg-white transition-all">
                    <Heart size={16} className="text-gray-600" />
                  </button>
                </div>

                {/* Product Info */}
                <div className="p-2">
                  <h3 className="text-sm font-medium line-clamp-2 mb-1 h-10">
                    {product.name}
                  </h3>

                  <div className="flex items-baseline mb-1">
                    <span className="text-orange-600 font-bold">${product.price}</span>
                    {product.oldPrice && (
                      <>
                        <span className="text-gray-400 text-xs line-through ml-1">
                          ${product.oldPrice}
                        </span>
                        <span className="ml-1 text-xs text-orange-600">
                          {calculateDiscount(product.oldPrice, product.price)}% off
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center text-xs text-gray-500 mb-2">
                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                    <span className="ml-1 mr-2">{product.rating}</span>
                    <span>{formatNumber(product.reviews)} reviews</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">{formatNumber(product.sold)} sold</span>
                    <button className="bg-orange-500 text-white p-1.5 rounded-full hover:bg-orange-600 transition-colors">
                      <ShoppingCart size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-8 text-center text-gray-500">
            No products found in this category
          </div>
        )}
      </div>

      {/* View More Button */}
      {visibleProductCount < filteredProducts.length && (
        <div className="mt-6 text-center">
          <button
            className="px-6 py-2 bg-orange-500 text-white rounded-full font-medium hover:bg-orange-600 transition-colors"
            onClick={handleViewMore}
          >
            View More
          </button>
        </div>
      )}
    </div>
  );
};

export default TemuTrendingProducts;