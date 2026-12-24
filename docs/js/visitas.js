// Cuenta visitas y toques en GoatCounter, sin cookies ni nada que identifique a la persona.
// Solo se carga si VISITAS tiene un código en generar.mjs. El mapa de calor lo dibuja panel.mjs.
const { cuenta } = document.querySelector('script[data-cuenta]').dataset
const oficial = new URL(document.querySelector('link[rel=canonical]').href)
const sinPermiso = navigator.doNotTrack === '1' || navigator.globalPrivacyControl || navigator.webdriver

if (location.host === oficial.host && !sinPermiso) {
  const enviados = new Set()
  const enviar = (datos) => {
    if (enviados.has(datos.p)) return
    enviados.add(datos.p)
    navigator.sendBeacon(`${cuenta}?${new URLSearchParams(datos)}`)
  }

  // De la página de origen solo se envía el dominio.
  const origen = document.referrer && new URL(document.referrer)
  enviar({
    p: oficial.pathname,
    t: document.title,
    s: screen.width,
    ...(origen && origen.host !== location.host && { r: `${origen.protocol}//${origen.host}` }),
  })

  // Los toques de los cuatro idiomas se suman: la página se nombra sin el idioma.
  const pagina = document.body.classList[0] === 'portada' ? 'inicio' : oficial.pathname.split('/').at(-2)
  const medida = () => (matchMedia('(max-width: 860px)').matches ? 'movil' : 'escritorio')
  const lugar = (el) => (el === document.body ? [] : [...lugar(el.parentElement), [...el.parentElement.children].indexOf(el)])

  addEventListener('click', ({ target }) => {
    const el = target.closest?.('a, button, summary, label') ?? target.closest?.('input, svg, img, table, section, article, header, footer')
    if (!el || !document.body.contains(el)) return
    const nombre = el.getAttribute('aria-label') ?? el.textContent.trim().replace(/\s+/g, ' ')
    enviar({ p: `toque/${pagina}/${medida()}/${lugar(el).join('.')}`, t: nombre.slice(0, 60), e: true })
  }, true)

  // Hasta qué cuarto de la página se ha bajado. Se envía una vez, al salir.
  let fondo = 0
  let enviado = false
  const bajar = () => (fondo = Math.max(fondo, (scrollY + innerHeight) / document.documentElement.scrollHeight))
  addEventListener('scroll', bajar, { passive: true })
  addEventListener('visibilitychange', () => {
    if (enviado || document.visibilityState !== 'hidden') return
    enviado = true
    bajar()
    const cuarto = Math.min(100, Math.max(25, Math.floor(fondo * 4 + 0.05) * 25))
    enviar({ p: `bajada/${pagina}/${medida()}/${cuarto}`, e: true })
  })
}
