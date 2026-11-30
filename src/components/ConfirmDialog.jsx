import React from 'react'

export default function ConfirmDialog({open, message, busy, onConfirm, onCancel}) {
    if(!open){
        return null;
    }
  return (
    <div className="modal-backdrop">
        <div className="modal" role="dialog" aria-modal="true" data-testid="confirm-dialog">
            <p>{message}</p>
            <div className="modal-actions">
                <button data-testid="confirm-no" className="btn btn-ghost" onClick={onCancel} disabled={busy}>Hủy</button>
                <button data-testid="confirm-yes" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
                    {busy ? 'Đang xóa...' : 'Đồng ý'}
                </button>
            </div>
        </div>
    </div>
  );
}
