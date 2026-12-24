// Metrónomo. El sonido se programa con el reloj de audio; el dibujo lo sigue.
import { BPM, COMPASES, alturaPesa, nombreTempo } from './datos.js'
import { animar, quieto } from './movimiento.js'
import { mantenerPantalla } from './pantalla.js'
import { despertar, golpe } from './sonido.js'

/** Segundos que se programan por adelantado. Con la página oculta, el navegador puede despertarla solo una vez por segundo. */
const ADELANTO = 0.1
const ADELANTO_OCULTA = 2.5

const panel = document.querySelector('.util')
const [numero, nombre, unidad, control, boton, marcar, pendulo, pesa, puntos] = ['output', '.tempo', '.unidad', 'input', '.iniciar', '.marcar', '.pendulo', '.pesa', '.tiempos'].map((s) => panel.querySelector(s))
const compases = [...panel.querySelectorAll('.elegir button')]

let bpm = BPM
let acentos = COMPASES['4/4']
let audio
let reloj = 0
/** Un pulso cualquiera y la hora a la que cae: de aquí salen todos los demás. */
let ancla = { pulso: 0, hora: 0 }
/** Pulso en el que empezó a contar el compás y siguiente que hay que programar. */
let primero = 0
let siguiente = 0
/** Golpes que todavía no han sonado. */
let pendientes = []
let toques = []

const horaDe = (pulso) => ancla.hora + ((pulso - ancla.pulso) * 60) / bpm
const fase = (hora) => ancla.pulso + ((hora - ancla.hora) * bpm) / 60
const lugar = (pulso) => (pulso - primero) % acentos.length

function programar() {
  const ahora = audio.currentTime
  pendientes = pendientes.filter((p) => p.hora > ahora)
  while (horaDe(siguiente) < ahora + (document.hidden ? ADELANTO_OCULTA : ADELANTO)) {
    const hora = Math.max(ahora, horaDe(siguiente))
    pendientes.push({ hora, sonido: golpe(hora, acentos[lugar(siguiente)]) })
    siguiente++
  }
}

/** Quita los golpes programados que no han sonado y devuelve en qué punto del pulso está. */
function cortar() {
  const ahora = audio.currentTime
  for (const p of pendientes) if (p.hora > ahora) p.sonido.disconnect()
  pendientes = []
  const f = fase(ahora)
  siguiente = Math.max(primero, Math.ceil(f))
  return { pulso: f, hora: ahora }
}

const inclinar = (grados) => (pendulo.style.transform = `rotate(${grados.toFixed(2)}deg)`)
const iluminar = (tiempo) => [...puntos.children].forEach((p, i) => p.classList.toggle('suena', i === tiempo))

function dibujar() {
  if (!reloj) return false
  // Unos auriculares inalámbricos suenan más tarde: el dibujo los espera.
  const f = fase(audio.currentTime - (audio.outputLatency || 0))
  iluminar(f < primero ? -1 : lugar(Math.floor(f)))
  if (!quieto.matches) inclinar(25 * Math.sin(Math.PI * f))
  return true
}

function detener() {
  clearInterval(reloj)
  reloj = 0
  cortar()
  iluminar(-1)
  inclinar(0)
  panel.classList.remove('marcha')
  boton.textContent = boton.dataset.iniciar
  mantenerPantalla(false)
}

function iniciar() {
  audio = despertar()
  ancla = { pulso: 0, hora: audio.currentTime + 0.08 }
  primero = siguiente = 0
  reloj = setInterval(programar, 25)
  panel.classList.add('marcha')
  boton.textContent = boton.dataset.detener
  mantenerPantalla(true)
  animar(dibujar)
}

const alternar = () => (reloj ? detener() : iniciar())

function cambiarTempo(nuevo) {
  if (reloj) ancla = cortar()
  bpm = Math.round(Math.max(Number(control.min), Math.min(Number(control.max), nuevo)))
  control.value = bpm
  numero.textContent = bpm
  // En 6/8 se marcan corcheas y cada tiempo del compás tiene tres.
  nombre.textContent = nombreTempo(acentos.length === 6 ? bpm / 3 : bpm)
  pesa.style.transform = `translate(200px, ${alturaPesa(bpm)}px)`
}

function cambiarCompas(elegido) {
  if (reloj) {
    cortar()
    primero = siguiente
  }
  acentos = COMPASES[elegido.value]
  compases.forEach((c) => c.setAttribute('aria-pressed', c === elegido))
  puntos.innerHTML = acentos.map((fuerza) => `<i class="${fuerza ? 'acento' : ''}"></i>`).join('')
  unidad.textContent = unidad.dataset[acentos.length === 6 ? 'corcheas' : 'negras']
  cambiarTempo(bpm)
}

boton.addEventListener('click', alternar)
control.addEventListener('input', () => cambiarTempo(control.valueAsNumber))
for (const b of panel.querySelectorAll('.deslizar button')) b.addEventListener('click', () => cambiarTempo(bpm + Number(b.value)))
for (const c of compases) c.addEventListener('click', () => cambiarCompas(c))

// Se cuenta al tocar, no al soltar. Con el teclado no hay pointerdown y vale el clic.
function anotar() {
  const ahora = performance.now()
  if (ahora - toques.at(-1) > 2200) toques = []
  toques = [...toques, ahora].slice(-6)
  if (toques.length > 1) cambiarTempo((60000 * (toques.length - 1)) / (ahora - toques[0]))
}
marcar.addEventListener('pointerdown', (e) => e.button === 0 && anotar())
marcar.addEventListener('click', (e) => e.detail === 0 && anotar())

// Espacio inicia y detiene. Si se ha llegado a otro botón con el tabulador, pulsa ese botón.
let conTabulador = false
addEventListener('pointerdown', () => (conTabulador = false), true)
function espacio(e) {
  if (e.key === 'Tab') conTabulador = true
  if (e.code !== 'Space' || e.ctrlKey || e.metaKey || e.altKey) return
  if (conTabulador && e.target.closest('button, a, summary')) return
  e.preventDefault()
  if (e.type === 'keydown' && !e.repeat) alternar()
}
addEventListener('keydown', espacio)
addEventListener('keyup', espacio)

document.addEventListener('visibilitychange', () => reloj && programar())
addEventListener('pagehide', () => reloj && detener())
// El navegador puede recordar el valor al recargar.
bpm = control.valueAsNumber
cambiarCompas(compases.find((c) => c.value === '4/4'))
