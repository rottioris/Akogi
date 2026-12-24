// Sonido de la web: cuerdas y golpe del metrónomo. No se usa ningún archivo de audio.
import { CUERDAS } from './datos.js'

/** Cuerda pulsada por Karplus-Strong, igual que en la app: la afinación es exacta. */
function sintetizar(frecuencia, muestreo, segundos = 3.5) {
  const total = Math.floor(muestreo * segundos)
  const y = new Float32Array(total)
  const brillo = Math.max(0.12, Math.min(0.5, 41 / frecuencia))
  const periodo = muestreo / frecuencia - brillo
  const n = Math.floor(periodo - 0.2)
  const fraccion = periodo - n
  const c = (1 - fraccion) / (1 + fraccion)
  const perdida = 10 ** (-3 / (frecuencia * Math.max(3.5, 8 - frecuencia / 90)))

  const ruido = new Float32Array(n)
  let previo = 0
  for (let i = 0; i < n; i++) ruido[i] = previo = previo * 0.55 + (Math.random() * 2 - 1) * 0.45
  const pulso = Math.max(1, Math.round(n / 6))
  const excitacion = ruido.map((v, i) => v - ruido[(i - pulso + n) % n])
  const media = excitacion.reduce((a, b) => a + b, 0) / n

  let entradaPrevia = 0
  let salidaPrevia = 0
  let pico = 0
  for (let i = 0; i < total; i++) {
    if (i < n) y[i] = excitacion[i] - media
    else {
      const entrada = perdida * ((1 - brillo) * y[i - n] + (i > n ? brillo * y[i - n - 1] : 0))
      y[i] = c * entrada + entradaPrevia - c * salidaPrevia
      entradaPrevia = entrada
      salidaPrevia = y[i]
    }
    pico = Math.max(pico, Math.abs(y[i]))
  }
  const cola = muestreo * 0.4
  for (let i = 0; i < total; i++) y[i] *= Math.min(1, (total - i) / cola) / pico
  return y
}

let audio
let salida
const muestras = []
const sonando = []

function muestra(i) {
  if (!muestras[i]) {
    const datos = sintetizar(CUERDAS[i], audio.sampleRate)
    muestras[i] = audio.createBuffer(1, datos.length, audio.sampleRate)
    muestras[i].copyToChannel(datos, 0)
  }
  return muestras[i]
}

/** El navegador solo deja sonar después de un clic, un toque o una tecla. */
export function despertar() {
  if (!audio) {
    audio = new AudioContext()
    salida = audio.createDynamicsCompressor()
    salida.connect(audio.destination)
    // El resto de cuerdas se prepara poco a poco para que el primer rasgueo no se corte.
    CUERDAS.forEach((_, i) => setTimeout(() => muestra(i), 40 + i * 30))
  }
  audio.resume()
  return audio
}

/** Toca una cuerda, con los semitonos de más o de menos que se pidan. */
export function tocar(i, semitonos = 0, retraso = 0) {
  despertar()
  const cuando = audio.currentTime + retraso
  sonando[i]?.gain.setTargetAtTime(0, cuando, 0.01)
  const volumen = (sonando[i] = audio.createGain())
  volumen.gain.value = 0.28
  const fuente = audio.createBufferSource()
  fuente.buffer = muestra(i)
  fuente.playbackRate.value = 2 ** (semitonos / 12)
  fuente.connect(volumen).connect(salida)
  fuente.start(cuando)
}

/** Tono y volumen del golpe: débil, medio y fuerte. */
const GOLPES = [[1100, 0.3], [1550, 0.42], [2100, 0.6]]

/** Golpe del metrónomo, de fuerza 0 a 2. Devuelve su salida, para poder cortarlo antes de que suene. */
export function golpe(cuando, fuerza) {
  const [tono, nivel] = GOLPES[fuerza]
  const onda = audio.createOscillator()
  const volumen = audio.createGain()
  onda.type = 'triangle'
  onda.frequency.value = tono
  volumen.gain.setValueAtTime(nivel, cuando)
  volumen.gain.exponentialRampToValueAtTime(0.001, cuando + 0.05)
  onda.connect(volumen).connect(salida)
  onda.start(cuando)
  onda.stop(cuando + 0.05)
  return volumen
}
