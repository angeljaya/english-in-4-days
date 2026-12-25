// Traducciones antiguas que no eran traducciones (solo etiquetas)
export const isLabel = (es) => !es || /^(Listening|Speaking|Reading|Writing|Pregunta) ·|^Tarjeta |^Repaso de examen$/.test(es);
// En el Día 1, "si · ver" es pronunciación · significado. En los verbos, "ser · Past: was · Participle: been"
// el significado es lo primero.
export const hint = (es) => {
  const parts = String(es || '').split(' · ');
  return parts.some((p) => /^(Past|Participle):/.test(p)) ? parts[0] : parts.pop();
};
