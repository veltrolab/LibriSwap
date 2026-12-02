import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { formatPrice, cn } from '../lib/utils';
import {
  BookOpen,
  Heart,
  MessageSquare,
  ShoppingCart,
  LogOut,
  Shield,
  X,
  Trash2,
  ArrowRight,
} from 'lucide-react';

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const { cart, wishlist, removeFromCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [cartOpen, setCartOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price || 0), 0);

  return (
    <>
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-stone-200/80">
        <div className="container mx-auto px-4 max-w-7xl h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-stone-900 rounded-lg flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg text-stone-900 tracking-tight">
              LibriSwap
            </span>
          </Link>

          {/* Center Nav Links */}
          <div className="hidden md:flex items-center gap-6 text-xs font-medium text-stone-600">
            <Link
              to="/"
              className={cn(
                'hover:text-stone-900 transition-colors',
                location.pathname === '/' && 'text-stone-900 font-semibold'
              )}
            >
              Browse
            </Link>
            <Link
              to="/sell"
              className={cn(
                'hover:text-stone-900 transition-colors',
                location.pathname === '/sell' && 'text-stone-900 font-semibold'
              )}
            >
              Sell a Book
            </Link>
            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                className={cn(
                  'flex items-center gap-1 hover:text-stone-900 transition-colors',
                  location.pathname === '/admin' && 'text-stone-900 font-semibold'
                )}
              >
                <Shield className="w-3.5 h-3.5" /> Admin
              </Link>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/wishlist"
                  title="Wishlist"
                  className="relative p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <Heart className="w-4 h-4" />
                  {wishlist.length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                  )}
                </Link>

                <Link
                  to="/chat"
                  title="Messages"
                  className="p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                </Link>

                <button
                  onClick={() => setCartOpen(true)}
                  title="Cart"
                  className="relative p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {cart.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-stone-900 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {cart.length}
                    </span>
                  )}
                </button>

                <Link
                  to="/profile"
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 bg-stone-100 hover:bg-stone-200 rounded-full transition-colors"
                >
                  <div className="w-6 h-6 bg-stone-900 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                    {profile?.displayName?.[0]?.toUpperCase() || 'C'}
                  </div>
                  <span className="text-xs font-semibold text-stone-900 hidden sm:inline">
                    {profile?.displayName || 'Collector'}
                  </span>
                </Link>

                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="px-5 py-2 bg-stone-900 text-white text-xs font-bold rounded-full hover:bg-stone-800 transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Cart Slide-Over Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between p-6">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <div>
                <h2 className="font-display text-2xl font-bold text-stone-900">Your Cart</h2>
                <p className="text-xs text-stone-500">{cart.length} curated items</p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="p-2 hover:bg-stone-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto py-6 space-y-4">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-3 bg-stone-50 rounded-2xl border border-stone-200"
                  >
                    <img
                      src={
                        item.coverUrl ||
                        item.images?.[0] ||
                        'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80'
                      }
                      alt={item.title}
                      className="w-16 h-20 object-cover rounded-xl bg-white"
                    />
                    <div className="flex-grow min-w-0">
                      <p className="font-bold text-stone-900 text-sm truncate">{item.title}</p>
                      <p className="text-xs text-stone-500 italic">{item.author}</p>
                      <p className="font-bold text-stone-900 mt-1">{formatPrice(item.price)}</p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-2 text-stone-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center text-stone-400 space-y-2">
                  <ShoppingCart className="w-10 h-10 opacity-40" />
                  <p className="text-sm italic">Your acquisition bag is empty.</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-stone-200 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-stone-500">Subtotal</span>
                <span className="text-xl font-bold text-stone-900">{formatPrice(subtotal)}</span>
              </div>
              <button
                disabled={cart.length === 0}
                onClick={() => {
                  setCartOpen(false);
                  navigate('/checkout');
                }}
                className="w-full py-4 bg-stone-900 text-white rounded-full font-bold flex items-center justify-center gap-2 hover:bg-stone-800 transition-colors disabled:opacity-40"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
