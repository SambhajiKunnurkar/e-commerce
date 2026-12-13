import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function WishlistPage() {
  const { user } = useAuth();
  const { wishlistItems } = useStore();

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center space-y-5">
        <h1 className="font-editorial text-4xl font-semibold">Sign in to view your wishlist</h1>
        <p className="text-sm text-[#141311]/65">
          Save your favorite objects across devices and get notified when stock is low.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#141311] text-[#FAF8F5] text-sm font-medium"
        >
          Sign In <ArrowRight size={15} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-[#E2DBD0]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">Saved Archive</p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">
          Your Wishlist ({wishlistItems.length})
        </h1>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="py-24 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#F1ECE4] mx-auto flex items-center justify-center">
            <Heart size={24} className="text-[#141311]/45" />
          </div>
          <h2 className="font-editorial text-3xl font-semibold">No saved items yet</h2>
          <p className="text-xs text-[#141311]/60 max-w-sm mx-auto">
            Tap the heart icon on any product card to curate your personal collection.
          </p>
          <div className="pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-semibold hover:bg-[#C85A32] transition"
            >
              Explore Objects <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {wishlistItems.map((item) => (
            <ProductCard key={item.id} product={item.product_detail} />
          ))}
        </div>
      )}
    </div>
  );
}