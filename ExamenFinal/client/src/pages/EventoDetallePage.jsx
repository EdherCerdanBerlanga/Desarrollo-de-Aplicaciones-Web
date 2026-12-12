import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { eventosService } from '../services/eventosService';
import { participantesService } from '../services/participantesService';
import { getErrorMessage } from '../utils/errors';
import { formatFecha } from '../utils/format';
import InscripcionPanel from '../components/InscripcionPanel';
import Loader from '../components/Loader';
import ErrorAlert from '../components/ErrorAlert';

export default function EventoDetallePage() {
  const { id } = useParams();
  const [actionError, setActionError] = useState(null);

  const { data, loading, error, reload } = useFetch(
    () => Promise.all([
      eventosService.obtener(id),
      eventosService.listarInscritos(id),
      participantesService.listar(),
    ]),
    [id]
  );

  const ejecutar = async (accion) => {
    try {
      await accion();
      setActionError(null);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  if (loading && !data) return <Loader />;
  if (error) return <ErrorAlert message={error} onRetry={reload} />;
  if (!data) return null;

  const [evento, inscritos, participantes] = data;

  return (
    <>
      <Link to="/eventos" className="small">&larr; Volver a eventos</Link>
      <div className="bg-white rounded shadow-sm p-4 my-3">
        <span className="badge bg-primary mb-2">{evento.tipo}</span>
        <h1 className="h3">{evento.titulo}</h1>
        <p className="text-muted mb-1">{formatFecha(evento.fecha)} · {evento.hora} · {evento.lugar}</p>
        {evento.ponente && <p className="mb-1"><strong>Ponente:</strong> {evento.ponente}</p>}
        {evento.descripcion && <p className="mt-3 mb-0">{evento.descripcion}</p>}
      </div>

      <ErrorAlert message={actionError} />
      <InscripcionPanel
        evento={evento}
        inscritos={inscritos}
        participantes={participantes}
        onInscribir={(pid) => ejecutar(() => eventosService.inscribir(id, pid))}
        onCancelar={(pid) => ejecutar(() => eventosService.cancelarInscripcion(id, pid))}
      />
    </>
  );
}
