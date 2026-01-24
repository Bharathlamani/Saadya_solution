import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Footer from "@/components/Footer";
import { CheckCircle, ArrowLeft } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`${API}/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Failed to load product details");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16 bg-gray-100" data-testid="product-detail-loading">
        <div className="pt-24 text-center">
          <p className="text-gray-700">Loading...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-16 bg-gray-100" data-testid="product-not-found">
        <div className="pt-24 text-center">
          <p className="text-gray-700">Product not found</p>
          <Link to="/products">
            <button className="mt-4 text-white px-6 py-2 font-bold border-0 cursor-pointer transition-all" style={{backgroundColor: '#17A2B8'}} onMouseEnter={(e) => e.target.style.opacity = '0.8'} onMouseLeave={(e) => e.target.style.opacity = '1'}>Back to Products</button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 bg-gray-100" data-testid="product-detail-page">

      <section className="pt-24 pb-16 bg-white border-b border-gray-300">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <Link to="/products" className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-8 font-bold" data-testid="back-to-products">
            <ArrowLeft size={20} className="mr-2" />
            Back to Products
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="border border-gray-300 overflow-hidden bg-gray-50" data-testid="product-image">
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <div className="inline-block px-3 py-1 bg-blue-100 text-blue-600 text-xs font-bold mb-4 border border-blue-200" data-testid="product-category">
                {product.category}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4" data-testid="product-name">
                {product.name}
              </h1>
              <p className="text-2xl text-blue-600 font-bold mb-6" data-testid="product-price">
                {product.price_range}
              </p>
              <p className="text-lg text-gray-700 leading-relaxed mb-8" data-testid="product-description">
                {product.description}
              </p>

              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Key Features</h3>
                <ul className="space-y-3" data-testid="product-features">
                  {product.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3" data-testid={`product-feature-${idx}`}>
                      <CheckCircle size={20} className="text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {product.specifications && Object.keys(product.specifications).length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Specifications</h3>
                  <div className="bg-gray-50 p-6 border border-gray-300" data-testid="product-specifications">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-2 border-b border-gray-200 last:border-0">
                        <span className="font-bold text-gray-900">{key}</span>
                        <span className="text-gray-700">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Link to="/contact">
                <button data-testid="request-quote-button" className="text-white px-8 py-3 text-base font-bold w-full md:w-auto border-0 cursor-pointer transition-all" style={{backgroundColor: '#17A2B8'}} onMouseEnter={(e) => e.target.style.opacity = '0.8'} onMouseLeave={(e) => e.target.style.opacity = '1'}>
                  Request a Quote
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
