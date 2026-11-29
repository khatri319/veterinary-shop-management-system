import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api from '../services/api';
import LowStockBanner from '../components/LowStockBanner';

export default function BillPage() {
  const { id } = useParams();
  const location = useLocation();
  const [bill, setBill] = useState(null);
  const [error, setError] = useState('');
  const warnings = location.state?.lowStockWarnings || [];

  useEffect(() => {
    api
      .get(`/sales/${id}/bill`)
      .then((res) => setBill(res.data.bill))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load digital bill.'));
  }, [id]);

  if (error) {
    return <div className="rounded border border-rose-200 bg-rose-50 p-4 text-rose-700">{error}</div>;
  }

  if (!bill) {
    return <div className="p-6 text-slate-600">Loading digital bill...</div>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="no-print">
        <LowStockBanner items={warnings} />
      </div>

      <div className="rounded-xl border border-slate-300 bg-white p-8 shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Veterinary Shop Management System</h1>
            <p className="text-xs text-slate-500">Digital Customer Receipt</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-mono font-bold text-emerald-800">{bill.bill_number}</p>
            <p className="text-xs text-slate-500">{new Date(bill.sale_date).toLocaleString()}</p>
          </div>
        </div>

        <div className="mt-4 flex justify-between text-sm text-slate-700">
          <p>
            <span className="font-semibold">Customer:</span> {bill.customer_name}
          </p>
          <p>
            <span className="font-semibold">Served By:</span> {bill.sold_by}
          </p>
        </div>

        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-300 text-left text-xs uppercase text-slate-600">
              <th className="py-2">Medicine</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Unit Price</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bill.items.map((item) => (
              <tr key={item.sale_item_id || item.medicine_id}>
                <td className="py-2 font-medium">{item.medicine_name}</td>
                <td className="py-2 text-right">
                  {item.quantity} {item.unit}
                </td>
                <td className="py-2 text-right">NPR {Number(item.unit_price).toFixed(2)}</td>
                <td className="py-2 text-right font-semibold">
                  NPR {Number(item.line_total).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end border-t border-slate-300 pt-4">
          <p className="text-lg font-bold text-slate-900">
            Grand Total: NPR {Number(bill.total_amount).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="no-print flex justify-between">
        <Link to="/sales" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium">
          &larr; Back to Sales
        </Link>
        <button
          onClick={() => window.print()}
          className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Print / Save PDF Bill
        </button>
      </div>
    </div>
  );
}
