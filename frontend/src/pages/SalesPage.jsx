import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function SalesPage() {
  const [medicines, setMedicines] = useState([]);
  const [sales, setSales] = useState([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [selectedMedId, setSelectedMedId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [cart, setCart] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function loadAll() {
    const [medRes, salesRes] = await Promise.all([api.get('/medicines'), api.get('/sales')]);
    setMedicines(medRes.data.medicines || []);
    setSales(salesRes.data.sales || []);
  }

  useEffect(() => {
    loadAll().catch(() => {});
  }, []);

  function addToCart() {
    setError('');
    const med = medicines.find((m) => String(m.medicine_id) === String(selectedMedId));
    const qty = Number(quantity);
    if (!med) {
      setError('Select a medicine first.');
      return;
    }
    if (!Number.isInteger(qty) || qty <= 0) {
      setError('Quantity must be a positive whole number.');
      return;
    }
    if (qty > med.quantity) {
      setError(`Only ${med.quantity} ${med.unit} available in stock.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.medicine_id === med.medicine_id);
      if (existing) {
        const newQty = existing.quantity + qty;
        if (newQty > med.quantity) {
          setError(`Total quantity exceeds available stock (${med.quantity}).`);
          return prev;
        }
        return prev.map((item) =>
          item.medicine_id === med.medicine_id ? { ...item, quantity: newQty } : item
        );
      }
      return [
        ...prev,
        {
          medicine_id: med.medicine_id,
          name: med.name,
          unit: med.unit,
          unit_price: Number(med.unit_price),
          quantity: qty,
        },
      ];
    });
    setQuantity('1');
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((item) => item.medicine_id !== id));
  }

  const grandTotal = cart.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

  async function submitSale(e) {
    e.preventDefault();
    setError('');
    if (cart.length === 0) {
      setError('Add at least one medicine to the sale.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/sales', {
        customer_name: customerName,
        items: cart.map((c) => ({ medicine_id: c.medicine_id, quantity: c.quantity })),
      });
      navigate(`/sales/${res.data.bill.sale_id}/bill`, {
        state: { lowStockWarnings: res.data.low_stock_warnings || [] },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record sale.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Record Sale & Billing</h1>

      {error && <div className="rounded border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      <form onSubmit={submitSale} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-4">
          <input
            type="text"
            placeholder="Customer Name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={selectedMedId}
            onChange={(e) => setSelectedMedId(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          >
            <option value="">Choose medicine...</option>
            {medicines.map((m) => (
              <option key={m.medicine_id} value={m.medicine_id} disabled={m.quantity <= 0}>
                {m.name} — NPR {Number(m.unit_price).toFixed(2)} (Stock: {m.quantity})
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={addToCart}
              className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-900"
            >
              Add Item
            </button>
          </div>
        </div>

        {cart.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-100 text-left text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-2">Medicine</th>
                  <th className="px-4 py-2">Unit Price</th>
                  <th className="px-4 py-2">Qty</th>
                  <th className="px-4 py-2">Line Total</th>
                  <th className="px-4 py-2">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cart.map((item) => (
                  <tr key={item.medicine_id}>
                    <td className="px-4 py-2 font-medium">{item.name}</td>
                    <td className="px-4 py-2">NPR {item.unit_price.toFixed(2)}</td>
                    <td className="px-4 py-2">{item.quantity}</td>
                    <td className="px-4 py-2 font-semibold">
                      NPR {(item.unit_price * item.quantity).toFixed(2)}
                    </td>
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.medicine_id)}
                        className="text-xs text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <div className="text-lg font-bold text-slate-900">
            Automatic Total: NPR {grandTotal.toFixed(2)}
          </div>
          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {submitting ? 'Processing...' : 'Complete Sale & Generate Bill'}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-800">
          Recent Sales History
        </div>
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-100 text-left text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Bill #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total Amount</th>
              <th className="px-4 py-3">Sold By</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Bill</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.map((s) => (
              <tr key={s.sale_id}>
                <td className="px-4 py-3 font-mono text-xs font-semibold">{s.bill_number}</td>
                <td className="px-4 py-3">{s.customer_name}</td>
                <td className="px-4 py-3 font-semibold">NPR {Number(s.total_amount).toFixed(2)}</td>
                <td className="px-4 py-3">{s.sold_by}</td>
                <td className="px-4 py-3 text-slate-600">{new Date(s.sale_date).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <Link
                    to={`/sales/${s.sale_id}/bill`}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    View Bill
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
