import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/formatters';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlistIds } = useStore();
  const isWishlisted = wishlistIds.includes(product.id);

  const primaryImg =
    product.images?.find((img) => img.is_primary)?.image ||
    product.images?.[0]?.image ||
    'https://placehold.co/600x750/F1ECE4/141311?text=KANSO';

  const secondaryImg = product.images?.[1]?.image || primaryImg;

  const hasDiscount =
    product.discount_price && Number(product.discount_price) < Number(product.price);

  const discountPercent = hasDiscount
    ? Math.round(((Number(product.price) - Number(product.discount_price)) / Number(product.price)) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className="group flex flex-col"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#F1ECE4] border border-[#E2DBD0]/60">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImg}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          {secondaryImg !== primaryImg && (
            <img
              src={secondaryImg}
              alt={product.name}
              className="w-full h-full object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full bg-[#C85A32] text-white text-[10px] font-semibold tracking-wider uppercase">
              -{discountPercent}%
            </span>
          )}
          {!product.in_stock && (
            <span className="px-2.5 py-1 rounded-full bg-[#141311] text-[#FAF8F5] text-[10px] font-semibold tracking-wider uppercase">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle Wishlist"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FAF8F5]/90 backdrop-blur-xs flex items-center justify-center text-[#141311] hover:bg-white transition shadow-xs cursor-pointer"
        >
          <Heart
            size={16}
            className={isWishlisted ? 'fill-[#C85A32] text-[#C85A32]' : 'text-[#141311]'}
          />
        </button>

        {/* Quick Add Button */}
        {product.in_stock && (
          <button
            onClick={() => addToCart(product.id, 1)}
            className="absolute bottom-3 left-3 right-3 py-2.5 px-4 rounded-full bg-[#141311]/95 text-[#FAF8F5] text-xs font-medium tracking-wide flex items-center justify-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:bg-[#C85A32] cursor-pointer"
          >
            <ShoppingBag size={14} /> Add to Bag
          </button>
        )}
      </div>

      {/* Product Meta */}
      <div className="pt-3.5 flex flex-col gap-1">
        <div className="flex items-center justify-between text-[11px] text-[#141311]/55 uppercase tracking-wider">
          <span>{product.brand || product.category_detail?.name}</span>
          {product.review_count > 0 && (
            <span className="flex items-center gap-1 text-[#141311] font-medium">
              <Star size={11} className="fill-[#C85A32] text-[#C85A32]" />
              {product.average_rating} ({product.review_count})
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="text-sm font-semibold text-[#141311] hover:text-[#C85A32] transition line-clamp-1"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-sm font-bold text-[#141311]">
            {formatCurrency(product.effective_price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-[#141311]/45 line-through">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}