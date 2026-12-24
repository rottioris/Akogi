// Afinador: escucha la guitarra y dice qué cuerda suena y hacia dónde moverla.
import { CUERDAS, MARGEN } from './datos.js'
import { crearMicrofono } from './microfono.js'
import { crearCuerda } from './movimiento.js'
import { mantenerPantalla } from './pantalla.js'
import { tocar } from './sonido.js'

/** Mientras suena una nota de referencia no se mide: el micrófono oiría al altavoz. */
const PAUSA = 2500
/** Lecturas seguidas para dar una cuerda por afinada, o para quitarle la marca. */
const SEGUIDAS = 8

const panel = document.querySelector('.util')
const [boton, aviso, nota, estado, lectura, escala, hilo] = ['.micro', '.aviso', '.nota', '.estado', '.lectura', '.escala', '.hilo'].map((s) => panel.querySelector(s))
const botones = [...panel.querySelectorAll('.elegir button')]
const idioma = document.documentElement.lang
const pulsar = crearCuerda((y) => hilo.setAttribute('d', `M0 30Q50 ${(30 + y).toFixed(2)} 100 30`))

let micro = 'apagado'
let actual = -1
let afinada = false
let seguidas = 0
let referencia = 0

const poner = (elemento, texto) => elemento.textContent !== texto && (elemento.textContent = texto)
const decir = (clave) => poner(estado, estado.dataset[clave])
const formato = new Intl.NumberFormat(idioma, { minimumFractionDigits: 1, maximumFractionDigits: 1 })

function esperar() {
  panel.classList.remove('viva', 'tocando')
  botones.forEach((b) => b.classList.remove('suena'))
  afinada = false
  decir(referencia ? 'referencia' : { apagado: 'apagado', pidiendo: 'permiso', escuchando: 'espera' }[micro])
}

function medir(frecuencia) {
  const desvios = CUERDAS.map((hz) => 1200 * Math.log2(frecuencia / hz))
  const i = desvios.reduce((mejor, d, k) => (Math.abs(d) < Math.abs(desvios[mejor]) ? k : mejor), 0)
  if (i !== actual) {
    actual = i
    afinada = false
    seguidas = 0
  }
  const cents = Math.round(desvios[i])
  // Una vez afinada se le da algo más de margen, para que el aviso no parpadee.
  afinada = Math.abs(cents) <= MARGEN + (afinada ? 2 : 0)
  const marca = botones[i].classList
  if (marca.contains('lista') === afinada) seguidas = 0
  else if (++seguidas >= SEGUIDAS) marca.toggle('lista', afinada)

  panel.classList.add('midiendo', 'viva')
  panel.classList.toggle('tocando', afinada)
  botones.forEach((b, k) => b.classList.toggle('suena', k === i))
  escala.style.setProperty('--cents', Math.max(-50, Math.min(50, cents)))
  poner(nota, botones[i].dataset.nota)
  poner(lectura, `${cents > 0 ? '+' : cents < 0 ? '−' : ''}${Math.abs(cents)} cents, ${formato.format(frecuencia)} Hz`)
  const todas = botones.every((b) => b.classList.contains('lista'))
  decir(afinada ? (todas ? 'todas' : 'bien') : cents < 0 ? 'baja' : 'alta')
}

const { encender, apagar } = crearMicrofono(
  (nuevo, error) => {
    micro = nuevo
    boton.textContent = boton.dataset[micro]
    panel.classList.toggle('escuchando', micro === 'escuchando')
    aviso.textContent = error ? aviso.dataset[error] : ''
    mantenerPantalla(micro === 'escuchando')
    if (micro !== 'escuchando') {
      panel.classList.remove('midiendo')
      escala.style.removeProperty('--cents')
    }
    esperar()
  },
  (frecuencia, volumen) => {
    if (volumen > 0.15) pulsar(volumen * 16)
    if (referencia) return
    if (frecuencia) medir(frecuencia)
    else if (panel.classList.contains('viva')) esperar()
  },
)

boton.addEventListener('click', () => (micro === 'apagado' ? encender() : apagar()))
addEventListener('pagehide', () => micro !== 'apagado' && apagar())

botones.forEach((b, i) =>
  b.addEventListener('click', () => {
    clearTimeout(referencia)
    referencia = setTimeout(() => {
      referencia = 0
      esperar()
    }, PAUSA)
    esperar()
    b.classList.add('suena')
    tocar(i)
    pulsar(16)
  }),
)
