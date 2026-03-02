import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { Button } from './ui/button';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const loc = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const isActive = (path) => loc.pathname === path;

  return (
    <nav className="w-full bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-24">
          
          {/* Left Section - Logo */}
          <Link to="/" className="flex items-center space-x-3 flex-shrink-0">
            <img 
              src="https://customer-assets.emergentagent.com/job_474bf908-4135-4ab4-9e86-a5442f8323d7/artifacts/svtrhkqa_meanjoy%20original%20logo%20White.png" 
              alt="Meanjoy" 
              className="h-20 w-auto object-contain"
              style={{ background: 'transparent' }}
            />
            <span className="font-nunito font-bold text-3xl text-slate-900 tracking-tight">Meanjoy</span>
          </Link>

          {/* Center Section - Navigation Links (Desktop) */}
          <div className="hidden lg:flex items-center space-x-12">
            <Link 
              to="/" 
              className={`text-sm font-semibold tracking-wider transition-all relative pb-1 ${
                isActive('/') 
                  ? 'text-meanjoy-blue' 
                  : 'text-slate-600 hover:text-meanjoy-blue'
              }`}
              style={{ letterSpacing: '0.05em' }}
            >
              HOME
              {isActive('/') && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-meanjoy-blue"></span>
              )}
            </Link>
            <Link 
              to="/products" 
              className={`text-sm font-semibold tracking-wider transition-all relative pb-1 ${
                isActive('/products') 
                  ? 'text-meanjoy-blue' 
                  : 'text-slate-600 hover:text-meanjoy-blue'
              }`}
              style={{ letterSpacing: '0.05em' }}
            >
              PRODUCTS
              {isActive('/products') && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-meanjoy-blue"></span>
              )}
            </Link>
            {user && (
              <Link 
                to="/orders" 
                className={`text-sm font-semibold tracking-wider transition-all relative pb-1 ${
                  isActive('/orders') 
                    ? 'text-meanjoy-blue' 
                    : 'text-slate-600 hover:text-meanjoy-blue'
                }`}
                style={{ letterSpacing: '0.05em' }}
              >
                ORDERS
                {isActive('/orders') && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-meanjoy-blue"></span>
                )}
              </Link>
            )}
            <Link 
              to="/about" 
              className={`text-sm font-semibold tracking-wider transition-all relative pb-1 ${
                isActive('/about') 
                  ? 'text-meanjoy-blue' 
                  : 'text-slate-600 hover:text-meanjoy-blue'
              }`}
              style={{ letterSpacing: '0.05em' }}
            >
              ABOUT US
              {isActive('/about') && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-meanjoy-blue"></span>
              )}
            </Link>
            <Link 
              to="/contact" 
              className={`text-sm font-semibold tracking-wider transition-all relative pb-1 ${
                isActive('/contact') 
                  ? 'text-meanjoy-blue' 
                  : 'text-slate-600 hover:text-meanjoy-blue'
              }`}
              style={{ letterSpacing: '0.05em' }}
            >
              CONTACT
              {isActive('/contact') && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-meanjoy-blue"></span>
              )}
            </Link>
          </div>

          {/* Right Section - Cart */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Cart Icon in Blue Circle */}
            <Link to="/cart" className="relative">
              <div className="w-14 h-14 rounded-full bg-meanjoy-blue flex items-center justify-center hover:bg-[#3B65A5] transition-colors">
                <ShoppingCart className="h-6 w-6 text-white" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-meanjoy-yellow text-slate-900 text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center border-2 border-white">
                    {cartCount}
                  </span>
                )}
              </div>
            </Link>

            {/* User Menu (Hidden by default, shows on login) */}
            {user ? (
              <div className="flex items-center space-x-2 ml-2">
                <Link to={user.role === 'admin' ? '/admin' : '/dashboard'}>
                  <Button
                    variant="ghost"
                    className="text-slate-600 hover:text-meanjoy-blue hover:bg-slate-50 text-sm"
                  >
                    <User className="h-4 w-4 mr-2" />
                    {user.name.split(' ')[0]}
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  onClick={logout}
                  className="text-slate-600 hover:text-red-600 hover:bg-red-50 text-sm"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-3 ml-2">
                <Link to="/login">
                  <Button
                    variant="ghost"
                    className="text-slate-600 hover:text-meanjoy-blue hover:bg-slate-50 text-sm"
                  >
                    Login
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center space-x-3">
            <Link to="/cart" className="relative">
              <div className="w-12 h-12 rounded-full bg-meanjoy-blue flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-white" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-meanjoy-yellow text-slate-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-slate-50 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6 text-slate-700" />
              ) : (
                <Menu className="h-6 w-6 text-slate-700" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-slate-200 bg-white">
            <div className="flex flex-col space-y-3">
              <Link 
                to="/" 
                className={`px-4 py-2 text-sm font-semibold tracking-wider rounded-lg transition-colors ${
                  isActive('/') 
                    ? 'bg-blue-50 text-meanjoy-blue' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                HOME
              </Link>
              <Link 
                to="/products" 
                className={`px-4 py-2 text-sm font-semibold tracking-wider rounded-lg transition-colors ${
                  isActive('/products') 
                    ? 'bg-blue-50 text-meanjoy-blue' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                PRODUCTS
              </Link>
              {user && (
                <Link 
                  to="/orders" 
                  className={`px-4 py-2 text-sm font-semibold tracking-wider rounded-lg transition-colors ${
                    isActive('/orders') 
                      ? 'bg-blue-50 text-meanjoy-blue' 
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  ORDERS
                </Link>
              )}
              <Link 
                to="/about" 
                className={`px-4 py-2 text-sm font-semibold tracking-wider rounded-lg transition-colors ${
                  isActive('/about') 
                    ? 'bg-blue-50 text-meanjoy-blue' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                ABOUT US
              </Link>
              <Link 
                to="/contact" 
                className={`px-4 py-2 text-sm font-semibold tracking-wider rounded-lg transition-colors ${
                  isActive('/contact') 
                    ? 'bg-blue-50 text-meanjoy-blue' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                CONTACT
              </Link>
              
              <div className="pt-3 border-t border-slate-200">
                {user ? (
                  <>
                    <Link
                      to={user.role === 'admin' ? '/admin' : '/dashboard'}
                      className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-lg transition-colors flex items-center"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <User className="h-5 w-5 mr-2" />
                      DASHBOARD
                    </Link>
                    <button
                      onClick={() => { logout(); setMobileMenuOpen(false); }}
                      className="w-full text-left px-4 py-2 mt-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      LOGOUT
                    </button>
                  </>
                ) : (
                  <div className="space-y-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-4 py-2 text-sm font-semibold text-center text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      LOGIN
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};