import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PawPrint, Bird, Fish } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PRODUCT_TYPE_LABELS } from '../constants/productCatalog';
import ProductImage from '../components/ProductImage';

const GROUP_ICONS = { Mammals: PawPrint, Birds: Bird, Fish: Fish };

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
    <div className="space-y-4">
      <Link
        to={isConsumer ? '/catalog' : '/medicines'}
        className="inline-flex items-center text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        &larr; {isConsumer ? 'Back to catalog' : 'Back to products'}
      </Link>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-0 md:grid-cols-2">
          <div className="bg-slate-50 p-4 sm:p-6">
            <ProductImage
              imageUrl={medicine.image_url}
              name={medicine.name}
              productType={medicine.product_type || 'medicine'}
              animalGroups={animals}
              variant="detail"
              className="mx-auto max-w-xl rounded-xl border border-slate-200 shadow-sm"
            />
          </div>

          <div className="p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-800">
                {typeLabel}
              </span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                {medicine.category}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}
              >
                {inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            <h1 className="text-2xl font-bold text-slate-900">{medicine.name}</h1>
            {medicine.brand && (
              <p className="mt-1 text-sm text-slate-600">Brand: <span className="font-medium text-slate-800">{medicine.brand}</span></p>
            )}

            <p className="mt-4 text-2xl font-bold text-emerald-800">
              Rs. {Number(medicine.unit_price).toFixed(2)}
              <span className="ml-2 text-sm font-medium text-slate-500">
                / {medicine.unit}
                {medicine.pack_size ? ` (${medicine.pack_size})` : ''}
              </span>
            </p>

            <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              {!isConsumer && (
                <>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Quantity</dt>
                    <dd className="mt-1 font-semibold text-slate-900">{medicine.quantity}</dd>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Min Stock Level</dt>
                    <dd className="mt-1 font-semibold text-slate-900">{medicine.min_stock_level}</dd>
                  </div>
                </>
              )}
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Expiry Date</dt>
                <dd className="mt-1 font-semibold text-slate-900">{medicine.expiry_date || 'N/A'}</dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Animal Groups</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {animals.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {animals.map((a) => {
                        const Icon = GROUP_ICONS[a];
                        return (
                          <span key={a} className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                            {Icon ? <Icon size={12} aria-hidden="true" /> : null}
                            {a}
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-slate-500">Not specified</span>
                  )}
                </dd>
              </div>
              {medicine.food_type && (
                <div className="rounded-lg bg-slate-50 p-3">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Food Type</dt>
                  <dd className="mt-1 font-semibold text-slate-900">{medicine.food_type}</dd>
                </div>
              )}
              {medicine.suitable_for && (
                <div className="rounded-lg bg-slate-50 p-3 sm:col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Suitable For</dt>
                  <dd className="mt-1 font-medium text-slate-800">{medicine.suitable_for}</dd>
                </div>
              )}
            </dl>

            <div className="mt-5">
              <h2 className="text-sm font-semibold text-slate-900">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                {medicine.description || medicine.short_description || 'No description provided.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
