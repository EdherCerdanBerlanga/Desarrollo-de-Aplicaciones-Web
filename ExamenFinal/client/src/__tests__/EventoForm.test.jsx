import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventoForm from '../components/EventoForm';

async function llenarFormularioValido(user) {
  await user.type(screen.getByLabelText('Título'), 'Seminario de Datos');
  await user.selectOptions(screen.getByLabelText('Tipo'), 'Seminario');
  await user.type(screen.getByLabelText('Fecha'), '2027-05-10');
  await user.type(screen.getByLabelText('Hora'), '10:30');
  await user.type(screen.getByLabelText('Lugar'), 'Auditorio');
  await user.type(screen.getByLabelText('Cupo'), '50');
}

test('muestra errores y no envía si el formulario está vacío', async () => {
  const onSubmit = jest.fn();
  render(<EventoForm onSubmit={onSubmit} submitLabel="Registrar" />);
  await userEvent.click(screen.getByRole('button', { name: 'Registrar' }));
  expect(screen.getByText('El título es obligatorio')).toBeInTheDocument();
  expect(screen.getByText(/El cupo debe ser un entero/)).toBeInTheDocument();
  expect(screen.getByLabelText('Título')).toHaveAttribute('aria-invalid', 'true');
  expect(onSubmit).not.toHaveBeenCalled();
});

test('envía los datos con el cupo convertido a número', async () => {
  const user = userEvent.setup();
  const onSubmit = jest.fn().mockResolvedValue();
  render(<EventoForm onSubmit={onSubmit} submitLabel="Registrar" />);
  await llenarFormularioValido(user);
  await user.click(screen.getByRole('button', { name: 'Registrar' }));
  expect(onSubmit).toHaveBeenCalledTimes(1);
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({ titulo: 'Seminario de Datos', tipo: 'Seminario', cupo: 50, lugar: 'Auditorio' })
  );
});

test('precarga los valores iniciales al editar', () => {
  render(<EventoForm initialValues={{ titulo: 'Existente', tipo: 'Taller', cupo: 20 }} onSubmit={jest.fn()} />);
  expect(screen.getByLabelText('Título')).toHaveValue('Existente');
  expect(screen.getByLabelText('Tipo')).toHaveValue('Taller');
  expect(screen.getByLabelText('Cupo')).toHaveValue(20);
});
