import { useEffect, useRef } from 'react';

// Atajos de teclado para PC. No se activan mientras se escribe.
export function useKeys(map) {
  const ref = useRef(map);
  ref.current = map;
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      const key = e.code === 'Space' ? 'Space' : e.key;
      if (tag === 'BUTTON' && (key === 'Space' || key === 'Enter')) return;
      if (ref.current[key]) { e.preventDefault(); ref.current[key](); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
