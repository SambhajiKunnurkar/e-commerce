import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, XCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/formatters';

const STATUS_STYLES = {
  PENDING: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-emerald-100 text-emerald-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-[#2E5A44] text-white',
  CANCELLED: 'bg-red-100 text-red-700',
};

export default function OrdersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const { data } = await api.get('/orders/');
      setOrders(data.results || data);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadOrders();
  }, [user, navigate]);

  const handleCancelOrder = async (orderNumber) => {
    try {
      await api.post(`/orders/${orderNumber}/cancel/`);
      toast.success(`Order ${orderNumber} cancelled and stock restored`);
      await loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.errors?.error || 'Could not cancel order');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-[#E2DBD0]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">Dispatch Log</p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">Order History</h1>
      </div>

      {loading ? (
        <div className="mt-10 space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-44 rounded-3xl bg-[#E2DBD0]/50 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-24 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#F1ECE4] mx-auto flex items-center justify-center">
            <Package size={24} className="text-[#141311]/45" />
          </div>
          <h2 className="font-editorial text-3xl font-semibold">No orders placed yet</h2>
          <p className="text-xs text-[#141311]/60">When you place an order, its dispatch timeline will appear here.</p>
          <div className="pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-semibold hover:bg-[#C85A32] transition"
            >
              Start Exploring <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 space-y-6">
          {orders.map((order) => {
            const canCancel = ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(order.status);
            return (
              <div
                key={order.id}
                className="rounded-3xl bg-white border border-[#E2DBD0] overflow-hidden"
              >
                {/* Order Header */}
                <div className="bg-[#F1ECE4]/70 px-6 py-4 border-b border-[#E2DBD0] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-6 text-xs">
                    <div>
                      <span className="text-[#141311]/50 block uppercase tracking-wider">Order ID</span>
                      <span className="font-bold text-sm">{order.order_number}</span>
                    </div>
                    <div>
                      <span className="text-[#141311]/50 block uppercase tracking-wider">Placed On</span>
                      <span className="font-medium">{formatDate(order.created_at)}</span>
                    </div>
                    <div>
                      <span className="text-[#141311]/50 block uppercase tracking-wider">Total</span>
                      <span className="font-bold">{formatCurrency(order.total_amount)}</span>
                    </div>
                    <div>
                      <span className="text-[#141311]/50 block uppercase tracking-wider">Payment</span>
                      <span className="font-medium">
                        {order.payment_method} ({order.is_paid ? 'Paid' : 'Unpaid'})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide ${
                        STATUS_STYLES[order.status] || 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {order.status}
                    </span>

                    {canCancel && (
                      <button
                        onClick={() => handleCancelOrder(order.order_number)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition cursor-pointer"
                      >
                        <XCircle size={13} /> Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Ordered Items */}
                <div className="p-6 space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={
                            item.product_image ||
                            'https://placehold.co/120x120/F1ECE4/141311?text=KANSO'
                          }
                          alt={item.product_name}
                          className="w-14 h-14 rounded-xl object-cover bg-[#F1ECE4]"
                        />
                        <div>
                          <Link
                            to={item.product_slug ? `/products/${item.product_slug}` : '/products'}
                            className="text-sm font-semibold hover:text-[#C85A32] transition"
                          >
                            {item.product_name}
                          </Link>
                          <p className="text-xs text-[#141311]/60">
                            Qty: {item.quantity} × {formatCurrency(item.price)}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold">{formatCurrency(item.total_price)}</span>
                    </div>
                  ))}

                  <div className="pt-3 border-t border-[#E2DBD0]/60 text-xs text-[#141311]/65">
                    Delivering to: <strong className="text-[#141311]">{order.full_name}</strong> —{' '}
                    {order.shipping_address}, {order.city}, {order.state} {order.postal_code}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}