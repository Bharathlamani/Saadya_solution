import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Award, Clock, CheckCircle } from "lucide-react";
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
    <div className="min-h-screen" data-testid="home-page">
      <Navbar />

      <section className="relative pt-24 pb-20 md:pt-32 md:pb-32" data-testid="hero-section">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1763222208594-58426d30d3c4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBmcm9udCUyMGRvb3IlMjBob3VzZSUyMGV4dGVyaW9yJTIwYXJjaGl0ZWN0dXJlfGVufDB8fHx8MTc2ODk5NzIzMHww&ixlib=rb-4.1.0&q=85"
            alt="Modern home exterior"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-slate-900/70 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
          <div className="max-w-3xl">
            <p className="text-orange-500 font-semibold text-sm uppercase tracking-wider mb-4" data-testid="hero-overline">
              Premium UPVC Solutions
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white tracking-tight leading-none mb-6" data-testid="hero-title">
              Transform Your Home with Quality Windows & Doors
            </h1>
            <p className="text-lg text-slate-200 leading-relaxed mb-8 max-w-2xl" data-testid="hero-description">
              Energy-efficient UPVC windows and doors with A+ ratings, 10-year guarantee, and expert installation. Enhance your home's comfort and value.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/contact">
                <Button data-testid="hero-cta-primary" className="btn-hover bg-orange-500 hover:bg-orange-600 text-white px-8 py-6 text-base rounded-full">
                  Get Free Quote <ArrowRight className="ml-2" size={20} />
                </Button>
              </Link>
              <Link to="/products">
                <Button data-testid="hero-cta-secondary" variant="outline" className="btn-hover border-white text-white hover:bg-white hover:text-slate-900 px-8 py-6 text-base rounded-full">
                  View Products
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: Shield, title: "10 Year Guarantee", desc: "Full warranty coverage" },
              { icon: Award, title: "A+ Energy Rated", desc: "Maximum efficiency" },
              { icon: Clock, title: "Quick Installation", desc: "Professional service" },
              { icon: CheckCircle, title: "Quality Assured", desc: "Premium materials" },
            ].map((feature, idx) => (
              <div key={idx} className="text-center" data-testid={`feature-${idx}`}>
                <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
                  <feature.icon className="text-orange-500" size={32} />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-slate-50" data-testid="products-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-12">
            <p className="text-orange-500 font-semibold text-sm uppercase tracking-wider mb-2">Our Products</p>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight" data-testid="products-section-title">
              Featured Solutions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProducts.map((product) => (
              <Link key={product.id} to={`/products/${product.id}`} data-testid={`featured-product-${product.id}`}>
                <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-xl transition-shadow btn-hover">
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
                    <p className="text-slate-600 text-sm mb-4 line-clamp-2">{product.description}</p>
                    <p className="text-orange-500 font-semibold">{product.price_range}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/products">
              <Button data-testid="view-all-products-button" className="btn-hover bg-slate-900 hover:bg-slate-800 text-white px-8 py-6 text-base rounded-full">
                View All Products <ArrowRight className="ml-2" size={20} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white" data-testid="services-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-12">
            <p className="text-orange-500 font-semibold text-sm uppercase tracking-wider mb-2">What We Do</p>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight" data-testid="services-section-title">
              Our Services
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((service, idx) => (
              <div key={service.id} className="p-8 border border-slate-200 rounded-lg hover:shadow-lg transition-shadow" data-testid={`service-${idx}`}>
                <div className="text-4xl mb-4">{service.icon}</div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">{service.title}</h3>
                <p className="text-slate-600 mb-4">{service.description}</p>
                {service.features && service.features.length > 0 && (
                  <ul className="space-y-2">
                    {service.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2 text-sm text-slate-600">
                        <CheckCircle size={16} className="text-orange-500 mt-0.5 flex-shrink-0" />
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

      <section className="py-20 bg-slate-900 text-white" data-testid="cta-section">
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6" data-testid="cta-title">
            Ready to Transform Your Home?
          </h2>
          <p className="text-lg text-slate-300 mb-8 leading-relaxed" data-testid="cta-description">
            Get a free, no-obligation quote today. Our experts will help you find the perfect solution for your property.
          </p>
          <Link to="/contact">
            <Button data-testid="cta-button" className="btn-hover bg-orange-500 hover:bg-orange-600 text-white px-10 py-6 text-lg rounded-full">
              Get Your Free Quote <ArrowRight className="ml-2" size={24} />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
