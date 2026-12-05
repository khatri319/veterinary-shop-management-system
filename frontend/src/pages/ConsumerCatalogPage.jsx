import { useEffect, useState } from 'react';
import api from '../services/api';
import MedicineCard from '../components/MedicineCard';
import { ANIMALS, CATEGORIES_BY_TYPE, getCategoriesForType } from '../constants/productCatalog';

const TYPE_TABS = [
  { key: '', label: 'All' },
  { key: 'medicine', label: 'Medicines' },
  { key: 'pet_food', label: 'Pet Food' },
  { key: 'item', label: 'Items' },
];

export default function ConsumerCatalogPage() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [animalFilter, setAnimalFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadCatalog(filters = {}) {
    setLoading(true);
    setError('');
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
      setMedicines(Array.isArray(res?.data?.medicines) ? res.data.medicines : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load product catalog.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog({ search: '', typeFilter: '', categoryFilter: '', animalFilter: '' });
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    loadCatalog();
  }

  const filterCategoryOptions = typeFilter
    ? getCategoriesForType(typeFilter)
    : [...new Set(Object.values(CATEGORIES_BY_TYPE || {}).flat())];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Product Catalog</h1>
            <p className="mt-1 text-sm text-slate-600">
              Browse veterinary medicines, pet food, and shop items. Check price and availability.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {TYPE_TABS.map((tab) => (
            <button
              key={tab.key || 'all'}
              type="button"
              onClick={() => {
                const nextType = tab.key;
                setTypeFilter(nextType);
                setCategoryFilter('');
                loadCatalog({ typeFilter: nextType, categoryFilter: '' });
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

        <form onSubmit={handleSearch} className="mt-4 grid gap-3 md:grid-cols-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name..."
            className="input-field md:col-span-2"
          />
          <select
            value={categoryFilter}
            onChange={(e) => {
              const v = e.target.value;
              setCategoryFilter(v);
              loadCatalog({ categoryFilter: v });
            }}
            className="input-field"
          >
            <option value="">All categories</option>
            {filterCategoryOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={animalFilter}
            onChange={(e) => {
              const v = e.target.value;
              setAnimalFilter(v);
              loadCatalog({ animalFilter: v });
            }}
            className="input-field"
          >
            <option value="">All groups</option>
            {ANIMALS.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
          <div className="md:col-span-4 flex gap-2">
            <button type="submit" className="btn-primary">Search</button>
            {(search || typeFilter || categoryFilter || animalFilter) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setTypeFilter('');
                  setCategoryFilter('');
                  setAnimalFilter('');
                  loadCatalog({ search: '', typeFilter: '', categoryFilter: '', animalFilter: '' });
                }}
                className="btn-secondary"
              >
                Reset
              </button>
            )}
          </div>
        </form>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading catalog...</div>
      ) : medicines.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No products found matching your filters.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(Array.isArray(medicines) ? medicines : []).map((med) => (
            <MedicineCard key={med.medicine_id} medicine={med} isConsumer />
          ))}
        </div>
      )}
    </div>
  );
}

