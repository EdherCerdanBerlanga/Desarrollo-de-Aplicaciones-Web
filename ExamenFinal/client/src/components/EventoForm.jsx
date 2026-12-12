import { useState } from 'react';
import FormField from './FormField';
import { TIPOS_EVENTO } from '../utils/constants';
import { validateEvento } from '../utils/validators';

const VACIO = { titulo: '', tipo: '', fecha: '', hora: '', lugar: '', cupo: '', ponente: '', descripcion: '' };

export default function EventoForm({ initialValues, onSubmit, submitLabel = 'Guardar', onCancel }) {
  const [values, setValues] = useState({ ...VACIO, ...initialValues });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (campo) => (e) => setValues((v) => ({ ...v, [campo]: e.target.value }));
  const cls = (campo) => `form-control${errors[campo] ? ' is-invalid' : ''}`;
  const aria = (campo) => ({
    'aria-invalid': errors[campo] ? 'true' : undefined,
    'aria-describedby': errors[campo] ? `${campo}-error` : undefined,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateEvento(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await onSubmit({ ...values, cupo: Number(values.cupo) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField id="titulo" label="Título" error={errors.titulo}>
        <input id="titulo" className={cls('titulo')} value={values.titulo} onChange={set('titulo')} {...aria('titulo')} />
      </FormField>

      <div className="row">
        <div className="col-md-4">
          <FormField id="tipo" label="Tipo" error={errors.tipo}>
            <select id="tipo" className={`form-select${errors.tipo ? ' is-invalid' : ''}`} value={values.tipo} onChange={set('tipo')} {...aria('tipo')}>
              <option value="">Seleccione…</option>
              {TIPOS_EVENTO.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
        </div>
        <div className="col-md-4">
          <FormField id="fecha" label="Fecha" error={errors.fecha}>
            <input id="fecha" type="date" className={cls('fecha')} value={values.fecha} onChange={set('fecha')} {...aria('fecha')} />
          </FormField>
        </div>
        <div className="col-md-4">
          <FormField id="hora" label="Hora" error={errors.hora}>
            <input id="hora" type="time" className={cls('hora')} value={values.hora} onChange={set('hora')} {...aria('hora')} />
          </FormField>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <FormField id="lugar" label="Lugar" error={errors.lugar}>
            <input id="lugar" className={cls('lugar')} value={values.lugar} onChange={set('lugar')} {...aria('lugar')} />
          </FormField>
        </div>
        <div className="col-md-4">
          <FormField id="cupo" label="Cupo" error={errors.cupo}>
            <input id="cupo" type="number" min="1" className={cls('cupo')} value={values.cupo} onChange={set('cupo')} {...aria('cupo')} />
          </FormField>
        </div>
      </div>

      <FormField id="ponente" label="Ponente (opcional)">
        <input id="ponente" className="form-control" value={values.ponente} onChange={set('ponente')} />
      </FormField>

      <FormField id="descripcion" label="Descripción (opcional)">
        <textarea id="descripcion" rows="3" className="form-control" value={values.descripcion} onChange={set('descripcion')} />
      </FormField>

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Guardando…' : submitLabel}
        </button>
        {onCancel && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}
