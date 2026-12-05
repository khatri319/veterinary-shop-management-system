import ProductImage from "../components/ProductImage";
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { PRODUCT_TYPE_LABELS } from '../constants/productCatalog';
import { useShopSettings } from '../context/ShopSettingsContext';

export default function SalesPage() {
  const { settings } = useShopSettings();
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [customer
    Name, setCustomerName] = useState('Walk-in Customer');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [selectedMedId, setSelectedMedId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [cart, setCart] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const navigate = useNavigate();

  const paymentOptions = useMemo(() => {
    const methods = Array.isArray(settings?.payment_methods) ? settings.payment_methods.filter(Boolean) : [];
    return methods.length ? methods : ['Cash'];
  }, [settings]);

  useEffect(() => {
    if (paymentOptions.length > 0 && !paymentOptions.includes(paymentMethod)) {
      setPaymentMethod(paymentOptions[0]);
    }
  }, [paymentOptions, paymentMethod]);

  async function loadAll() {
    const [prodRes, salesRes] = await Promise.all([api.get('/medicines'), api.get('/sales')]);
    setProducts(prodRes.data.medicines || []);
    setSales(salesRes.data.sales || []);
  }

  useEffect(() => {
    loadAll().catch(() => {});
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (typeFilter && p.product_type !== typeFilter) return false;
      if (productSearch && !p.name.toLowerCase().includes(productSearch.toLowerCase())) return false;
      return true;
    });
  }, [products, typeFilter, productSearch]);

  function addToCart() {
    setError('');
    const med = products.find((m) => String(m.medicine_id) === String(selectedMedId));
    const qty = Number(quantity);
    if (!med) {
      setError('Select a product first.');
      return;
    }
    if (!Number.isInteger(qty) || qty <= 0) {
      setError('Quantity must be a positive whole number.');
      return;
    }
    if (qty > med.quantity) {
      setError(`Only ${med.quantity} ${med.unit} available in stock.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.medicine_id === med.medicine_id);
      if (existing) {
        const newQty = existing.quantity + qty;
        if (newQty > med.quantity) {
          setError(`Total quantity exceeds available stock (${med.quantity}).`);
          return prev;
        }
        return prev.map((item) =>
          item.medicine_id === med.medicine_id ? { ...item, quantity: newQty } : item
        );
      }
      return [
        ...prev,
        {
          medicine_id: med.medicine_id,
          name: med.name,
          product_type: med.product_type,
          pack_size: med.pack_size,
          unit: med.unit,
          unit_price: Number(med.unit_price),
          quantity: qty,
          available: med.quantity,
        },
      ];
    });
    setQuantity('1');
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((item) => item.medicine_id !== id));
  }

  const grandTotal = cart.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

  async function submitSale(e) {
    e.preventDefault();
    setError('');
    if (cart.length === 0) {
      setError('Add at least one product to the sale.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/sales', {
        customer_name: customerName,
        payment_method: paymentMethod || null,
        items: cart.map((c) => ({ medicine_id: c.medicine_id, quantity: c.quantity })),
      });
      navigate(`/sales/${res.data.bill.sale_id}/bill`, {
        state: { lowStockWarnings: res.data.low_stock_warnings || [] },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record sale.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Record Sale & Billing</h1>
        <Link to="/sales/daily" className="btn-secondary text-xs">View Daily Sales</Link>
      </div>

      {error && <div className="rounded border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      <form onSubmit={submitSale} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-4">
          <input
            type="text"
            placeholder="Customer Name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="input-field"
          />
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="input-field"
          >
            {paymentOptions.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="input-field"
          >
            <option value="">All product types</option>
            <option value="medicine">Medicine</option>
            <option value="pet_food">Pet Food</option>
            <option value="item">Item</option>
          </select>
          <input
            type="text"
            placeholder="Search product..."
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            className="input-field"
          />
        </div>
        <div className="text-xs text-slate-500">Showing {filteredProducts.length} product(s). Payment method will be saved with the sale.</div>

        <div className="grid gap-4 sm:grid-cols-4">
          <select
            value={selectedMedId}
            onChange={(e) => setSelectedMedId(e.target.value)}
            className="input-field sm:col-span-3"
          >
            <option value="">Choose product...</option>
            {filteredProducts.map((m) => (
              <option key={m.medicine_id} value={m.medicine_id} disabled={m.quantity <= 0}>
                [{PRODUCT_TYPE_LABELS[m.product_type] || m.product_type}] {m.name}
                {m.pack_size ? ` (${m.pack_size})` : ''} â€” NPR {Number(m.unit_price).toFixed(2)} (Stock: {m.quantity})
              </option>
            ))}
          </select>
          {(() => {
            const selected = products.find((m) => String(m.medicine_id) === String(selectedMedId));
            if (!selected) return null;
            return (
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2">
                <div className="h-16 w-20 flex-shrink-0 overflow-hidden rounded-md border border-slate-200 bg-white">
                  <ProductImage imageUrl={selected.image_url} name={selected.name} productType={selected.product_type} animalGroups={selected.animals || []} variant="square" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{selected.name}</p>
                  <p className="text-xs text-slate-500">{PRODUCT_TYPE_LABELS[selected.product_type] || selected.product_type} - Stock: {selected.quantity} {selected.unit}</p>
                </div>
              </div>
            );
          })()}
          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="input-field w-24"
            />
            <button
              type="button"
              onClick={addToCart}
              className="btn-secondary flex-1 bg-slate-800 text-white hover:bg-slate-900"
            >
              Add Item
            </button>
          </div>
        </div>

        {cart.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-100 text-left text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-2">Product</th>
                  <th className="px-4 py-2">Type</th>
                  <th className="px-4 py-2">Unit Price</th>
                  <th className="px-4 py-2">Qty</th>
                  <th className="px-4 py-2">Line Total</th>
                  <th className="px-4 py-2">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cart.map((item) => (
                  <tr key={item.medicine_id} className="table-row-hover">
                    <td className="px-4 py-2 font-medium">
                      {item.name}
                      {item.pack_size ? <span className="ml-1 text-xs text-slate-500">({item.pack_size})</span> : null}
                    </td>
                    <td className="px-4 py-2 text-slate-600">{PRODUCT_TYPE_LABELS[item.product_type] || item.product_type}</td>
                    <td className="px-4 py-2">NPR {item.unit_price.toFixed(2)}</td>
                    <td className="px-4 py-2">{item.quantity}</td>
                    <td className="px-4 py-2 font-semibold">
                      NPR {(item.unit_price * item.quantity).toFixed(2)}
                    </td>
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.medicine_id)}
                        className="text-xs text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <div className="text-lg font-bold text-slate-900">
            Automatic Total: NPR {grandTotal.toFixed(2)}
          </div>
          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="btn-primary px-5 py-2.5"
          >
            {submitting ? 'Processing...' : 'Complete Sale & Generate Bill'}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-800">
          Recent Sales History
        </div>
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-100 text-left text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Bill #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Total Amount</th>
              <th className="px-4 py-3">Sold By</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Bill</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.map((s) => (
              <tr key={s.sale_id} className="table-row-hover">
                <td className="px-4 py-3 font-mono text-xs font-semibold">{s.bill_number}</td>
                <td className="px-4 py-3">{s.customer_name}</td>
                <td className="px-4 py-3 text-slate-600">{s.payment_method || 'â€”'}</td>
                <td className="px-4 py-3 font-semibold">NPR {Number(s.total_amount).toFixed(2)}</td>
                <td className="px-4 py-3">{s.sold_by}</td>
                <td className="px-4 py-3 text-slate-600">{new Date(s.sale_date).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <Link
                    to={`/sales/${s.sale_id}/bill`}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    View Bill
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

