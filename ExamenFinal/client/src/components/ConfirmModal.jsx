export default function ConfirmModal({
  open,
  title = 'Confirmar acción',
  message,
  confirmLabel = 'Sí, eliminar',
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  return (
    <>
      <div className="modal-backdrop-custom" onClick={onCancel} />
      <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title fs-5" id="confirm-title">{title}</h2>
            </div>
            <div className="modal-body">{message}</div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>
              <button type="button" className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
