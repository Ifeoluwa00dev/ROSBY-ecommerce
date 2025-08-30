import React from 'react';
import { Heart, Star, Sparkles } from 'lucide-react';

const ProductCard = ({ product }) => {

  const calculateDiscount = (oldPrice, newPrice) => {
    return oldPrice ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0;
  };

  return (
    <div 
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow relative"
    >
      {/* Wishlist Button */}
      <button className="absolute top-2 right-2 z-10 bg-white/70 rounded-full p-2">
        <Heart size={18} className="text-gray-700" />
      </button>

      {/* Best Seller Badge */}
      {product.tag && (
                    <span className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded">
                      {product.tag}
                    </span>
                  )}

      {/* Product Image */}
      <div className="relative pt-[100%]">
        <img 
          src={product.image} 
          alt={product.name} 
          className="absolute top-0 left-0 w-full h-full object-cover"
        />
      </div>

      {/* Product Details */}
      <div className="p-3">
        <h3 className="text-sm font-medium line-clamp-2 mb-2">{product.name}</h3>
        
        {/* Pricing */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-orange-600 font-bold text-lg">${product.price}</span>
            <span className="text-gray-400 line-through text-xs ml-2">${product.oldPrice}</span>
          </div>
          <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
          <span className="ml-1 text-xs text-orange-600">
                          {calculateDiscount(product.oldPrice, product.price)}% off
                        </span>
          </span>
        </div>

        {/* Rating */}
        <div className="flex items-center mt-2">
          <div className="flex text-yellow-500">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                size={14} 
                fill={i < Math.floor(product.rating) ? '#FFC107' : 'none'}
                className={i < Math.floor(product.rating) ? 'text-yellow-500' : 'text-gray-300'}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 ml-2">({product.reviews})</span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;