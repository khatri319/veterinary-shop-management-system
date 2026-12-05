import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { PLACEHOLDER_MEDICINE_IMAGE, resolveMedicineImage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PRODUCT_TYPE_LABELS } from '../constants/productCatalog';

export default function MedicineDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isConsumer = user?.role === 'consumer';

  const [medicine, setMedicine] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/medicines/${id}`)
      .then((res) => setMedicine(res.data.medicine))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load product details.'));
  }, [id]);

  if (error) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  if (!medicine) {
    return <div className="p-6 text-slate-600">Loading product details...</div>;
  }

  const inStock =
    typeof medicine.in_stock === 'boolean'
      ? medicine.in_stock
      : Number(medicine.quantity) > 0;
  const animals = Array.isArray(medicine.animals) ? medicine.animals : [];
  const typeLabel = PRODUCT_TYPE_LABELS[medicine.product_type] || medicine.product_type || 'Medicine';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to={isConsumer ? '/catalog' : '/medicines'}
        className="btn-secondary inline-flex text-xs"
      >
        &larr; Back to {isConsumer ? 'Catalog' : 'Products'}
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:flex">
        <div className="group relative h-64 w-full overflow-hidden bg-emerald-50 md:h-auto md:w-2/5">
          <img
            src={resolveMedicineImage(medicine.image_url)}
            alt={medicine.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = PLACEHOLDER_MEDICINE_IMAGE;
            }}
            className="h-full w-full object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
          />
        </div>

        <div className="flex-1 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
              {typeLabel}
            </span>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              {medicine.category}
            </span>
            {isConsumer ? (
              inStock ? (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  In Stock
                </span>
              ) : (
                <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                  Out of Stock
                </span>
              )
            ) : medicine.is_low_stock ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                Low Stock Warning
              </span>
            ) : (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                In Stock
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-bold text-slate-900">{medicine.name}</h1>

          {medicine.short_description && (
            <p className="mt-2 text-sm font-medium text-emerald-800">
              {medicine.short_description}
            </p>
          )}

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {medicine.description || 'No additional description provided.'}
          </p>

          {animals.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Suitable for</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {animals.map((animal) => (
                  <span
                    key={animal}
                    className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-100"
                  >
                    {animal}
                  </span>
                ))}
              </div>
            </div>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm">
            <div>
              <dt className="text-xs uppercase text-slate-400">Unit Price</dt>
              <dd className="mt-1 text-lg font-bold text-emerald-700">
                NPR {Number(medicine.unit_price).toFixed(2)} / {medicine.unit}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-400">Brand</dt>
              <dd className="mt-1 font-medium text-slate-700">{medicine.brand || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-400">Pack Size</dt>
              <dd className="mt-1 font-medium text-slate-700">{medicine.pack_size || '—'}</dd>
            </div>
            {medicine.product_type === 'pet_food' && (
              <div>
                <dt className="text-xs uppercase text-slate-400">Food Type</dt>
                <dd className="mt-1 font-medium text-slate-700">{medicine.food_type || '—'}</dd>
              </div>
            )}

            {!isConsumer && (
              <>
                <div>
                  <dt className="text-xs uppercase text-slate-400">Available Stock</dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {medicine.quantity} {medicine.unit}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase text-slate-400">Minimum Threshold</dt>
                  <dd className="mt-1 font-medium text-slate-700">
                    {medicine.min_stock_level} {medicine.unit}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase text-slate-400">Expiry Date</dt>
                  <dd className="mt-1 font-medium text-slate-700">
                    {medicine.expiry_date ? medicine.expiry_date.slice(0, 10) : '—'}
                  </dd>
                </div>
              </>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}
