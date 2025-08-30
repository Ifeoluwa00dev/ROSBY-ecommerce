import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import ProductCard from '../components/ProductCard'; // Import your ProductCard component

const HottestItems = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchHottestItems = async () => {
            try {
                setLoading(true);
                // Query products where isHottest is true
                const q = query(collection(db, "products"), where("isHottest", "==", true));
                const querySnapshot = await getDocs(q);
                
                const hottestProducts = querySnapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                
                setProducts(hottestProducts);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching products:", error);
                setError("Failed to load hottest items. Please try again later.");
                setLoading(false);
            }
        };
        fetchHottestItems();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-8 text-red-500">
                <p>{error}</p>
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="text-center py-8 text-gray-500">
                <p>No trending items available at the moment.</p>
            </div>
        );
    }

    return (
        <section className="py-12 bg-gray-50">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl font-bold mb-8 text-center">Hottest Items</h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <Link key={product.id} to={`/product/${product.id}`}>
                        <ProductCard
                         key={product.id} product={product} />
                        
                                    </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default HottestItems;