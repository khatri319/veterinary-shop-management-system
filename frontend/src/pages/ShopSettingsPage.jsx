import { useEffect, useState } from 'react';
import { Save, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import api from '../services/api';
import { useShopSettings } from '../context/ShopSettingsContext';

const emptyLink = () => ({ label: '', path: '/' });

function normalizeList(value, fallback) {
  return Array.isArray(value) ? value : fallback;
}

export default function ShopSettingsPage() {
  const { settings, refreshSettings, setSettings } = useShopSettings();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (settings) {
      setForm({
        shop_name: settings.shop_name || '',
        tagline: settings.tagline || '',
        address: settings.address || '',
        phone: settings.phone || '',
        email: settings.email || '',
        opening_hours: settings.opening_hours || '',
        footer_note: settings.footer_note || '',
        copyright_text: settings.copyright_text || '',
        payment_methods: normalizeList(settings.payment_methods, ['Cash']),
        quick_links: normalizeList(settings.quick_links, []),
        support_links: normalizeList(settings.support_links, []),
      });
    }
  }, [settings]);

  function showToast(type, message) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  }

  function setField(name, value) {
    setForm((p) => ({ ...p, [name]: value }));
  }

  function updateArrayItem(key, index, field, value) {
    setForm((p) => {
      const arr = [...(p[key] || [])];
      arr[index] = { ...arr[index], [field]: value };
      return { ...p, [key]: arr };
    });
  }

  function updatePayment(index, value) {
    setForm((p) => {
      const arr = [...(p.payment_methods || [])];
      arr[index] = value;
      return { ...p, payment_methods: arr };
    });
  }

  function addPayment() {
    setForm((p) => ({ ...p, payment_methods: [...(p.payment_methods || []), ''] }));
  }
  function removePayment(index) {
    setForm((p) => ({ ...p, payment_methods: (p.payment_methods || []).filter((_, i) => i !== index) }));
  }

  function addLink(key) {
    setForm((p) => ({ ...p, [key]: [...(p[key] || []), emptyLink()] }));
  }
  function removeLink(key, index) {
    setForm((p) => ({ ...p, [key]: (p[key] || []).filter((_, i) => i !== index) }));
  }
  function moveLink(key, index, dir) {
    setForm((p) => {
      const arr = [...(p[key] || [])];
      const next = index + dir;
      if (next < 0 || next >= arr.length) return p;
      [arr[index], arr[next]] = [arr[next], arr[index]];
      return { ...p, [key]: arr };
    });
  }

  function validate() {
    const e = {};
    if (!form.shop_name?.trim()) e.shop_name = 'Shop name is required.';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email.';
    const pm = (form.payment_methods || []).map((v) => v.trim()).filter(Boolean);
    if (pm.length === 0) e.payment_methods = 'Add at least one payment method.';
    const badQuick = (form.quick_links || []).some((l) => !l.label?.trim() || !l.path?.trim() || !l.path.startsWith('/'));
    if (badQuick) e.quick_links = 'Each quick link needs a label and an internal path starting with /.';
    const badSupport = (form.support_links || []).some((l) => !l.label?.trim() || !l.path?.trim() || !l.path.startsWith('/'));
    if (badSupport) e.support_links = 'Each support link needs a label and an internal path starting with /.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form || !validate()) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        payment_methods: (form.payment_methods || []).map((v) => v.trim()).filter(Boolean),
        quick_links: (form.quick_links || []).map((l) => ({ label: l.label.trim(), path: l.path.trim() })).filter((l) => l.label && l.path),
        support_links: (form.support_links || []).map((l) => ({ label: l.label.trim(), path: l.path.trim() })).filter((l) => l.label && l.path),
      };
      const res = await api.put('/settings/shop', payload);
      const saved = res.data?.settings || payload;
      setSettings(saved);
      showToast('success', 'Shop details saved. Footer updated across the app.');
      // also refresh from server to be safe
      refreshSettings();
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to save shop details.';
      const apiErrors = err?.response?.data?.errors;
      if (Array.isArray(apiErrors) && apiErrors.length > 0) {
        setErrors((p) => ({ ...p, api: apiErrors.map((x) => x.msg).join(' ') }));
      }
      showToast('error', msg);
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return <div className="card animate-pulse p-8 text-slate-500">Loading shop settings...</div>;
  }

  const previewSettings = {
    ...form,
    payment_methods: (form.payment_methods || []).filter((v) => v.trim()),
    quick_links: (form.quick_links || []).filter((l) => l.label?.trim() && l.path?.trim()),
    support_links: (form.support_links || []).filter((l) => l.label?.trim() && l.path?.trim()),
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className={`fixed right-4 top-4 z-50 rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.message}
        </div>
      )}

      <div>
        <h1 className="page-title">Shop Details</h1>
        <p className="page-subtitle">Edit the footer and shop information shown across the system. Only Shop Owner can save changes.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <form onSubmit={handleSave} className="card space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Shop name *</label>
              <input className="input" value={form.shop_name} onChange={(e) => setField('shop_name', e.target.value)} maxLength={120} />
              {errors.shop_name && <p className="mt-1 text-xs text-red-600">{errors.shop_name}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="label">Tagline</label>
              <input className="input" value={form.tagline} onChange={(e) => setField('tagline', e.target.value)} maxLength={200} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address</label>
              <input className="input" value={form.address} onChange={(e) => setField('address', e.target.value)} maxLength={255} placeholder="Add your address in Settings" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={(e) => setField('phone', e.target.value)} maxLength={40} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} maxLength={120} />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>
            <div>
              <label className="label">Opening hours</label>
              <input className="input" value={form.opening_hours} onChange={(e) => setField('opening_hours', e.target.value)} maxLength={120} placeholder="e.g. Sun-Fri 7:00 AM - 7:00 PM" />
            </div>
            <div>
              <label className="label">Copyright text</label>
              <input className="input" value={form.copyright_text} onChange={(e) => setField('copyright_text', e.target.value)} maxLength={160} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Footer note</label>
              <input className="input" value={form.footer_note} onChange={(e) => setField('footer_note', e.target.value)} maxLength={255} />
            </div>
          </div>

          {/* Payment methods */}
          <div>
            <div className="flex items-center justify-between">
              <label className="label mb-0">Payment methods</label>
              <button type="button" onClick={addPayment} className="inline-flex items-center gap-1 text-sm text-emerald-700 hover:text-emerald-900">
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {(form.payment_methods || []).map((pm, idx) => (
                <div key={idx} className="flex gap-2">
                  <input className="input" value={pm} onChange={(e) => updatePayment(idx, e.target.value)} maxLength={30} placeholder="e.g. Cash, eSewa" />
                  <button type="button" onClick={() => removePayment(idx)} className="rounded-md border border-slate-200 px-3 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Remove payment method">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            {errors.payment_methods && <p className="mt-1 text-xs text-red-600">{errors.payment_methods}</p>}
          </div>

          {/* Quick links */}
          <LinkEditor
            title="Quick links"
            items={form.quick_links || []}
            onAdd={() => addLink('quick_links')}
            onRemove={(i) => removeLink('quick_links', i)}
            onMove={(i, d) => moveLink('quick_links', i, d)}
            onChange={(i, field, value) => updateArrayItem('quick_links', i, field, value)}
            error={errors.quick_links}
          />

          {/* Support links */}
          <LinkEditor
            title="Support links"
            items={form.support_links || []}
            onAdd={() => addLink('support_links')}
            onRemove={(i) => removeLink('support_links', i)}
            onMove={(i, d) => moveLink('support_links', i, d)}
            onChange={(i, field, value) => updateArrayItem('support_links', i, field, value)}
            error={errors.support_links}
          />

          {errors.api && <p className="text-sm text-red-600">{errors.api}</p>}

          <div className="flex items-center gap-3">
            <button type="submit" disabled={saving} className="btn-primary inline-flex items-center gap-2">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Shop Details'}
            </button>
            <span className="text-xs text-slate-500">Changes appear in the footer after saving.</span>
          </div>
        </form>

        {/* Live preview */}
        <div className="space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-800">Live Footer Preview</h2>
            <p className="text-sm text-slate-500">Preview updates as you type.</p>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <FooterPreview settings={previewSettings} />
          </div>
        </div>
      </div>
    </div>
  );
}

function LinkEditor({ title, items, onAdd, onRemove, onMove, onChange, error }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="label mb-0">{title}</label>
        <button type="button" onClick={onAdd} className="inline-flex items-center gap-1 text-sm text-emerald-700 hover:text-emerald-900">
          <Plus className="h-4 w-4" /> Add link
        </button>
      </div>
      <div className="mt-2 space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2">
            <input className="input col-span-4" value={item.label} onChange={(e) => onChange(idx, 'label', e.target.value)} placeholder="Label" maxLength={40} />
            <input className="input col-span-5" value={item.path} onChange={(e) => onChange(idx, 'path', e.target.value)} placeholder="/path" maxLength={120} />
            <div className="col-span-3 flex gap-1">
              <button type="button" onClick={() => onMove(idx, -1)} className="rounded-md border border-slate-200 px-2 text-slate-500 hover:bg-slate-50" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
              <button type="button" onClick={() => onMove(idx, 1)} className="rounded-md border border-slate-200 px-2 text-slate-500 hover:bg-slate-50" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
              <button type="button" onClick={() => onRemove(idx)} className="rounded-md border border-slate-200 px-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Remove link"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-xs text-slate-500">No links yet.</p>}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function FooterPreview({ settings }) {
  // Render a static preview using the same visual style without relying on context
  const s = settings;
  const pm = (s.payment_methods || []).filter(Boolean);
  const ql = (s.quick_links || []).filter((l) => l?.label && l?.path);
  const sl = (s.support_links || []).filter((l) => l?.label && l?.path);
  return (
    <div className="bg-slate-950 text-slate-300">
      <div className="grid gap-6 px-5 py-6 md:grid-cols-2">
        <div>
          <h3 className="text-base font-semibold text-white">{s.shop_name || 'Veterinary Shop'}</h3>
          {s.tagline ? <p className="mt-1 text-xs text-emerald-300">{s.tagline}</p> : null}
          {s.address ? <p className="mt-3 text-xs">{s.address}</p> : null}
          {s.opening_hours ? <p className="mt-1 text-xs">{s.opening_hours}</p> : null}
          {s.phone ? <p className="mt-2 text-xs">Phone: {s.phone}</p> : null}
          {s.email ? <p className="mt-1 text-xs">Email: {s.email}</p> : null}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-white">Quick Links</p>
          <ul className="mt-2 space-y-1 text-xs">{ql.map((l, i) => <li key={i} className="hover:text-emerald-300">{l.label}</li>)}</ul>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-white">Support</p>
          <ul className="mt-2 space-y-1 text-xs">{sl.map((l, i) => <li key={i}>{l.label}</li>)}</ul>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-white">We Accept</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{pm.map((m, i) => <span key={i} className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-200">{m}</span>)}</div>
        </div>
      </div>
      <div className="border-t border-slate-800 px-5 py-3 text-[10px] text-slate-400 flex justify-between gap-2">
        <span>{s.footer_note || ''}</span>
        <span>{s.copyright_text || ''}</span>
      </div>
    </div>
  );
}
