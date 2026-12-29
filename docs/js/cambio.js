// Cambio de página: la nueva se abre en círculo desde donde se tocó el enlace (estilo.css).
// Va en la cabecera y sin «module»: «pagereveal» llega antes de que se ejecuten los módulos.
{
  const DURACION = 450
  const raiz = document.documentElement
  const nombrar = (nombre) => (raiz.style.viewTransitionName = nombre)

  // La página se pide al acercarse al enlace, para que ya esté al tocarlo.
  const pedidas = new Set([location.pathname])
  addEventListener('pointerover', ({ target }) => {
    const enlace = target.closest('a[href]')
    if (enlace?.origin !== location.origin || pedidas.has(enlace.pathname)) return
    pedidas.add(enlace.pathname)
    document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: enlace.pathname }))
  })

  addEventListener('click', (e) => {
    const enlace = e.target.closest('a[href]')
    if (!enlace) return
    // Con el teclado no hay punto: sale del centro del enlace.
    const caja = enlace.getBoundingClientRect()
    const x = e.detail ? e.clientX : caja.x + caja.width / 2
    const y = e.detail ? e.clientY : caja.y + caja.height / 2
    window.navigation?.updateCurrentEntry({ state: { x, y } })
  })

  // Cada página lleva su nombre: así el círculo recorta solo la nueva.
  addEventListener('pageswap', () => nombrar('vieja'))

  addEventListener('pagereveal', ({ viewTransition }) => {
    nombrar(viewTransition ? 'nueva' : '')
    if (!viewTransition) return
    const llegada = window.navigation?.activation
    // Con atrás y adelante no se toca ningún enlace: sale del centro de la pantalla.
    const toque = llegada?.navigationType !== 'traverse' && llegada?.from?.getState()
    const { x, y } = toque || { x: innerWidth / 2, y: innerHeight / 2 }
    // Hasta la esquina más lejana, para acabar justo al cubrir la pantalla.
    const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    raiz.style.setProperty('--toque-x', `${x}px`)
    raiz.style.setProperty('--toque-y', `${y}px`)
    raiz.style.setProperty('--radio', `${radio}px`)

    // El círculo crece y la página de dentro encoge lo mismo, así que se ve quieta.
    // Recortar con «clip-path» obliga a repintar cada fotograma; escalar lo hace la tarjeta gráfica.
    const escalas = Array.from({ length: 101 }, (_, i) => 0.01 + 0.99 * (1 - (1 - (i / 100) ** 1.5) ** 2.5))
    const escalar = (parte, valores) =>
      raiz.animate({ transform: valores.map((v) => `scale(${v})`) }, { duration: DURACION, fill: 'both', pseudoElement: `::view-transition-${parte}(nueva)` })
    viewTransition.ready
      .then(() => {
        escalar('image-pair', escalas)
        escalar('new', escalas.map((v) => 1 / v))
      })
      // Si se toca otro enlace a mitad de camino, este cambio se salta.
      .catch(() => {})

    // Durante el cambio los toques caen en la raíz: se termina ya y se pasan a lo que haya debajo.
    const adelantar = ({ target, clientX, clientY }) => {
      if (target !== raiz) return
      viewTransition.skipTransition()
      nombrar('')
      document.elementFromPoint(clientX, clientY)?.closest('a, button, summary, label')?.click()
    }
    addEventListener('click', adelantar)
    viewTransition.finished.finally(() => {
      nombrar('')
      removeEventListener('click', adelantar)
    })
  })
}
