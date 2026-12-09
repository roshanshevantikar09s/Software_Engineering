import React from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowRight,
  Package,
  MapPin,
  CreditCard,
  Clock,
  Receipt,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductImage } from '../components/common/ProductImage';

export function OrderConfirmationPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const { orders } = useStore();

  const order =
    location.state?.order ||
    orders.find((o) => o.orderId === orderId || o.id === orderId);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <Package className="h-12 w-12 text-emerald-600 mx-auto" />
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          Order #{orderId} Confirmed
        </h1>
        <p className="text-sm text-slate-600">
          View your live order status and delivery updates in My Orders.
        </p>
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold"
        >
          Track My Orders
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-3xl border border-emerald-200 p-6 sm:p-10 shadow-xl shadow-emerald-950/5 space-y-8 animate-fade-up">
        {/* Top Success Banner */}
        <div className="text-center space-y-3">
          <div className="h-20 w-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-11 w-11" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider">
            Order Confirmed &amp; Saved
          </span>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Thank You, {order.customerName}!
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Your unique order ID is{' '}
            <strong className="font-mono text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
              #{order.orderId || order.id}
            </strong>
            . Fresh groceries are being packed for <strong>{order.deliverySlot}</strong>.
          </p>
        </div>

        {/* Order Metadata Grid */}
        <div className="grid sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-[#F8FAF7] border border-emerald-100 text-sm">
          <div className="flex items-start gap-2.5">
            <MapPin className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase block">
                Delivery Address
              </span>
              <span className="font-semibold text-slate-900">{order.deliveryAddress || order.address}</span>
              {order.customerPhone && (
                <span className="block text-xs text-slate-500 mt-0.5">{order.customerPhone}</span>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <CreditCard className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase block">
                Payment Details
              </span>
              <span className="font-semibold text-slate-900">{order.paymentMethod}</span>
              {order.paymentStatus && (
                <span className="block text-xs text-emerald-700 font-medium mt-0.5">
                  Status: {order.paymentStatus}
                </span>
              )}
              {order.transactionId && (
                <span className="block text-[11px] font-mono text-slate-500 mt-0.5">
                  Txn: {order.transactionId}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase block">
                Order Status
              </span>
              <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                {order.orderStatus || order.status}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Receipt className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase block">
                Final Amount
              </span>
              <span className="font-display text-xl font-extrabold text-emerald-700">
                ₹{order.totalAmount ?? order.total}
              </span>
            </div>
          </div>
        </div>

        {/* Ordered Items */}
        <div className="space-y-3">
          <h2 className="font-display font-bold text-sm uppercase tracking-wider text-slate-500">
            Items Ordered ({(order.products || order.items || []).length})
          </h2>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
            {(order.products || order.items || []).map((item, idx) => (
              <div key={item.id || idx} className="p-3.5 flex items-center justify-between gap-3 bg-white">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <ProductImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} × ₹{item.price}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-sm text-slate-900">
                  ₹{item.price * item.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/orders"
            className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-colors"
          >
            <span>Track Order Status</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/shop"
            className="px-6 py-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
