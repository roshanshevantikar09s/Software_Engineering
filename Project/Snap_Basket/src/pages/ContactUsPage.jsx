import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  ChevronDown,
  MessageSquare,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

const FAQS = [
  {
    q: 'How fast does SnapBasket deliver groceries?',
    a: 'Express orders are packed at your nearest climate-controlled micro-hub and delivered within 15–20 minutes. You can also schedule morning or evening windows up to 5 days ahead.',
  },
  {
    q: 'What is covered by the 100% Freshness Guarantee?',
    a: 'If any fruit, vegetable, dairy item, or bakery loaf arrives less than peak freshness, tap Report Issue in My Orders or message us here for an instant no-questions-asked credit or replacement.',
  },
  {
    q: 'How do I qualify for free express delivery?',
    a: 'All baskets of ₹499 or more automatically unlock free express delivery. You can also apply code FREEDEL at checkout during promotional weekends.',
  },
  {
    q: 'Do you partner with local organic farms?',
    a: 'Yes! Over 70% of our fresh produce is sourced within 120 miles from certified organic and regenerative family farms.',
  },
];

export function ContactUsPage() {
  const { addToast } = useStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'Order Support',
    orderId: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    addToast('Support request received! Our care team will reply within 5 minutes.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <div>
        <Breadcrumbs items={[{ label: 'Contact Us' }]} />
        <div className="bg-gradient-to-br from-emerald-50 via-white to-lime-50 rounded-3xl border border-emerald-100 p-8 sm:p-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-3">
            <MessageSquare className="h-3.5 w-3.5" />
            24/7 CUSTOMER CARE
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            We&apos;re Here to Help With Every Basket
          </h1>
          <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">
            Have a question about an active delivery, want to report freshness feedback, or interested
            in becoming a farm partner? Reach our specialists anytime.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 space-y-4">
          {[
            {
              icon: Phone,
              title: '24/7 Express Support Line',
              value: '+1 (800) 555-7627',
              sub: 'Average wait time under 45 seconds',
            },
            {
              icon: Mail,
              title: 'Customer Care & Partnerships',
              value: 'care@snapbasket.com',
              sub: 'For farm onboarding: farms@snapbasket.com',
            },
            {
              icon: MapPin,
              title: 'San Francisco Flagship Hub',
              value: '480 Howard St, Suite 300, SF, CA 94105',
              sub: 'Serving Bay Area neighborhoods daily',
            },
            {
              icon: Clock,
              title: 'Delivery Operating Hours',
              value: '6:00 AM – 11:30 PM Daily',
              sub: '7 days a week, including holidays',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start gap-4 shadow-xs"
            >
              <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{item.title}</p>
                <p className="font-display font-bold text-slate-900 mt-0.5">{item.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          {submitted ? (
            <div className="text-center py-12 space-y-4">
              <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                Message Received!
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Thanks, <strong>{form.name}</strong>. We sent a confirmation to{' '}
                <strong>{form.email}</strong> and assigned your ticket to a care specialist.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: '', email: '', topic: 'Order Support', orderId: '', message: '' });
                }}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-xl font-extrabold text-slate-900">Send Us a Message</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1.5">Your Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Jordan Lee"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="jordan@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1.5">Topic</label>
                  <select
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                  >
                    <option>Order Support</option>
                    <option>Freshness Guarantee</option>
                    <option>Farm &amp; Supplier Partnership</option>
                    <option>General Inquiry</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1.5">
                    Order ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.orderId}
                    onChange={(e) => setForm({ ...form, orderId: e.target.value })}
                    placeholder="e.g. SB-94821"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1.5">How Can We Help?</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about your order or question..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all"
              >
                <Send className="h-4 w-4" />
                Submit Message
              </button>
            </form>
          )}
        </div>
      </div>

      {/* FAQ Accordion */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-xs">
        <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-6">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-100">
          {FAQS.map((faq, idx) => (
            <div key={faq.q} className="py-4">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full flex items-center justify-between text-left gap-4"
              >
                <span className="font-display font-bold text-slate-900 text-sm sm:text-base">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`h-5 w-5 text-emerald-600 shrink-0 transition-transform ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed pr-8">{faq.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
