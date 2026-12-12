import { useEffect, useState } from 'react';

/** Devuelve `value` con retraso de `delay` ms (evita una petición por cada tecla). */
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
