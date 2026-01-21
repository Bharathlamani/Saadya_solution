import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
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
      <div className="min-h-screen" data-testid="product-detail-loading">
        <Navbar />
        <div className="pt-24 text-center">
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen" data-testid="product-not-found">
        <Navbar />
        <div className="pt-24 text-center">
          <p className="text-slate-600">Product not found</p>
          <Link to="/products">
            <Button className="mt-4">Back to Products</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="product-detail-page">
      <Navbar />

      <section className="pt-24 pb-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <Link to="/products" className="inline-flex items-center text-slate-600 hover:text-slate-900 mb-8" data-testid="back-to-products">
            <ArrowLeft size={20} className="mr-2" />
            Back to Products
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="aspect-square overflow-hidden rounded-lg" data-testid="product-image">
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <div className="inline-block px-3 py-1 bg-orange-100 text-orange-600 text-xs font-semibold rounded-full mb-4" data-testid="product-category">
                {product.category}
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4" data-testid="product-name">
                {product.name}
              </h1>
              <p className="text-2xl text-orange-500 font-semibold mb-6" data-testid="product-price">
                {product.price_range}
              </p>
              <p className="text-lg text-slate-600 leading-relaxed mb-8" data-testid="product-description">
                {product.description}
              </p>

              <div className="mb-8">
                <h3 className="text-xl font-bold text-slate-900 mb-4">Key Features</h3>
                <ul className="space-y-3" data-testid="product-features">
                  {product.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3" data-testid={`product-feature-${idx}`}>
                      <CheckCircle size={20} className="text-orange-500 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {product.specifications && Object.keys(product.specifications).length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-slate-900 mb-4">Specifications</h3>
                  <div className="bg-white p-6 rounded-lg border border-slate-200" data-testid="product-specifications">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                        <span className="font-medium text-slate-700">{key}</span>
                        <span className="text-slate-600">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Link to="/contact">
                <Button data-testid="request-quote-button" className="btn-hover bg-orange-500 hover:bg-orange-600 text-white px-8 py-6 text-lg rounded-full w-full md:w-auto">
                  Request a Quote
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
