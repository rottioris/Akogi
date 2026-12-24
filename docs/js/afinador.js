// Afinador de muestra: seis cuerdas desafinadas que se aprietan y se aflojan.
import { CUERDAS, DESVIOS, MARGEN } from './datos.js'
import { tocar } from './sonido.js'

const panel = document.querySelector('.afinador')
const botones = [...panel.querySelectorAll('.elegir button')]
const [nota, lectura, estado] = ['.nota', '.lectura', '.estado'].map((s) => panel.querySelector(s))
const idioma = document.documentElement.lang
const desvios = [...DESVIOS]
const afinada = (cents) => Math.abs(cents) <= MARGEN
let actual = 1

function pintar() {
  const cents = desvios[actual]
  const hz = CUERDAS[actual] * 2 ** (cents / 1200)
  const todas = desvios.every(afinada)
  panel.style.setProperty('--cents', cents)
  panel.classList.toggle('tocando', afinada(cents))
  botones.forEach((b, i) => {
    b.setAttribute('aria-pressed', i === actual)
    b.classList.toggle('lista', afinada(desvios[i]))
  })
  nota.textContent = botones[actual].textContent.trim()
  lectura.textContent = `${cents > 0 ? '+' : cents < 0 ? '−' : ''}${Math.abs(cents)} cents, ${hz.toLocaleString(idioma, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Hz`
  estado.textContent = estado.dataset[todas ? 'todas' : afinada(cents) ? 'bien' : cents < 0 ? 'baja' : 'alta']
  return todas
}

botones.forEach((boton, i) =>
  boton.addEventListener('click', () => {
    actual = i
    pintar()
    tocar(i, desvios[i] / 100)
  }),
)

for (const boton of panel.querySelectorAll('.girar button'))
  boton.addEventListener('click', () => {
    const faltaban = !desvios.every(afinada)
    desvios[actual] = Math.max(-45, Math.min(45, desvios[actual] + Number(boton.value)))
    const todas = pintar()
    tocar(actual, desvios[actual] / 100)
    // Con las seis afinadas, un rasgueo para oírlas juntas.
    if (todas && faltaban) desvios.forEach((cents, i) => tocar(i, cents / 100, 0.7 + i * 0.05))
  })
