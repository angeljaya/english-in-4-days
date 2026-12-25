// Botón "atrás" del celular: cierra lo que esté abierto antes de salir de la app.
import { useEffect, useRef } from 'react';

const layers = [];
let armed = false; // hay una entrada propia en el historial esperando el próximo "atrás"

function arm() {
  if (!armed && layers.length) {
    window.history.pushState({ sevenglish: true }, '');
    armed = true;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    armed = false;
    if (!layers.length) return window.history.back();
    // primero la capa de mayor nivel y, entre iguales, la más reciente
    const top = layers.reduce((a, b) => (b.level >= a.level ? b : a));
    top.fn.current();
    setTimeout(arm, 60);
  });
  // Chrome respeta mejor las entradas creadas justo después de un toque
  window.addEventListener('click', () => setTimeout(arm, 0), true);
}

export function useBack(active, onBack, level = 1) {
  const fn = useRef(onBack);
  fn.current = onBack;
  useEffect(() => {
    if (!active) return undefined;
    const layer = { fn, level };
    layers.push(layer);
    arm();
    return () => { layers.splice(layers.indexOf(layer), 1); };
  }, [active, level]);
}
