import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth > 1024);
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth > 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "Services", path: "/services" },
    { name: "Contact", path: "/contact" },
    { name: "Admin", path: "/admin/login" },
  ];

  return (
    <nav className="fixed top-[32px] left-0 right-0 z-40 backdrop-blur-xl text-white border-b" style={{backgroundColor: '#17A2B8', borderColor: '#17A2B8'}} data-testid="main-navbar">
      <div className="w-full h-16 px-4 sm:px-6 lg:px-8">
        <div className="h-full flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0 flex items-center" data-testid="nav-logo">
            <span className="text-xl sm:text-2xl font-bold text-white">Saadya</span>
          </Link>

          {/* Desktop Menu - Always show on desktop width */}
          {isDesktop && (
            <div className="flex items-center gap-1 ml-auto">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  data-testid={`nav-link-${link.name.toLowerCase()}`}
                  className={`px-3 py-2 text-xs sm:text-sm font-bold transition-all whitespace-nowrap text-white border ${
                    isActive(link.path)
                      ? "bg-opacity-90"
                      : "hover:bg-opacity-80"
                  }`}
                  style={{borderColor: '#17A2B8'}}
                >
                  {link.name}
                </Link>
              ))}

              {/* CTA Button */}
              <Link
                to="/contact"
                data-testid="nav-cta-button"
                className="ml-2 px-4 sm:px-6 py-2 text-white text-xs sm:text-sm font-bold transition-all whitespace-nowrap border-0 cursor-pointer"
                style={{backgroundColor: '#f97316'}}
              >
                Get a Quote
              </Link>
            </div>
          )}

          {/* Mobile Menu Button - Only show on mobile */}
          {!isDesktop && (
            <button
              data-testid="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white p-2 transition-all border" style={{borderColor: '#17A2B8'}}
            >
              {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {!isDesktop && mobileMenuOpen && (
        <div className="text-white border-t" style={{backgroundColor: '#17A2B8', borderColor: '#17A2B8'}} data-testid="mobile-menu">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                data-testid={`mobile-nav-link-${link.name.toLowerCase()}`}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-3 text-base font-bold transition-all text-white border ${
                  isActive(link.path)
                    ? "bg-opacity-90"
                    : "hover:bg-opacity-80"
                  }`}
                  style={{borderColor: '#17A2B8'}}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/contact"
              data-testid="mobile-nav-cta-button"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full mx-2 px-4 py-3 text-white text-center font-bold transition-all border-0 cursor-pointer"
              style={{backgroundColor: '#f97316'}}
            >
              Get a Quote
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
