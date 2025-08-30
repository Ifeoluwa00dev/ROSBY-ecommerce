import React, { useState, useEffect } from 'react';
import { useDispatch } from "react-redux";
import { addToCart } from "../redux/cartSlice"; 
import { useParams } from 'react-router-dom';
import { Star, ChevronDown, ShoppingBag, Heart, Truck, Clock } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useSelector} from 'react-redux';
import { useNavigate } from "react-router-dom";


const TemuProductPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {totalQuantity}= useSelector( (state) => state.cart)

  // Fetch product data from Firestore
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const productRef = doc(db, 'products', id);
        const productSnap = await getDoc(productRef);
        
        if (productSnap.exists()) {
          setProduct({ id: productSnap.id, ...productSnap.data() });
        } else {
          setError('Product not found');
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Failed to load product data');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  // Handle Add to Cart action - matches the format seen in the Redux DevTools
  const handleAddToCart = () => {
    if (!product) return;
    
    const cartItem = {
      name: product.name,
      image: product.images?.[selectedImage] || product.images?.[0],
      quantity: quantity,
      variant: selectedVariant,
      price: product.price,
      id: product.id
    };
    
    dispatch(addToCart(cartItem));
  };

  // Loading state
  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-4 bg-white">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
        </div>
      </div>
    );
  }

  //  discount calculate
  const calculateDiscount = (oldPrice, newPrice) => {
    return oldPrice ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0;
  };

  // Error state
  if (error || !product) {
    return (
      <div className="max-w-6xl mx-auto p-4 bg-white">
        <p className="text-center text-red-500 text-xl">{error || 'Product not found'}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 bg-white">
      <div className="p-6">
      <button
        onClick={() => navigate(-1)}
        className="bg-gray-800 text-white px-4 py-2 rounded-md hover:bg-gray-700"
      >
        ← Back
      </button>
      </div>
      {/* Product gallery section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          {product.images && product.images.length > 0 ? (
            <>
              <img 
                src={product.images[selectedImage]} 
                alt={product.name}
                className="w-full h-auto object-cover rounded-lg border"
              />
              <div className="mt-4 flex gap-2 overflow-x-auto">
                {product.images.map((img, idx) => (
                  <button 
                    key={idx} 
                    className={`min-w-20 w-20 h-20 border-2 ${idx === selectedImage ? 'border-red-500' : 'border-gray-300'} rounded-lg`}
                    onClick={() => setSelectedImage(idx)}
                  >
                    <img src={img} alt={`Thumbnail ${idx+1}`} className="w-full h-full object-cover rounded-md" />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
              <p className="text-gray-500">No image available</p>
            </div>
          )}
        </div>

        {/* Product details section */}
        <div>
          <h1 className="text-2xl font-bold">{product.name}</h1>
          
          <div className="flex items-center mt-2">
            <span className="text-red-500 font-bold text-3xl">${product.price?.toFixed(2)}</span>
            {product.oldPrice && (
              <span className="text-gray-400 line-through ml-3">${product.oldPrice?.toFixed(2)}</span>
            )}
            {product.discount && (
              <span className="ml-1 text-xs text-orange-600">
              {calculateDiscount(product.oldPrice, product.price)}% off
            </span>
            )}
          </div>

          {/* Ratings */}
          {product.rating && (
            <div className="flex items-center mt-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} fill={i < Math.floor(product.rating) ? "currentColor" : "none"} className={`w-5 h-5 ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'}`} />
              ))}
              <span className="ml-2 text-sm">{product.rating} ({product.reviews || 0} reviews)</span>
            </div>
          )}

          {/* Shipping info */}
          {product.shipping && (
            <div className="mt-4 flex items-center text-sm text-green-600">
              <Truck className="w-5 h-5 mr-2" />
              {product.shipping}
            </div>
          )}
          
          {/* Delivery date */}
          {product.deliveryDate && (
            <div className="mt-2 flex items-center text-gray-600 text-sm">
              <Clock className="w-5 h-5 mr-2" />
              {product.deliveryDate}
            </div>
          )}

          {/* Variants selection */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-4">
              <h2 className="font-medium">Color</h2>
              <div className="flex flex-wrap gap-3 mt-2">
                {product.variants.map((variant, idx) => (
                  <button
                    key={idx}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 ${selectedVariant === variant.name ? 'border-red-500' : 'border-gray-300'}`}
                    onClick={() => setSelectedVariant(variant.name)}
                  >
                    <img src={variant.image} alt={variant.name || `Variant ${idx+1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size selection */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mt-4">
              <h2 className="font-medium">Size</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((size, idx) => (
                  <button key={idx} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:border-red-500 transition-colors">
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity selector */}
          <div className="mt-4 flex items-center">
            <h2 className="font-medium mr-4">Quantity</h2>
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button 
                className="px-3 py-2 text-gray-500 hover:text-black transition-colors" 
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="px-4 py-2 border-l border-r border-gray-300">{quantity}</span>
              <button 
                className="px-3 py-2 text-gray-500 hover:text-black transition-colors" 
                onClick={() => setQuantity(prev => prev + 1)}
              >
                +
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-6 flex gap-4">
          <button 
  onClick={() => {
    handleAddToCart();
    // Optional: Add a temporary visual feedback
    setAddedToCart(true);
    // setTimeout(() => setAddedToCart(false), 2000);
  }}
  className={`flex-1 p-3 bg-red-500 text-white rounded-lg flex items-center justify-center hover:bg-red-600 transition-colors ${
    addedToCart ? 'bg-green-500 hover:bg-green-600' : ''
  }`}
>
  <ShoppingBag className="w-5 h-5 mr-2" /> 
  {addedToCart ? 'Added!' : 'Add to Cart'}
</button>
            <button className="flex-1 p-3 border border-red-500 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors">
              <Heart className="w-5 h-5 mr-2" /> Save
            </button>
          </div>
        </div>
      </div>
      
      
      
    </div>
  );
};

export default TemuProductPage;