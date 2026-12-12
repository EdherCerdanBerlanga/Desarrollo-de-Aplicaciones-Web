import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { useDebounce } from '../hooks/useDebounce';
import { eventosService } from '../services/eventosService';
import { getErrorMessage } from '../utils/errors';
import { TIPOS_EVENTO } from '../utils/constants';
import SearchBar from '../components/SearchBar';
import EventoCard from '../components/EventoCard';
import Loader from '../components/Loader';
import ErrorAlert from '../components/ErrorAlert';
import ConfirmModal from '../components/ConfirmModal';

export default function EventosPage() {
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState('');
  const [aEliminar, setAEliminar] = useState(null);
  const [actionError, setActionError] = useState(null);
  const debouncedQ = useDebounce(q, 300);

  const { data: eventos, loading, error, reload } = useFetch(
    () => eventosService.listar({ q: debouncedQ || undefined, tipo: tipo || undefined }),
    [debouncedQ, tipo]
  );

  const confirmarEliminar = async () => {
    const evento = aEliminar;
    setAEliminar(null);
    try {
      await eventosService.eliminar(evento.id);
      setActionError(null);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Eventos</h1>
        <Link to="/eventos/nuevo" className="btn btn-primary">Nuevo evento</Link>
      </div>

      <SearchBar value={q} onChange={setQ} label="Buscar eventos" placeholder="Buscar por título, lugar o ponente…">
        <div className="col-12 col-md-3">
          <label htmlFor="filtro-tipo" className="visually-hidden">Filtrar por tipo</label>
          <select id="filtro-tipo" className="form-select" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos los tipos</option>
            {TIPOS_EVENTO.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </SearchBar>

      <ErrorAlert message={actionError} />
      {loading && !eventos && <Loader />}
      {error && <ErrorAlert message={error} onRetry={reload} />}

      {eventos && eventos.length === 0 && (
        <p className="text-muted">No se encontraron eventos.</p>
      )}
      {eventos && eventos.length > 0 && (
        <div className="row g-3">
          {eventos.map((e) => (
            <div key={e.id} className="col-12 col-md-6 col-lg-4">
              <EventoCard evento={e} onDelete={setAEliminar} />
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={!!aEliminar}
        title="Eliminar evento"
        message={aEliminar && `¿Desea eliminar "${aEliminar.titulo}"? Se cancelarán también sus inscripciones.`}
        onConfirm={confirmarEliminar}
        onCancel={() => setAEliminar(null)}
      />
    </>
  );
}
