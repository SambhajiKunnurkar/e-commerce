import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/formatters';

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartQuantity, removeCartItem } = useStore();

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-[#FAF8F5] shadow-2xl z-50 flex flex-col border-l border-[#E2DBD0]"
          >
            <div className="px-6 py-5 border-b border-[#E2DBD0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={18} />
                <h2 className="font-editorial text-2xl font-semibold">Your Bag ({cart.total_items})</h2>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="p-2 rounded-full hover:bg-[#F1ECE4] transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#F1ECE4] flex items-center justify-center mb-4">
                    <ShoppingBag size={24} className="text-[#141311]/50" />
                  </div>
                  <p className="font-editorial text-2xl mb-1">Your bag is empty</p>
                  <p className="text-xs text-[#141311]/60 max-w-xs mb-6">
                    Explore our curated collection of acoustic, workspace, and everyday objects.
                  </p>
                  <Link
                    to="/products"
                    onClick={() => setCartOpen(false)}
                    className="px-6 py-2.5 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-medium hover:bg-[#C85A32] transition"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => {
                  const product = item.product_detail;
                  const img = product?.images?.[0]?.image || 'https://placehold.co/200x200/F1ECE4/141311?text=KANSO';
                  return (
                    <div key={item.id} className="flex gap-4 pb-5 border-b border-[#E2DBD0]">
                      <img
                        src={img}
                        alt={product?.name}
                        className="w-20 h-24 object-cover rounded-xl bg-[#F1ECE4]"
                      />
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <Link
                              to={`/products/${product?.slug}`}
                              onClick={() => setCartOpen(false)}
                              className="text-sm font-semibold hover:text-[#C85A32] transition line-clamp-1"
                            >
                              {product?.name}
                            </Link>
                            <button
                              onClick={() => removeCartItem(item.id)}
                              className="text-[#141311]/40 hover:text-red-600 transition cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <p className="text-xs text-[#141311]/60 mt-0.5">{product?.brand}</p>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-[#E2DBD0] rounded-full bg-white">
                            <button
                              onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                              className="p-1.5 hover:text-[#C85A32] cursor-pointer"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                              className="p-1.5 hover:text-[#C85A32] cursor-pointer"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="text-sm font-semibold">{formatCurrency(item.total_price)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.items.length > 0 && (
              <div className="p-6 border-t border-[#E2DBD0] bg-[#F1ECE4]/60 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[#141311]/70">Subtotal</span>
                  <span className="font-bold text-base">{formatCurrency(cart.subtotal)}</span>
                </div>
                <p className="text-[11px] text-[#141311]/60">
                  {Number(cart.subtotal) >= 999
                    ? 'You unlocked complimentary express delivery.'
                    : `Add ${formatCurrency(999 - Number(cart.subtotal))} more for free shipping.`}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => setCartOpen(false)}
                    className="py-3 text-center rounded-full border border-[#141311] text-xs font-semibold hover:bg-[#141311] hover:text-white transition"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="py-3 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#C85A32] transition"
                  >
                    Checkout <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
