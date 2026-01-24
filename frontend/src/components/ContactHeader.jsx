import { Phone, MessageCircle, Mail } from "lucide-react";

export default function ContactHeader() {
  return (
    <div className="bg-gray-900 text-white text-xs sm:text-sm fixed top-0 left-0 right-0 z-50 w-full py-2">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex flex-row justify-between items-center gap-4">
          {/* Left - Contact Info */}
          <div className="flex flex-row gap-6 items-center">
            <a href="tel:+919845028207" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Phone size={16} className="text-orange-400" />
              <span className="text-orange-400">+91 98450 28 207</span>
            </a>
            <a href="https://wa.me/919845081075" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <MessageCircle size={16} className="text-green-400" />
              <span className="text-green-400">+91 98450 81 075</span>
            </a>
            <a href="mailto:info@saadyasolution.com" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Mail size={16} className="text-orange-400" />
              <span className="text-orange-400">info@saadyasolution.com</span>
            </a>
          </div>

          {/* Right - Social Links */}
          <div className="flex items-center gap-3">
            <span className="text-gray-400">Follow Us:</span>
            <div className="flex gap-3">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#3b5998">
                  <path d="M23 12a11 11 0 1 0-12.8 10.9v-7.7h-2.7V12h2.7V9.4c0-2.7 1.6-4.2 4-4.2 1.2 0 2.4.2 2.4.2v2.6h-1.4c-1.3 0-1.7.8-1.7 1.6V12h2.9l-.5 2.2h-2.4v7.7A11 11 0 0 0 23 12Z" />
                </svg>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#1DA1F2">
                  <path d="M23 3a10.9 10.9 0 1 1-3.14-1.53 4.48 4.48 0 0 0 3.14 1.53Z" />
                </svg>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <defs>
                    <linearGradient id="ig-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" style={{stopColor: '#feda75', stopOpacity: 1}} />
                      <stop offset="5%" style={{stopColor: '#fa7e1e', stopOpacity: 1}} />
                      <stop offset="45%" style={{stopColor: '#d92e7f', stopOpacity: 1}} />
                      <stop offset="60%" style={{stopColor: '#9b36b7', stopOpacity: 1}} />
                      <stop offset="90%" style={{stopColor: '#515bd4', stopOpacity: 1}} />
                    </linearGradient>
                  </defs>
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="url(#ig-gradient)" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" fill="white" />
                  <circle cx="17.5" cy="6.5" r="1.5" fill="white" />
                </svg>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#FF0000">
                  <path d="M23 12a11 11 0 1 1-10-10.9" />
                  <path d="M9.5 16.5v-9l7 4.5-7 4.5Z" fill="white" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
