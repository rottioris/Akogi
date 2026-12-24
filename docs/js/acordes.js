// Acordes de muestra: los dedos se mueven por el diapasón y el acorde suena.
import { ACORDES, lugarDedo, xCuerda, yTraste } from './datos.js'
import { crearCuerda } from './movimiento.js'
import { tocar } from './sonido.js'

const panel = document.querySelector('.acordes')
const botones = [...panel.querySelectorAll('.elegir button')]
const nombre = panel.querySelector('.nombre')
const marcas = panel.querySelectorAll('.marcas text')
const dedos = panel.querySelectorAll('.dedo')
const vibrar = [...panel.querySelectorAll('.hilo')].map((hilo, i) => {
  const x = xCuerda(i)
  return crearCuerda((d) => hilo.setAttribute('d', `M${x} ${yTraste(0)}Q${(x + d).toFixed(2)} 260 ${x} 480`), { ritmo: 13 - i })
})
let actual = 'C'

function pintar() {
  const acorde = ACORDES[actual]
  for (const b of botones) b.setAttribute('aria-pressed', b.value === actual)
  nombre.textContent = botones.find((b) => b.value === actual).dataset.nombre
  marcas.forEach((m, i) => (m.textContent = acorde.trastes[i] < 0 ? '×' : acorde.trastes[i] ? '' : '○'))
  dedos.forEach((dedo, i) => {
    const lugar = lugarDedo(acorde, i + 1)
    dedo.classList.toggle('fuera', !lugar)
    if (lugar) dedo.style.transform = `translate(${lugar[0]}px, ${lugar[1]}px)`
  })
}

function rasguear() {
  let orden = 0
  ACORDES[actual].trastes.forEach((traste, i) => {
    if (traste < 0) return
    const retraso = orden++ * 45
    tocar(i, traste, retraso / 1000)
    setTimeout(() => vibrar[i](13), retraso)
  })
}

for (const boton of botones)
  boton.addEventListener('click', () => {
    actual = boton.value
    pintar()
    rasguear()
  })
panel.querySelector('.rasguear').addEventListener('click', rasguear)
