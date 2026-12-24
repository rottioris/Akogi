// Un solo bucle de animación para toda la página. Se detiene cuando nada se mueve.
export const quieto = matchMedia('(prefers-reduced-motion: reduce)')

const activos = new Set()
let previo = 0

function bucle(tiempo) {
  const dt = Math.min(32, tiempo - previo || 16)
  previo = tiempo
  for (const paso of activos) if (!paso(dt, tiempo)) activos.delete(paso)
  if (activos.size) requestAnimationFrame(bucle)
}

/** Llama a paso(ms, tiempo) en cada fotograma mientras devuelva true. */
export function animar(paso) {
  if (!activos.size) {
    previo = performance.now()
    requestAnimationFrame(bucle)
  }
  activos.add(paso)
}

/** Devuelve una función que pulsa la cuerda. dibujar recibe la desviación y el punto donde se pulsó. */
export function crearCuerda(dibujar, { ritmo = 13, caida = 0.965 } = {}) {
  let fuerza = 0
  let punto = 50
  let edad = 0
  const paso = (dt) => {
    edad += dt
    fuerza *= caida ** (dt / 16)
    if (fuerza < 0.3) fuerza = 0
    dibujar(fuerza * Math.sin(edad / ritmo), punto)
    return fuerza > 0
  }
  return (impulso, x = 50) => {
    if (quieto.matches) return
    if (!fuerza) edad = 0
    fuerza = Math.max(fuerza, impulso)
    punto = x
    animar(paso)
  }
}

/** Avisa la primera vez que un elemento entra bien en pantalla. */
export function alVer(elementos, avisar, rootMargin = '0px 0px -25% 0px') {
  const observador = new IntersectionObserver((entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue
      observador.unobserve(target)
      avisar(target)
    }
  }, { rootMargin })
  for (const e of elementos) observador.observe(e)
}
