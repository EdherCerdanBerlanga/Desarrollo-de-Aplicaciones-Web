import { Link } from 'react-router-dom';
import { formatFecha, formatCupo } from '../utils/format';

const COLORES = { Conferencia: 'primary', Taller: 'success', Seminario: 'warning text-dark' };

export default function EventoCard({ evento, onDelete }) {
  const lleno = evento.inscritos >= evento.cupo;
  return (
    <div className="card h-100 shadow-sm evento-card">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <span className={`badge bg-${COLORES[evento.tipo] || 'secondary'}`}>{evento.tipo}</span>
          {lleno && <span className="badge bg-danger">Cupo lleno</span>}
        </div>
        <h3 className="card-title h5">{evento.titulo}</h3>
        <p className="card-text text-muted small mb-1">
          {formatFecha(evento.fecha)} · {evento.hora}
        </p>
        <p className="card-text text-muted small mb-1">{evento.lugar}</p>
        <p className="card-text small">{formatCupo(evento.inscritos, evento.cupo)}</p>
        <div className="mt-auto d-flex gap-2 flex-wrap">
          <Link to={`/eventos/${evento.id}`} className="btn btn-sm btn-primary">Ver detalle</Link>
          <Link to={`/eventos/${evento.id}/editar`} className="btn btn-sm btn-outline-secondary">Editar</Link>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            aria-label={`Eliminar ${evento.titulo}`}
            onClick={() => onDelete(evento)}
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
