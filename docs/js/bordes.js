// Los bordes entre colores son cuerdas: vibran al llegar a ellos o al cruzarlos con el ratón.
import { alVer, crearCuerda } from './movimiento.js'

const bordes = new Map(
  [...document.querySelectorAll('.borde')].map((borde) => {
    const trazo = borde.querySelector('path')
    const pulsar = crearCuerda((y, x) => {
      // En reposo no se dibuja nada: el borde es el de la propia sección.
      borde.classList.toggle('vibra', y !== 0)
      trazo.setAttribute('d', `M0 60Q${x.toFixed(1)} ${(60 + y).toFixed(2)} 100 60V120H0Z`)
    }, { ritmo: 42, caida: 0.955 })
    return [borde, pulsar]
  }),
)

alVer(bordes.keys(), (borde) => bordes.get(borde)(52))

document.querySelector('main').addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return
  const seccion = e.target.closest('main section, main article, main .portadilla')
  // Solo al pasar de una sección a otra, no al moverse por dentro.
  if (!seccion || seccion.contains(e.relatedTarget)) return
  for (const [borde, pulsar] of bordes) {
    const { left, right, top, height, width } = borde.getBoundingClientRect()
    if (Math.abs(e.clientY - top - height / 2) < 40 && e.clientX >= left && e.clientX <= right) pulsar(44, ((e.clientX - left) / width) * 100)
  }
})
