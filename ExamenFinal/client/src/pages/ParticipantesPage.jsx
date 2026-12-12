import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { useDebounce } from '../hooks/useDebounce';
import { participantesService } from '../services/participantesService';
import { getErrorMessage } from '../utils/errors';
import SearchBar from '../components/SearchBar';
import Loader from '../components/Loader';
import ErrorAlert from '../components/ErrorAlert';
import ConfirmModal from '../components/ConfirmModal';

export default function ParticipantesPage() {
  const [q, setQ] = useState('');
  const [aEliminar, setAEliminar] = useState(null);
  const [actionError, setActionError] = useState(null);
  const debouncedQ = useDebounce(q, 300);

  const { data: participantes, loading, error, reload } = useFetch(
    () => participantesService.listar({ q: debouncedQ || undefined }),
    [debouncedQ]
  );

  const confirmarEliminar = async () => {
    const p = aEliminar;
    setAEliminar(null);
    try {
      await participantesService.eliminar(p.id);
      setActionError(null);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Participantes</h1>
        <Link to="/participantes/nuevo" className="btn btn-primary">Nuevo participante</Link>
      </div>

      <SearchBar value={q} onChange={setQ} label="Buscar participantes" placeholder="Buscar por nombre, correo o facultad…" />

      <ErrorAlert message={actionError} />
      {loading && !participantes && <Loader />}
      {error && <ErrorAlert message={error} onRetry={reload} />}

      {participantes && participantes.length === 0 && (
        <p className="text-muted">No se encontraron participantes.</p>
      )}
      {participantes && participantes.length > 0 && (
        <div className="table-responsive bg-white rounded shadow-sm">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr><th>Nombre</th><th>Correo</th><th>Tipo</th><th>Facultad</th><th className="text-end">Acciones</th></tr>
            </thead>
            <tbody>
              {participantes.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre}</td>
                  <td>{p.email}</td>
                  <td>{p.tipo}</td>
                  <td>{p.facultad}</td>
                  <td className="text-end">
                    <Link to={`/participantes/${p.id}/editar`} className="btn btn-sm btn-outline-secondary me-2">Editar</Link>
                    <button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Eliminar ${p.nombre}`} onClick={() => setAEliminar(p)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!aEliminar}
        title="Eliminar participante"
        message={aEliminar && `¿Desea eliminar a ${aEliminar.nombre}? Se quitará de todos los eventos.`}
        onConfirm={confirmarEliminar}
        onCancel={() => setAEliminar(null)}
      />
    </>
  );
}
