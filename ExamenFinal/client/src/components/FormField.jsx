/** Campo de formulario accesible: etiqueta, control y mensaje de error enlazados. */
export default function FormField({ id, label, error, children }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      {children}
      {error && (
        <div id={`${id}-error`} className="invalid-feedback d-block">{error}</div>
      )}
    </div>
  );
}
