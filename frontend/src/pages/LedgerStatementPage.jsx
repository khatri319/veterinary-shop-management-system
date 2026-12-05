import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, Printer, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';

function localDate() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function shift(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function fmt(n) {
  return `Rs. ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function LedgerStatementPage() {
  const [params, setParams] = useSearchParams();
  const date = params.get('date') || localDate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    api.get(`/ledger?date=${encodeURIComponent(date)}`)
      .then((res) => { if (mounted) setData(res.data); })
      .catch((err) => { if (mounted) setError(err?.response?.data?.message || 'Failed to load ledger statement.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [date]);

  function setDate(d) {
    setParams({ date: d });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to={`/?date=${date}`} className="inline-flex items-center gap-1 text-sm text-emerald-700 hover:text-emerald-900 mb-2">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <h1 className="page-title">Cash Statement</h1>
          <p className="page-subtitle">Daily ledger like a bank statement: opening, money in/out, and running balance.</p>
        </div>
        <div className="no-print flex flex-wrap items-center gap-2">
          <button type="button" className="btn-secondary inline-flex items-center gap-1" onClick={() => setDate(shift(date, -1))}><ChevronLeft className="h-4 w-4" />Prev</button>
          <input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
          <button type="button" className="btn-secondary inline-flex items-center gap-1" onClick={() => setDate(shift(date, 1))}>Next<ChevronRight className="h-4 w-4" /></button>
          <button type="button" className="btn-primary inline-flex items-center gap-2" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print
          </button>
        </div>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? (
        <div className="card animate-pulse p-8 text-slate-500">Loading statement...</div>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Opening Balance" value={fmt(data.opening_balance)} note={data.opening_source === 'manual' ? 'Manual for this day' : 'Carried forward'} />
            <Stat label="Money In" value={fmt((data.totals?.income || 0) + (data.totals?.deposit || 0))} note={`Sales ${fmt(data.totals?.income || 0)} + Deposits ${fmt(data.totals?.deposit || 0)}`} tone="green" />
            <Stat label="Money Out" value={fmt((data.totals?.expense || 0) + (data.totals?.withdrawal || 0))} note={`Expenses ${fmt(data.totals?.expense || 0)} + Withdrawals ${fmt(data.totals?.withdrawal || 0)}`} tone="red" />
            <Stat label="Closing Balance" value={fmt(data.closing_balance)} note="End of day balance" tone="emerald" />
          </div>

          <div className="card overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-3 pr-4 font-medium">Time</th>
                  <th className="py-3 pr-4 font-medium">Description</th>
                  <th className="py-3 pr-4 font-medium">Type</th>
                  <th className="py-3 pr-4 font-medium text-right">Money In</th>
                  <th className="py-3 pr-4 font-medium text-right">Money Out</th>
                  <th className="py-3 pr-4 font-medium text-right">Running Balance</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  <td className="py-3 pr-4 text-slate-500">—</td>
                  <td className="py-3 pr-4 font-medium text-slate-800">Opening balance</td>
                  <td className="py-3 pr-4"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">opening</span></td>
                  <td className="py-3 pr-4 text-right text-slate-400">—</td>
                  <td className="py-3 pr-4 text-right text-slate-400">—</td>
                  <td className="py-3 pr-4 text-right font-semibold text-slate-900">{fmt(data.opening_balance)}</td>
                </tr>
                {data.entries?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">No ledger entries for this date. Sales and manual entries will appear here.</td>
                  </tr>
                ) : (
                  data.entries.map((entry) => {
                    const isIn = entry.direction === 'in';
                    return (
                      <tr key={entry.entry_id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 pr-4 text-slate-500">{entry.created_at ? new Date(entry.created_at).toLocaleTimeString() : '—'}</td>
                        <td className="py-3 pr-4">
                          <div className="font-medium text-slate-800">{entry.note || entry.type}</div>
                          <div className="text-xs text-slate-500">
                            {entry.payment_method ? `Payment: ${entry.payment_method}` : ''}
                            {entry.reference_type === 'sale' ? ' · Auto (sale)' : ' · Manual'}
                            {entry.created_by_name ? ` · by ${entry.created_by_name}` : ''}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${isIn ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                            {entry.type}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-right font-medium text-emerald-700">{isIn ? fmt(entry.amount) : '—'}</td>
                        <td className="py-3 pr-4 text-right font-medium text-amber-700">{!isIn ? fmt(entry.amount) : '—'}</td>
                        <td className="py-3 pr-4 text-right font-semibold text-slate-900">{fmt(entry.running_balance)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}

function Stat({ label, value, note, tone }) {
  const toneClass = tone === 'green' ? 'text-emerald-700' : tone === 'red' ? 'text-amber-700' : tone === 'emerald' ? 'text-emerald-800' : 'text-slate-900';
  return (
    <div className="card">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-xl font-bold ${toneClass}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-500">{note}</p>
    </div>
  );
}
