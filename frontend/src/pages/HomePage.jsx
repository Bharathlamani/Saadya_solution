import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import ImageCarousel from "@/components/ImageCarousel";
import { ArrowRight, Shield, Clock, CheckCircle, Zap, Users } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [services, setServices] = useState([]);

  useEffect(() => {
    fetchFeaturedProducts();
    fetchServices();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const response = await axios.get(`${API}/products?featured=true`);
      setFeaturedProducts(response.data.slice(0, 3));
    } catch (error) {
      console.error("Error fetching featured products:", error);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API}/services`);
      setServices(response.data.slice(0, 4));
    } catch (error) {
      console.error("Error fetching services:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100" data-testid="home-page">
      {/* Image Carousel Hero */}
      <section className="pt-0 bg-white" data-testid="hero-section">
        <ImageCarousel />
      </section>

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-300 py-3">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <Link to="/" className="text-blue-600 hover:text-blue-700 font-medium">HOME</Link>
            <span className="text-gray-400">/</span>
            <span className="text-blue-600">UPVC WINDOWS AND DOORS</span>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section className="py-16 bg-white border-b border-gray-300" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { icon: Shield, title: "10 Year Guarantee", desc: "Full warranty coverage" },
              { icon: Zap, title: "Energy Efficient", desc: "A+ Rated Windows" },
              { icon: Clock, title: "Quick Installation", desc: "Professional service" },
              { icon: Users, title: "Expert Support", desc: "Dedicated support team" },
            ].map((feature) => (
              <div key={feature.title} className="text-center p-6 border border-gray-300 bg-white hover:shadow-md transition-shadow group" data-testid={`feature-${feature.title}`}>
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 mb-4 group-hover:bg-blue-50 transition-colors">
                  <feature.icon className="text-blue-600" size={32} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-700">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-20 bg-gray-50 border-b border-gray-300" data-testid="products-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-12">
            <p className="text-blue-600 font-bold text-xs uppercase tracking-wider mb-2">Featured Products</p>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900" data-testid="products-section-title">
              Premium UPVC Solutions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <Link key={product.id} to={`/products/${product.id}`} data-testid={`featured-product-${product.id}`}>
                <div className="bg-white border border-gray-300 hover:shadow-lg transition-shadow overflow-hidden">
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
                    <p className="text-gray-700 text-sm mb-4 line-clamp-2">{product.description}</p>
                    <p className="text-blue-600 font-bold text-lg">{product.price_range}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/products">
              <button data-testid="view-all-products-button" className="text-white px-8 py-3 text-base font-bold transition-all border-0 cursor-pointer flex items-center justify-center gap-2 mx-auto" style={{backgroundColor: '#17A2B8'}} onMouseEnter={(e) => e.target.style.opacity = '0.8'} onMouseLeave={(e) => e.target.style.opacity = '1'}>
                View All Products <ArrowRight size={20} />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-white border-b border-gray-300" data-testid="services-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-12">
            <p className="text-blue-600 font-bold text-xs uppercase tracking-wider mb-2">Our Services</p>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900" data-testid="services-section-title">
              What We Offer
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((service, idx) => (
              <div key={service.id} className="p-6 border border-gray-300 bg-white hover:shadow-md transition-shadow group" data-testid={`service-${idx}`}>
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{service.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{service.title}</h3>
                <p className="text-gray-700 mb-4">{service.description}</p>
                {service.features && service.features.length > 0 && (
                  <ul className="space-y-2">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 text-white border-b border-gray-400" style={{backgroundColor: '#17A2B8'}} data-testid="cta-section">
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="cta-title">
            Ready to Transform Your Home?
          </h2>
          <p className="text-base text-blue-100 mb-8 leading-relaxed" data-testid="cta-description">
            Get a free, no-obligation quote today. Our experts will help you find the perfect UPVC solution for your property.
          </p>
          <Link to="/contact">
            <button data-testid="cta-button" className="bg-white text-blue-600 px-8 py-3 text-base font-bold transition-colors border-0 cursor-pointer hover:bg-gray-100">
              Get Your Free Quote <ArrowRight className="ml-2 inline" size={20} />
            </button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
