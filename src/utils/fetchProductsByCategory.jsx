import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase"; // Adjust this path if needed

const fetchProductsByCategory = async (category) => {
  try {
    const q = query(collection(db, "products"), where("category", "==", category));
    const querySnapshot = await getDocs(q);
    
    const productList = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return productList; // Return the filtered list of products
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
};

export default fetchProductsByCategory;
