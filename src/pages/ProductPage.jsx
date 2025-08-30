import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase"; // Ensure Firebase is correctly set up
import ProductCard from "../components/ProductCard"; // Import the ProductCard component

const ProductPage = () => {
  const { category } = useParams(); // Get category from URL
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Function to convert URL format back to original category name
  const formatUrlToCategory = (urlCategory) => {
    // Convert dashes back to spaces and capitalize words
    return urlCategory
      .replace(/---/g, ' & ') // Replace triple dashes with ' & '
      .replace(/-/g, ' ')    // Replace single dashes with spaces
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  
  useEffect(() => {
    const fetchProducts = async () => {
      if (!category) return; // Prevent fetching if category is undefined
      setLoading(true);
      
      try {
        console.log("Category from URL:", category);
        
        // Convert URL-friendly format back to original category name
        const originalCategory = formatUrlToCategory(category);
        console.log("Searching for category:", originalCategory);
        
        // Query Firestore with the original category name
        const q = query(collection(db, "products"), where("category", "==", originalCategory));
        const querySnapshot = await getDocs(q);
        const productList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        
        console.log("Found products:", productList.length);
        setProducts(productList);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
      
      setLoading(false);
    };
    
    fetchProducts();
  }, [category]); // Runs when category changes
  
  // Safely convert category for display
  const displayCategory = category ? formatUrlToCategory(category) : "";
  
  return (
    <div className="max-w-7xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Products in {displayCategory}</h1>
      
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-500">Loading products...</p>
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <Link key={product.id} to={`/product/${product.id}`}>
<ProductCard
 key={product.id} product={product} />

            </Link>
            
          ))}
        </div>
      ) : (
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-500">No products found in this category. Please try another category.</p>
        </div>
      )}
    </div>
  );
};

export default ProductPage;