import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { PLACEHOLDER_MEDICINE_IMAGE, resolveMedicineImage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MedicineCard from '../components/MedicineCard';

const emptyForm = {
  name: '',
  category: '',
  short_description: '',
  unit_price: '',
  quantity: '0',
  min_stock_level: '10',
  unit: 'bottle',
  expiry_date: '',
  description: '',
};

export default function MedicinesPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'shop_owner' || user?.role === 'shop_staff';

  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('cards');
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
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

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadMedicines(search);
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Image size must be 2MB or smaller.');
      return;
    }
    setError('');
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setPreviewUrl('');
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    const payload = new FormData();
    payload.append('name', form.name);
    payload.append('category', form.category);
    payload.append('short_description', form.short_description);
    payload.append('unit_price', form.unit_price);
    if (!editingId) {
      payload.append('quantity', form.quantity || '0');
    }
    payload.append('min_stock_level', form.min_stock_level || '10');
    payload.append('unit', form.unit || 'bottle');
    if (form.expiry_date) payload.append('expiry_date', form.expiry_date);
    if (form.description) payload.append('description', form.description);
    if (imageFile) payload.append('image', imageFile);

    try {
      if (editingId) {
        await api.put(`/medicines/${editingId}`, payload);
        setMessage('Medicine updated successfully.');
      } else {
        await api.post('/medicines', payload);
        setMessage('Medicine added successfully.');
      }
      resetForm();
      loadMedicines(search);
    } catch (err) {
      const apiErr = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message;
      setError(apiErr || 'Operation failed.');
    }
  }

  function startEdit(med) {
    setEditingId(med.medicine_id);
    setImageFile(null);
    setPreviewUrl(resolveMedicineImage(med.image_url));
    setForm({
      name: med.name,
      category: med.category,
      short_description: med.short_description || '',
      unit_price: String(med.unit_price),
      quantity: String(med.quantity),
      min_stock_level: String(med.min_stock_level),
      unit: med.unit,
      expiry_date: med.expiry_date ? med.expiry_date.slice(0, 10) : '',
      description: med.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search medicine by name..."
              className="input-field w-56"
            />
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>
          <div className="flex rounded-lg border border-slate-300 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                viewMode === 'cards' ? 'bg-emerald-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                viewMode === 'table' ? 'bg-emerald-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Table
            </button>
          </div>
        </div>
      </div>

      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {canManage && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {editingId ? 'Update Medicine' : 'Add New Medicine'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              required
              placeholder="Medicine Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
            <input
              required
              placeholder="Category (e.g. Antibiotic)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            />
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Unit Price (NPR)"
              value={form.unit_price}
              onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
              className="input-field"
            />
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-600">
                  Short Description (shown on cards)
                </label>
                <span className="text-xs text-slate-400">
                  {form.short_description.length}/100
                </span>
              </div>
              <input
                maxLength={100}
                placeholder="e.g. Broad-spectrum antibiotic for cattle"
                value={form.short_description}
                onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                Medicine Image (JPG/PNG/WebP, max 2MB)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="input-field mt-1 py-1.5 text-xs file:mr-3 file:rounded file:border-0 file:bg-emerald-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
              />
            </div>
            {!editingId && (
              <input
                type="number"
                min="0"
                placeholder="Initial Stock Quantity"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="input-field"
              />
            )}
            <input
              type="number"
              min="0"
              placeholder="Min Stock Level"
              value={form.min_stock_level}
              onChange={(e) => setForm({ ...form, min_stock_level: e.target.value })}
              className="input-field"
            />
            <input
              placeholder="Unit (bottle, strip, vial)"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="input-field"
            />
            <input
              type="date"
              value={form.expiry_date}
              onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
              className="input-field"
            />
            <input
              placeholder="Detailed description (optional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field sm:col-span-2"
            />
          </div>

          {previewUrl && (
            <div className="mt-4 flex items-center gap-3">
              <img
                src={previewUrl}
                alt="Medicine preview"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = PLACEHOLDER_MEDICINE_IMAGE;
                }}
                className="h-16 w-24 rounded-lg border border-slate-200 object-cover"
              />
              <span className="text-xs text-slate-500">Image preview</span>
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <button type="submit" className="btn-primary">
              {editingId ? 'Save Changes' : 'Add Medicine'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-secondary">
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {viewMode === 'cards' ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {medicines.map((med) => (
            <MedicineCard
              key={med.medicine_id}
              medicine={med}
              canManage={canManage}
              onEdit={startEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-100 text-left text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Medicine</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Short Description</th>
                <th className="px-4 py-3">Unit Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                {canManage && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {medicines.map((med) => (
                <tr key={med.medicine_id} className="table-row-hover">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveMedicineImage(med.image_url)}
                        alt={med.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = PLACEHOLDER_MEDICINE_IMAGE;
                        }}
                        className="h-10 w-10 rounded-md border border-slate-200 object-cover"
                      />
                      <Link
                        to={`/medicines/${med.medicine_id}`}
                        className="font-medium text-slate-900 hover:text-emerald-700 hover:underline"
                      >
                        {med.name}
                      </Link>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{med.category}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-slate-600">
                    {med.short_description || '—'}
                  </td>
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
                  {canManage && (
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(med)}
                          className="text-xs font-semibold text-blue-600 transition-colors hover:text-blue-800 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(med.medicine_id)}
                          className="text-xs font-semibold text-rose-600 transition-colors hover:text-rose-800 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
