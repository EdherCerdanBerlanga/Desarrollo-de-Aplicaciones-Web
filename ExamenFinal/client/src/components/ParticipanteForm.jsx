import { useState } from 'react';
import FormField from './FormField';
import { TIPOS_PARTICIPANTE } from '../utils/constants';
import { validateParticipante } from '../utils/validators';

const VACIO = { nombre: '', email: '', tipo: '', facultad: '' };

export default function ParticipanteForm({ initialValues, onSubmit, submitLabel = 'Guardar', onCancel }) {
  const [values, setValues] = useState({ ...VACIO, ...initialValues });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (campo) => (e) => setValues((v) => ({ ...v, [campo]: e.target.value }));
  const cls = (campo) => `form-control${errors[campo] ? ' is-invalid' : ''}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateParticipante(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await onSubmit(values);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField id="nombre" label="Nombre completo" error={errors.nombre}>
        <input id="nombre" className={cls('nombre')} value={values.nombre} onChange={set('nombre')} />
      </FormField>
      <FormField id="email" label="Correo electrónico" error={errors.email}>
        <input id="email" type="email" className={cls('email')} value={values.email} onChange={set('email')} />
      </FormField>
      <div className="row">
        <div className="col-md-6">
          <FormField id="tipo" label="Tipo" error={errors.tipo}>
            <select id="tipo" className={`form-select${errors.tipo ? ' is-invalid' : ''}`} value={values.tipo} onChange={set('tipo')}>
              <option value="">Seleccione…</option>
              {TIPOS_PARTICIPANTE.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
        </div>
        <div className="col-md-6">
          <FormField id="facultad" label="Facultad / Escuela (opcional)">
            <input id="facultad" className="form-control" value={values.facultad} onChange={set('facultad')} />
          </FormField>
        </div>
      </div>
      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Guardando…' : submitLabel}
        </button>
        {onCancel && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}
