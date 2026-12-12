import { useState } from 'react';

/**
 * Panel de inscripciones de un evento. Es "controlado": no llama a la API,
 * delega en onInscribir / onCancelar (las implementa la página).
 */
export default function InscripcionPanel({ evento, inscritos, participantes, onInscribir, onCancelar }) {
  const [seleccion, setSeleccion] = useState('');
  const idsInscritos = new Set(inscritos.map((p) => p.id));
  const disponibles = participantes.filter((p) => !idsInscritos.has(p.id));
  const lleno = inscritos.length >= evento.cupo;

  const inscribir = async () => {
    if (!seleccion) return;
    await onInscribir(Number(seleccion));
    setSeleccion('');
  };

  return (
    <section aria-labelledby="inscritos-titulo">
      <h2 id="inscritos-titulo" className="h4">
        Inscritos ({inscritos.length}/{evento.cupo})
      </h2>

      {lleno ? (
        <div className="alert alert-warning">Este evento ya no tiene cupos disponibles.</div>
      ) : (
        <div className="row g-2 mb-3">
          <div className="col-12 col-md">
            <label htmlFor="participante-select" className="visually-hidden">Participante</label>
            <select
              id="participante-select"
              className="form-select"
              value={seleccion}
              onChange={(e) => setSeleccion(e.target.value)}
            >
              <option value="">Seleccione un participante…</option>
              {disponibles.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre} ({p.tipo})</option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-auto">
            <button type="button" className="btn btn-success w-100" disabled={!seleccion} onClick={inscribir}>
              Inscribir
            </button>
          </div>
        </div>
      )}

      {inscritos.length === 0 ? (
        <p className="text-muted">Aún no hay participantes inscritos.</p>
      ) : (
        <ul className="list-group">
          {inscritos.map((p) => (
            <li key={p.id} className="list-group-item d-flex justify-content-between align-items-center">
              <span>
                {p.nombre} <small className="text-muted">· {p.email}</small>
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                aria-label={`Cancelar inscripción de ${p.nombre}`}
                onClick={() => onCancelar(p.id)}
              >
                Cancelar inscripción
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
