import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import LowStockBanner from '../components/LowStockBanner';
import { useAuth } from '../context/AuthContext';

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
    <div>
      <h1 className="text-2xl font-bold text-slate-900">
        Welcome, {user?.name}
      </h1>
      <p className="mb-6 text-sm text-slate-600">
        Role: {user?.role === 'shop_owner' ? 'Shop Owner (Full Administrative Access)' : 'Shop Staff (Daily Operations)'}
      </p>

      <LowStockBanner items={lowStock} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Medicines</p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">{medicines.length}</p>
          <Link to="/medicines" className="mt-3 inline-block text-xs font-semibold text-emerald-700 hover:underline">
            Manage & Search Medicines &rarr;
          </Link>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Low-Stock Alerts</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">{lowStock.length}</p>
          <Link to="/stock" className="mt-3 inline-block text-xs font-semibold text-amber-700 hover:underline">
            Inspect Stock Levels &rarr;
          </Link>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Recorded Sales</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">{sales.length}</p>
          <Link to="/sales" className="mt-3 inline-block text-xs font-semibold text-emerald-700 hover:underline">
            Record New Sale &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
