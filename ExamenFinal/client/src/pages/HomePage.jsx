import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { eventosService } from '../services/eventosService';
import { participantesService } from '../services/participantesService';
import Loader from '../components/Loader';
import ErrorAlert from '../components/ErrorAlert';
import { formatFecha } from '../utils/format';

export default function HomePage() {
  const { data, loading, error, reload } = useFetch(
    () => Promise.all([eventosService.listar(), participantesService.listar()]),
    []
  );

  if (loading) return <Loader />;
  if (error) return <ErrorAlert message={error} onRetry={reload} />;

  const [eventos, participantes] = data;
  const proximos = eventos.slice(0, 3);

  return (
    <>
      <div className="p-4 mb-4 bg-white rounded shadow-sm">
        <h1 className="display-6">Eventos académicos universitarios</h1>
        <p className="lead text-muted mb-3">
          Consulte conferencias, talleres y seminarios, e inscríbase en un solo lugar.
        </p>
        <Link to="/eventos" className="btn btn-primary me-2">Ver eventos</Link>
        <Link to="/eventos/nuevo" className="btn btn-outline-primary">Registrar evento</Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6">
          <div className="card text-center shadow-sm"><div className="card-body">
            <div className="display-6" data-testid="total-eventos">{eventos.length}</div>
            <div className="text-muted">Eventos</div>
          </div></div>
        </div>
        <div className="col-6">
          <div className="card text-center shadow-sm"><div className="card-body">
            <div className="display-6" data-testid="total-participantes">{participantes.length}</div>
            <div className="text-muted">Participantes</div>
          </div></div>
        </div>
      </div>

      <h2 className="h4">Próximos eventos</h2>
      {proximos.length === 0 ? (
        <p className="text-muted">No hay eventos registrados.</p>
      ) : (
        <ul className="list-group">
          {proximos.map((e) => (
            <li key={e.id} className="list-group-item d-flex justify-content-between align-items-center">
              <Link to={`/eventos/${e.id}`}>{e.titulo}</Link>
              <small className="text-muted">{formatFecha(e.fecha)}</small>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
