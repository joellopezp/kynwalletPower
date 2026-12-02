import { act, renderHook } from '@testing-library/react';
import { useRoute } from './useRoute';

describe('useRoute (research.md R5)', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it.each(['/', '/desconocida'])('la ruta %s muestra el login', (url) => {
    window.history.replaceState(null, '', url);
    const { result } = renderHook(() => useRoute());
    expect(result.current.path).toBe('/login');
  });

  it('reconoce /registro al cargar', () => {
    window.history.replaceState(null, '', '/registro');
    const { result } = renderHook(() => useRoute());
    expect(result.current.path).toBe('/registro');
  });

  it('FR-014: navigate agrega una entrada al historial y cambia la ruta', () => {
    const { result } = renderHook(() => useRoute());
    const before = window.history.length;
    act(() => result.current.navigate('/registro'));
    expect(result.current.path).toBe('/registro');
    expect(window.location.pathname).toBe('/registro');
    expect(window.history.length).toBe(before + 1);
  });

  it('FR-013/FR-019: el correo registrado viaja en history.state, no en la URL', () => {
    const { result } = renderHook(() => useRoute());
    act(() => result.current.navigate('/login', { registeredEmail: 'ana@example.test' }));
    expect(result.current.state).toEqual({ registeredEmail: 'ana@example.test' });
    expect(window.location.href).not.toContain('ana');
  });

  it('ignora un history.state con forma desconocida', () => {
    window.history.replaceState({ registeredEmail: 42 }, '', '/login');
    const { result } = renderHook(() => useRoute());
    expect(result.current.state).toEqual({});
  });

  it('US3-3: el evento popstate actualiza la ruta (botón Atrás)', () => {
    const { result } = renderHook(() => useRoute());
    act(() => result.current.navigate('/registro'));
    act(() => {
      window.history.replaceState(null, '', '/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(result.current.path).toBe('/login');
  });

  it('CR-01: reconoce /verificacion al cargar', () => {
    window.history.replaceState(null, '', '/verificacion');
    const { result } = renderHook(() => useRoute());
    expect(result.current.path).toBe('/verificacion');
  });

  it('FR-031 (CR-01): replace cambia la ruta sin agregar una entrada al historial', () => {
    window.history.replaceState(null, '', '/verificacion');
    const { result } = renderHook(() => useRoute());
    const before = window.history.length;
    act(() => result.current.replace('/registro'));
    expect(result.current.path).toBe('/registro');
    expect(window.location.pathname).toBe('/registro');
    expect(window.history.length).toBe(before);
  });
});
