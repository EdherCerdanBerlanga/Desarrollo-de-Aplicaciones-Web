/** Convierte cualquier error (Axios u otro) en un mensaje legible para el usuario. */
export function getErrorMessage(err) {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.request && !err?.response) return 'No se pudo conectar con el servidor';
  return err?.message || 'Ocurrió un error inesperado';
}
