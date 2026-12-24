// La guitarra de la portada: seis cuerdas y la púa que las rasguea.
import { despertar, tocar } from './sonido.js'
import { animar, crearCuerda, quieto } from './movimiento.js'

const guitarra = document.querySelector('.guitarra')
const area = guitarra.querySelector('.cuerdas')
const cuerdas = [...area.querySelectorAll('.cuerda')]
const guia = area.querySelector('.guia')

const vibrar = cuerdas.map((cuerda, i) => {
  const trazos = cuerda.querySelectorAll('path')
  return crearCuerda((y, x) => {
    const d = y ? `M0 30Q${x.toFixed(1)} ${(30 + y).toFixed(2)} 100 30` : 'M0 30H100'
    for (const t of trazos) t.setAttribute('d', d)
  }, { ritmo: 13 - i })
})

let descanso
function celebrar() {
  guitarra.classList.add('tocando')
  clearTimeout(descanso)
  descanso = setTimeout(() => guitarra.classList.remove('tocando'), 1400)
}

function pulsar(i, x) {
  tocar(i)
  celebrar()
  vibrar[i](24, x)
}

// La púa se mueve con un muelle. x e y son la distancia de su punta al reposo, que fija el CSS.
const REPOSO = { x: 0.76, y: 0.78 }
const pua = { x: 0, y: 0, vx: 0, vy: 0, metaX: 0, metaY: 0 }
const limitar = (v, min, max) => Math.min(max, Math.max(min, v))
let caja = area.getBoundingClientRect()
const rozar = (i) => vibrar[i](8, puntoPua())
let alCruzar = rozar
let turnos = []

const puntoPua = () => (REPOSO.x + pua.x / caja.width) * 100
const alturaPua = () => (REPOSO.y + pua.y / caja.height) * cuerdas.length

function mover(dt) {
  const s = dt / 1000
  const antes = alturaPua()
  pua.vx += (220 * (pua.metaX - pua.x) - 24 * pua.vx) * s
  pua.vy += (220 * (pua.metaY - pua.y) - 24 * pua.vy) * s
  pua.x += pua.vx * s
  pua.y += pua.vy * s
  const ahora = alturaPua()
  cuerdas.forEach((_, i) => antes < i + 0.5 !== ahora < i + 0.5 && alCruzar(i, puntoPua()))
  const viva = Math.abs(pua.metaX - pua.x) + Math.abs(pua.metaY - pua.y) + Math.abs(pua.vx) + Math.abs(pua.vy) > 1
  if (!viva) Object.assign(pua, { x: pua.metaX, y: pua.metaY, vx: 0, vy: 0 })
  guia.style.transform = `translate(${pua.x.toFixed(1)}px, ${pua.y.toFixed(1)}px) rotate(${(8 - limitar(pua.vy / 70, -16, 16)).toFixed(1)}deg)`
  return viva
}

function ir(x, y) {
  pua.metaX = x
  pua.metaY = y
  animar(mover)
}

function soltar() {
  turnos.forEach(clearTimeout)
  alCruzar = rozar
}

/** Sube la púa y la baja por las seis cuerdas. */
function rasguear(alBajar) {
  soltar()
  caja = area.getBoundingClientRect()
  alCruzar = () => {}
  ir(0, -0.8 * caja.height)
  turnos = [
    setTimeout(() => {
      alCruzar = alBajar
      ir(0, 0.24 * caja.height)
    }, 260),
    setTimeout(() => {
      alCruzar = rozar
      ir(0, 0)
    }, 780),
  ]
}

guia.addEventListener('click', () => {
  despertar()
  if (!quieto.matches) return rasguear(pulsar)
  celebrar()
  cuerdas.forEach((_, i) => tocar(i, 0, i * 0.045))
})

// Con ratón, la púa acompaña al puntero sin tapar el texto de la izquierda.
area.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || quieto.matches) return
  soltar()
  caja = area.getBoundingClientRect()
  const x = limitar(e.clientX - caja.left, caja.width * 0.6, caja.width * 0.94)
  ir(x - REPOSO.x * caja.width, e.clientY - caja.top - REPOSO.y * caja.height)
})
area.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && !quieto.matches && ir(0, 0))

// Con ratón se puede rasguear arrastrando; con el dedo o el teclado, cada cuerda es un botón.
let conRaton = false
let rasgueando = false
let ultima = -1
const indice = (e) => cuerdas.indexOf(e.target.closest?.('.cuerda'))
const punto = (e) => (e.detail === 0 && e.type === 'click' ? 50 : (e.clientX / innerWidth) * 100)
area.addEventListener('pointerdown', (e) => {
  conRaton = rasgueando = e.pointerType === 'mouse' && e.button === 0
  ultima = indice(e)
  if (conRaton && ultima >= 0) pulsar(ultima, punto(e))
})
area.addEventListener('pointerover', (e) => {
  const i = indice(e)
  if (!rasgueando || i < 0 || i === ultima) return
  const paso = ultima < 0 ? 0 : Math.sign(i - ultima)
  if (!paso) pulsar(i, punto(e))
  else for (let j = ultima + paso; j !== i + paso; j += paso) pulsar(j, punto(e))
  ultima = i
})
for (const fin of ['pointerup', 'pointercancel']) addEventListener(fin, () => (rasgueando = false))
area.addEventListener('click', (e) => {
  const i = indice(e)
  // detail es 0 cuando el clic viene del teclado o de un lector de pantalla.
  if (i >= 0 && (!conRaton || e.detail === 0)) pulsar(i, punto(e))
})
area.addEventListener('dragstart', (e) => e.preventDefault())

// Al abrir la página, la púa saluda con un rasgueo en silencio.
if (!quieto.matches && scrollY < innerHeight / 2)
  turnos = [
    setTimeout(() => {
      celebrar()
      rasguear((i, x) => vibrar[i](18, x))
    }, 500),
  ]
