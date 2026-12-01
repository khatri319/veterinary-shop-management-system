import { Link } from 'react-router-dom';
import { PLACEHOLDER_MEDICINE_IMAGE, resolveMedicineImage } from '../services/api';

export default function MedicineCard({
  medicine,
  isConsumer = false,
  canManage = false,
  onEdit,
  onDelete,
}) {
  const imgSrc = resolveMedicineImage(medicine.image_url);
  const inStock =
    typeof medicine.in_stock === 'boolean'
      ? medicine.in_stock
      : Number(medicine.quantity) > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-lg">
      <Link
        to={`/medicines/${medicine.medicine_id}`}
        className="relative h-44 w-full overflow-hidden bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600"
      >
        <img
          src={imgSrc}
          alt={medicine.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = PLACEHOLDER_MEDICINE_IMAGE;
          }}
          className="h-full w-full object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 shadow-sm backdrop-blur-sm">
          {medicine.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/medicines/${medicine.medicine_id}`}
            className="text-base font-bold text-slate-900 transition-colors duration-200 hover:text-emerald-700 focus-visible:outline-none focus-visible:underline"
          >
            {medicine.name}
          </Link>
          <span className="shrink-0 text-sm font-bold text-emerald-700">
            NPR {Number(medicine.unit_price).toFixed(2)}
          </span>
        </div>

        <p
          className="mt-1.5 truncate text-sm text-slate-600"
          title={medicine.short_description || medicine.description || ''}
        >
          {medicine.short_description || 'Veterinary medicine formulation'}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          {isConsumer ? (
            inStock ? (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                In Stock
              </span>
            ) : (
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                Out of Stock
              </span>
            )
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium text-slate-700">
                {medicine.quantity} {medicine.unit}
              </span>
              {medicine.is_low_stock ? (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                  Low Stock
                </span>
              ) : (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                  In Stock
                </span>
              )}
            </div>
          )}

          <Link
            to={`/medicines/${medicine.medicine_id}`}
            className="text-xs font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            Details &rarr;
          </Link>
        </div>

        {canManage && (
          <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => onEdit && onEdit(medicine)}
              className="btn-secondary flex-1 py-1.5 text-xs"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete && onDelete(medicine.medicine_id)}
              className="btn-danger flex-1 py-1.5 text-xs"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
