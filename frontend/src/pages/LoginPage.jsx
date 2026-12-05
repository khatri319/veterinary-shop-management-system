import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import farmHeroImg from '../assets/images/Veterinarian_at_Golden_Hour_Farm.png';

const ROLE_HINTS = {
  consumer: {
    label: 'Consumer',
    placeholder: 'e.g. farmer_ram or ram@example.com',
    description: 'Browse the read-only veterinary medicine catalog, prices, and availability.',
  },
  shop_staff: {
    label: 'Staff',
    placeholder: 'e.g. staff_sita or sita@vetshop.local',
    description: 'Manage medicines, record customer sales, generate bills, and check stock.',
  },
  shop_owner: {
    label: 'Owner',
    placeholder: 'e.g. owner_bhisma or owner@vetshop.local',
    description: 'Full administrative access to users, medicines, stock adjustments, and sales.',
  },
};

const ROLE_ACCOUNT_LABELS = {
  consumer: 'Consumer',
  shop_staff: 'Shop Staff',
  shop_owner: 'Shop Owner',
};

export default function LoginPage() {
  const [selectedHint, setSelectedHint] = useState('consumer');
  const [identifier, setIdentifier] = useState(() => localStorage.getItem('vetshop_last_user') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('vetshop_last_user')));
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { saveSession } = useAuth();
  const navigate = useNavigate();

  function handleKeyEvent(e) {
    if (e.getModifierState) {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your username/email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', { identifier, password });
      const actualRole = res.data?.user?.role;
      if (actualRole && selectedHint !== actualRole) {
        const roleLabel = ROLE_ACCOUNT_LABELS[actualRole] || actualRole;
        const tabLabel = ROLE_HINTS[actualRole]?.label || roleLabel;
        setError(`This account is a ${roleLabel}. Choose the ${tabLabel} tab.`);
        return;
      }

      if (rememberMe) {
        localStorage.setItem('vetshop_last_user', identifier.trim());
      } else {
        localStorage.removeItem('vetshop_last_user');
      }
      saveSession(res.data.token, res.data.user);
      navigate(res.data.user.role === 'consumer' ? '/catalog' : '/');
    } catch (err) {
      if (!err.response) {
        setError('Cannot reach the server. Please make sure the backend is running.');
      } else {
        setError(err.response?.data?.message || 'Login failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const activeHint = ROLE_HINTS[selectedHint];

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      {/* Desktop Split-Screen Left Image Panel */}
      <div className="relative hidden overflow-hidden bg-slate-900 lg:flex lg:w-1/2">
        <img
          src={farmHeroImg}
          alt="Veterinarian examining medicine bottle in a golden-hour livestock pasture"
          className="absolute inset-0 h-full w-full object-cover object-[22%_center] opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/40 to-transparent" />
        <div className="relative z-10 flex w-full flex-col justify-end p-12 text-white">
          <div className="max-w-lg space-y-4">
            <h1 className="text-4xl font-bold leading-tight tracking-tight">
              Veterinary Shop Management System
            </h1>
            <p className="text-base text-slate-200">
              Reliable digital medicine catalog, real-time stock tracking, automatic billing, and
              role-based access for veterinary shops and farmers.
            </p>
            <div className="flex flex-wrap gap-2 pt-2 text-xs font-medium text-emerald-100">
              <span className="rounded-lg bg-emerald-800/70 px-3 py-1.5 backdrop-blur-sm">
                Role-Based Access
              </span>
              <span className="rounded-lg bg-emerald-800/70 px-3 py-1.5 backdrop-blur-sm">
                Auto Stock Deduction
              </span>
              <span className="rounded-lg bg-emerald-800/70 px-3 py-1.5 backdrop-blur-sm">
                Digital Customer Bills
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Header Banner */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-900 lg:hidden">
        <img
          src={farmHeroImg}
          alt="Veterinary Shop Management System"
          className="h-full w-full object-cover object-[20%_15%] opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/40 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h1 className="text-lg font-bold leading-snug">Veterinary Shop Management System</h1>
          <p className="text-xs text-slate-200">Medicines, stock &amp; billing made simple</p>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="flex flex-1 items-center justify-center px-4 py-6 sm:px-8 sm:py-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-md sm:p-8">
          <h2 className="text-2xl font-bold text-slate-900">Sign In</h2>
          <p className="mt-1 text-sm text-slate-600">
            Access your veterinary shop or consumer account
          </p>

          {/* Interactive Role Helper Tabs */}
          <div className="mt-5">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Login as
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
              {Object.entries(ROLE_HINTS).map(([key, item]) => {
                const active = selectedHint === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedHint(key)}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition-all duration-200 ease-in-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                      active
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 rounded-lg border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
              {activeHint.description}
            </p>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-sm font-medium text-slate-700"
              >
                Username or Email
              </label>
              <div className="relative mt-1">
                <input
                  id="login-identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="input-field pr-16"
                  placeholder={activeHint.placeholder}
                />
                {identifier.trim().length >= 3 && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-emerald-600">
                    Ready
                  </span>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={handleKeyEvent}
                  onKeyDown={handleKeyEvent}
                  className="input-field pr-16"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-semibold text-slate-600 transition-colors duration-200 hover:bg-slate-100 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {capsLockOn && (
                <p className="mt-1 text-xs font-medium text-amber-700">
                  Caps Lock is currently ON.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                Remember username
              </label>
              <span className="text-slate-400">Role verified by server</span>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
            New customer?{' '}
            <Link
              to="/register"
              className="font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              Create consumer account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
