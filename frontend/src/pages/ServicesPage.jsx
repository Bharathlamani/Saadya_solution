import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CheckCircle } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API}/services`);
      setServices(response.data);
    } catch (error) {
      console.error("Error fetching services:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen" data-testid="services-page">
      <Navbar />

      <section className="pt-24 pb-12 bg-slate-900 text-white" data-testid="services-header">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4" data-testid="services-page-title">
            Our Services
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl" data-testid="services-page-description">
            Professional installation and comprehensive support for all your UPVC needs.
          </p>
        </div>
      </section>

      <section className="py-16 bg-slate-50" data-testid="services-list-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          {loading ? (
            <div className="text-center py-12" data-testid="services-loading">
              <p className="text-slate-600">Loading services...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {services.map((service, idx) => (
                <div key={service.id} className="bg-white p-8 rounded-lg shadow-sm hover:shadow-lg transition-shadow" data-testid={`service-card-${idx}`}>
                  <div className="text-5xl mb-4">{service.icon}</div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4" data-testid={`service-title-${idx}`}>
                    {service.title}
                  </h3>
                  <p className="text-slate-600 mb-6 leading-relaxed" data-testid={`service-description-${idx}`}>
                    {service.description}
                  </p>
                  {service.features && service.features.length > 0 && (
                    <ul className="space-y-3" data-testid={`service-features-${idx}`}>
                      {service.features.map((feature, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-3">
                          <CheckCircle size={18} className="text-orange-500 mt-0.5 flex-shrink-0" />
                          <span className="text-slate-700 text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-white" data-testid="services-cta-section">
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
          <div className="aspect-video overflow-hidden rounded-lg mb-8">
            <img
              src="https://images.unsplash.com/photo-1760963301666-582b92218a19?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjB0ZWFtJTIwYXJjaGl0ZWN0JTIwbWVldGluZyUyMHNpdGV8ZW58MHx8fHwxNzY4OTk3MjM2fDA&ixlib=rb-4.1.0&q=85"
              alt="Our team"
              className="w-full h-full object-cover"
            />
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
            Why Choose Glazing Hub?
          </h2>
          <p className="text-lg text-slate-600 mb-6 leading-relaxed">
            With over 20 years of experience, we deliver exceptional quality and customer service. Our team of certified installers ensures every project is completed to the highest standards.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="text-center">
              <div className="text-4xl font-extrabold text-orange-500 mb-2">20+</div>
              <p className="text-slate-600">Years Experience</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-extrabold text-orange-500 mb-2">5000+</div>
              <p className="text-slate-600">Happy Customers</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-extrabold text-orange-500 mb-2">100%</div>
              <p className="text-slate-600">Satisfaction Guarantee</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
