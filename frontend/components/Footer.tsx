import { Link } from 'react-router-dom';
import { Package, MapPin, Phone, Mail } from 'lucide-react';
import TwitterIcon from '../assets/twitter.svg';
import InstagramIcon from '../assets/instagram.svg';
import GithubIcon from '../assets/github.svg';

const socialLinks = [
  { name: 'Twitter', icon: TwitterIcon, url: 'https://twitter.com' },
  { name: 'Instagram', icon: InstagramIcon, url: 'https://instagram.com' },
  { name: 'Github', icon: GithubIcon, url: 'https://github.com' },
];

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
                <Package size={16} className="text-white" />
              </div>
              <span className="text-lg font-bold text-white">Nova<span className="text-blue-400">Shop</span></span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              Discover curated products crafted for modern lifestyles. Quality, style, and value in every item.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a 
                  key={social.name} 
                  href={social.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors"
                  aria-label={social.name}
                >
                  <img src={social.icon} alt={social.name} className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-white font-semibold mb-4">Shop</h4>
            <ul className="space-y-2 text-sm">
              {[['All Products', '/products'], ['Electronics', '/products?category=electronics'], ['Fashion', '/products?category=fashion'], ['Home & Living', '/products?category=home-living'], ['Sports', '/products?category=sports']].map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className="text-gray-400 hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-white font-semibold mb-4">Account</h4>
            <ul className="space-y-2 text-sm">
              {[['Sign In', '/login'], ['Register', '/register'], ['My Orders', '/orders'], ['Shopping Cart', '/cart']].map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className="text-gray-400 hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0 text-blue-400" /> 123 Nova Street, Tech City, CA 94102</li>
              <li className="flex items-center gap-2"><Phone size={14} className="text-blue-400" /> +1 (555) 000-1234</li>
              <li className="flex items-center gap-2"><Mail size={14} className="text-blue-400" /> hello@novashop.com</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500">
          <p>© {new Date().getFullYear()} NovaShop. All rights reserved.</p>
          <p>Built with React, MongoDB & Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}
