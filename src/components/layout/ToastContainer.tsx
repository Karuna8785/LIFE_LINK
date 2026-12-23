import React from 'react';
import { X } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useLifeLink();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => {
        const badgeClass =
          t.type === 'error'
            ? 'badge-crimson'
            : t.type === 'warning'
              ? 'badge-amber'
              : t.type === 'success'
                ? 'badge-emerald'
                : 'badge-cyan';

        return (
          <div key={t.id} className="toast-item">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span className={`badge ${badgeClass}`}>{t.type.toUpperCase()}</span>
                <strong style={{ fontSize: 13 }}>{t.title}</strong>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{t.message}</div>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
