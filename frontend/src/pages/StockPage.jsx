import { useEffect, useState } from 'react';
import api from '../services/api';
import LowStockBanner from '../components/LowStockBanner';
import { useAuth } from '../context/AuthContext';

export default function StockPage() {
  const { user } = useAuth();
  const isOwner = user?.role === 'shop_owner';

  const [medicines, setMedicines] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [movements, setMovements] = useState([]);
  const [medicineId, setMedicineId] = useState('');
  const [movementType, setMovementType] = useState('RESTOCK');
  const [quantityChange, setQuantityChange] = useState('');
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    const [medRes, lowRes, movRes] = await Promise.all([
      api.get('/medicines'),
      api.get('/medicines/low-stock'),
      api.get('/stock/movements'),
    ]);
    setMedicines(medRes.data.medicines || []);
    setLowStock(lowRes.data.medicines || []);
    setMovements(movRes.data.movements || []);
  }

  useEffect(() => {
    loadData().catch(() => {});
  }, []);

  async function handleAdjust(e) {
    e.preventDefault();
    setFeedback('');
    setError('');
    try {
      await api.post('/stock/adjust', {
        medicine_id: Number(medicineId),
        movement_type: movementType,
        quantity_change: Number(quantityChange),
        reason,
      });
      setFeedback('Stock updated successfully.');
      setQuantityChange('');
      setReason('');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Stock update failed.');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Stock Management</h1>

      <LowStockBanner items={lowStock} />

      {feedback && <div className="rounded border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{feedback}</div>}
      {error && <div className="rounded border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      {isOwner && (
        <form onSubmit={handleAdjust} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Restock / Adjust Inventory</h2>
          <div className="grid gap-4 sm:grid-cols-4">
            <select
              required
              value={medicineId}
              onChange={(e) => setMedicineId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select medicine...</option>
              {medicines.map((m) => (
                <option key={m.medicine_id} value={m.medicine_id}>
                  {m.name} (Current: {m.quantity})
                </option>
              ))}
            </select>
            <select
              value={movementType}
              onChange={(e) => setMovementType(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="RESTOCK">RESTOCK (+)</option>
              <option value="ADJUSTMENT">ADJUSTMENT (+/-)</option>
            </select>
            <input
              required
              type="number"
              placeholder="Quantity Change (e.g. 25)"
              value={quantityChange}
              onChange={(e) => setQuantityChange(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Reason / Note"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Update Stock
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-800">
          Recent Stock Movements
        </div>
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-100 text-left text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Medicine</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Change</th>
              <th className="px-4 py-3">Prev &rarr; New</th>
              <th className="px-4 py-3">By</th>
              <th className="px-4 py-3">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {movements.map((mv) => (
              <tr key={mv.movement_id}>
                <td className="px-4 py-3 font-medium">{mv.medicine_name}</td>
                <td className="px-4 py-3">{mv.movement_type}</td>
                <td className="px-4 py-3 font-semibold">
                  {mv.quantity_change > 0 ? `+${mv.quantity_change}` : mv.quantity_change}
                </td>
                <td className="px-4 py-3">
                  {mv.previous_quantity} &rarr; {mv.new_quantity}
                </td>
                <td className="px-4 py-3">{mv.performed_by}</td>
                <td className="px-4 py-3 text-slate-600">{mv.reason || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
