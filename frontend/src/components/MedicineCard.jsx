import { Link } from 'react-router-dom';
import { PawPrint, Bird, Fish } from 'lucide-react';
import ProductImage from './ProductImage';
import { PRODUCT_TYPE_LABELS } from '../constants/productCatalog';

const TYPE_BADGE_STYLES = {
  medicine: 'bg-blue-100 text-blue-800',
  pet_food: 'bg-amber-100 text-amber-800',
  item: 'bg-slate-200 text-slate-800',
};

const GROUP_ICONS = {
  Mammals: PawPrint,
  Birds: Bird,
  Fish: Fish,
};

export default function MedicineCard({
  medicine,
  isConsumer = false,
  canManage = false,
  onEdit,
  onDelete,
}) {
  if (!medicine) return null;
  const inStock =
    typeof medicine.in_stock === 'boolean'
      ? medicine.in_stock
      : Number(medicine.quantity) > 0;
  const type = medicine.product_type || 'medicine';
  const typeLabel = PRODUCT_TYPE_LABELS[type] || type;
  const animals = Array.isArray(medicine?.animals) ? medicine.animals : [];

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-lg">
      <Link
        to={`/medicines/${medicine.medicine_id}`}
        className="relative block overflow-hidden bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
      >
        <ProductImage
          imageUrl={medicine.image_url}
          name={medicine.name}
          productType={type}
          animalGroups={animals}
          variant="card"
          className="transition-transform duration-300 ease-in-out group-hover:scale-[1.02]"
        />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${TYPE_BADGE_STYLES[type] || 'bg-slate-100 text-slate-700'}`}>
            {typeLabel}
          </span>
          <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-700 shadow-sm">
            {medicine.category}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <Link
            to={`/medicines/${medicine.medicine_id}`}
            className="line-clamp-2 text-base font-semibold text-slate-900 hover:text-emerald-700"
          >
            {medicine.name}
          </Link>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}
          >
            {inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        <p className="mb-2 line-clamp-2 min-h-[2.25rem] text-xs text-slate-600">
          {medicine.short_description || medicine.description || 'No description available.'}
        </p>

        {medicine.brand && (
          <p className="mb-2 text-[11px] text-slate-500">
            <span className="font-medium text-slate-600">Brand:</span> {medicine.brand}
          </p>
        )}

        {animals.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1">
            {animals.map((a) => {
              const Icon = GROUP_ICONS[a];
              return (
                <span
                  key={a}
                  className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800 ring-1 ring-emerald-100"
                >
                  {Icon ? <Icon size={11} aria-hidden="true" /> : null}
                  {a}
                </span>
              );
            })}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-slate-100 pt-3">
          <div>
            <p className="text-xs text-slate-500">Price</p>
            <p className="text-lg font-bold text-emerald-800">
              Rs. {Number(medicine?.unit_price || 0).toFixed(2)}
            </p>
            {medicine.pack_size && (
              <p className="text-[10px] text-slate-500">{medicine.pack_size}</p>
            )}
          </div>
          <Link
            to={`/medicines/${medicine.medicine_id}`}
            className="inline-flex items-center rounded-md border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50"
          >
            View Details
          </Link>
        </div>

        {canManage && !isConsumer && (
          <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => onEdit?.(medicine)}
              className="inline-flex flex-1 items-center justify-center rounded-md border border-slate-300 px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(medicine)}
              className="inline-flex flex-1 items-center justify-center rounded-md border border-rose-200 px-2 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
