import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  const categories = [
    { value: "all", label: "All Products" },
    { value: "Windows", label: "Windows" },
    { value: "Doors", label: "Doors" },
    { value: "Conservatories", label: "Conservatories" },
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
    <div className="min-h-screen" data-testid="products-page">
      <Navbar />

      <section className="pt-24 pb-12 bg-slate-900 text-white" data-testid="products-header">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4" data-testid="products-page-title">
            Our Products
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl" data-testid="products-page-description">
            Explore our comprehensive range of premium UPVC windows, doors, and more.
          </p>
        </div>
      </section>

      <section className="py-12 bg-white border-b border-slate-200" data-testid="products-filters">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Button
                key={cat.value}
                data-testid={`category-filter-${cat.value}`}
                onClick={() => setSelectedCategory(cat.value)}
                variant={selectedCategory === cat.value ? "default" : "outline"}
                className={selectedCategory === cat.value ? "bg-orange-500 hover:bg-orange-600" : ""}
              >
                {cat.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-slate-50" data-testid="products-grid-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          {loading ? (
            <div className="text-center py-12" data-testid="products-loading">
              <p className="text-slate-600">Loading products...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12" data-testid="products-empty">
              <p className="text-slate-600">No products found in this category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {products.map((product) => (
                <Link key={product.id} to={`/products/${product.id}`} data-testid={`product-card-${product.id}`}>
                  <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-xl transition-shadow btn-hover h-full">
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6">
                      <div className="inline-block px-3 py-1 bg-orange-100 text-orange-600 text-xs font-semibold rounded-full mb-3">
                        {product.category}
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">{product.name}</h3>
                      <p className="text-slate-600 text-sm mb-4 line-clamp-3">{product.description}</p>
                      <p className="text-orange-500 font-semibold">{product.price_range}</p>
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
