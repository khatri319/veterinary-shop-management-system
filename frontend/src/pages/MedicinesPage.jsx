import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  name: '',
  category: '',
  unit_price: '',
  quantity: '0',
  min_stock_level: '10',
  unit: 'bottle',
  expiry_date: '',
  description: '',
};

export default function MedicinesPage() {
  const { user } = useAuth();
  const isOwner = user?.role === 'shop_owner';

  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadMedicines(query = search) {
    try {
      const res = await api.get('/medicines', { params: query ? { search: query } : {} });
      setMedicines(res.data.medicines || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load medicines.');
    }
  }

  useEffect(() => {
    loadMedicines('');
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadMedicines(search);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await api.put(`/medicines/${editingId}`, form);
        setMessage('Medicine updated successfully.');
      } else {
        await api.post('/medicines', form);
        setMessage('Medicine added successfully.');
      }
      setForm(emptyForm);
      setEditingId(null);
      loadMedicines(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  }

  function startEdit(med) {
    setEditingId(med.medicine_id);
    setForm({
      name: med.name,
      category: med.category,
      unit_price: String(med.unit_price),
      quantity: String(med.quantity),
      min_stock_level: String(med.min_stock_level),
      unit: med.unit,
      expiry_date: med.expiry_date ? med.expiry_date.slice(0, 10) : '',
      description: med.description || '',
    });
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this medicine record?')) return;
    setError('');
    setMessage('');
    try {
      await api.delete(`/medicines/${id}`);
      setMessage('Medicine deleted.');
      loadMedicines(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete medicine.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Veterinary Medicines</h1>
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine by name..."
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Search
          </button>
        </form>
      </div>

      {message && <div className="rounded border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</div>}
      {error && <div className="rounded border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      {isOwner && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">
            {editingId ? 'Update Medicine' : 'Add New Medicine'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              required
              placeholder="Medicine Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Category (e.g. Antibiotic)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Unit Price (NPR)"
              value={form.unit_price}
              onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {!editingId && (
              <input
                type="number"
                min="0"
                placeholder="Initial Stock Quantity"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            )}
            <input
              type="number"
              min="0"
              placeholder="Min Stock Level"
              value={form.min_stock_level}
              onChange={(e) => setForm({ ...form, min_stock_level: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Unit (bottle, strip, vial)"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={form.expiry_date}
              onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              {editingId ? 'Save Changes' : 'Add Medicine'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-100 text-left text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Unit Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              {isOwner && <th className="px-4 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {medicines.map((med) => (
              <tr key={med.medicine_id}>
                <td className="px-4 py-3 font-medium text-slate-900">{med.name}</td>
                <td className="px-4 py-3 text-slate-600">{med.category}</td>
                <td className="px-4 py-3">NPR {Number(med.unit_price).toFixed(2)}</td>
                <td className="px-4 py-3">
                  {med.quantity} {med.unit}
                </td>
                <td className="px-4 py-3">
                  {med.is_low_stock ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      Low Stock
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      In Stock
                    </span>
                  )}
                </td>
                {isOwner && (
                  <td className="flex gap-2 px-4 py-3">
                    <button
                      onClick={() => startEdit(med)}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(med.medicine_id)}
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
