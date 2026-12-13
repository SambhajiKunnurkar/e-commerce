import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  Plus,
  Minus,
  CheckCircle2,
  ArrowLeft,
  Trash2,
  Edit3,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, wishlistIds } = useStore();

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Reviews State
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProductAndReviews = async () => {
    setLoading(true);
    try {
      const [prodRes, revRes] = await Promise.all([
        api.get(`/products/${slug}/`),
        api.get(`/reviews/?product=${slug}`),
      ]);
      setProduct(prodRes.data);
      const imgs = prodRes.data.images || [];
      const primary = imgs.find((i) => i.is_primary)?.image || imgs[0]?.image || '';
      setActiveImage(primary);
      setReviews(revRes.data.results || revRes.data);
    } catch (err) {
      console.error('Failed to load product', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProductAndReviews();
  }, [slug]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to write a review');
      return;
    }
    setSubmittingReview(true);
    try {
      if (editingReviewId) {
        await api.patch(`/reviews/${editingReviewId}/`, { rating, title, comment });
        toast.success('Review updated');
        setEditingReviewId(null);
      } else {
        await api.post('/reviews/', { product: product.id, rating, title, comment });
        toast.success('Thank you for your review');
      }
      setTitle('');
      setComment('');
      setRating(5);
      await loadProductAndReviews();
    } catch (err) {
      const msg =
        err.response?.data?.errors?.detail ||
        err.response?.data?.errors?.non_field_errors?.[0] ||
        'Could not submit review';
      toast.error(msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleEditReview = (rev) => {
    setEditingReviewId(rev.id);
    setRating(rev.rating);
    setTitle(rev.title || '');
    setComment(rev.comment);
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}/`);
      toast.success('Review deleted');
      await loadProductAndReviews();
    } catch {
      toast.error('Failed to delete review');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 animate-pulse grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-square rounded-3xl bg-[#E2DBD0]/60" />
        <div className="space-y-4">
          <div className="h-6 bg-[#E2DBD0]/60 rounded w-1/3" />
          <div className="h-12 bg-[#E2DBD0]/60 rounded w-3/4" />
          <div className="h-24 bg-[#E2DBD0]/60 rounded w-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center">
        <h2 className="font-editorial text-4xl font-semibold mb-4">Product not found</h2>
        <Link to="/products" className="text-sm underline">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlistIds.includes(product.id);
  const hasDiscount =
    product.discount_price && Number(product.discount_price) < Number(product.price);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#141311]/60 hover:text-[#141311] mb-8"
      >
        <ArrowLeft size={14} /> Back to Collection
      </Link>

      {/* Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/4.2] rounded-3xl overflow-hidden bg-[#F1ECE4] border border-[#E2DBD0]">
            <img
              src={activeImage || 'https://placehold.co/800x800/F1ECE4/141311?text=KANSO'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(img.image)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition shrink-0 cursor-pointer ${
                    activeImage === img.image ? 'border-[#141311]' : 'border-transparent opacity-65'
                  }`}
                >
                  <img src={img.image} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Purchase Box */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
              <span>{product.category_detail?.name}</span>
              {product.brand && <span>• {product.brand}</span>}
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={
                      i < Math.round(product.average_rating)
                        ? 'fill-[#C85A32] text-[#C85A32]'
                        : 'text-[#E2DBD0]'
                    }
                  />
                ))}
              </div>
              <span className="text-xs text-[#141311]/60">
                {product.average_rating} ({product.review_count} reviews)
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold">{formatCurrency(product.effective_price)}</span>
            {hasDiscount && (
              <span className="text-base text-[#141311]/45 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <p className="text-sm text-[#141311]/75 leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-2 text-xs font-medium">
            <CheckCircle2
              size={15}
              className={product.in_stock ? 'text-[#2E5A44]' : 'text-red-600'}
            />
            <span>
              {product.in_stock
                ? `In Stock (${product.stock} units ready to dispatch)`
                : 'Currently Out of Stock'}
            </span>
          </div>

          {/* Quantity & Actions */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#E2DBD0] rounded-full bg-white px-2 py-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 hover:text-[#C85A32] cursor-pointer"
                >
                  <Minus size={14} />
                </button>
                <span className="px-4 text-sm font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  className="p-2 hover:text-[#C85A32] cursor-pointer"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                disabled={!product.in_stock}
                onClick={() => addToCart(product.id, quantity)}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#141311] text-[#FAF8F5] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#C85A32] disabled:opacity-40 transition cursor-pointer"
              >
                <ShoppingBag size={16} />
                {product.in_stock ? 'Add to Bag' : 'Out of Stock'}
              </button>

              <button
                onClick={() => toggleWishlist(product.id)}
                className="p-3.5 rounded-full border border-[#E2DBD0] bg-white hover:border-[#141311] transition cursor-pointer"
                title="Save to Wishlist"
              >
                <Heart
                  size={18}
                  className={isWishlisted ? 'fill-[#C85A32] text-[#C85A32]' : 'text-[#141311]'}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-24 pt-16 border-t border-[#E2DBD0] grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
            Feedback
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold mt-1 mb-6">
            {editingReviewId ? 'Edit Your Review' : 'Share Your Experience'}
          </h2>

          <form onSubmit={handleReviewSubmit} className="space-y-4 bg-[#F1ECE4]/60 p-6 rounded-3xl border border-[#E2DBD0]">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
                Rating
              </label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    type="button"
                    key={num}
                    onClick={() => setRating(num)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      size={22}
                      className={
                        num <= rating ? 'fill-[#C85A32] text-[#C85A32]' : 'text-[#141311]/25'
                      }
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Headline
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Exceptional build quality..."
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Review
              </label>
              <textarea
                rows={4}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell others about craftsmanship, ergonomics, and daily use..."
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submittingReview}
                className="px-6 py-2.5 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-semibold hover:bg-[#C85A32] transition cursor-pointer"
              >
                {submittingReview ? 'Saving...' : editingReviewId ? 'Update Review' : 'Post Review'}
              </button>
              {editingReviewId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingReviewId(null);
                    setTitle('');
                    setComment('');
                  }}
                  className="px-5 py-2.5 rounded-full border border-[#141311]/30 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <h3 className="font-editorial text-3xl font-semibold">
            Verified Impressions ({reviews.length})
          </h3>

          {reviews.length === 0 ? (
            <p className="text-sm text-[#141311]/60 py-8">
              No reviews yet. Be the first to share your thoughts on this piece.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-6 rounded-2xl bg-white border border-[#E2DBD0] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{rev.user_name}</p>
                      <p className="text-[11px] text-[#141311]/50">{formatDate(rev.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={13}
                            className={
                              i < rev.rating
                                ? 'fill-[#C85A32] text-[#C85A32]'
                                : 'text-[#E2DBD0]'
                            }
                          />
                        ))}
                      </div>
                      {user && user.id === rev.user && (
                        <div className="flex items-center gap-1.5 ml-2">
                          <button
                            onClick={() => handleEditReview(rev)}
                            className="p-1 text-[#141311]/60 hover:text-[#141311] cursor-pointer"
                            title="Edit Review"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            className="p-1 text-[#141311]/60 hover:text-red-600 cursor-pointer"
                            title="Delete Review"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  {rev.title && <h4 className="text-sm font-semibold">{rev.title}</h4>}
                  <p className="text-sm text-[#141311]/75 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}