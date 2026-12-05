import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { resolveMedicineImage } from '../services/api';
import ProductImage from '../components/ProductImage';
import { PawPrint, Bird, Fish } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import MedicineCard from '../components/MedicineCard';
import {
  PRODUCT_TYPES,
  PRODUCT_TYPE_LABELS,
  CATEGORIES_BY_TYPE,
  ANIMALS,
  FOOD_TYPES,
  getCategoriesForType,
} from '../constants/productCatalog';

const TYPE_TABS = [
  { key: '', label: 'All' },
  { key: 'medicine', label: 'Medicines' },
  { key: 'pet_food', label: 'Pet Food' },
  { key: 'item', label: 'Items' },
];

const GROUP_ICONS = { Mammals: PawPrint, Birds: Bird, Fish: Fish };

const emptyForm = {
  name: '',
  product_type: 'medicine',
  category: '',
  brand: '',
  pack_size: '',
  food_type: '',
  short_description: '',
  suitable_for: '',
  unit_price: '',
  quantity: '0',
  min_stock_level: '10',
  unit: 'bottle',
  expiry_date: '',
  description: '',
  animals: [],
};

export default function MedicinesPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'shop_owner' || user?.role === 'shop_staff';

  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [animalFilter, setAnimalFilter] = useState('');
  const [viewMode, setViewMode] = useState('cards');
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadMedicines(filters = {}) {
    try {
      const params = {};
      const s = filters.search ?? search;
      const t = filters.typeFilter ?? typeFilter;
      const c = filters.categoryFilter ?? categoryFilter;
      const a = filters.animalFilter ?? animalFilter;
      if (s) params.search = s;
      if (t) params.type = t;
      if (c) params.category = c;
      if (a) params.animal = a;
      const res = await api.get('/medicines', { params });
      setMedicines(res.data.medicines || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    }
  }

  useEffect(() => {
    loadMedicines({ search: '', typeFilter: '', categoryFilter: '', animalFilter: '' });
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
    loadMedicines();
  }

  function applyFilters(next = {}) {
    const merged = {
      search,
      typeFilter,
      categoryFilter,
      animalFilter,
      ...next,
    };
    if (next.search !== undefined) setSearch(next.search);
    if (next.typeFilter !== undefined) setTypeFilter(next.typeFilter);
    if (next.categoryFilter !== undefined) setCategoryFilter(next.categoryFilter);
    if (next.animalFilter !== undefined) setAnimalFilter(next.animalFilter);
    loadMedicines(merged);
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
    if (previewUrl && previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setPreviewUrl('');
  }

  function handleProductTypeChange(nextType) {
    setForm((prev) => ({
      ...prev,
      product_type: nextType,
      category: '',
      food_type: nextType === 'pet_food' ? prev.food_type : '',
    }));
  }

  function toggleAnimal(animal) {
    setForm((prev) => {
      const exists = prev.animals.includes(animal);
      return {
        ...prev,
        animals: exists ? prev.animals.filter((a) => a !== animal) : [...prev.animals, animal],
      };
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    const payload = new FormData();
    payload.append('name', form.name);
    payload.append('product_type', form.product_type);
    payload.append('category', form.category);
    payload.append('brand', form.brand);
    payload.append('pack_size', form.pack_size);
    if (form.product_type === 'pet_food') {
      payload.append('food_type', form.food_type);
    }
    payload.append('short_description', form.short_description);
    payload.append('suitable_for', form.suitable_for || '');
    payload.append('unit_price', form.unit_price);
    if (!editingId) {
      payload.append('quantity', form.quantity || '0');
    }
    payload.append('min_stock_level', form.min_stock_level || '10');
    payload.append('unit', form.unit || 'bottle');
    if (form.expiry_date) payload.append('expiry_date', form.expiry_date);
    if (form.description) payload.append('description', form.description);
    payload.append('animals', JSON.stringify(form.animals));
    if (imageFile) payload.append('image', imageFile);

    try {
      if (editingId) {
        await api.put(`/medicines/${editingId}`, payload);
        setMessage('Product updated successfully.');
      } else {
        await api.post('/medicines', payload);
        setMessage('Product added successfully.');
      }
      resetForm();
      loadMedicines();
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
      name: med.name || '',
      product_type: med.product_type || 'medicine',
      category: med.category || '',
      brand: med.brand || '',
      pack_size: med.pack_size || '',
      food_type: med.food_type || '',
      short_description: med.short_description || '',
      suitable_for: med.suitable_for || '',
      unit_price: String(med.unit_price ?? ''),
      quantity: String(med.quantity ?? 0),
      min_stock_level: String(med.min_stock_level ?? 10),
      unit: med.unit || 'bottle',
      expiry_date: med.expiry_date ? med.expiry_date.slice(0, 10) : '',
      description: med.description || '',
      animals: Array.isArray(med.animals) ? med.animals : [],
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this product record?')) return;
    setError('');
    setMessage('');
    try {
      await api.delete(`/medicines/${id}`);
      setMessage('Product deleted.');
      loadMedicines();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete product.');
    }
  }

  const categoryOptions = getCategoriesForType(form.product_type);
  const filterCategoryOptions = typeFilter ? getCategoriesForType(typeFilter) : [...new Set(Object.values(CATEGORIES_BY_TYPE).flat())];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="mt-1 text-sm text-slate-600">Manage medicines, pet foods, and other shop items.</p>
        </div>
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
            {editingId ? 'Update Product' : 'Add New Product'}
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Product Type</label>
              <select
                value={form.product_type}
                onChange={(e) => handleProductTypeChange(e.target.value)}
                className="input-field"
              >
                {PRODUCT_TYPES.map((t) => (
                  <option key={t} value={t}>{PRODUCT_TYPE_LABELS[t]}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Product Name</label>
              <input
                required
                placeholder="Product name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Category</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                <option value="">Select category...</option>
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Brand (optional)</label>
              <input
                placeholder="Brand / manufacturer"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Pack Size (optional)</label>
              <input
                placeholder="e.g. 1 kg, 20 kg bag, 100 ml"
                value={form.pack_size}
                onChange={(e) => setForm({ ...form, pack_size: e.target.value })}
                className="input-field"
              />
            </div>

            {form.product_type === 'pet_food' ? (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Food Type</label>
                <select
                  value={form.food_type}
                  onChange={(e) => setForm({ ...form, food_type: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select food type...</option>
                  {FOOD_TYPES.map((ft) => (
                    <option key={ft} value={ft}>{ft}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="hidden sm:block" />
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Unit Price (NPR)</label>
              <input
                required
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={form.unit_price}
                onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
                className="input-field"
              />
            </div>

            {!editingId && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Initial Stock Quantity</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="input-field"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Minimum Stock Level</label>
              <input
                type="number"
                min="0"
                placeholder="10"
                value={form.min_stock_level}
                onChange={(e) => setForm({ ...form, min_stock_level: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Unit</label>
              <input
                placeholder="bottle, bag, piece, vial..."
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Expiry Date (optional)</label>
              <input
                type="date"
                value={form.expiry_date}
                onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Product Image (JPG/PNG/WebP, max 2MB)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="input-field py-1.5 text-xs file:mr-3 file:rounded file:border-0 file:bg-emerald-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-600">Short Description (shown on cards)</label>
                <span className="text-xs text-slate-400">{form.short_description.length}/100</span>
              </div>
              <input
                maxLength={100}
                placeholder="e.g. Daily feed for laying hens"
                value={form.short_description}
                onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                className="input-field mt-1"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-medium text-slate-600">Detailed Description (optional)</label>
              <input
                placeholder="Longer description..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="sm:col-span-3">
              <p className="mb-2 text-xs font-medium text-slate-600">Target Animals (select all that apply)</p>
              <div className="flex flex-wrap gap-2">
                {ANIMALS.map((animal) => {
                  const active = form.animals.includes(animal);
                  return (
                    <button
                      key={animal}
                      type="button"
                      onClick={() => toggleAnimal(animal)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                        active
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800'
                      }`}
                    >
                      {(() => { const Icon = GROUP_ICONS[animal]; return Icon ? <Icon size={13} aria-hidden="true" /> : null; })()}
                      {animal}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {previewUrl && (
            <div className="mt-4 flex items-center gap-3">
              <div className="h-16 w-24 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                {previewUrl && previewUrl.startsWith('blob:') ? (
                  <img src={previewUrl} alt="Product preview" className="h-full w-full object-contain" />
                ) : (
                  <ProductImage imageUrl={editingId ? (medicines.find((m) => m.medicine_id === editingId)?.image_url || '') : ''} name={form.name || 'Preview'} productType={form.product_type} animalGroups={form.animals} variant="square" />
                )}
              </div>
              <span className="text-xs text-slate-500">Image preview</span>
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <button type="submit" className="btn-primary">
              {editingId ? 'Save Changes' : 'Add Product'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-secondary">
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {TYPE_TABS.map((tab) => (
            <button
              key={tab.key || 'all'}
              type="button"
              onClick={() => {
                const nextType = tab.key;
                const nextCategory = '';
                applyFilters({ typeFilter: nextType, categoryFilter: nextCategory });
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                typeFilter === tab.key
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="mt-4 grid gap-3 md:grid-cols-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name..."
            className="input-field md:col-span-2"
          />
          <select
            value={categoryFilter}
            onChange={(e) => applyFilters({ categoryFilter: e.target.value })}
            className="input-field"
          >
            <option value="">All categories</option>
            {filterCategoryOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={animalFilter}
            onChange={(e) => applyFilters({ animalFilter: e.target.value })}
            className="input-field"
          >
            <option value="">All groups</option>
            {ANIMALS.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
          <div className="md:col-span-4 flex gap-2">
            <button type="submit" className="btn-primary">Search</button>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('');
                setCategoryFilter('');
                setAnimalFilter('');
                loadMedicines({ search: '', typeFilter: '', categoryFilter: '', animalFilter: '' });
              }}
              className="btn-secondary"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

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
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Animals</th>
                <th className="px-4 py-3">Price</th>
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
                      <div className="h-12 w-12 overflow-hidden rounded-md border border-slate-200 bg-white"><ProductImage imageUrl={med.image_url} name={med.name} productType={med.product_type || 'medicine'} animalGroups={med.animals || []} variant="square" /></div>
                      <div>
                        <Link
                          to={`/medicines/${med.medicine_id}`}
                          className="font-medium text-slate-900 hover:text-emerald-700 hover:underline"
                        >
                          {med.name}
                        </Link>
                        <p className="text-xs text-slate-500">{med.short_description || 'â€”'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{PRODUCT_TYPE_LABELS[med.product_type] || med.product_type}</td>
                  <td className="px-4 py-3 text-slate-600">{med.category}</td>
                  <td className="px-4 py-3 text-slate-600">{(med.animals || []).join(', ') || 'â€”'}</td>
                  <td className="px-4 py-3">NPR {Number(med.unit_price).toFixed(2)}</td>
                  <td className="px-4 py-3">{med.quantity} {med.unit}</td>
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










