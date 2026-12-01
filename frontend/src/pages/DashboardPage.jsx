import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import LowStockBanner from '../components/LowStockBanner';
import { useAuth } from '../context/AuthContext';
import farmHeroImg from '../assets/images/Veterinarian_at_Golden_Hour_Farm.png';

export default function DashboardPage() {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [sales, setSales] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/medicines'),
      api.get('/medicines/low-stock'),
      api.get('/sales'),
    ])
      .then(([medRes, lowRes, salesRes]) => {
        setMedicines(medRes.data.medicines || []);
        setLowStock(lowRes.data.medicines || []);
        setSales(salesRes.data.sales || []);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      {/* Hero Banner with Veterinary Visual */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-md">
        <img
          src={farmHeroImg}
          alt="Veterinarian inspecting livestock medicine at golden hour"
          className="h-56 w-full object-cover object-center opacity-80 sm:h-64"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/65 to-slate-900/20" />
        <div className="absolute inset-0 flex flex-col justify-end p-6 text-white sm:p-8">
          <span className="mb-2 inline-block w-fit rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-sm">
            {user?.role === 'shop_owner'
              ? 'Shop Owner — Full Administrative Access'
              : 'Shop Staff — Daily Operations'}
          </span>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 max-w-xl text-sm text-slate-200">
            Manage veterinary medicines, monitor real-time stock levels, and generate digital bills in one place.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/sales" className="btn-primary">
              Record New Sale
            </Link>
            <Link
              to="/medicines"
              className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              Manage Medicines
            </Link>
          </div>
        </div>
      </section>

      <LowStockBanner items={lowStock} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 ease-in-out hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm text-slate-500">Total Medicines</p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">{medicines.length}</p>
          <Link
            to="/medicines"
            className="mt-3 inline-block text-xs font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            Manage &amp; Search Medicines &rarr;
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 ease-in-out hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm text-slate-500">Low-Stock Alerts</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">{lowStock.length}</p>
          <Link
            to="/stock"
            className="mt-3 inline-block text-xs font-semibold text-amber-700 transition-colors duration-200 hover:text-amber-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            Inspect Stock Levels &rarr;
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 ease-in-out hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm text-slate-500">Recorded Sales</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">{sales.length}</p>
          <Link
            to="/sales"
            className="mt-3 inline-block text-xs font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            Record New Sale &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
