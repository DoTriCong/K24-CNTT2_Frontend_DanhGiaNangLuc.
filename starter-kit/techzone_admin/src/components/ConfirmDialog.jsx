import { useEffect, useRef } from 'react';

// Hộp xác nhận tự làm (Mục 4.2.5) – không dùng window.confirm/alert.
export default function ConfirmDialog({ message, onYes, onNo, busy = false }) {
  const noRef = useRef(null);

  useEffect(() => {
    noRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onNo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNo]);

  return (
    <div
      className="dialog-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onNo();
      }}
    >
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title" data-testid="confirm-dialog">
        <h2 id="confirm-title">Xác nhận xoá</h2>
        <p>{message}</p>
        <div className="dialog-actions">
          <button type="button" ref={noRef} className="btn btn-edit" data-testid="confirm-no" onClick={onNo}>
            Huỷ
          </button>
          <button type="button" className="btn btn-primary" data-testid="confirm-yes" disabled={busy} onClick={onYes}>
            Xoá
          </button>
        </div>
      </div>
    </div>
  );
}
