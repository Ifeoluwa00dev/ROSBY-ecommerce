import React from 'react';
import { useSelector } from 'react-redux';
import { ShoppingBag } from 'lucide-react';

const CartIndicator = () => {
  const { totalQuantity } = useSelector((state) => state.cart);
  
  return (
    <div className="relative">
      <ShoppingBag className="w-6 h-6" />
      {totalQuantity > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
          {totalQuantity}
        </span>
      )}
    </div>
  );
};

export default CartIndicator;