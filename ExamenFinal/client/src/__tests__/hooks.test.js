import { renderHook, waitFor, act } from '@testing-library/react';
import { useFetch } from '../hooks/useFetch';
import { useDebounce } from '../hooks/useDebounce';

describe('useFetch', () => {
  test('pasa de loading a data cuando la promesa se resuelve', async () => {
    const fetcher = jest.fn().mockResolvedValue(['a', 'b']);
    const { result } = renderHook(() => useFetch(fetcher, []));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual(['a', 'b']);
    expect(result.current.error).toBeNull();
  });

  test('expone un mensaje de error si la promesa falla', async () => {
    const fetcher = jest.fn().mockRejectedValue({ response: { data: { message: 'Falló' } } });
    const { result } = renderHook(() => useFetch(fetcher, []));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Falló');
    expect(result.current.data).toBeNull();
  });

  test('reload vuelve a ejecutar el fetcher', async () => {
    const fetcher = jest.fn().mockResolvedValue(1);
    const { result } = renderHook(() => useFetch(fetcher, []));
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.reload());
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
  });
});

describe('useDebounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('retrasa la actualización del valor', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), { initialProps: { v: 'a' } });
    rerender({ v: 'ab' });
    expect(result.current).toBe('a');
    act(() => jest.advanceTimersByTime(300));
    expect(result.current).toBe('ab');
  });
});
