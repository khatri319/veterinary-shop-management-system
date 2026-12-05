import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { PRODUCT_TYPE_LABELS } from '../constants/productCatalog';
import { useAuth } from '../context/AuthContext';

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftDate(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function money(v) {
  return `NPR ${Number(v || 0).toFixed(2)}`;
}

export default function DailySalesPage() {
  const { user } = useAuth();
  const isOwner = user?.role === 'shop_owner';
  const [date, setDate] = useState(todayStr());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load(targetDate = date) {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/sales/daily', { params: { date: targetDate } });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load daily sales summary.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const maxTypeAmount = useMemo(() => {
    const vals = (data?.by_product_type || []).map((r) => Number(r.total_amount || 0));
    return Math.max(1, ...vals);
  }, [data]);

  const summary = data?.summary || { total_sales_amount: 0, total_bills: 0, total_items_sold: 0 };
  const byType = data?.by_product_type || [];
  const byAnimal = data?.by_animal || [];
  const topProducts = data?.top_products || [];
  const bills = data?.bills || [];

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Daily Sales</h1>
          <p className="mt-1 text-sm text-slate-600">
            {isOwner ? 'Viewing all bills for the selected day.' : 'Viewing your own bills for the selected day.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-secondary" onClick={() => setDate((d) => shiftDate(d, -1))}>
            &larr; Previous day
          </button>
          <input
            type="date"
            value={date}
            max={todayStr()}
            onChange={(e) => setDate(e.target.value)}
            className="input-field w-auto"
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setDate((d) => shiftDate(d, 1))}
            disabled={date >= todayStr()}
          >
            Next day &rarr;
          </button>
          <button type="button" className="btn-primary" onClick={() => window.print()}>
            Print daily report
          </button>
        </div>
      </div>

      <div className="hidden print:block">
        <h1 className="text-2xl font-bold text-slate-900">Daily Sales Report</h1>
        <p className="text-sm text-slate-600">Date: {date} {isOwner ? '(All bills)' : `(Bills by ${user?.name || 'staff'})`}</p>
      </div>

      {error && (
        <div className="no-print rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">Loading daily sales...</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Sales Amount</p>
              <p className="mt-2 text-3xl font-bold text-emerald-700">{money(summary.total_sales_amount)}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Number of Bills</p>
              <p className="mt-2 text-3xl font-bold text-slate-800">{summary.total_bills}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Items Sold</p>
              <p className="mt-2 text-3xl font-bold text-slate-800">{summary.total_items_sold}</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Breakdown by Product Type</h2>
              {byType.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No sales for this day.</p>
              ) : (
                <div className="mt-4 space-y-4">
                  {byType.map((row) => {
                    const pct = Math.round((Number(row.total_amount) / maxTypeAmount) * 100);
                    return (
                      <div key={row.product_type}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="font-medium text-slate-800">
                            {PRODUCT_TYPE_LABELS[row.product_type] || row.product_type}
                          </span>
                          <span className="text-slate-600">
                            {money(row.total_amount)} · {row.total_quantity} item(s)
                          </span>
                        </div>
                        <div className="h-3 w-full rounded-full bg-slate-100">
                          <div
                            className="h-3 rounded-full bg-emerald-600 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Breakdown by Animal</h2>
              {byAnimal.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No animal-mapped sales for this day.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="text-left text-xs font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="py-2 pr-4">Animal</th>
                        <th className="py-2 pr-4">Qty Sold</th>
                        <th className="py-2">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {byAnimal.map((row) => (
                        <tr key={row.animal}>
                          <td className="py-2 pr-4 font-medium text-slate-800">{row.animal}</td>
                          <td className="py-2 pr-4 text-slate-600">{row.total_quantity}</td>
                          <td className="py-2 text-slate-700">{money(row.total_amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Top 5 Selling Products</h2>
            {topProducts.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No products sold on this day.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Product</th>
                      <th className="px-3 py-2">Type</th>
                      <th className="px-3 py-2">Qty Sold</th>
                      <th className="px-3 py-2">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {topProducts.map((p) => (
                      <tr key={p.medicine_id}>
                        <td className="px-3 py-2 font-medium text-slate-900">{p.name}</td>
                        <td className="px-3 py-2 text-slate-600">{PRODUCT_TYPE_LABELS[p.product_type] || p.product_type}</td>
                        <td className="px-3 py-2 text-slate-700">{p.total_quantity} {p.unit}</td>
                        <td className="px-3 py-2 font-semibold text-slate-800">{money(p.total_amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-800">
              Bills for {date}
            </div>
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-100 text-left text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Bill #</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Staff</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3 no-print">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bills.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-slate-500">No bills found for this day.</td>
                  </tr>
                ) : (
                  bills.map((b) => (
                    <tr key={b.sale_id} className="table-row-hover">
                      <td className="px-4 py-3 font-mono text-xs font-semibold">{b.bill_number}</td>
                      <td className="px-4 py-3 text-slate-600">{new Date(b.sale_date).toLocaleTimeString()}</td>
                      <td className="px-4 py-3">{b.sold_by}</td>
                      <td className="px-4 py-3">{b.item_count}</td>
                      <td className="px-4 py-3 font-semibold">{money(b.total_amount)}</td>
                      <td className="px-4 py-3 no-print">
                        <Link
                          to={`/sales/${b.sale_id}/bill`}
                          className="text-xs font-semibold text-emerald-700 hover:underline"
                        >
                          Open / Print
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
