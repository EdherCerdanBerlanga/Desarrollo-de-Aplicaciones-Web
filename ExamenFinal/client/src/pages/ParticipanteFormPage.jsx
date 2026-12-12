import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { participantesService } from '../services/participantesService';
import { getErrorMessage } from '../utils/errors';
import ParticipanteForm from '../components/ParticipanteForm';
import Loader from '../components/Loader';
import ErrorAlert from '../components/ErrorAlert';

export default function ParticipanteFormPage() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState(null);

  const { data: participante, loading, error } = useFetch(
    () => (editando ? participantesService.obtener(id) : Promise.resolve(null)),
    [id]
  );

  const guardar = async (values) => {
    setSubmitError(null);
    try {
      if (editando) await participantesService.actualizar(id, values);
      else await participantesService.crear(values);
      navigate('/participantes');
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorAlert message={error} />;

  return (
    <>
      <h1 className="h3 mb-4">{editando ? 'Editar participante' : 'Nuevo participante'}</h1>
      <ErrorAlert message={submitError} />
      <ParticipanteForm
        initialValues={participante || undefined}
        onSubmit={guardar}
        submitLabel={editando ? 'Guardar cambios' : 'Registrar participante'}
        onCancel={() => navigate('/participantes')}
      />
    </>
  );
}
