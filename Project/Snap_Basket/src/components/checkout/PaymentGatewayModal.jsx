import React, { useState } from 'react';
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  Building2,
  X,
  Lock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export function PaymentGatewayModal({
  isOpen,
  amount,
  customerName,
  customerEmail,
  customerPhone,
  onClose,
  onPaymentSuccess,
}) {
  const [gatewayTab, setGatewayTab] = useState('upi');
  const [upiId, setUpiId] = useState('success@razorpay');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('424');
  const [processing, setProcessing] = useState(false);
  const [failureMsg, setFailureMsg] = useState('');

  if (!isOpen) return null;

  const simulatePayment = (shouldSucceed = true) => {
    setFailureMsg('');
    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      if (!shouldSucceed) {
        setFailureMsg(
          'Test payment declined by issuer bank (simulated failure). Please retry or choose Cash on Delivery.'
        );
        return;
      }

      const methodDetail =
        gatewayTab === 'upi'
          ? `Online Payment · UPI (${upiId})`
          : gatewayTab === 'card'
          ? `Online Payment · Card •••• ${cardNumber.slice(-4)}`
          : `Online Payment · ${selectedBank} Netbanking`;

      const transactionId = `pay_test_${Date.now().toString(36).toUpperCase()}`;
      onPaymentSuccess({
        paymentMethod: methodDetail,
        paymentStatus: 'Paid (Test Mode)',
        transactionId,
      });
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        onClick={!processing ? onClose : undefined}
      />

      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-fade-up">
        {/* Gateway Header */}
        <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-green-800 text-white p-5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-lg">SnapPay Secure</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider">
                Test Mode
              </span>
            </div>
            <p className="text-xs text-emerald-100 mt-0.5 truncate">
              {customerName} · {customerPhone || customerEmail}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="block text-[10px] text-emerald-200 uppercase">Payable</span>
              <span className="font-display text-xl font-extrabold">₹{amount}</span>
            </div>
            <button
              type="button"
              disabled={processing}
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white disabled:opacity-40"
              aria-label="Close payment gateway"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Gateway Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {failureMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{failureMsg}</span>
            </div>
          )}

          {/* Method Tabs */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'upi', label: 'UPI', icon: Smartphone },
              { id: 'card', label: 'Card', icon: CreditCard },
              { id: 'netbanking', label: 'Netbanking', icon: Building2 },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setGatewayTab(tab.id);
                  setFailureMsg('');
                }}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  gatewayTab === tab.id
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Method Details */}
          {gatewayTab === 'upi' && (
            <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <label className="text-xs font-bold text-slate-700 block">Test UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-emerald-500 font-mono"
              />
              <p className="text-[11px] text-slate-500">
                Use <code className="font-mono text-emerald-700">success@razorpay</code> for test
                approval. No real money is charged.
              </p>
            </div>
          )}

          {gatewayTab === 'card' && (
            <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Test Card Number</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Expiry</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">CVV</label>
                  <input
                    type="password"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {gatewayTab === 'netbanking' && (
            <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <label className="text-xs font-bold text-slate-700 block mb-1">Select Test Bank</label>
              <div className="grid grid-cols-2 gap-2">
                {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank'].map((bank) => (
                  <button
                    key={bank}
                    type="button"
                    onClick={() => setSelectedBank(bank)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold text-left ${
                      selectedBank === bank
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {bank}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={processing}
              onClick={() => simulatePayment(true)}
              className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
            >
              {processing ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Authorizing Test Payment...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Complete Test Payment · ₹{amount}</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={() => simulatePayment(false)}
              className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-rose-700 text-xs font-semibold transition-colors"
            >
              Simulate Failed Payment (Test Mode)
            </button>
          </div>

          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-emerald-600" />
            <span>256-bit SSL Test Sandbox · PCI-DSS Compliant</span>
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          </p>
        </div>
      </div>
    </div>
  );
}
