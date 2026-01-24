import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  const categories = [
    { value: "all", label: "All Products" },
    { value: "Windows", label: "Windows" },
    { value: "Other", label: "Other" },
  ];

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const url = selectedCategory === "all" 
        ? `${API}/products` 
        : `${API}/products?category=${selectedCategory}`;
      const response = await axios.get(url);
      setProducts(response.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100" data-testid="products-page">
      <section className="pt-16 pb-8 text-white border-b border-gray-400" style={{backgroundColor: '#17A2B8'}} data-testid="products-header">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-3" data-testid="products-page-title">
            Our Products
          </h1>
          <p className="text-base text-blue-100 max-w-2xl" data-testid="products-page-description">
            Explore our comprehensive range of premium UPVC windows, doors, and more.
          </p>
        </div>
      </section>

      <section className="py-8 bg-white border-b border-gray-300" data-testid="products-filters">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <button
                key={cat.value}
                data-testid={`category-filter-${cat.value}`}
                onClick={() => setSelectedCategory(cat.value)}
                className={selectedCategory === cat.value 
                  ? "text-white border-0 px-4 py-2 font-bold cursor-pointer transition-all" 
                  : "bg-white border border-gray-300 text-gray-900 hover:bg-gray-50 px-4 py-2 font-bold cursor-pointer transition-all"}
                style={selectedCategory === cat.value ? {backgroundColor: '#17A2B8'} : {}}
                onMouseEnter={(e) => selectedCategory === cat.value && (e.target.style.opacity = '0.8')}
                onMouseLeave={(e) => selectedCategory === cat.value && (e.target.style.opacity = '1')}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-gray-50" data-testid="products-grid-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          {loading && (
            <div className="text-center py-12" data-testid="products-loading">
              <p className="text-gray-700">Loading products...</p>
            </div>
          )}
          {!loading && products.length === 0 && (
            <div className="text-center py-12" data-testid="products-empty">
              <p className="text-gray-700">No products found in this category.</p>
            </div>
          )}
          {!loading && products.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {products.map((product) => (
                <Link key={product.id} to={`/products/${product.id}`} data-testid={`product-card-${product.id}`}>
                  <div className="bg-white border border-gray-300 hover:shadow-lg transition-shadow overflow-hidden h-full">
                    <div className="aspect-video overflow-hidden bg-gray-200">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6">
                      <div className="inline-block px-3 py-1 bg-blue-100 text-blue-600 text-xs font-bold mb-3">
                        {product.category}
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{product.name}</h3>
                      <p className="text-gray-700 text-sm mb-4 line-clamp-3">{product.description}</p>
                      <p className="text-blue-600 font-bold">{product.price_range}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
