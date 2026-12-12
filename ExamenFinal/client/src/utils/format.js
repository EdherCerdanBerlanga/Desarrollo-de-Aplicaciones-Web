const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

/** '2027-03-15' -> '15 de marzo de 2027' (sin depender de la zona horaria). */
export function formatFecha(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return '';
  return `${Number(m[3])} de ${MESES[Number(m[2]) - 1]} de ${m[1]}`;
}

/** Texto de cupo: "2/30 inscritos". */
export function formatCupo(inscritos = 0, cupo = 0) {
  return `${inscritos}/${cupo} inscritos`;
}
