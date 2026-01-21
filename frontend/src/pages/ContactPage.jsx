import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
    <div className="min-h-screen" data-testid="contact-page">
      <Navbar />

      <section className="pt-24 pb-12 bg-slate-900 text-white" data-testid="contact-header">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4" data-testid="contact-page-title">
            Get In Touch
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl" data-testid="contact-page-description">
            Ready to transform your property? Get a free quote or schedule a consultation.
          </p>
        </div>
      </section>

      <section className="py-16 bg-slate-50" data-testid="contact-form-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-6">Send Us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-6" data-testid="contact-form">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    data-testid="contact-input-name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    data-testid="contact-input-email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    data-testid="contact-input-phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="property_type">Property Type</Label>
                  <Select onValueChange={(value) => handleSelectChange("property_type", value)} value={formData.property_type}>
                    <SelectTrigger className="mt-1" data-testid="contact-select-property-type">
                      <SelectValue placeholder="Select property type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Residential House">Residential House</SelectItem>
                      <SelectItem value="Apartment">Apartment</SelectItem>
                      <SelectItem value="Commercial">Commercial</SelectItem>
                      <SelectItem value="New Build">New Build</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="project_timeline">Project Timeline</Label>
                  <Select onValueChange={(value) => handleSelectChange("project_timeline", value)} value={formData.project_timeline}>
                    <SelectTrigger className="mt-1" data-testid="contact-select-timeline">
                      <SelectValue placeholder="When do you need this?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Urgent (1-2 weeks)">Urgent (1-2 weeks)</SelectItem>
                      <SelectItem value="1-3 months">1-3 months</SelectItem>
                      <SelectItem value="3-6 months">3-6 months</SelectItem>
                      <SelectItem value="Just exploring">Just exploring</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="budget_range">Budget Range</Label>
                  <Select onValueChange={(value) => handleSelectChange("budget_range", value)} value={formData.budget_range}>
                    <SelectTrigger className="mt-1" data-testid="contact-select-budget">
                      <SelectValue placeholder="Your budget range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Under £5,000">Under £5,000</SelectItem>
                      <SelectItem value="£5,000 - £10,000">£5,000 - £10,000</SelectItem>
                      <SelectItem value="£10,000 - £20,000">£10,000 - £20,000</SelectItem>
                      <SelectItem value="Over £20,000">Over £20,000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="message">Message *</Label>
                  <Textarea
                    id="message"
                    name="message"
                    data-testid="contact-textarea-message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={4}
                    className="mt-1"
                    placeholder="Tell us about your project..."
                  />
                </div>

                <Button
                  type="submit"
                  data-testid="contact-submit-button"
                  disabled={loading}
                  className="btn-hover bg-orange-500 hover:bg-orange-600 text-white w-full py-6 text-lg rounded-full"
                >
                  {loading ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm h-fit">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Contact Information</h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Phone className="text-orange-500" size={24} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-1">Phone</h4>
                    <p className="text-slate-600" data-testid="contact-info-phone">+44 123 456 7890</p>
                    <p className="text-sm text-slate-500">Mon-Fri 8am-6pm</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Mail className="text-orange-500" size={24} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-1">Email</h4>
                    <p className="text-slate-600" data-testid="contact-info-email">info@glazinghub.com</p>
                    <p className="text-sm text-slate-500">We'll respond within 24 hours</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <MapPin className="text-orange-500" size={24} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-1">Visit Us</h4>
                    <p className="text-slate-600" data-testid="contact-info-address">123 Business Park<br />London, UK</p>
                    <p className="text-sm text-slate-500">By appointment</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-6 bg-slate-50 rounded-lg">
                <h4 className="font-semibold text-slate-900 mb-2">Free Consultation</h4>
                <p className="text-sm text-slate-600">
                  Schedule a free on-site consultation. Our experts will assess your needs and provide a detailed quote.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
