import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowDownRight, ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight,
  PlusCircle, ShoppingCart, PackagePlus, Boxes, ReceiptText, Wallet,
  TrendingUp, AlertTriangle, Clock, Trash2, X
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function localDate() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function shiftDate(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function fmtMoney(n) {
  return `Rs. ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function fmtMoneyShort(n) {
  const num = Number(n || 0);
  if (num >= 100000) return `Rs. ${(num / 1000).toFixed(1)}k`;
  return `Rs. ${num.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function CountUp({ value, prefix = '', suffix = '', duration = 700 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const target = Number(value || 0);
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  const isInt = Number.isInteger(Number(value));
  const formatted = isInt ? Math.round(display).toLocaleString() : display.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return <span>{prefix}{formatted}{suffix}</span>;
}

function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded bg-slate-200/80 ${className}`} />;
}

function Toast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <div className={`fixed right-4 top-4 z-50 flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}>
      <span>{toast.message}</span>
      <button type="button" onClick={onClose} className="rounded p-0.5 hover:bg-white/20" aria-label="Close notification"><X className="h-4 w-4" /></button>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isOwner = user?.role === 'shop_owner';
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const date = params.get('date') || localDate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [entryForm, setEntryForm] = useState({ type: 'expense', amount: '', note: '', payment_method: 'Cash' });
  const [savingEntry, setSavingEntry] = useState(false);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  function showToast(type, message) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  }

  async function loadSummary(selectedDate = date) {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/dashboard/summary?date=${encodeURIComponent(selectedDate)}`);
      setData(res.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load dashboard summary.');
    } finally {
      setLoading(false);
    }
  }

  async function loadLedger(selectedDate = date) {
    if (!isOwner) return;
    setLedgerLoading(true);
    try {
      const res = await api.get(`/ledger?date=${encodeURIComponent(selectedDate)}`);
      setLedgerEntries(res.data?.entries || []);
    } catch {
      setLedgerEntries([]);
    } finally {
      setLedgerLoading(false);
    }
  }

  useEffect(() => { loadSummary(date); }, [date]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (isOwner) loadLedger(date); }, [date, isOwner]); // eslint-disable-line react-hooks/exhaustive-deps

  function setDate(next) { setParams({ date: next }); }

  async function handleAddEntry(e) {
    e.preventDefault();
    const amount = Number(entryForm.amount);
    if (Number.isNaN(amount) || amount < 0) { showToast('error', 'Enter a valid amount.'); return; }
    if (!entryForm.type) { showToast('error', 'Select an entry type.'); return; }
    setSavingEntry(true);
    try {
      await api.post('/ledger', {
        entry_date: date,
        type: entryForm.type,
        amount,
        note: entryForm.note || null,
        payment_method: entryForm.payment_method || null,
      });
      setShowEntryModal(false);
      setEntryForm({ type: 'expense', amount: '', note: '', payment_method: 'Cash' });
      showToast('success', entryForm.type === 'opening' ? 'Opening balance saved.' : 'Ledger entry added.');
      await Promise.all([loadSummary(date), loadLedger(date)]);
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Failed to save entry.');
    } finally {
      setSavingEntry(false);
    }
  }

  async function handleDeleteEntry(id) {
    if (!window.confirm('Delete this manual ledger entry?')) return;
    try {
      await api.delete(`/ledger/${id}`);
      showToast('success', 'Entry deleted.');
      await Promise.all([loadSummary(date), loadLedger(date)]);
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Failed to delete entry.');
    }
  }

  const sales = data?.sales || { total_sales_amount: 0, total_bills: 0, total_items_sold: 0, pct_change_vs_yesterday: 0 };
  const pct = Number(sales.pct_change_vs_yesterday || 0);
  const pctUp = pct >= 0;
  const balance = data?.balance;
  const maxChart = useMemo(() => Math.max(1, ...(data?.chart_last_7_days || []).map((d) => Number(d.total_sales_amount || 0))), [data]);

  return (
    <div className="space-y-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Header + date selector */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            {isOwner ? 'Business overview, cash balance, and daily activity.' : 'Your sales activity and stock overview for the selected day.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-secondary inline-flex items-center gap-1" onClick={() => setDate(shiftDate(date, -1))} aria-label="Previous day">
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>
          <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2">
            <CalendarDays className="h-4 w-4 text-slate-500" />
            <input
              type="date"
              className="bg-transparent text-sm text-slate-700 outline-none"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Select date"
            />
          </div>
          <button type="button" className="btn-secondary inline-flex items-center gap-1" onClick={() => setDate(shiftDate(date, 1))} aria-label="Next day">
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {/* Hero cards */}
      <div className={`grid gap-4 ${isOwner ? 'lg:grid-cols-2' : 'lg:grid-cols-1'}`}>
        {/* Today's Sales */}
        <section className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 p-6 text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-emerald-100">Today's Sales</p>
              <div className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {loading ? <Skeleton className="h-10 w-40 bg-emerald-500/40" /> : <CountUp value={sales.total_sales_amount} prefix="Rs. " />}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-emerald-50">
                <span className="rounded-full bg-white/15 px-2.5 py-1">
                  {loading ? '...' : <><CountUp value={sales.total_bills} /> bills</>}
                </span>
                <span className="rounded-full bg-white/15 px-2.5 py-1">
                  {loading ? '...' : <><CountUp value={sales.total_items_sold} /> items sold</>}
                </span>
                {!loading && (
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium ${pctUp ? 'bg-emerald-900/30 text-emerald-50' : 'bg-red-900/30 text-red-100'}`}>
                    {pctUp ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                    {Math.abs(pct)}% vs yesterday
                  </span>
                )}
              </div>
            </div>
            <div className="rounded-xl bg-white/15 p-3">
              <TrendingUp className="h-7 w-7" />
            </div>
          </div>
          <p className="mt-4 text-xs text-emerald-100/90">
            {isOwner ? 'All bills for the selected date.' : 'Your own bills for the selected date.'}
            {data?.sales?.yesterday_total_sales_amount != null && !loading ? ` Yesterday: ${fmtMoney(data.sales.yesterday_total_sales_amount)}.` : ''}
          </p>
        </section>

        {/* Today's Balance (Owner only) */}
        {isOwner && (
          <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 p-6 text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-300">Today's Balance</p>
                <div className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  {loading ? <Skeleton className="h-10 w-40 bg-slate-700" /> : <CountUp value={balance?.closing_balance || 0} prefix="Rs. " />}
                </div>
                <p className="mt-2 text-xs text-slate-300">
                  {lastUpdated ? `Last updated ${lastUpdated.toLocaleTimeString()}` : 'Loading...'}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <Wallet className="h-7 w-7 text-emerald-300" />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-lg bg-white/5 px-3 py-2">
                <p className="text-xs text-slate-400">Opening</p>
                <p className="mt-1 font-semibold text-slate-100">{loading ? '—' : fmtMoneyShort(balance?.opening_balance || 0)}</p>
              </div>
              <div className="rounded-lg bg-emerald-500/10 px-3 py-2">
                <p className="text-xs text-emerald-300">+ Money in</p>
                <p className="mt-1 font-semibold text-emerald-200">{loading ? '—' : fmtMoneyShort(balance?.money_in || 0)}</p>
              </div>
              <div className="rounded-lg bg-amber-500/10 px-3 py-2">
                <p className="text-xs text-amber-300">- Money out</p>
                <p className="mt-1 font-semibold text-amber-200">{loading ? '—' : fmtMoneyShort(balance?.money_out || 0)}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setShowEntryModal(true)} className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
                <PlusCircle className="h-4 w-4" /> Add entry / Set opening
              </button>
              <Link to={`/ledger?date=${encodeURIComponent(date)}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium text-slate-100 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
                View statement
              </Link>
            </div>
          </section>
        )}
      </div>

      {/* Balance breakdown (owner only) */}
      {isOwner && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="card lg:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Balance Breakdown</h2>
                <p className="text-sm text-slate-500">How today's balance was calculated.</p>
              </div>
              <span className="text-xs text-slate-500">{balance?.opening_source === 'manual' ? 'Opening set manually' : 'Opening carried forward'}</span>
            </div>
            {loading ? (
              <div className="mt-4 space-y-3"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-5/6" /><Skeleton className="h-5 w-4/6" /></div>
            ) : (
              <div className="mt-4 space-y-3 text-sm">
                <Row label="Opening balance" value={fmtMoney(balance?.opening_balance || 0)} />
                <Row label="Money in (sales income)" value={`+ ${fmtMoney(balance?.sales_income || 0)}`} valueClass="text-emerald-700" />
                <Row label="Money in (deposits)" value={`+ ${fmtMoney(balance?.deposits || 0)}`} valueClass="text-emerald-700" />
                <Row label="Money out (expenses)" value={`- ${fmtMoney(balance?.expenses || 0)}`} valueClass="text-amber-700" />
                <Row label="Money out (withdrawals)" value={`- ${fmtMoney(balance?.withdrawals || 0)}`} valueClass="text-amber-700" />
                <div className="border-t border-slate-200 pt-3 flex items-center justify-between font-semibold text-slate-900">
                  <span>Closing balance</span>
                  <span>{fmtMoney(balance?.closing_balance || 0)}</span>
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Manual Entries</h2>
              <button type="button" onClick={() => setShowEntryModal(true)} className="text-sm font-medium text-emerald-700 hover:text-emerald-900">+ Add</button>
            </div>
            <p className="text-sm text-slate-500">Expenses, deposits, withdrawals. Auto sale entries cannot be deleted.</p>
            <div className="mt-4 space-y-2 max-h-64 overflow-auto">
              {ledgerLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : ledgerEntries.filter((e) => e.reference_type !== 'sale').length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">No manual entries for this date.</p>
              ) : (
                ledgerEntries.filter((e) => e.reference_type !== 'sale').map((entry) => (
                  <div key={entry.entry_id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate">{entry.note || entry.type}</p>
                      <p className="text-xs text-slate-500">{entry.type} · {entry.direction === 'in' ? '+' : '-'}{fmtMoney(entry.amount)}</p>
                    </div>
                    <button type="button" onClick={() => handleDeleteEntry(entry.entry_id)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Delete entry">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Chart + Quick actions */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Last 7 Days Sales</h2>
              <p className="text-sm text-slate-500">Daily sales total for the selected period ending on {date}.</p>
            </div>
          </div>
          {loading ? (
            <div className="mt-6 flex h-52 items-end gap-3">{[...Array(7)].map((_, i) => <Skeleton key={i} className="h-full flex-1" />)}</div>
          ) : (
            <div className="mt-6">
              <div className="flex h-52 items-end gap-2 sm:gap-3">
                {(data?.chart_last_7_days || []).map((d) => {
                  const val = Number(d.total_sales_amount || 0);
                  const h = Math.max(4, (val / maxChart) * 100);
                  const isSelected = d.date === date;
                  return (
                    <div key={d.date} className="group flex flex-1 flex-col items-center gap-2">
                      <div className="relative w-full flex items-end justify-center h-44">
                        <div className="absolute -top-7 hidden group-hover:block rounded bg-slate-900 px-2 py-1 text-[10px] text-white whitespace-nowrap shadow">
                          {fmtMoney(val)} · {d.total_bills} bills
                        </div>
                        <div
                          className={`w-full max-w-12 rounded-t-md transition-all duration-300 ${isSelected ? 'bg-emerald-600' : 'bg-emerald-300 group-hover:bg-emerald-500'}`}
                          style={{ height: `${h}%` }}
                          title={`${d.date}: ${fmtMoney(val)}`}
                        />
                      </div>
                      <span className={`text-[10px] sm:text-xs ${isSelected ? 'font-semibold text-emerald-700' : 'text-slate-500'}`}>
                        {d.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
              {(data?.chart_last_7_days || []).every((d) => Number(d.total_sales_amount) === 0) && (
                <p className="mt-3 text-center text-sm text-slate-500">No sales in this 7-day period.</p>
              )}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-base font-semibold text-slate-900">Quick Actions</h2>
          <p className="text-sm text-slate-500">Common tasks for daily work.</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <QuickAction to="/sales" icon={ShoppingCart} label="New Sale" />
            <QuickAction to="/medicines" icon={PackagePlus} label="Add Product" />
            <QuickAction to="/stock" icon={Boxes} label="Add Stock" />
            <QuickAction to="/sales/daily" icon={ReceiptText} label="Daily Sales" />
          </div>
        </div>
      </div>

      {/* Low stock / Expiring soon / Recent bills / Top products */}
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Low Stock" subtitle="Products at or below minimum stock. Click to open.">
          {loading ? <Skeleton className="h-24 w-full" /> : (data?.low_stock?.length ? (
            <ul className="divide-y divide-slate-100">
              {data.low_stock.map((p) => (
                <li key={p.medicine_id}>
                  <button type="button" onClick={() => navigate(`/medicines/${p.medicine_id}`)} className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-slate-50 rounded-md px-2 -mx-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                    <div>
                      <p className="font-medium text-slate-800">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.product_type?.replace('_', ' ')} · Min {p.min_stock_level}</p>
                    </div>
                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">{p.quantity} {p.unit}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={AlertTriangle} text="No low-stock products. Stock levels look healthy." />)}
        </Panel>

        <Panel title="Expiring Soon" subtitle="Products expiring in the next 30 days.">
          {loading ? <Skeleton className="h-24 w-full" /> : (data?.expiring_soon?.length ? (
            <ul className="divide-y divide-slate-100">
              {data.expiring_soon.map((p) => (
                <li key={p.medicine_id}>
                  <button type="button" onClick={() => navigate(`/medicines/${p.medicine_id}`)} className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-slate-50 rounded-md px-2 -mx-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                    <div>
                      <p className="font-medium text-slate-800">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.product_type?.replace('_', ' ')} · Qty {p.quantity}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                      <Clock className="h-3.5 w-3.5" /> {String(p.expiry_date).slice(0, 10)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={Clock} text="No products expiring in the next 30 days." />)}
        </Panel>

        <Panel title="Recent Bills" subtitle="Bills for the selected date. Click to open.">
          {loading ? <Skeleton className="h-24 w-full" /> : (data?.recent_bills?.length ? (
            <ul className="divide-y divide-slate-100">
              {data.recent_bills.map((b) => (
                <li key={b.sale_id}>
                  <button type="button" onClick={() => navigate(`/sales/${b.sale_id}/bill`)} className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-slate-50 rounded-md px-2 -mx-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate">{b.bill_number}</p>
                      <p className="text-xs text-slate-500 truncate">{b.customer_name} · {b.item_count} items · {b.sold_by}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-900">{fmtMoney(b.total_amount)}</p>
                      <p className="text-xs text-slate-500">{b.payment_method || '—'}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={ReceiptText} text="No sales yet today." />)}
        </Panel>

        <Panel title="Top Selling Today" subtitle="Best-selling products for the selected date.">
          {loading ? <Skeleton className="h-24 w-full" /> : (data?.top_products?.length ? (
            <ul className="divide-y divide-slate-100">
              {data.top_products.map((p, idx) => (
                <li key={p.medicine_id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">{idx + 1}</span>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.product_type?.replace('_', ' ')} · {p.total_quantity} {p.unit}</p>
                    </div>
                  </div>
                  <span className="font-semibold text-slate-900">{fmtMoney(p.total_amount)}</span>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={TrendingUp} text="No product sales recorded for this date." />)}
        </Panel>
      </div>

      {/* Add entry modal */}
      {showEntryModal && isOwner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Add Ledger Entry</h3>
                <p className="text-sm text-slate-500">For {date}. Opening balance can be set or corrected here.</p>
              </div>
              <button type="button" onClick={() => setShowEntryModal(false)} className="rounded p-1 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleAddEntry} className="mt-4 space-y-4">
              <div>
                <label className="label">Type</label>
                <select className="input" value={entryForm.type} onChange={(e) => setEntryForm((p) => ({ ...p, type: e.target.value }))}>
                  <option value="opening">Opening balance (set/correct)</option>
                  <option value="expense">Expense (money out)</option>
                  <option value="withdrawal">Withdrawal (money out)</option>
                  <option value="deposit">Deposit (money in)</option>
                </select>
              </div>
              <div>
                <label className="label">Amount (Rs.)</label>
                <input className="input" type="number" min="0" step="0.01" value={entryForm.amount} onChange={(e) => setEntryForm((p) => ({ ...p, amount: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Payment method</label>
                <input className="input" value={entryForm.payment_method} onChange={(e) => setEntryForm((p) => ({ ...p, payment_method: e.target.value }))} placeholder="Cash / eSewa / Khalti" maxLength={40} />
              </div>
              <div>
                <label className="label">Note / reason</label>
                <input className="input" value={entryForm.note} onChange={(e) => setEntryForm((p) => ({ ...p, note: e.target.value }))} placeholder="e.g. Shop rent, cash deposit" maxLength={255} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowEntryModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={savingEntry} className="btn-primary">{savingEntry ? 'Saving...' : 'Save Entry'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, valueClass = 'text-slate-800' }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-slate-600">{label}</span>
      <span className={`font-medium ${valueClass}`}>{value}</span>
    </div>
  );
}

function QuickAction({ to, icon: Icon, label }) {
  return (
    <Link to={to} className="group flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
      <span className="rounded-lg bg-white p-2 text-emerald-700 shadow-sm group-hover:bg-emerald-100 transition-colors">
        <Icon className="h-5 w-5" />
      </span>
      <span className="text-sm font-medium text-slate-800">{label}</span>
    </Link>
  );
}

function Panel({ title, subtitle, children }) {
  return (
    <div className="card">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <p className="text-sm text-slate-500">{subtitle}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function EmptyState({ icon: Icon, text }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-8 text-center">
      <Icon className="h-8 w-8 text-slate-300" />
      <p className="mt-2 text-sm text-slate-500">{text}</p>
    </div>
  );
}
