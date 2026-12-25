// Logros de vida real, calculados con el avance guardado
export function getAchievements({ unlocked = [], roleplay = {}, total = 0 }) {
  const passed = (next) => unlocked.includes(next); // aprobar un examen abre el siguiente
  const good = (id) => (roleplay[id]?.best || 0) >= 80;
  return [
    ['✈️', 'Supervivencia en viajes', 'Aprueba el examen del Viernes', passed('day6')],
    ['🕰️', 'Conversación sobre el pasado', 'Aprueba el examen del Martes', passed('day3')],
    ['💼', 'Listo para entrevista', 'Aprueba el examen del Sábado y logra 80% en la entrevista', passed('day7') && good('interview')],
    ['🍽️', 'Pido sin miedo', 'Logra 80% en el restaurante', good('restaurant')],
    ['🤝', 'Me presento con confianza', 'Logra 80% en la presentación personal', good('introduction')],
    ['🔥', 'Una semana de práctica', '7 días entrenados en total', total >= 7],
    ['🏔️', 'Hábito formado', '30 días entrenados en total', total >= 30],
    ['🎓', 'Semana completa', 'Aprueba el examen del Domingo', passed('final')],
  ].map(([icon, name, how, earned]) => ({ icon, name, how, earned }));
}
