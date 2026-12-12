import { Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import EventosPage from './pages/EventosPage';
import EventoFormPage from './pages/EventoFormPage';
import EventoDetallePage from './pages/EventoDetallePage';
import ParticipantesPage from './pages/ParticipantesPage';
import ParticipanteFormPage from './pages/ParticipanteFormPage';

function NotFound() {
  return (
    <div className="text-center py-5">
      <h1 className="display-5">Página no encontrada</h1>
      <p className="text-muted">La dirección que intentó abrir no existe.</p>
      <Link to="/" className="btn btn-primary">Volver al inicio</Link>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/eventos" element={<EventosPage />} />
          <Route path="/eventos/nuevo" element={<EventoFormPage />} />
          <Route path="/eventos/:id" element={<EventoDetallePage />} />
          <Route path="/eventos/:id/editar" element={<EventoFormPage />} />
          <Route path="/participantes" element={<ParticipantesPage />} />
          <Route path="/participantes/nuevo" element={<ParticipanteFormPage />} />
          <Route path="/participantes/:id/editar" element={<ParticipanteFormPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
