import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InscripcionPanel from '../components/InscripcionPanel';

const ana = { id: 1, nombre: 'Ana Torres', email: 'ana@u.edu', tipo: 'Estudiante' };
const luis = { id: 2, nombre: 'Luis Rojas', email: 'luis@u.edu', tipo: 'Docente' };

test('solo ofrece participantes que aún no están inscritos', () => {
  render(
    <InscripcionPanel evento={{ cupo: 5 }} inscritos={[ana]} participantes={[ana, luis]}
      onInscribir={jest.fn()} onCancelar={jest.fn()} />
  );
  const opciones = screen.getAllByRole('option').map((o) => o.textContent);
  expect(opciones).toEqual(['Seleccione un participante…', 'Luis Rojas (Docente)']);
});

test('el botón Inscribir está deshabilitado hasta elegir a alguien', async () => {
  const onInscribir = jest.fn().mockResolvedValue();
  render(
    <InscripcionPanel evento={{ cupo: 5 }} inscritos={[]} participantes={[ana]}
      onInscribir={onInscribir} onCancelar={jest.fn()} />
  );
  const boton = screen.getByRole('button', { name: 'Inscribir' });
  expect(boton).toBeDisabled();
  await userEvent.selectOptions(screen.getByLabelText('Participante'), '1');
  expect(boton).toBeEnabled();
  await userEvent.click(boton);
  expect(onInscribir).toHaveBeenCalledWith(1);
});

test('oculta el formulario cuando se alcanzó el cupo', () => {
  render(
    <InscripcionPanel evento={{ cupo: 1 }} inscritos={[ana]} participantes={[ana, luis]}
      onInscribir={jest.fn()} onCancelar={jest.fn()} />
  );
  expect(screen.getByText(/ya no tiene cupos/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Inscribir' })).not.toBeInTheDocument();
});

test('permite cancelar la inscripción de un participante', async () => {
  const onCancelar = jest.fn();
  render(
    <InscripcionPanel evento={{ cupo: 5 }} inscritos={[ana]} participantes={[ana]}
      onInscribir={jest.fn()} onCancelar={onCancelar} />
  );
  await userEvent.click(screen.getByRole('button', { name: 'Cancelar inscripción de Ana Torres' }));
  expect(onCancelar).toHaveBeenCalledWith(1);
});
