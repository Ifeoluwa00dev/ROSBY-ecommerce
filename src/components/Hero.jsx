import React, { useState, useEffect } from 'react';
import { Search, ShoppingBag, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase'; // Adjust path to your Firebase config

const Hero = () => {
  // State for dynamic data from Firebase
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [flashDeals, setFlashDeals] = useState([]);

  // State for current banner
  const [currentBanner, setCurrentBanner] = useState(0);

  // Fetch data from Firebase on component mount
  useEffect(() => {
    const fetchFirebaseData = async () => {
      try {
        // Fetch Banners
        const bannersCollection = collection(db, 'banners');
        const bannersSnapshot = await getDocs(bannersCollection);
        const bannersList = bannersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setBanners(bannersList);

        // Fetch Categories
        const categoriesCollection = collection(db, 'categories');
        const categoriesSnapshot = await getDocs(categoriesCollection);
        const categoriesList = categoriesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setCategories(categoriesList);

        // Fetch Flash Deals
        const q =query(collection(db, "products"), where("isFlashDeal", "==", true)) ;
        const querySnapshot = await getDocs(q);
        const dealsData = querySnapshot.docs.map(doc => 
          doc.data()
        );
        setFlashDeals(dealsData);
      } catch (error) {
        console.error("Error fetching data from Firebase:", error);
        // Optional: Set some default data or show an error message
      }
    };

    fetchFirebaseData();
  }, []);

  // Auto rotation effect for banners
  useEffect(() => {
    if (banners.length > 0) {
      const interval = setInterval(() => {
        setCurrentBanner((prev) => (prev + 1) % banners.length);
      }, 5000); // Change banner every 5 seconds

      return () => clearInterval(interval);
    }
  }, [banners]);

  // Handler for manual navigation
  const goToBanner = (index) => {
    setCurrentBanner(index);
  };

  // Render function remains mostly the same, just use state variables
  return (
    <div className="bg-orange-500">
      {/* Top banner */}
      <div className="container mx-auto px-4 py-2 text-white text-center text-sm">
        New users get 90% off with code NEW90
      </div>

      {/* Hero main section */}
      <div className="container mx-auto px-4 py-6">
        {/* Search bar */}
        <div className="relative max-w-3xl mx-auto mb-8">
          <input
            type="text"
            placeholder="Search for anything..."
            className="w-full py-3 px-4 pr-12 rounded-full border-0 shadow-lg focus:ring-2 focus:ring-orange-300 outline-none"
          />
          <button className="absolute right-3 top-1/2 transform -translate-y-1/2 text-orange-500">
            <Search size={20} />
          </button>
        </div>

        {/* Main content area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Animated Main banner */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-lg overflow-hidden relative">
            {/* Banner images with transition */}
            {banners.map((banner, index) => (
              <div 
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentBanner ? 'opacity-100' : 'opacity-0'}`}
              >
                <img 
                  src={banner.image} 
                  alt={banner.title} 
                  className="w-full h-64 lg:h-full object-cover"
                />
              </div>
            ))}

            {/* Banner content */}
            <div className="absolute top-0 left-0 p-6 z-20 text-white w-full h-full flex flex-col justify-center">
              {banners.map((banner, index) => (
                <div 
                  key={banner.id}
                  className={`transition-opacity duration-1000 ease-in-out ${index === currentBanner ? 'opacity-100' : 'opacity-0 absolute'}`}
                >
                  <h1 className="text-3xl lg:text-5xl font-bold mb-2">{banner.title}</h1>
                  <p className="text-xl lg:text-2xl mb-6">{banner.subtitle}</p>
                  <button className="bg-white text-orange-600 px-6 py-2 rounded-full font-bold hover:bg-orange-100 transition">
                    {banner.buttonText}
                  </button>
                </div>
              ))}
            </div>

            {/* Navigation controls (same as before) */}
            {banners.length > 1 && (
              <>
                <button 
                  onClick={() => setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length)}
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 z-30 bg-white/30 rounded-full p-1 hover:bg-white/50 transition"
                >
                  <ChevronLeft size={24} className="text-white" />
                </button>
                <button 
                  onClick={() => setCurrentBanner((prev) => (prev + 1) % banners.length)}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 z-30 bg-white/30 rounded-full p-1 hover:bg-white/50 transition"
                >
                  <ChevronRight size={24} className="text-white" />
                </button>
              </>
            )}

            {/* Indicator dots */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-30 flex space-x-2">
              {banners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToBanner(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentBanner ? 'bg-white' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Flash deals section */}
          <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold flex items-center">
                <ShoppingBag size={18} className="text-orange-500 mr-2" />
                Flash Deals
              </h2>
              <div className="flex items-center text-sm text-orange-500">
                View all <ArrowRight size={14} className="ml-1" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {flashDeals.map((item, index) => (
                <div key={item.id || index} className="bg-gray-50 rounded-lg p-2 hover:shadow-md transition">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full aspect-square object-cover"
                  />
                  <h3 className="text-xs font-medium truncate">{item.name}</h3>
                  <div className="flex items-baseline mt-1">
                    <span className="text-orange-600 font-bold">${item.price}</span>
                    <span className="text-gray-400 text-xs line-through ml-2">${item.oldPrice}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Categories section */}
       
      </div>
    </div>
  );
};

export default Hero;