import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { useShopSettings } from '../context/ShopSettingsContext';

function FooterSkeleton() {
  return (
    <footer className="mt-10 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2 lg:grid-cols-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-3">
            <div className="h-5 w-32 rounded bg-slate-800" />
            <div className="h-4 w-full rounded bg-slate-800" />
            <div className="h-4 w-4/5 rounded bg-slate-800" />
            <div className="h-4 w-2/3 rounded bg-slate-800" />
          </div>
        ))}
      </div>
    </footer>
  );
}

function SafeLink({ to, children, className }) {
  const isInternal = typeof to === 'string' && to.startsWith('/');
  if (isInternal) return <Link to={to} className={className}>{children}</Link>;
  return <a href={to || '#'} className={className}>{children}</a>;
}

export default function Footer() {
  const { settings, loading } = useShopSettings();
  if (loading) return <FooterSkeleton />;

  const s = settings || {};
  const paymentMethods = Array.isArray(s.payment_methods) ? s.payment_methods.filter(Boolean) : [];
  const quickLinks = Array.isArray(s.quick_links) ? s.quick_links.filter((l) => l?.label && l?.path) : [];
  const supportLinks = Array.isArray(s.support_links) ? s.support_links.filter((l) => l?.label && l?.path) : [];

  return (
    <footer className="mt-10 bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2 lg:grid-cols-4">
        {/* Column 1: Brand / contact basics */}
        <div>
          <h3 className="text-lg font-semibold text-white">{s.shop_name || 'Veterinary Shop'}</h3>
          {s.tagline ? <p className="mt-2 text-sm text-emerald-300">{s.tagline}</p> : null}
          <div className="mt-4 space-y-2 text-sm">
            {s.address ? (
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                <span>{s.address}</span>
              </p>
            ) : null}
            {s.opening_hours ? (
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                <span>{s.opening_hours}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Column 2: Quick links */}
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-white">Quick Links</h4>
          {quickLinks.length > 0 ? (
            <ul className="mt-4 space-y-2 text-sm">
              {quickLinks.map((link, idx) => (
                <li key={`${link.path}-${idx}`}>
                  <SafeLink
                    to={link.path}
                    className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-emerald-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
                  >
                    {link.label}
                  </SafeLink>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No links added yet.</p>
          )}
        </div>

        {/* Column 3: Support */}
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-white">Support</h4>
          <div className="mt-4 space-y-2 text-sm">
            {s.phone ? (
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-400" />
                <span className="hover:text-emerald-300 transition-colors">{s.phone}</span>
              </p>
            ) : null}
            {s.email ? (
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-400" />
                <span className="hover:text-emerald-300 transition-colors break-all">{s.email}</span>
              </p>
            ) : null}
            {supportLinks.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {supportLinks.map((link, idx) => (
                  <li key={`${link.path}-${idx}`}>
                    <SafeLink
                      to={link.path}
                      className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-emerald-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
                    >
                      {link.label}
                    </SafeLink>
                  </li>
                ))}
              </ul>
            ) : null}
            {!s.phone && !s.email && supportLinks.length === 0 ? (
              <p className="text-slate-500">No support details added yet.</p>
            ) : null}
          </div>
        </div>

        {/* Column 4: Payment methods */}
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-white">We Accept</h4>
          {paymentMethods.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {paymentMethods.map((method, idx) => (
                <span
                  key={`${method}-${idx}`}
                  className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500 hover:text-emerald-300"
                >
                  {method}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No payment methods added yet.</p>
          )}
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>{s.footer_note || ''}</p>
          <p>{s.copyright_text || `© ${new Date().getFullYear()} ${s.shop_name || 'Veterinary Shop'}. All rights reserved.`}</p>
        </div>
      </div>
    </footer>
  );
}
