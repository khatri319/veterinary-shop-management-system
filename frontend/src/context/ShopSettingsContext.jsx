import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const DEFAULTS = {
  shop_name: 'Veterinary Shop',
  tagline: 'Trusted care for healthy animals',
  address: '',
  phone: '',
  email: '',
  opening_hours: '',
  footer_note: '',
  copyright_text: '© 2026 Veterinary Shop. All rights reserved.',
  payment_methods: ['Cash'],
  quick_links: [
    { label: 'Products', path: '/medicines' },
    { label: 'Daily Sales', path: '/sales/daily' },
    { label: 'Stock', path: '/stock' },
    { label: 'My Account', path: '/change-password' },
  ],
  support_links: [
    { label: 'Dashboard', path: '/' },
    { label: 'Sales & Billing', path: '/sales' },
    { label: 'Product Catalog', path: '/catalog' },
  ],
};

const ShopSettingsContext = createContext({ settings: DEFAULTS, loading: true, refreshSettings: async () => {} });

export function ShopSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await api.get('/settings/shop');
      if (res.data?.settings) setSettings({ ...DEFAULTS, ...res.data.settings });
    } catch {
      // keep fallback defaults
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <ShopSettingsContext.Provider value={{ settings, loading, refreshSettings, setSettings }}>
      {children}
    </ShopSettingsContext.Provider>
  );
}

export function useShopSettings() {
  return useContext(ShopSettingsContext);
}
