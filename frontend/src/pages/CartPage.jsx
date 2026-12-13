import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/formatters';

export default function CartPage() {
  const { cart, updateCartQuantity, removeCartItem } = useStore();

  const subtotal = Number(cart.subtotal || 0);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 79;
  const total = subtotal + shipping;
  const freeShippingProgress = Math.min(100, Math.round((subtotal / 999) * 100));

  if (cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center space-y-5">
        <div className="w-20 h-20 rounded-full bg-[#F1ECE4] mx-auto flex items-center justify-center">
          <ShoppingBag size={30} className="text-[#141311]/50" />
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold">Your bag is currently empty</h1>
        <p className="text-sm text-[#141311]/65 max-w-md mx-auto">
          Discover thoughtfully engineered studio acoustics, minimalist carry, and workspace objects.
        </p>
        <div className="pt-2">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#141311] text-[#FAF8F5] text-sm font-medium hover:bg-[#C85A32] transition"
          >
            Browse Objects <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-[#E2DBD0]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">Review Selection</p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">
          Shopping Bag ({cart.total_items})
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-6">
          {/* Free Shipping Progress Bar */}
          <div className="p-5 rounded-2xl bg-[#F1ECE4] border border-[#E2DBD0] space-y-2.5">
            <div className="flex justify-between text-xs font-medium">
              <span>
                {subtotal >= 999
                  ? 'You have unlocked complimentary express shipping!'
                  : `Add ${formatCurrency(999 - subtotal)} more for complimentary express shipping`}
              </span>
              <span>{freeShippingProgress}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#E2DBD0] overflow-hidden">
              <div
                className="h-full bg-[#C85A32] transition-all duration-500"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          <div className="space-y-4">
            {cart.items.map((item) => {
              const product = item.product_detail;
              const img =
                product?.images?.[0]?.image || 'https://placehold.co/300x350/F1ECE4/141311?text=KANSO';
              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-white border border-[#E2DBD0] flex flex-col sm:flex-row gap-5 items-start sm:items-center"
                >
                  <img
                    src={img}
                    alt={product?.name}
                    className="w-24 h-28 object-cover rounded-xl bg-[#F1ECE4] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[#141311]/50">
                      {product?.brand}
                    </p>
                    <Link
                      to={`/products/${product?.slug}`}
                      className="font-editorial text-2xl font-semibold hover:text-[#C85A32] transition block truncate"
                    >
                      {product?.name}
                    </Link>
                    <p className="text-sm font-medium text-[#141311]/75 mt-1">
                      {formatCurrency(product?.effective_price)} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between w-full sm:w-auto gap-6">
                    <div className="flex items-center border border-[#E2DBD0] rounded-full bg-[#FAF8F5] px-1.5 py-1">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 hover:text-[#C85A32] cursor-pointer"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 hover:text-[#C85A32] cursor-pointer"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <span className="text-base font-bold min-w-[85px] text-right">
                      {formatCurrency(item.total_price)}
                    </span>

                    <button
                      onClick={() => removeCartItem(item.id)}
                      className="p-2 text-[#141311]/40 hover:text-red-600 transition cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary Box */}
        <aside className="lg:col-span-4 p-7 rounded-3xl bg-[#F1ECE4] border border-[#E2DBD0] space-y-6 lg:sticky lg:top-28">
          <h2 className="font-editorial text-3xl font-semibold">Order Summary</h2>

          <div className="space-y-3 text-sm border-b border-[#E2DBD0] pb-5">
            <div className="flex justify-between">
              <span className="text-[#141311]/70">Subtotal</span>
              <span className="font-semibold">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#141311]/70">Express Shipping</span>
              <span className="font-semibold">{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span>
            </div>
          </div>

          <div className="flex justify-between items-baseline">
            <span className="text-base font-semibold">Total</span>
            <span className="text-2xl font-bold">{formatCurrency(total)}</span>
          </div>

          <Link
            to="/checkout"
            className="w-full py-4 rounded-full bg-[#141311] text-[#FAF8F5] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#C85A32] transition"
          >
            Proceed to Checkout <ArrowRight size={16} />
          </Link>

          <div className="flex items-center justify-center gap-2 text-xs text-[#141311]/60">
            <ShieldCheck size={15} className="text-[#2E5A44]" />
            <span>Encrypted checkout & 2-year studio warranty</span>
          </div>
        </aside>
      </div>
    </div>
  );
}