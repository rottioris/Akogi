// Metrónomo de muestra. El sonido se programa con el reloj de audio; el dibujo lo sigue.
import { BPM, alturaPesa, nombreTempo } from './datos.js'
import { alVer, animar, quieto } from './movimiento.js'
import { despertar, golpe } from './sonido.js'

const panel = document.querySelector('.metronomo')
const [numero, nombre, control, boton, pendulo, pesa] = ['output', '.tempo', 'input', '.boton', '.pendulo', '.pesa'].map((s) => panel.querySelector(s))
const tiempos = [...panel.querySelectorAll('.tiempos i')]

let bpm = BPM
let audio
let reloj = 0
/** Golpes ya programados y momento del siguiente. */
let pulso = 0
let siguiente = 0

const inclinar = (grados) => (pendulo.style.transform = `rotate(${grados.toFixed(2)}deg)`)
const marcar = (tiempo) => tiempos.forEach((t, i) => t.classList.toggle('suena', i === tiempo))

function programar() {
  while (siguiente < audio.currentTime + 0.1) {
    golpe(siguiente, pulso % 4 ? 0 : 2)
    siguiente += 60 / bpm
    pulso++
  }
}

function dibujar() {
  if (!reloj) return false
  const fase = pulso - ((siguiente - audio.currentTime) * bpm) / 60
  marcar(fase < 0 ? -1 : Math.floor(fase) % 4)
  if (!quieto.matches) inclinar(25 * Math.sin(Math.PI * fase))
  return true
}

function detener() {
  clearInterval(reloj)
  reloj = 0
  marcar(-1)
  inclinar(0)
  panel.classList.remove('marcha')
  boton.textContent = boton.dataset.iniciar
}

function iniciar() {
  audio = despertar()
  pulso = 0
  siguiente = audio.currentTime + 0.08
  reloj = setInterval(programar, 25)
  panel.classList.add('marcha')
  boton.textContent = boton.dataset.detener
  animar(dibujar)
}

function ajustar() {
  const nuevo = Number(control.value)
  // Lo que falta para el siguiente golpe se adapta al nuevo tempo.
  if (reloj) siguiente = audio.currentTime + ((siguiente - audio.currentTime) * bpm) / nuevo
  bpm = nuevo
  numero.textContent = bpm
  nombre.textContent = nombreTempo(bpm)
  pesa.style.transform = `translate(200px, ${alturaPesa(bpm)}px)`
}

boton.addEventListener('click', () => (reloj ? detener() : iniciar()))
control.addEventListener('input', ajustar)
document.addEventListener('visibilitychange', () => document.hidden && reloj && detener())
// El navegador puede recordar el valor al recargar.
ajustar()

// Al llegar a él, el péndulo da cuatro vaivenes en silencio.
if (!quieto.matches)
  alVer([panel.querySelector('svg')], () => {
    let fase = 0
    panel.classList.add('marcha')
    animar((dt) => {
      if (reloj) return false
      fase = Math.min(4, fase + (dt * bpm) / 60000)
      inclinar(25 * Math.sin(Math.PI * fase) * (1 - fase / 4))
      if (fase === 4) panel.classList.remove('marcha')
      return fase < 4
    })
  })
