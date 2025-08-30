import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [user, setUser] = useState(null);
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState(3.99);
  const [total, setTotal] = useState(0);
  
  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    saveAddress: false,
    paymentMethod: 'creditCard'
  });

  useEffect(() => {
    // Check authentication
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      if (!currentUser) {
        navigate('/login');
        return;
      }
      
      setUser(currentUser);
      fetchUserData(currentUser.uid);
      fetchCartItems(currentUser.uid);
    });
    
    return () => unsubscribe();
  }, [navigate]);

  // Fetch user data (including saved address if available)
  const fetchUserData = async (userId) => {
    try {
      const userDoc = await getDoc(doc(db, "users", userId));
      if (userDoc.exists() && userDoc.data().address) {
        const addressData = userDoc.data().address;
        setFormData(prev => ({
          ...prev,
          fullName: addressData.fullName || prev.fullName,
          phone: addressData.phone || prev.phone,
          email: userDoc.data().email || prev.email,
          address: addressData.address || prev.address,
          city: addressData.city || prev.city,
          state: addressData.state || prev.state,
          zipCode: addressData.zipCode || prev.zipCode
        }));
      } else if (userDoc.exists()) {
        setFormData(prev => ({
          ...prev,
          email: userDoc.data().email || prev.email,
        }));
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  // Fetch cart items
  const fetchCartItems = async (userId) => {
    try {
      const cartRef = collection(db, "users", userId, "cart");
      const cartSnap = await getDoc(doc(db, "users", userId, "cartInfo", "summary"));
      
      // Get cart items from local storage as fallback
      let items = JSON.parse(localStorage.getItem('cartItems') || '[]');
      
      if (cartSnap.exists()) {
        // Use Firestore data if available
        const cartItemsRef = collection(db, "users", userId, "cart");
        const cartItemsSnap = await getDocs(cartItemsRef);
        
        items = [];
        cartItemsSnap.forEach((doc) => {
          items.push({
            id: doc.id,
            ...doc.data()
          });
        });
      }
      
      setCartItems(items);
      
      // Calculate totals
      const itemsSubtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      setSubtotal(itemsSubtotal);
      setTotal(itemsSubtotal + shipping);
      
      setLoading(false);
    } catch (error) {
      console.error("Error fetching cart:", error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    
    setProcessing(true);
    
    try {
      // Save address to user profile if requested
      if (formData.saveAddress) {
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, {
          address: {
            fullName: formData.fullName,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode
          }
        });
      }
      
      // Generate order number
      const orderNumber = `ORDER-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000)}`;
      
      // Create order in Firestore
      const orderData = {
        userId: user.uid,
        orderNumber,
        customerName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        shippingAddress: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode
        },
        items: cartItems.map(item => ({
          productId: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image
        })),
        subtotal,
        shipping,
        total,
        paymentMethod: formData.paymentMethod,
        status: "Processing",
        createdAt: serverTimestamp()
      };
      
      const orderRef = await addDoc(collection(db, "orders"), orderData);
      
      // Update user's order count
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        orderCount: increment(1)
      });
      
      // Clear cart
      // This is simplified - in production you'd need to delete all items in the cart subcollection
      if (localStorage.getItem('cartItems')) {
        localStorage.removeItem('cartItems');
      }
      
      // Navigate to order confirmation page
      navigate(`/order-confirmation/${orderRef.id}`);
      
    } catch (error) {
      console.error("Error processing order:", error);
      alert("There was a problem processing your order. Please try again.");
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading checkout...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-red-600 text-white p-4 flex items-center justify-between">
        <div className="flex items-center">
          <button className="mr-4" onClick={() => navigate(-1)}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold">Checkout</h1>
        </div>
      </header>

      <div className="flex-1 p-4 md:max-w-4xl md:mx-auto w-full">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Shipping Address */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h2 className="text-lg font-bold mb-4">Shipping Address</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                />
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="saveAddress"
                  name="saveAddress"
                  checked={formData.saveAddress}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                />
                <label htmlFor="saveAddress" className="ml-2 block text-sm text-gray-700">
                  Save this address for future orders
                </label>
              </div>
            </div>
          </div>
          
          {/* Payment Method */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h2 className="text-lg font-bold mb-4">Payment Method</h2>
            
            <div className="space-y-4">
              <div className="flex items-center p-3 border rounded-md">
                <input
                  type="radio"
                  id="creditCard"
                  name="paymentMethod"
                  value="creditCard"
                  checked={formData.paymentMethod === 'creditCard'}
                  onChange={handleInputChange}
                  className="h-5 w-5 text-red-600 focus:ring-red-500 border-gray-300"
                />
                <label htmlFor="creditCard" className="ml-3 block text-sm font-medium text-gray-700">
                  Credit/Debit Card
                </label>
                <div className="ml-auto flex space-x-2">
                  <div className="w-10 h-6 bg-blue-500 rounded"></div>
                  <div className="w-10 h-6 bg-red-500 rounded"></div>
                  <div className="w-10 h-6 bg-yellow-500 rounded"></div>
                </div>
              </div>
              
              <div className="flex items-center p-3 border rounded-md">
                <input
                  type="radio"
                  id="paypal"
                  name="paymentMethod"
                  value="paypal"
                  checked={formData.paymentMethod === 'paypal'}
                  onChange={handleInputChange}
                  className="h-5 w-5 text-red-600 focus:ring-red-500 border-gray-300"
                />
                <label htmlFor="paypal" className="ml-3 block text-sm font-medium text-gray-700">
                  PayPal
                </label>
                <div className="ml-auto">
                  <div className="w-16 h-6 bg-blue-700 rounded"></div>
                </div>
              </div>
            </div>
            
            {/* In a real app, you would add credit card fields here when creditCard is selected */}
          </div>
          
          {/* Order Summary */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h2 className="text-lg font-bold mb-4">Order Summary</h2>
            
            <div className="divide-y divide-gray-200">
              {cartItems.length > 0 ? (
                cartItems.map((item) => (
                  <div key={item.id} className="py-3 flex space-x-3">
                    <div className="flex-shrink-0 w-16 h-16 bg-gray-100 rounded overflow-hidden">
                      <img 
                        src={item.image || "/api/placeholder/80/80"} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-gray-500">Quantity: {item.quantity}</p>
                      <p className="text-sm font-bold mt-1">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-4 text-center text-gray-500">
                  Your cart is empty
                </div>
              )}
            </div>
            
            <div className="border-t border-gray-200 mt-4 pt-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span>${shipping.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          
          {/* Submit Button */}
          <button
            type="submit"
            disabled={processing || cartItems.length === 0}
            className={`w-full py-3 px-4 rounded-md font-medium text-white
              ${processing || cartItems.length === 0 ? 'bg-gray-400' : 'bg-red-600 hover:bg-red-700'}`}
          >
            {processing ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              `Place Order - $${total.toFixed(2)}`
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;