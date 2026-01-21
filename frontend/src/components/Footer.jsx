import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white" data-testid="main-footer">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-2xl font-extrabold mb-4" data-testid="footer-logo">Saadya Solution</h3>
            <p className="text-slate-400 text-sm">
              Professional UPVC windows solutions for your home and business.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="text-slate-400 hover:text-white" data-testid="footer-link-home">Home</Link></li>
              <li><Link to="/products" className="text-slate-400 hover:text-white" data-testid="footer-link-products">Products</Link></li>
              <li><Link to="/services" className="text-slate-400 hover:text-white" data-testid="footer-link-services">Services</Link></li>
              <li><Link to="/contact" className="text-slate-400 hover:text-white" data-testid="footer-link-contact">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Products</h4>
            <ul className="space-y-2 text-sm">
              <li><span className="text-slate-400">Casement Windows</span></li>
              <li><span className="text-slate-400">Sliding Windows</span></li>
              <li><span className="text-slate-400">Tilt & Turn Windows</span></li>
              <li><span className="text-slate-400">Bay Windows</span></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-orange-500" />
                <span className="text-slate-400" data-testid="footer-phone">+44 123 456 7890</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-orange-500" />
                <span className="text-slate-400" data-testid="footer-email">info@saadyasolution.com</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={16} className="text-orange-500" />
                <span className="text-slate-400" data-testid="footer-address">London, UK</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm text-slate-400">
          <p data-testid="footer-copyright">© 2025 Saadya Solution. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
