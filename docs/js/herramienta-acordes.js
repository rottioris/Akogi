// Acordes: cuatro posiciones de cada uno, con los dedos, la cejilla y su sonido.
import { xCuerda, yTraste } from './datos.js'
import { crearCuerda } from './movimiento.js'
import { POSICIONES } from './posiciones.js'
import { tocar } from './sonido.js'

const FONDO = 480
const panel = document.querySelector('.util')
const grupo = (nombre) => [...panel.querySelectorAll(`.${nombre} button`)]
const [notas, tipos, posiciones] = ['notas', 'tipos', 'posiciones'].map(grupo)
const [nombre, cifra, detalle, traste, cejuela] = ['.nombre', '.cifra', '.detalle', '.traste', '.cejuela'].map((s) => panel.querySelector(s))
const [marcas, dedos, puntos, hilos] = ['.marcas text', '.dedo', '.punto', '.hilo'].map((s) => [...panel.querySelectorAll(s)])

let nota = notas[0]
let tipo = tipos[0]
let posicion = 0
let trastes = []
let base = 1

const vibrar = hilos.map((hilo, i) => {
  const x = xCuerda(i)
  // Vibra desde el dedo hacia abajo; por encima la cuerda está quieta.
  return crearCuerda((d) => {
    const y = yTraste(Math.max(0, trastes[i]))
    hilo.setAttribute('d', `M${x} ${yTraste(0)}V${y}Q${(x + d).toFixed(2)} ${(y + FONDO) / 2} ${x} ${FONDO}`)
  }, { ritmo: 13 - i })
})

/** Un punto en los trastes 3, 5, 7, 9 y 15, y dos en el 12, como en una guitarra. */
function pintarPuntos() {
  puntos.forEach((punto, i) => {
    const n = base + (i >> 1)
    const doble = n === 12
    punto.classList.toggle('fuera', !(doble || (i % 2 === 0 && [3, 5, 7, 9, 15].includes(n))))
    punto.setAttribute('cx', doble ? (i % 2 ? 222 : 118) : 170)
  })
}

function pintar() {
  const [t, d, inicio] = POSICIONES[nota.value][tipo.value][posicion].split(' ')
  trastes = [...t].map((c) => (c === 'x' ? -1 : Number(c)))
  base = Number(inicio)
  notas.forEach((b) => b.setAttribute('aria-pressed', b === nota))
  tipos.forEach((b) => b.setAttribute('aria-pressed', b === tipo))
  posiciones.forEach((b, i) => b.setAttribute('aria-pressed', i === posicion))

  nombre.textContent = nota.dataset.nombre + tipo.dataset.sufijo
  cifra.textContent = nota.value + tipo.value
  marcas.forEach((m, i) => (m.textContent = trastes[i] < 0 ? '×' : trastes[i] ? '' : '○'))
  traste.textContent = base > 1 ? traste.dataset.marca.replace('{n}', base) : ''
  cejuela.classList.toggle('fuera', base > 1)
  pintarPuntos()
  dedos.forEach((dedo, i) => {
    const [desde, hasta] = [d.indexOf(i + 1), d.lastIndexOf(i + 1)]
    dedo.classList.toggle('fuera', desde < 0)
    if (desde < 0) return
    dedo.style.transform = `translate(${xCuerda(desde)}px, ${yTraste(trastes[desde] - 0.5)}px)`
    dedo.firstElementChild.style.width = `${46 + xCuerda(hasta) - xCuerda(desde)}px`
  })

  const { inicio: frase, apagada, aire, pisada, coma } = detalle.dataset
  detalle.textContent = nombre.textContent + frase + trastes.map((n) => (n < 0 ? apagada : n ? pisada.replace('{n}', n + base - 1) : aire)).join(coma)
}

function rasguear() {
  let orden = 0
  trastes.forEach((n, i) => {
    if (n < 0) return
    const retraso = orden++ * 45
    tocar(i, n && n + base - 1, retraso / 1000)
    setTimeout(() => vibrar[i](13), retraso)
  })
}

function elegir(cambio) {
  cambio()
  pintar()
  rasguear()
}
for (const b of notas) b.addEventListener('click', () => elegir(() => { nota = b; posicion = 0 }))
for (const b of tipos) b.addEventListener('click', () => elegir(() => { tipo = b; posicion = 0 }))
posiciones.forEach((b, i) => b.addEventListener('click', () => elegir(() => (posicion = i))))
panel.querySelector('.rasguear').addEventListener('click', rasguear)
pintar()
