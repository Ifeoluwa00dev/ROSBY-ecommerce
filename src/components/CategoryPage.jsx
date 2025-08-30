import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase"; // Ensure Firebase is correctly set up

const ProductPage = () => {
  const { category } = useParams(); // Get category from URL
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!category) return; // Prevent fetching if category is undefined

      setLoading(true);
      try {
        const q = query(collection(db, "products"), where("category", "==", category));
        const querySnapshot = await getDocs(q);

        const productList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setProducts(productList);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
      setLoading(false);
    };

    fetchProducts();
  }, [category]); // Runs when category changes

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Products in {category}</h1>

      {loading ? (
        <p>Loading products...</p>
      ) : products.length > 0 ? (
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {products.map((product) => (
            <li key={product.id} className="border p-3 rounded-lg shadow">
              <h2 className="font-semibold">{product.name}</h2>
              <p>Price: ${product.price}</p>
              <p>{product.description}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>No products found.</p>
      )}
    </div>
  );
};

export default ProductPage;
