// Evita que se apague la pantalla mientras se usa el afinador o el metrónomo.
let pedida = false
let bloqueo = null

async function pedir() {
  if (!pedida || bloqueo || document.hidden || !navigator.wakeLock) return
  try {
    const nuevo = await navigator.wakeLock.request('screen')
    if (!pedida || bloqueo) return nuevo.release()
    bloqueo = nuevo
    nuevo.addEventListener('release', () => { if (bloqueo === nuevo) bloqueo = null })
  } catch { /* Batería baja o sin permiso: se vuelve a pedir al volver a la página. */ }
}

export function mantenerPantalla(si) {
  pedida = si
  if (si) pedir()
  else bloqueo?.release()
}

// El navegador lo suelta al ocultar la página.
document.addEventListener('visibilitychange', pedir)
