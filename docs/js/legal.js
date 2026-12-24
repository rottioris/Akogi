// Índice de las páginas de privacidad y ayuda: abierto en pantallas anchas y con la sección actual marcada.
const indice = document.querySelector('.indice')
const enlaces = [...indice.querySelectorAll('a')]
const titulos = enlaces.map((a) => document.getElementById(a.hash.slice(1)))
const ancha = matchMedia('(min-width: 1000px)')

const ajustar = () => (indice.open = ancha.matches)
ancha.addEventListener('change', ajustar)
ajustar()

let pendiente = false
function marcar() {
  pendiente = false
  const alFinal = innerHeight + scrollY >= document.documentElement.scrollHeight - 4
  const actual = alFinal ? titulos.length - 1 : titulos.findLastIndex((t) => t.getBoundingClientRect().top < 100)
  enlaces.forEach((a, i) => (i === actual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
}
addEventListener('scroll', () => {
  if (!pendiente) requestAnimationFrame(marcar)
  pendiente = true
}, { passive: true })
marcar()
