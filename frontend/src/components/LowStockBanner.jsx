export default function LowStockBanner({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
      <h2 className="text-sm font-bold uppercase tracking-wide text-amber-800">
        Low-Stock Warning ({items.length} {items.length === 1 ? 'medicine' : 'medicines'})
      </h2>
      <ul className="mt-2 list-disc pl-5 text-sm">
        {items.map((med) => (
          <li key={med.medicine_id}>
            <span className="font-semibold">{med.name}</span> — Available:{' '}
            <span className="font-bold text-rose-700">{med.quantity ?? med.remaining_quantity}</span>{' '}
            (Minimum threshold: {med.min_stock_level})
          </li>
        ))}
      </ul>
    </div>
  );
}
