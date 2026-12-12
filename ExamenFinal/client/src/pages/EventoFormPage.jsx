import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { eventosService } from '../services/eventosService';
import { getErrorMessage } from '../utils/errors';
import EventoForm from '../components/EventoForm';
import Loader from '../components/Loader';
import ErrorAlert from '../components/ErrorAlert';

export default function EventoFormPage() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState(null);

  const { data: evento, loading, error } = useFetch(
    () => (editando ? eventosService.obtener(id) : Promise.resolve(null)),
    [id]
  );

  const guardar = async (values) => {
    setSubmitError(null);
    try {
      if (editando) await eventosService.actualizar(id, values);
      else await eventosService.crear(values);
      navigate('/eventos');
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorAlert message={error} />;

  return (
    <>
      <h1 className="h3 mb-4">{editando ? 'Editar evento' : 'Nuevo evento'}</h1>
      <ErrorAlert message={submitError} />
      <EventoForm
        initialValues={evento || undefined}
        onSubmit={guardar}
        submitLabel={editando ? 'Guardar cambios' : 'Registrar evento'}
        onCancel={() => navigate('/eventos')}
      />
    </>
  );
}
