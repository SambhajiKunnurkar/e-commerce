import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Lock, CreditCard, Banknote, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/formatters';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, fetchCart } = useStore();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  // Sandbox Payment Modal state
  const [paymentModal, setPaymentModal] = useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      full_name: user?.full_name || '',
      phone: user?.phone || '',
      shipping_address: user?.address || '',
      city: user?.city || '',
      state: user?.state || '',
      postal_code: user?.postal_code || '',
      country: user?.country || 'India',
      payment_method: 'RAZORPAY',
      notes: '',
    },
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    reset({
      full_name: user.full_name || '',
      phone: user.phone || '',
      shipping_address: user.address || '',
      city: user.city || '',
      state: user.state || '',
      postal_code: user.postal_code || '',
      country: user.country || 'India',
      payment_method: 'RAZORPAY',
      notes: '',
    });
  }, [user, reset, navigate]);

  const selectedMethod = watch('payment_method');
  const subtotal = Number(cart.subtotal || 0);
  const shipping = subtotal >= 999 ? 0 : 79;
  const total = subtotal + shipping;

  const onSubmit = async (formData) => {
    if (cart.items.length === 0) {
      toast.error('Your bag is empty');
      return;
    }
    setSubmitting(true);
    try {
      // 1. Create Order in Django
      const { data: order } = await api.post('/orders/', formData);
      await fetchCart();

      if (formData.payment_method === 'COD') {
        toast.success(`Order ${order.order_number} confirmed!`);
        navigate('/orders');
        return;
      }

      // 2. Initiate Payment Order
      const { data: paymentInit } = await api.post('/payments/create-order/', {
        order_number: order.order_number,
      });
      setPaymentModal(paymentInit);
    } catch (err) {
      const msg = err.response?.data?.errors?.error || 'Could not place order. Check stock availability.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateSuccess = async () => {
    if (!paymentModal) return;
    setProcessingPayment(true);
    try {
      await api.post('/payments/verify/', {
        razorpay_order_id: paymentModal.razorpay_order_id,
      });
      toast.success(`Payment successful! Order ${paymentModal.order_number} confirmed.`);
      setPaymentModal(null);
      navigate('/orders');
    } catch {
      toast.error('Payment verification failed');
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleSimulateFailure = async () => {
    if (!paymentModal) return;
    setProcessingPayment(true);
    try {
      await api.post('/payments/failure/', {
        razorpay_order_id: paymentModal.razorpay_order_id,
        reason: 'Simulated payment decline in sandbox mode',
      });
      toast.error('Payment failed. You can retry from your Orders page.');
      setPaymentModal(null);
      navigate('/orders');
    } finally {
      setProcessingPayment(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-[#E2DBD0]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">Secure Dispatch</p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">Checkout</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Shipping & Payment Method */}
        <div className="lg:col-span-7 space-y-8">
          <div className="p-7 rounded-3xl bg-white border border-[#E2DBD0] space-y-5">
            <h2 className="font-editorial text-2xl font-semibold">1. Delivery Destination</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">Full Name</label>
                <input
                  {...register('full_name', { required: 'Full name is required' })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
                />
                {errors.full_name && <p className="text-xs text-red-600 mt-1">{errors.full_name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">Phone Number</label>
                <input
                  {...register('phone', { required: 'Phone number is required' })}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
                />
                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">Street Address</label>
              <textarea
                rows={2}
                {...register('shipping_address', { required: 'Street address is required' })}
                placeholder="House/Flat No., Street, Landmark"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
              />
              {errors.shipping_address && (
                <p className="text-xs text-red-600 mt-1">{errors.shipping_address.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">City</label>
                <input
                  {...register('city', { required: 'City is required' })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">State</label>
                <input
                  {...register('state', { required: 'State is required' })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">Postal Code</label>
                <input
                  {...register('postal_code', { required: 'Postal code is required' })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Delivery Notes (Optional)
              </label>
              <input
                {...register('notes')}
                placeholder="Gate code, preferred delivery window..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
              />
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="p-7 rounded-3xl bg-white border border-[#E2DBD0] space-y-4">
            <h2 className="font-editorial text-2xl font-semibold">2. Payment Method</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-start gap-3 ${
                  selectedMethod === 'RAZORPAY'
                    ? 'border-[#141311] bg-[#FAF8F5]'
                    : 'border-[#E2DBD0] hover:border-[#141311]/40'
                }`}
              >
                <input type="radio" value="RAZORPAY" {...register('payment_method')} className="mt-1 accent-[#141311]" />
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold">
                    <CreditCard size={16} className="text-[#C85A32]" />
                    <span>UPI / Card / Netbanking</span>
                  </div>
                  <p className="text-xs text-[#141311]/60 mt-1">Instant confirmation via Sandbox Gateway</p>
                </div>
              </label>

              <label
                className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-start gap-3 ${
                  selectedMethod === 'COD'
                    ? 'border-[#141311] bg-[#FAF8F5]'
                    : 'border-[#E2DBD0] hover:border-[#141311]/40'
                }`}
              >
                <input type="radio" value="COD" {...register('payment_method')} className="mt-1 accent-[#141311]" />
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold">
                    <Banknote size={16} className="text-[#2E5A44]" />
                    <span>Cash on Delivery</span>
                  </div>
                  <p className="text-xs text-[#141311]/60 mt-1">Pay upon doorstep arrival</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 p-7 rounded-3xl bg-[#F1ECE4] border border-[#E2DBD0] space-y-6 lg:sticky lg:top-28">
          <h2 className="font-editorial text-3xl font-semibold">In Your Bag</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <div className="truncate pr-4">
                  <span className="font-medium">{item.product_detail?.name}</span>
                  <span className="text-xs text-[#141311]/60 ml-2">× {item.quantity}</span>
                </div>
                <span className="font-semibold shrink-0">{formatCurrency(item.total_price)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 text-sm border-y border-[#E2DBD0] py-4">
            <div className="flex justify-between">
              <span className="text-[#141311]/70">Subtotal</span>
              <span className="font-semibold">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#141311]/70">Shipping</span>
              <span className="font-semibold">{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span>
            </div>
          </div>

          <div className="flex justify-between items-baseline">
            <span className="text-base font-semibold">Total Payable</span>
            <span className="text-2xl font-bold">{formatCurrency(total)}</span>
          </div>

          <button
            type="submit"
            disabled={submitting || cart.items.length === 0}
            className="w-full py-4 rounded-full bg-[#141311] text-[#FAF8F5] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#C85A32] disabled:opacity-40 transition cursor-pointer"
          >
            <Lock size={15} />
            {submitting
              ? 'Creating Order...'
              : selectedMethod === 'COD'
              ? 'Place Order (COD)'
              : `Pay ${formatCurrency(total)}`}
          </button>

          <p className="text-[11px] text-center text-[#141311]/60 flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} className="text-[#2E5A44]" />
            256-bit SSL encrypted transaction
          </p>
        </aside>
      </form>

      {/* Interactive Sandbox Payment Modal */}
      {paymentModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-[#E2DBD0]">
            <div className="bg-[#141311] text-[#FAF8F5] p-6">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
                  KANSO Sandbox Checkout
                </span>
                <span className="text-xs opacity-70">{paymentModal.order_number}</span>
              </div>
              <p className="font-editorial text-3xl font-semibold mt-2">
                {formatCurrency(paymentModal.amount / 100)}
              </p>
              <p className="text-xs text-[#FAF8F5]/70 mt-1">
                {paymentModal.customer_name} • {paymentModal.customer_email}
              </p>
            </div>

            <div className="p-6 space-y-5">
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E2DBD0] text-xs space-y-1">
                <p className="font-semibold text-[#141311]">Test Mode Active</p>
                <p className="text-[#141311]/65">
                  Simulate an instant payment confirmation or test failure handling without real money.
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  disabled={processingPayment}
                  onClick={handleSimulateSuccess}
                  className="w-full py-3.5 rounded-full bg-[#2E5A44] text-white text-xs font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition cursor-pointer"
                >
                  <CheckCircle2 size={16} />
                  {processingPayment ? 'Verifying...' : 'Simulate Payment Success'}
                </button>

                <button
                  disabled={processingPayment}
                  onClick={handleSimulateFailure}
                  className="w-full py-3 rounded-full border border-red-200 text-red-600 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-red-50 transition cursor-pointer"
                >
                  <XCircle size={15} />
                  Simulate Payment Failure
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}