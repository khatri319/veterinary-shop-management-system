import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import farmHeroImg from '../assets/images/Veterinarian_at_Golden_Hour_Farm.png';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/register-consumer', form);
      saveSession(res.data.token, res.data.user);
      navigate('/catalog');
    } catch (err) {
      const apiMsg = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message;
      setError(apiMsg || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <div className="relative hidden overflow-hidden lg:flex lg:w-1/2">
        <img
          src={farmHeroImg}
          alt="Veterinarian examining medicine bottle in a golden-hour livestock pasture"
          className="absolute inset-0 h-full w-full object-cover object-[22%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/50 to-slate-900/20" />
        <div className="relative z-10 flex w-full flex-col justify-end p-12 text-white">
          <h1 className="text-4xl font-bold leading-tight">
            Veterinary Shop Management System
          </h1>
          <p className="mt-3 max-w-md text-base text-slate-200">
            Create a free consumer account to browse available veterinary medicines, check prices,
            and view in-stock availability.
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-6 sm:px-8 sm:py-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-md sm:p-8">
          <h2 className="text-2xl font-bold text-slate-900">Create Consumer Account</h2>
          <p className="mt-1 text-sm text-slate-600">
            Read-only catalog access for veterinary shop customers
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                className="input-field mt-1"
                placeholder="e.g. Ram Bahadur"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Username</label>
              <input
                type="text"
                required
                value={form.username}
                onChange={(e) => updateField('username', e.target.value)}
                className="input-field mt-1"
                placeholder="e.g. farmer_ram"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="input-field mt-1"
                placeholder="e.g. ram@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Password</label>
              <div className="relative mt-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  className="input-field pr-16"
                  placeholder="Minimum 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-emerald-700"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Confirm Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                className="input-field mt-1"
                placeholder="Re-enter password"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? 'Creating Account...' : 'Create Consumer Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-semibold text-emerald-700 transition-colors hover:text-emerald-900 hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
