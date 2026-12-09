import { useCallback, useEffect, useRef, useState } from 'react';
import { ToastContext } from '../hooks/useToast';

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);
  const timersRef = useRef(new Map());

  const removeToastNow = useCallback((id) => {
    const entry = timersRef.current.get(id);
    if (entry) {
      clearTimeout(entry.autoTimer);
      clearTimeout(entry.removeTimer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissToast = useCallback(
    (id) => {
      const entry = timersRef.current.get(id);
      if (entry?.autoTimer) {
        clearTimeout(entry.autoTimer);
      }

      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, leaving: true } : t))
      );

      const removeTimer = setTimeout(() => {
        removeToastNow(id);
      }, 450);

      timersRef.current.set(id, {
        autoTimer: null,
        removeTimer,
      });
    },
    [removeToastNow]
  );

  const showToast = useCallback(
    (message, type = 'ok', duration = 3800) => {
      const id = ++idRef.current;
      const newToast = {
        id,
        message: String(message ?? ''),
        type: type === 'error' ? 'error' : 'ok',
        duration,
        leaving: false,
      };

      setToasts((prev) => [...prev, newToast]);

      const autoTimer = setTimeout(() => {
        dismissToast(id);
      }, duration);

      timersRef.current.set(id, {
        autoTimer,
        removeTimer: null,
      });

      return id;
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((entry) => {
        if (entry.autoTimer) clearTimeout(entry.autoTimer);
        if (entry.removeTimer) clearTimeout(entry.removeTimer);
      });
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div id="toastZone" className="toast-zone" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast ${toast.type === 'error' ? 't-err' : 't-ok'} ${
              toast.leaving ? 'bye' : ''
            }`}
          >
            <span className="t-star">✱</span>
            <div className="t-body">
              <b className="t-title">{toast.type === 'error' ? 'Hold up' : 'Nice'}</b>
              <span className="t-msg">{toast.message}</span>
            </div>
            <button
              type="button"
              className="t-x"
              aria-label="Dismiss"
              onClick={() => dismissToast(toast.id)}
            >
              ✕
            </button>
            <i className="t-bar" style={{ animationDuration: `${toast.duration}ms` }} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
