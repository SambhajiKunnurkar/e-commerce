import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, User, Search, Menu, X, LogOut, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart, wishlistIds, setCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMobileMenuOpen(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm tracking-wide transition-colors duration-200 ${
      isActive ? 'text-[#C85A32] font-semibold' : 'text-[#141311]/80 hover:text-[#141311]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#E2DBD0]">
      {/* Subtle top announcement bar */}
      <div className="bg-[#141311] text-[#FAF8F5] text-[11px] tracking-[0.2em] uppercase text-center py-2 px-4">
        Complimentary Express Shipping on Orders Above ₹999
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-[#141311] hover:bg-[#F1ECE4] rounded-full transition"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Brand Wordmark */}
        <Link to="/" className="flex items-baseline gap-1.5 group">
          <span className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#141311]">
            KANSO
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#C85A32] group-hover:scale-125 transition-transform" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Shop All
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            Our Craft
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Journal & Contact
          </NavLink>
        </nav>

        {/* Search + Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          <form onSubmit={handleSearch} className="hidden md:flex items-center bg-[#F1ECE4] rounded-full px-3.5 py-1.5 border border-transparent focus-within:border-[#141311]/30 transition">
            <Search size={15} className="text-[#141311]/50 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search objects..."
              className="bg-transparent text-xs text-[#141311] placeholder-[#141311]/50 focus:outline-none w-36 lg:w-44"
            />
          </form>

          <Link
            to="/wishlist"
            className="relative p-2 rounded-full hover:bg-[#F1ECE4] transition"
            title="Wishlist"
          >
            <Heart size={20} strokeWidth={1.75} />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#C85A32] text-white text-[10px] font-semibold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            onClick={() => setCartOpen(true)}
            className="relative p-2 rounded-full hover:bg-[#F1ECE4] transition cursor-pointer"
            title="Shopping Bag"
          >
            <ShoppingBag size={20} strokeWidth={1.75} />
            {cart.total_items > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#141311] text-[#FAF8F5] text-[10px] font-semibold flex items-center justify-center">
                {cart.total_items}
              </span>
            )}
          </button>

          {user ? (
            <div className="relative group">
              <Link
                to="/profile"
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-[#F1ECE4] hover:bg-[#E2DBD0] transition text-xs font-medium"
              >
                <User size={15} />
                <span className="hidden sm:inline max-w-[90px] truncate">
                  {user.full_name?.split(' ')[0]}
                </span>
              </Link>
              <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute right-0 mt-2 w-48 bg-white border border-[#E2DBD0] rounded-2xl shadow-xl py-2 z-50">
                <Link
                  to="/profile"
                  className="flex items-center gap-2.5 px-4 py-2 text-xs hover:bg-[#FAF8F5] transition"
                >
                  <User size={14} /> My Profile
                </Link>
                <Link
                  to="/orders"
                  className="flex items-center gap-2.5 px-4 py-2 text-xs hover:bg-[#FAF8F5] transition"
                >
                  <Package size={14} /> Order History
                </Link>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition cursor-pointer"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-medium tracking-wide hover:bg-[#C85A32] transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FAF8F5] border-t border-[#E2DBD0] px-4 py-5 space-y-4">
          <form onSubmit={handleSearch} className="flex items-center bg-[#F1ECE4] rounded-full px-4 py-2">
            <Search size={16} className="text-[#141311]/50 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search objects..."
              className="bg-transparent text-sm w-full focus:outline-none"
            />
          </form>
          <div className="flex flex-col space-y-3">
            <NavLink to="/" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/products" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Shop All
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Our Craft
            </NavLink>
            <NavLink to="/contact" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Contact
            </NavLink>
            {user && (
              <NavLink to="/orders" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                My Orders
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
}