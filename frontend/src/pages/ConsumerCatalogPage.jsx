import { useEffect, useState } from 'react';
import api from '../services/api';
import MedicineCard from '../components/MedicineCard';

export default function ConsumerCatalogPage() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadCatalog(query = '') {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/medicines', { params: query ? { search: query } : {} });
      setMedicines(res.data.medicines || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load medicine catalog.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog('');
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    loadCatalog(search);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Veterinary Medicine Catalog</h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse available veterinary medicines, prices, and stock availability.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine by name..."
            className="input-field w-64"
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                loadCatalog('');
              }}
              className="btn-secondary"
            >
              Reset
            </button>
          )}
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
          No medicines found matching your search.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {medicines.map((med) => (
            <MedicineCard key={med.medicine_id} medicine={med} isConsumer />
          ))}
        </div>
      )}
    </div>
  );
}
