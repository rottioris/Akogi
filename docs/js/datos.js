// Datos que comparten las páginas y generar.mjs.

/** Las seis cuerdas al aire, de la más grave a la más aguda, en Hz. */
export const CUERDAS = [82.41, 110, 146.83, 196, 246.94, 329.63]

/** Desvío inicial de cada cuerda en el afinador de muestra, en cents. */
export const DESVIOS = [12, -16, -21, 13, -18, 11]
/** Hasta cuántos cents se da por afinada, como en la app. */
export const MARGEN = 5

export const BPM = 96
/** Fuerza de cada pulso: 2 fuerte, 1 medio y 0 débil. En 6/8 son corcheas. */
export const COMPASES = { '2/4': [2, 0], '3/4': [2, 0, 0], '4/4': [2, 0, 0, 0], '6/8': [2, 0, 0, 1, 0, 0] }
const TEMPOS = [[60, 'Largo'], [76, 'Adagio'], [108, 'Andante'], [120, 'Moderato'], [168, 'Allegro'], [200, 'Presto']]
export const nombreTempo = (bpm) => TEMPOS.find(([limite]) => bpm < limite)?.[1] ?? 'Prestissimo'
/** Cuanto más rápido, más abajo está la pesa. */
export const alturaPesa = (bpm) => bpm + 32

/** Traste y dedo de cada cuerda, de la más grave a la más aguda. -1: no se toca. */
export const ACORDES = {
  C: { trastes: [-1, 3, 2, 0, 1, 0], dedos: [0, 3, 2, 0, 1, 0] },
  G: { trastes: [3, 2, 0, 0, 0, 3], dedos: [2, 1, 0, 0, 0, 3] },
  D: { trastes: [-1, -1, 0, 2, 3, 2], dedos: [0, 0, 0, 1, 3, 2] },
  Am: { trastes: [-1, 0, 2, 2, 1, 0], dedos: [0, 0, 2, 3, 1, 0] },
  Em: { trastes: [0, 2, 2, 0, 0, 0], dedos: [0, 2, 3, 0, 0, 0] },
}

/** Medidas del diapasón, en unidades de su dibujo. */
export const xCuerda = (i) => 40 + i * 52
export const yTraste = (n) => 44 + n * 88
/** Dónde va un dedo en un acorde, o null si no se usa. */
export function lugarDedo({ trastes, dedos }, dedo) {
  const i = dedos.indexOf(dedo)
  return i < 0 ? null : [xCuerda(i), yTraste(trastes[i] - 0.5)]
}
