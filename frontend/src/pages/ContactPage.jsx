import { useState } from "react";
import Footer from "@/components/Footer";
import { Mail, Phone, MapPin } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    property_type: "",
    project_timeline: "",
    budget_range: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/inquiries`, formData);
      toast.success("Thank you! We'll contact you soon.");
      setFormData({
        name: "",
        email: "",
        phone: "",
        property_type: "",
        project_timeline: "",
        budget_range: "",
        message: "",
      });
    } catch (error) {
      console.error("Error submitting inquiry:", error);
      toast.error("Failed to submit. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100" data-testid="contact-page">
      <section className="pt-16 pb-8 text-white border-b border-gray-400" style={{backgroundColor: '#17A2B8'}} data-testid="contact-header">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-3" data-testid="contact-page-title">
            Get In Touch
          </h1>
          <p className="text-base text-blue-100 max-w-2xl" data-testid="contact-page-description">
            Ready to transform your property? Get a free quote or schedule a consultation.
          </p>
        </div>
      </section>

      <section className="py-12 bg-gray-50" data-testid="contact-form-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Send Us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-4" data-testid="contact-form">
                <div>
                  <label className="text-gray-900 font-bold block mb-1">Full Name *</label>
                  <input
                    name="name"
                    data-testid="contact-input-name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-400 p-2 text-gray-900 bg-white"
                  />
                </div>

                <div>
                  <label className="text-gray-900 font-bold block mb-1">Email Address *</label>
                  <input
                    name="email"
                    type="email"
                    data-testid="contact-input-email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-400 p-2 text-gray-900 bg-white"
                  />
                </div>

                <div>
                  <label className="text-gray-900 font-bold block mb-1">Phone Number *</label>
                  <input
                    name="phone"
                    data-testid="contact-input-phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-400 p-2 text-gray-900 bg-white"
                  />
                </div>

                <div>
                  <label className="text-gray-900 font-bold block mb-1">Property Type</label>
                  <select 
                    onChange={(e) => handleSelectChange("property_type", e.target.value)} 
                    value={formData.property_type}
                    className="w-full border border-gray-400 p-2 bg-white text-gray-900"
                  >
                    <option value="">Select property type</option>
                    <option value="Residential House">Residential House</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Commercial">Commercial</option>
                    <option value="New Build">New Build</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-900 font-bold block mb-1">Project Timeline</label>
                  <select 
                    onChange={(e) => handleSelectChange("project_timeline", e.target.value)} 
                    value={formData.project_timeline}
                    className="w-full border border-gray-400 p-2 bg-white text-gray-900"
                    data-testid="contact-select-timeline"
                  >
                    <option value="">When do you need this?</option>
                    <option value="Urgent (1-2 weeks)">Urgent (1-2 weeks)</option>
                    <option value="1-3 months">1-3 months</option>
                    <option value="3-6 months">3-6 months</option>
                    <option value="Just exploring">Just exploring</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-900 font-bold block mb-1">Budget Range</label>
                  <select 
                    onChange={(e) => handleSelectChange("budget_range", e.target.value)} 
                    value={formData.budget_range}
                    className="w-full border border-gray-400 p-2 bg-white text-gray-900"
                  >
                    <option value="">Your budget range</option>
                    <option value="Under £5,000">Under £5,000</option>
                    <option value="£5,000 - £10,000">£5,000 - £10,000</option>
                    <option value="£10,000 - £20,000">£10,000 - £20,000</option>
                    <option value="Over £20,000">Over £20,000</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-900 font-bold block mb-1">Message *</label>
                  <textarea
                    name="message"
                    data-testid="contact-textarea-message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={4}
                    className="w-full border border-gray-400 p-2 text-gray-900 bg-white"
                    placeholder="Tell us about your project..."
                  />
                </div>

                <button
                  type="submit"
                  data-testid="contact-submit-button"
                  disabled={loading}
                  className="text-white w-full py-2 text-base font-bold transition-all border-0 cursor-pointer"
                  style={{backgroundColor: '#17A2B8'}}
                  onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                  onMouseLeave={(e) => e.target.style.opacity = '1'}
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>

            <div className="bg-white p-6 border border-gray-400 h-fit">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Contact Information</h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gray-100 flex items-center justify-center flex-shrink-0 border border-gray-400">
                    <Phone className="text-blue-600" size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">Phone</h4>
                    <p className="text-gray-700 text-sm" data-testid="contact-info-phone">+44 123 456 7890</p>
                    <p className="text-xs text-gray-600">Mon-Fri 10am- 10pm</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gray-100 flex items-center justify-center flex-shrink-0 border border-gray-400">
                    <Mail className="text-blue-600" size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">Email</h4>
                    <p className="text-gray-700 text-sm" data-testid="contact-info-email">saadyasolution@gmail.com</p>
                    <p className="text-xs text-gray-600">We'll respond within 48 hours</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gray-100 flex items-center justify-center flex-shrink-0 border border-gray-400">
                    <MapPin className="text-blue-600" size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">Visit Us</h4>
                    <p className="text-gray-700 text-sm" data-testid="contact-info-address">Chidambar nagar, near RTES Arts Science & Commerce College, KIADB Area, <br />Ranebennur, Karnataka 581115</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-4 bg-gray-50 border border-gray-400">
                <h4 className="font-bold text-gray-900 mb-2 text-sm">Free Consultation</h4>
                <p className="text-xs text-gray-700">
                  Schedule a free on-site consultation. Our experts will assess your needs and provide a detailed quote.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white border-b border-gray-400" data-testid="contact-map-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Our Location</h2>
            <p className="text-gray-700 text-sm">Find us on the map or click to get directions</p>
          </div>
          
          <div className="border border-gray-400 overflow-hidden">
            <iframe
              title="Saadya Solution Location"
              width="100%"
              height="450"
              frameBorder="0"
              style={{ border: 0 }}
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3835.0548890562!2d75.3158!3d14.4667!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bb9c6e7c6e7c6e7%3A0x0!2sRanebennur%2C%20Karnataka%20581115!5e0!3m2!1sen!2sin!4v1234567890"
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              data-testid="contact-map-iframe"
            />
          </div>

          <div className="mt-6 flex justify-center">
            <a
              href="https://www.google.com/maps/search/Chidambar+nagar,+near+RTES+Arts+Science+%26+Commerce+College,+KIADB+Area,+Ranebennur,+Karnataka+581115"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white px-6 py-2 font-bold inline-flex items-center gap-2 transition-all border-0 cursor-pointer"
              style={{backgroundColor: '#17A2B8'}}
              onMouseEnter={(e) => e.target.style.opacity = '0.8'}
              onMouseLeave={(e) => e.target.style.opacity = '1'}
            >
              <MapPin size={20} />
              Open in Google Maps
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
