import React, { useState } from 'react';
import { Package, RotateCcw, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { ProductImage } from '../components/common/ProductImage';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

export function MyOrdersPage() {
  const { orders, products, addToCart, addToast } = useStore();
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredOrders =
    filterStatus === 'All' ? orders : orders.filter((o) => o.status === filterStatus);

  const handleReorder = (order) => {
    order.items.forEach((item) => {
      const liveProd = products.find((p) => p.id === item.id);
      if (liveProd) {
        addToCart(liveProd, item.quantity);
      }
    });
    addToast(`Re-added items from order #${order.id} to your basket!`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'My Orders' }]} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">My Orders</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track live courier dispatches and reorder your favorite groceries in one click.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                filterStatus === status
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-emerald-300'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders match this status"
          description="Place a fresh grocery order or switch the filter to view past deliveries."
          actionLabel="Browse Fresh Shop"
          actionTo="/shop"
        />
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const currentStepIdx = Math.max(0, STATUS_STEPS.indexOf(order.status));
            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6"
              >
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-extrabold text-slate-900">
                        Order #{order.id}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          order.status === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.status === 'Cancelled'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-emerald-600" />
                        {new Date(order.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}{' '}
                        · {order.deliverySlot}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        {order.address}
                      </span>
                      {order.paymentMethod && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                          {order.paymentMethod}
                          {order.transactionId ? ` · ${order.transactionId}` : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-xs text-slate-500 block">Total Paid</span>
                      <span className="font-display text-xl font-extrabold text-emerald-700">
                        ₹{order.total}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 text-xs font-bold transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reorder
                    </button>
                  </div>
                </div>

                {/* Progress Bar or Cancelled Notice */}
                {order.status === 'Cancelled' ? (
                  <div className="px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
                    This order was cancelled. Any online test payment has been voided.
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {STATUS_STEPS.map((step, idx) => {
                      const completed = idx <= currentStepIdx;
                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            className={`h-2 rounded-full transition-colors ${
                              completed ? 'bg-emerald-600' : 'bg-slate-200'
                            }`}
                          />
                          <p
                            className={`text-[11px] font-semibold flex items-center gap-1 ${
                              completed ? 'text-emerald-800' : 'text-slate-400'
                            }`}
                          >
                            {completed && <CheckCircle2 className="h-3 w-3 shrink-0" />}
                            <span className="truncate">{step}</span>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-[#F8FAF7] border border-slate-100"
                    >
                      <div className="h-12 w-12 rounded-xl overflow-hidden bg-white shrink-0">
                        <ProductImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{item.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {item.quantity} × ₹{item.price}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
