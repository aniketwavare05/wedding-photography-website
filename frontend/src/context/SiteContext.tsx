import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { BootstrapPayload } from '../types';

interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface SiteContextValue {
  data: BootstrapPayload | null;
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  notify: (text: string, type?: 'success' | 'error' | 'info') => void;
  selectedPackageForBooking: string;
  setSelectedPackageForBooking: (pkgName: string) => void;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [selectedPackageForBooking, setSelectedPackageForBooking] = useState('Gold Package');

  const notify = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshData = useCallback(async () => {
    try {
      setError(null);
      const payload = await apiRequest<BootstrapPayload>('/api/public/bootstrap');
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load website data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return (
    <SiteContext.Provider
      value={{
        data,
        loading,
        error,
        refreshData,
        notify,
        selectedPackageForBooking,
        setSelectedPackageForBooking
      }}
    >
      {children}
      {/* Global Luxury Toast Container */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] flex flex-col gap-2 w-[92vw] max-w-md pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-5 py-3.5 rounded-full shadow-luxury border text-sm font-medium text-center backdrop-blur-md transition-all ${
              toast.type === 'error'
                ? 'bg-red-950/95 text-white border-red-700'
                : toast.type === 'info'
                ? 'bg-[#171514]/95 text-[#F8F5F0] border-[#B89B72]/50'
                : 'bg-[#171514]/95 text-[#F8F5F0] border-[#B89B72]'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
