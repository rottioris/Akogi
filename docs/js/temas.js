// Muestra de temas: el color nuevo se abre desde la opción elegida.
import { alVer, quieto } from './movimiento.js'

const raiz = document.documentElement
const temas = document.querySelector('.temas')
// El navegador puede recordar la opción marcada al recargar.
temas.dataset.theme = temas.querySelector('input:checked').value

temas.addEventListener('change', ({ target }) => {
  const aplicar = () => (temas.dataset.theme = target.value)
  if (!document.startViewTransition || quieto.matches) return aplicar()
  const caja = temas.getBoundingClientRect()
  const pua = target.nextElementSibling.getBoundingClientRect()
  const x = pua.left + pua.width / 2 - caja.left
  const y = pua.top + pua.height / 2 - caja.top
  const radio = Math.hypot(Math.max(x, caja.width - x), Math.max(y, caja.height - y))
  raiz.classList.add('cambiando')
  const cambio = document.startViewTransition(aplicar)
  cambio.ready
    .then(() =>
      raiz.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
        { duration: 480, easing: 'cubic-bezier(.3, 0, .2, 1)', pseudoElement: '::view-transition-new(temas)' },
      ),
    )
    // Si se elige otro tema a mitad de camino, este cambio se salta.
    .catch(() => {})
  cambio.finished.finally(() => raiz.classList.remove('cambiando'))
})

// El mapa se llena al llegar a él, como se llena practicando.
const muestra = temas.querySelector('.muestra')
if (!quieto.matches) {
  muestra.classList.add('vacia')
  alVer([muestra.querySelector('.mapa')], () => muestra.classList.remove('vacia'), '0px 0px -10% 0px')
}
