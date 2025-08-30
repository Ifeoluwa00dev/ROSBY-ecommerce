import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  cartItems: [],
  totalAmount: 0,
  totalQuantity: 0
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const newItem = action.payload;
      // Check if item already exists in cart
      const existingItemIndex = state.cartItems.findIndex(
        item => item.id === newItem.id && 
                (newItem.variant === null || item.variant === newItem.variant)
      );
      
      if (existingItemIndex !== -1) {
        // Create a new array instead of direct mutation
        state.cartItems = state.cartItems.map((item, index) => 
          index === existingItemIndex 
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      } else {
        // Add new item by creating new array
        state.cartItems = [...state.cartItems, newItem];
      }
      
      // Recalculate totals
      calculateTotals(state);
    },
    removeFromCart: (state, action) => {
      const { id, variant } = action.payload;
      state.cartItems = state.cartItems.filter(item => 
        !(item.id === id && (variant === null || item.variant === variant))
      );
      calculateTotals(state);
    },
    updateCartQuantity: (state, action) => {
      const { id, quantity, variant } = action.payload;
      const itemToUpdate = state.cartItems.find(item => 
        item.id === id && (variant === null || item.variant === variant)
      );
      
      if (itemToUpdate) {
        itemToUpdate.quantity = quantity;
      }
      
      calculateTotals(state);
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.totalAmount = 0;
      state.totalQuantity = 0;
    }
  }
});

// Helper function to calculate cart totals
const calculateTotals = (state) => {
  state.totalQuantity = state.cartItems.reduce((total, item) => total + item.quantity, 0);
  state.totalAmount = state.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
};

export const { addToCart, removeFromCart, updateCartQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;