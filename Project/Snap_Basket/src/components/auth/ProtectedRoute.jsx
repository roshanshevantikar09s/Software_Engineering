import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LayoutDashboard } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthLoading } = useStore();
  const location = useLocation();

  if (isAuthLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="h-9 w-9 rounded-full border-3 border-emerald-600 border-t-transparent animate-spin" />
          <p className="text-sm font-medium">Verifying your SnapBasket session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: allowedRoles?.includes('admin')
            ? 'Please sign in with a verified Admin account to access the Admin Dashboard.'
            : 'Please sign in to access your SnapBasket account.',
        }}
      />
    );
  }

  const requiresAdmin = allowedRoles?.includes('admin') && !allowedRoles?.includes('user');
  const hasAdminPrivilege = user.role === 'admin' && user.isVerifiedAdmin === true;

  if ((requiresAdmin && !hasAdminPrivilege) || (allowedRoles && !allowedRoles.includes(user.role))) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-rose-200 p-8 sm:p-10 text-center shadow-lg">
          <div className="h-16 w-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-5">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold uppercase tracking-wider mb-3">
            403 · Verified Admin Required
          </span>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Admin Access Restricted
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            You are signed in as <strong>{user.email}</strong> (role:{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800">{user.role}</code>
            ). Only accounts verified via Firebase Custom Claims or trusted backend verification can
            access the Admin Dashboard.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" />
              User Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
