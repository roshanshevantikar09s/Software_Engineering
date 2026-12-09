import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  ArrowLeft,
  Info,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { authService, mapFirebaseError } from '../services/authService';
import { Logo } from '../components/common/Logo';

export function LoginPage() {
  const { loginWithEmail, loginWithGoogle, resetPassword } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from || '/dashboard';
  const guardMessage = location.state?.message || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState(guardMessage);
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateLoginForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) errors.email = 'Email address is required.';
    else if (!emailRegex.test(email.trim())) errors.email = 'Please enter a valid email address.';

    if (!password) errors.password = 'Password is required.';
    else if (password.length < 6) errors.password = 'Password must be at least 6 characters.';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!validateLoginForm()) return;

    setIsSubmitting(true);
    try {
      const profile = await loginWithEmail({
        email: email.trim(),
        password,
        remember: rememberMe,
      });
      setSuccessMessage(`Signed in successfully as ${profile.name}. Redirecting...`);
      setTimeout(() => {
        navigate(profile.role === 'admin' ? '/admin' : redirectPath, { replace: true });
      }, 450);
    } catch (err) {
      setErrorMessage(mapFirebaseError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);
    try {
      const profile = await loginWithGoogle(rememberMe);
      setSuccessMessage(`Signed in with Google as ${profile.name}. Redirecting...`);
      setTimeout(() => {
        navigate(profile.role === 'admin' ? '/admin' : redirectPath, { replace: true });
      }, 450);
    } catch (err) {
      setErrorMessage(mapFirebaseError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!resetEmail.trim() || !emailRegex.test(resetEmail.trim())) {
      setErrorMessage('Please enter a valid email address to receive the reset link.');
      return;
    }
    setIsSubmitting(true);
    try {
      await resetPassword(resetEmail.trim());
      setSuccessMessage(
        `Password reset email sent to ${resetEmail.trim()}. Check your inbox (and spam folder).`
      );
    } catch (err) {
      setErrorMessage(mapFirebaseError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-[#F8FAF7] via-white to-emerald-50/70">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-emerald-950/5 p-7 sm:p-8 space-y-5 animate-fade-up">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3">
            <Logo size="lg" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            {forgotMode ? 'Reset Your Password' : 'Sign In to SnapBasket'}
          </h1>
          <p className="text-sm text-slate-500">
            {forgotMode
              ? 'Enter your registered email and we will send a Firebase reset link.'
              : 'Access your orders, wishlist, saved addresses, and express checkout.'}
          </p>
        </div>

        {/* Firebase Configuration Notice (shown only when .env is not populated yet) */}
        {!authService.isFirebaseConfigured && (
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
            <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Firebase keys not detected in <code className="font-mono">.env</code> — running in local
              auth preview mode. Copy <code className="font-mono">.env.example</code> to{' '}
              <code className="font-mono">.env</code> to connect live Firebase Auth &amp; Firestore.
            </span>
          </div>
        )}

        {/* Error & Success Banners */}
        {errorMessage && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start gap-2.5"
          >
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-start gap-2.5"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        {forgotMode ? (
          <form onSubmit={handleForgotPassword} noValidate className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
            >
              <KeyRound className="h-4 w-4" />
              <span>{isSubmitting ? 'Sending Reset Link...' : 'Send Password Reset Link'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setErrorMessage('');
                setSuccessMessage('');
              }}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-emerald-700 inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Login
            </button>
          </form>
        ) : (
          <>
            <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: '' });
                    }}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border focus:bg-white outline-none text-sm transition-colors ${
                      fieldErrors.email
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                    placeholder="you@example.com"
                  />
                </div>
                {fieldErrors.email && (
                  <p className="text-xs text-rose-600 font-medium mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setResetEmail(email);
                      setErrorMessage('');
                      setSuccessMessage('');
                    }}
                    className="text-xs text-emerald-700 font-semibold hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
                    }}
                    className={`w-full pl-10 pr-11 py-3 rounded-xl bg-slate-50 border focus:bg-white outline-none text-sm transition-colors ${
                      fieldErrors.password
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-xs text-rose-600 font-medium mt-1">{fieldErrors.password}</p>
                )}
              </div>

              <label className="flex items-center justify-between cursor-pointer select-none">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded accent-emerald-600"
                  />
                  Remember login session
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
              >
                <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="shrink mx-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Or continue with
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            {/* Google Sign-In */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGoogleSignIn}
              className="w-full py-3 px-4 rounded-2xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm inline-flex items-center justify-center gap-2.5 transition-all"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.23 1.16-3.26 0-6.02-2.2-7-5.16H1.01v3.14C3.05 21.2 7.21 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5 14.09c-.25-.73-.39-1.51-.39-2.31s.14-1.58.39-2.31V6.33H1.01C.37 7.6 0 9.03 0 11.78s.37 4.18 1.01 5.45l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.8 1.01 6.86l3.99 3.14C5.98 6.95 8.74 4.75 12 4.75z"
                />
              </svg>
              <span>Sign in with Google</span>
            </button>
          </>
        )}

        <p className="text-center text-sm text-slate-600 pt-1">
          New to SnapBasket?{' '}
          <Link to="/register" className="font-bold text-emerald-700 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
