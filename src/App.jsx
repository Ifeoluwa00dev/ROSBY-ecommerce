import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'; 
import Cart from './components/Cart';
import ProductList from './components/CategoryPage';
import Layouts from './Layouts/Layouts';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import ProductPage from './pages/ProductPage';
import ProtectedRoute from './components/ProtectedRoute';
import Profile from './pages/Profile';
import HottestItems from './pages/HottestItems';
import Rated from './pages/Rated';
import New from './pages/New';
import Login from './pages/Login';
import Signup from './pages/SignUp';
import CheckoutPage from './pages/Checkout';
import OrderConfirmation from './pages/Order';
import OrderHistory from './pages/OrderHistory';
import OrderPage from './pages/Order';
import SearchResults from './pages/SearchResults'


const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layouts/>}>
          <Route index element={<Home/>}/>
          <Route path="/product/:id" element={<ProductDetail/>}/>
          <Route path="/products/:category" element={<ProductPage/>}/>
          <Route path="/cart" element={<Cart/>}/>
          <Route path="/profile" element={<Profile />}
        />
        <Route path="/hottestitems" element={<HottestItems/>}/>
        <Route path="/rated" element={<Rated/>}/>
        <Route path="/new" element={<New/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/signup" element={<Signup/>}/>
        <Route path="/checkout" element={<CheckoutPage/>}/>
        <Route path="/confirmation/:orderId" element={<OrderConfirmation/>}/>
        <Route path="/orders" element={<OrderPage/>}/>
        <Route path="/search" element={<SearchResults/>} />
        </Route>
      
      </Routes>
    </Router>
  );
}

export default App;
