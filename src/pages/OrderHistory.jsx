// pages/OrderHistory.js
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Link, useNavigate } from 'react-router-dom';

const OrderHistory = () => {
  const user = useSelector(state => state.user);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user exists and has uid before fetching orders
    const fetchOrders = async () => {
      // If user is not logged in, redirect to login
      if (!user || !user.uid) {
        navigate('/login');
        return;
      }
      
      try {
        const ordersRef = collection(db, "orders");
        const q = query(
          ordersRef, 
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        );
        
        const querySnapshot = await getDocs(q);
        const ordersList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setOrders(ordersList);
      } catch (error) {
        console.error("Error fetching orders: ", error);
      } finally {
        setLoading(false);
      }
    };
    
    // Only run the fetch if we have user data
    if (user && user.uid) {
      fetchOrders();
    } else {
      setLoading(false); // Stop loading if there's no user
    }
  }, [user, navigate]);

  // If still loading, show loading state
  if (loading) {
    return <div className="container mx-auto p-4 text-center">Loading orders...</div>;
  }

  // If no user, show login prompt
  if (!user || !user.uid) {
    return (
      <div className="container mx-auto p-4 text-center">
        <p className="mb-4">Please log in to view your order history.</p>
        <Link to="/login" className="text-blue-600 hover:underline">Login</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Order History</h1>
      
      {orders.length === 0 ? (
        <div className="text-center py-8">
          <p className="mb-4">You haven't placed any orders yet.</p>
          <Link to="/products" className="text-blue-600 hover:underline">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white p-4 rounded shadow">
              <div className="flex justify-between items-center mb-2">
                <h2 className="font-semibold">Order #{order.id.substring(0, 8)}</h2>
                <span className="text-sm text-gray-600">
                  {order.createdAt ? new Date(order.createdAt.toDate()).toLocaleDateString() : 'Processing'}
                </span>
              </div>
              
              <div className="mb-2">
                <span className="inline-block px-2 py-1 text-xs rounded bg-blue-100 text-blue-800 capitalize">
                  {order.status}
                </span>
              </div>
              
              <div className="border-t pt-2">
                <p className="text-sm text-gray-700">
                  {order.items.length} {order.items.length === 1 ? 'item' : 'items'} · 
                  Total: ${order.total.toFixed(2)}
                </p>
                <Link 
                  to={`/confirmation/${order.id}`}
                  className="text-sm text-blue-600 hover:underline"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;