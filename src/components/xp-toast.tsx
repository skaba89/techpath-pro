'use client';

import { useEffect, useState, useCallback, createContext, useContext, ReactNode } from 'react';

interface XpToastItem {
  id: number;
  xp: number;
  message?: string;
  createdAt: number;
}

interface XpToastContextValue {
  showXpToast: (xp: number, message?: string) => void;
}

const XpToastContext = createContext<XpToastContextValue | null>(null);

export function useXpToast() {
  const ctx = useContext(XpToastContext);
  if (!ctx) throw new Error('useXpToast must be used within XpToastProvider');
  return ctx;
}

let toastIdCounter = 0;

export function XpToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<XpToastItem[]>([]);

  const showXpToast = useCallback((xp: number, message?: string) => {
    const id = ++toastIdCounter;
    setToasts(prev => [...prev, { id, xp, message, createdAt: Date.now() }]);
    // Auto-remove after 2.3 seconds (2s display + 0.3s exit animation)
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 2300);
  }, []);

  return (
    <XpToastContext.Provider value={{ showXpToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed top-4 right-4 z-[90] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast, index) => (
          <XpToastCard key={toast.id} xp={toast.xp} message={toast.message} index={index} createdAt={toast.createdAt} />
        ))}
      </div>
    </XpToastContext.Provider>
  );
}

function XpToastCard({ xp, message, index, createdAt }: { xp: number; message?: string; index: number; createdAt: number }) {
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    const elapsed = Date.now() - createdAt;
    const remaining = Math.max(0, 2000 - elapsed);
    const timer = setTimeout(() => {
      setRemoving(true);
    }, remaining);
    return () => clearTimeout(timer);
  }, [createdAt]);

  return (
    <div
      className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-bg-white border border-border shadow-lg ${removing ? 'animate-xp-toast-out' : 'animate-xp-toast-in'}`}
      style={{ marginTop: index > 0 ? '8px' : '0' }}
    >
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent/10">
        <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      </div>
      <div>
        <div className="font-bold text-accent text-sm">+{xp} XP</div>
        {message && <div className="text-xs text-text-light">{message}</div>}
      </div>
    </div>
  );
}
