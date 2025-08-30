import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice"; // Ensure the filename matches exactly

const store = configureStore({
  reducer: {
    cart: cartReducer, // Add reducers here
  },
});

export default store;
