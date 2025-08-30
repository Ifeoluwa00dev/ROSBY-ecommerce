import React, { useState } from 'react';
import { Link} from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux';
import { 
  updateCartQuantity, 
  removeFromCart, 
  clearCart 
} from '../redux/cartSlice'; // Assuming these action creators exist

// Helper function to format price
const formatPrice = (price) => (price || 0).toFixed(2);

// Helper to calculate total price
const calculateTotal = (items) => {
  return items.reduce((total, item) => total + (item.price * item.quantity), 0);
};

const Cart = () => {
  const dispatch = useDispatch();
  const { cartItems } = useSelector(state => state.cart);
  const [couponCode, setCouponCode] = useState('');
  
  const handleQuantityChange = (itemId, variant, newQuantity) => {
    if (newQuantity > 0) {
      dispatch(updateCartQuantity({ id: itemId, variant, quantity: newQuantity }));
    } else {
      dispatch(removeFromCart({ id: itemId, variant }));
    }
  };
  
  const handleRemoveItem = (itemId, variant) => {
    dispatch(removeFromCart({ id: itemId, variant }));
  };
  
  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      dispatch(clearCart());
    }
  };
  
  const handleApplyCoupon = () => {
    // This would typically call an API to validate the coupon
    alert(`Applying coupon: ${couponCode}`);
    // Then dispatch an action to apply discount if valid
  };
  
  if (!cartItems?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="text-6xl text-gray-300 mb-6">🛒</div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Your cart is empty</h2>
        <p className="text-gray-600 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <button className="bg-orange-500 hover:bg-orange-600 text-white py-3 px-8 rounded font-medium transition duration-200">
          Continue Shopping
        </button>
      </div>
    );
  }
  
  const subtotal = calculateTotal(cartItems);
  const shipping = subtotal > 50 ? 0 : 5.99;
  const total = subtotal + shipping;
  
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 font-sans">
      {/* Cart Header */}
      <div className="flex justify-between items-center pb-4 mb-6 border-b border-gray-200">
        <h1 className="text-2xl font-semibold text-gray-800">Shopping Cart ({cartItems.length} items)</h1>
        <button 
          className="text-red-500 text-sm hover:text-red-600 underline focus:outline-none"
          onClick={handleClearCart}
        >
          Clear Cart
        </button>
      </div>
      
      {/* Cart Items */}
      <div className="mb-8">
        {cartItems.map(item => (
          <div key={`${item.id}-${item.variant}`} className="flex py-6 border-b border-gray-200 relative">
            {/* Product Image */}
            <div className="w-24 h-24 flex-shrink-0 overflow-hidden rounded mr-4">
              <img 
                src={item.image} 
                alt={item.name} 
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Product Details */}
            <div className="flex-grow pr-8">
              <h3 className="text-base font-medium text-gray-800 mb-1">{item.name}</h3>
              {item.variant && <p className="text-sm text-gray-500 mb-2">Variant: {item.variant}</p>}
              <p className="text-orange-500 font-semibold mb-3">${formatPrice(item.price)}</p>
              
              {/* Quantity Controls */}
              <div className="flex items-center">
                <button 
                  className="w-8 h-8 flex items-center justify-center bg-gray-100 border border-gray-300 rounded hover:bg-gray-200"
                  onClick={() => handleQuantityChange(item.id, item.variant, item.quantity - 1)}
                >
                  -
                </button>
                <span className="mx-3 w-8 text-center">{item.quantity}</span>
                <button 
                  className="w-8 h-8 flex items-center justify-center bg-gray-100 border border-gray-300 rounded hover:bg-gray-200"
                  onClick={() => handleQuantityChange(item.id, item.variant, item.quantity + 1)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-4">
            {/* Subtotal */}
            <div className="w-20 text-right font-semibold text-orange-500">
              ${formatPrice(item.price * item.quantity)}
            </div>
            
            {/* Remove Button */}
            <button 
              className="absolute top-6 right-0 text-gray-400 hover:text-orange-600"
              onClick={() => handleRemoveItem(item.id, item.variant)}
            >
              ✕
            </button>
            </div>
            
            
          </div>
        ))}
      </div>
      
      {/* Cart Footer */}
      <div className="flex flex-col md:flex-row mt-8">
        {/* Coupon Section */}
        <div className="w-full md:w-1/2 md:pr-8 mb-6 md:mb-0">
          <div className="flex">
            <input
              type="text"
              placeholder="Enter coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="flex-grow px-4 py-3 border border-gray-300 rounded-l focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
            <button 
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 rounded-r font-medium transition duration-200"
              onClick={handleApplyCoupon}
            >
              Apply
            </button>
          </div>
        </div>
        
        {/* Order Summary */}
        <div className="w-full md:w-1/2 bg-gray-50 rounded-lg p-6">
          <div className="flex justify-between mb-4">
            <span className="text-gray-600">Subtotal</span>
            <span className="text-gray-800">${formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between mb-4">
            <span className="text-gray-600">Shipping</span>
            <span className="text-gray-800">{shipping === 0 ? 'Free' : `$${formatPrice(shipping)}`}</span>
          </div>
          
          {shipping > 0 && (
            <div className="bg-blue-50 text-blue-600 p-3 rounded text-sm text-center mb-4">
              Add ${formatPrice(50 - subtotal)} more to get FREE shipping!
            </div>
          )}
          
          <div className="flex justify-between pt-4 border-t border-gray-200 mt-2 mb-6">
            <span className="text-lg font-semibold text-gray-800">Total</span>
            <span className="text-lg font-semibold text-gray-800">${formatPrice(total)}</span>
          </div>
          
          <Link to="/checkout">
          <button className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 px-4 rounded font-semibold mb-4 transition duration-200">
            Proceed to Checkout
          </button>
          </Link>
          
          
          <div className="flex flex-col items-center mt-4">
            <span className="text-sm text-gray-500 mb-2">We Accept:</span>
            <div className="flex space-x-2">
              <span className="text-2xl">💳</span>
              <span className="text-2xl">💰</span>
              <span className="text-2xl">🏦</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Recommended Products */}
      <div className="mt-16">
        <h3 className="text-xl font-semibold text-gray-800 mb-6">You might also like</h3>
        <div className="flex overflow-x-auto space-x-4 pb-4">
          {/* This would be populated with product recommendations */}
          <div className="min-w-[180px] border border-gray-200 rounded-lg p-3 text-center">
            <div className="h-32 bg-gray-100 rounded mb-3"></div>
            <p className="text-gray-800 mb-1">Product Name</p>
            <p className="text-orange-500 font-medium">$19.99</p>
          </div>
          <div className="min-w-[180px] border border-gray-200 rounded-lg p-3 text-center">
            <div className="h-32 bg-gray-100 rounded mb-3"></div>
            <p className="text-gray-800 mb-1">Product Name</p>
            <p className="text-orange-500 font-medium">$24.99</p>
          </div>
          <div className="min-w-[180px] border border-gray-200 rounded-lg p-3 text-center">
            <div className="h-32 bg-gray-100 rounded mb-3"></div>
            <p className="text-gray-800 mb-1">Product Name</p>
            <p className="text-orange-500 font-medium">$29.99</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;