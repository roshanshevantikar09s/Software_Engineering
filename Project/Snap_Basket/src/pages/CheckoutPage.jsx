import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  CreditCard,
  Banknote,
  ShieldCheck,
  ShoppingBag,
  Lock,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { ProductImage } from '../components/common/ProductImage';
import { PaymentGatewayModal } from '../components/checkout/PaymentGatewayModal';

const INDIAN_STATES = [
  'Karnataka',
  'Maharashtra',
  'Delhi',
  'Telangana',
  'Tamil Nadu',
  'Gujarat',
  'Uttar Pradesh',
  'West Bengal',
  'Rajasthan',
  'Kerala',
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    user,
    cartItems,
    cartSubtotal,
    cartSavings,
    deliveryFee,
    promoCode,
    promoDiscount,
    cartTotal,
    placeOrder,
  } = useStore();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: user?.address || '',
    city: user?.city?.split(',')[0]?.trim() || 'Bengaluru',
    state: 'Karnataka',
    pincode: user?.zip || '560038',
    instructions: 'Ring bell once or leave at security gate.',
  });

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        street: prev.street || user.address || '',
        pincode: prev.pincode || user.zip || '560038',
      }));
    }
  }, [user]);

  const [deliverySlot, setDeliverySlot] = useState('Express (15–20 mins)');
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [fieldErrors, setFieldErrors] = useState({});
  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
        <EmptyState
          icon={ShoppingBag}
          title="No items to check out"
          description="Add fresh produce, dairy, or pantry staples to your cart before proceeding to checkout."
          actionLabel="Browse Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const validateCheckout = () => {
    const errors = {};
    const phoneDigits = form.phone.replace(/\D/g, '');
    const pinDigits = form.pincode.replace(/\D/g, '');

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      errors.fullName = 'Please enter customer full name.';
    }
    if (!phoneDigits || phoneDigits.length < 10) {
      errors.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (!form.street.trim() || form.street.trim().length < 5) {
      errors.street = 'Enter complete delivery street address, house/flat number.';
    }
    if (!form.city.trim()) errors.city = 'City is required.';
    if (!form.state.trim()) errors.state = 'State is required.';
    if (!/^\d{6}$/.test(pinDigits)) {
      errors.pincode = 'Enter a valid 6-digit pincode.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const finalizeOrder = async ({ paymentLabel, paymentStatus, transactionId }) => {
    setIsPlacingOrder(true);
    try {
      const fullAddress = `${form.street.trim()}, ${form.city.trim()}, ${form.state.trim()} - ${form.pincode.trim()}`;
      const order = await placeOrder({
        customerName: form.fullName.trim(),
        customerEmail: form.email.trim() || user?.email || 'customer@snapbasket.com',
        customerPhone: form.phone.trim(),
        address: fullAddress,
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        deliverySlot,
        paymentMethod: paymentLabel,
        paymentStatus,
        transactionId,
      });
      navigate(`/order-confirmation/${order.orderId}`, {
        replace: true,
        state: { order },
      });
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateCheckout()) return;

    if (paymentMethod === 'online') {
      setGatewayOpen(true);
      return;
    }

    await finalizeOrder({
      paymentLabel: 'Cash on Delivery',
      paymentStatus: 'Pending (Pay on Delivery)',
      transactionId: null,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">Express Checkout</h1>
          <p className="text-sm text-slate-500 mt-1">
            Complete your delivery address and choose Cash on Delivery or Online Payment.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full self-start sm:self-auto">
          <Lock className="h-3.5 w-3.5" />
          256-Bit Encrypted Checkout
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Steps */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Customer & Complete Delivery Address */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-slate-900">
                  1. Customer &amp; Delivery Address
                </h2>
                <p className="text-xs text-slate-500">
                  Enter accurate address details for 20-minute doorstep delivery
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => {
                    setForm({ ...form, fullName: e.target.value });
                    if (fieldErrors.fullName) setFieldErrors({ ...fieldErrors, fullName: '' });
                  }}
                  placeholder="Rohan Sharma"
                  className={`w-full px-4 py-2.5 rounded-xl bg-slate-50 border focus:bg-white outline-none text-sm ${
                    fieldErrors.fullName
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-200 focus:border-emerald-500'
                  }`}
                />
                {fieldErrors.fullName && (
                  <p className="text-xs text-rose-600 mt-1">{fieldErrors.fullName}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => {
                    setForm({ ...form, phone: e.target.value });
                    if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: '' });
                  }}
                  placeholder="+91 98450 12345"
                  className={`w-full px-4 py-2.5 rounded-xl bg-slate-50 border focus:bg-white outline-none text-sm ${
                    fieldErrors.phone
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-200 focus:border-emerald-500'
                  }`}
                />
                {fieldErrors.phone && (
                  <p className="text-xs text-rose-600 mt-1">{fieldErrors.phone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Complete Delivery Address (Flat / House No., Building, Street, Landmark) *
                </label>
                <textarea
                  rows={2}
                  value={form.street}
                  onChange={(e) => {
                    setForm({ ...form, street: e.target.value });
                    if (fieldErrors.street) setFieldErrors({ ...fieldErrors, street: '' });
                  }}
                  placeholder="Flat 402, Emerald Residency, 100 Feet Road, Indiranagar"
                  className={`w-full px-4 py-2.5 rounded-xl bg-slate-50 border focus:bg-white outline-none text-sm ${
                    fieldErrors.street
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-200 focus:border-emerald-500'
                  }`}
                />
                {fieldErrors.street && (
                  <p className="text-xs text-rose-600 mt-1">{fieldErrors.street}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:col-span-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">City *</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => {
                      setForm({ ...form, city: e.target.value });
                      if (fieldErrors.city) setFieldErrors({ ...fieldErrors, city: '' });
                    }}
                    placeholder="Bengaluru"
                    className={`w-full px-4 py-2.5 rounded-xl bg-slate-50 border focus:bg-white outline-none text-sm ${
                      fieldErrors.city
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                  {fieldErrors.city && (
                    <p className="text-xs text-rose-600 mt-1">{fieldErrors.city}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">State *</label>
                  <select
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Pincode *</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => {
                      setForm({ ...form, pincode: e.target.value });
                      if (fieldErrors.pincode) setFieldErrors({ ...fieldErrors, pincode: '' });
                    }}
                    placeholder="560038"
                    className={`w-full px-4 py-2.5 rounded-xl bg-slate-50 border focus:bg-white outline-none text-sm ${
                      fieldErrors.pincode
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                  {fieldErrors.pincode && (
                    <p className="text-xs text-rose-600 mt-1">{fieldErrors.pincode}</p>
                  )}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Delivery Instructions (Optional)
                </label>
                <input
                  type="text"
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Delivery Window */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-slate-900">2. Delivery Slot</h2>
                <p className="text-xs text-slate-500">Choose instant delivery or schedule ahead</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { label: 'Express (15–20 mins)', sub: 'Fastest · Dispatching now' },
                { label: 'Evening (6 PM – 8 PM)', sub: 'Today · Chilled van' },
                { label: 'Morning (8 AM – 10 AM)', sub: 'Tomorrow · Fresh harvest' },
              ].map((slot) => (
                <button
                  key={slot.label}
                  type="button"
                  onClick={() => setDeliverySlot(slot.label)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    deliverySlot === slot.label
                      ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/15'
                      : 'border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">{slot.label}</p>
                  <p className="text-xs text-emerald-700 font-medium mt-1">{slot.sub}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Payment Method Selection */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-slate-900">
                  3. Payment Method Selection
                </h2>
                <p className="text-xs text-slate-500">
                  Pay securely online in Test Mode or pay via Cash on Delivery
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('online')}
                className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                  paymentMethod === 'online'
                    ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/15'
                    : 'border-slate-200 hover:border-emerald-300'
                }`}
              >
                <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-sm text-slate-900">
                      Online Payment
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      Test Mode
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    UPI (GPay, PhonePe), Credit/Debit Cards, or Netbanking via SnapPay Test Gateway.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                  paymentMethod === 'cod'
                    ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/15'
                    : 'border-slate-200 hover:border-emerald-300'
                }`}
              >
                <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <Banknote className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-display font-bold text-sm text-slate-900 block">
                    Cash on Delivery (COD)
                  </span>
                  <p className="text-xs text-slate-500 mt-1">
                    Pay with cash or UPI QR to our courier right at your doorstep.
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Order Summary */}
        <div className="lg:col-span-4 sticky top-32 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <h2 className="font-display font-bold text-xl text-slate-900">Order Summary</h2>

          <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <ProductImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{item.name}</p>
                  <p className="text-[11px] text-slate-500">
                    Qty {item.quantity} × ₹{item.effectivePrice || item.price}
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-900">
                  ₹{(item.effectivePrice || item.price) * item.quantity}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm pt-4 border-t border-slate-100">
            <div className="flex justify-between text-slate-600">
              <span>Items Subtotal</span>
              <span className="font-semibold text-slate-900">₹{cartSubtotal}</span>
            </div>
            {cartSavings > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Product Savings</span>
                <span className="font-semibold">-₹{cartSavings}</span>
              </div>
            )}
            {promoDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span className="inline-flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5" />
                  Coupon ({promoCode?.code})
                </span>
                <span className="font-semibold">-₹{promoDiscount}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Delivery Charges</span>
              <span className="font-semibold text-emerald-700">
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-slate-200">
              <span className="font-display font-bold text-base text-slate-900">Final Total</span>
              <span className="font-display font-extrabold text-2xl text-emerald-700">
                ₹{cartTotal}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPlacingOrder}
            className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 transition-all"
          >
            {isPlacingOrder
              ? 'Placing Order...'
              : paymentMethod === 'online'
              ? `Pay ₹${cartTotal} Online (Test Mode)`
              : `Confirm COD Order · ₹${cartTotal}`}
          </button>

          <p className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Protected by SnapBasket Fresh Guarantee
          </p>
        </div>
      </form>

      <PaymentGatewayModal
        isOpen={gatewayOpen}
        amount={cartTotal}
        customerName={form.fullName}
        customerEmail={form.email || user?.email}
        customerPhone={form.phone}
        onClose={() => setGatewayOpen(false)}
        onPaymentSuccess={async ({ paymentMethod: methodLabel, paymentStatus, transactionId }) => {
          setGatewayOpen(false);
          await finalizeOrder({
            paymentLabel: methodLabel,
            paymentStatus,
            transactionId,
          });
        }}
      />
    </div>
  );
}
