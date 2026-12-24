// Micrófono del afinador. El sonido se analiza en la página: no se graba ni se envía.
import { BANDA, crearDetector } from './detector.js'

const INTERVALO = 50
/** Un micrófono que funciona nunca da ceros exactos: tras este tiempo así, algo lo bloquea. */
const ESPERA_MUDO = 1500
/** Sin procesar se oye mejor la guitarra; si así llega mudo, se prueba con lo que dé el dispositivo. */
const SIN_PROCESAR = { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
const ERRORES = { NotAllowedError: 'bloqueado', NotFoundError: 'ausente' }

/**
 * alCambiar recibe el estado ('apagado', 'pidiendo' o 'escuchando') y el error, si lo hay.
 * alOir recibe la frecuencia de la cuerda, o null si no suena ninguna, y el volumen de 0 a 1.
 */
export function crearMicrofono(alCambiar, alOir) {
  let sesion = 0
  let limpiar

  function apagar(error) {
    sesion++
    limpiar?.()
    limpiar = null
    alCambiar('apagado', error)
  }

  async function encender() {
    const propia = ++sesion
    if (!navigator.mediaDevices?.getUserMedia) return alCambiar('apagado', 'inseguro')
    alCambiar('pidiendo')
    let flujo
    // Se crea aquí, dentro del clic: tras esperar el permiso podría nacer suspendido.
    const contexto = new AudioContext()
    const soltar = () => {
      flujo?.getTracks().forEach((p) => { p.onended = null; p.stop() })
      if (contexto.state !== 'closed') contexto.close()
    }
    const abrir = async (audio) => {
      const nuevo = await navigator.mediaDevices.getUserMedia({ audio })
      if (propia !== sesion) {
        nuevo.getTracks().forEach((p) => p.stop())
        return false
      }
      flujo?.getTracks().forEach((p) => { p.onended = null; p.stop() })
      flujo = nuevo
      flujo.getTracks()[0].onended = () => apagar('desconectado')
      return true
    }

    try {
      if (!(await abrir(SIN_PROCESAR))) return soltar()
      await contexto.resume()
      if (propia !== sesion) return soltar()
    } catch (e) {
      soltar()
      if (propia === sesion) alCambiar('apagado', ERRORES[e.name] ?? 'ocupado')
      return
    }

    const filtro = (type, frequency) => new BiquadFilterNode(contexto, { type, frequency, Q: -3 })
    const entrada = filtro('highpass', BANDA.grave)
    const detector = crearDetector(contexto.sampleRate)
    const analizador = new AnalyserNode(contexto, { fftSize: detector.muestras })
    entrada.connect(filtro('highpass', BANDA.grave)).connect(filtro('lowpass', BANDA.aguda)).connect(analizador)
    const crudo = new AnalyserNode(contexto, { fftSize: 2048 }) // sin filtrar, para el volumen
    let fuente
    const conectar = () => {
      fuente?.disconnect()
      fuente = contexto.createMediaStreamSource(flujo)
      fuente.connect(entrada)
      fuente.connect(crudo)
    }
    conectar()

    const muestras = new Float32Array(detector.muestras)
    const sinFiltrar = new Float32Array(crudo.fftSize)
    let conSonido = performance.now()
    let reintentado = false
    let avisado = false

    const reloj = setInterval(() => {
      const ahora = performance.now()
      if (contexto.state !== 'running') {
        conSonido = ahora
        if (!document.hidden) contexto.resume()
        return
      }
      crudo.getFloatTimeDomainData(sinFiltrar)
      const pico = sinFiltrar.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
      if (pico > 0) {
        conSonido = ahora
        if (avisado) alCambiar('escuchando')
        avisado = false
      } else if (ahora - conSonido > ESPERA_MUDO && !avisado) {
        if (reintentado) {
          avisado = true
          alCambiar('escuchando', 'mudo')
        } else {
          reintentado = true
          conSonido = ahora
          // Si no se puede, sigue el primero y saldrá el aviso.
          abrir(true).then((abierto) => abierto && conectar(), () => {})
        }
      }
      analizador.getFloatTimeDomainData(muestras)
      // De −58 dB, casi silencio, a −14 dB, una cuerda cerca del micrófono.
      const volumen = Math.max(0, Math.min(1, (20 * Math.log10(pico || 1e-6) + 58) / 44))
      alOir(detector.leer(muestras, ahora), volumen)
    }, INTERVALO)

    limpiar = () => {
      clearInterval(reloj)
      soltar()
    }
    alCambiar('escuchando')
  }

  return { encender, apagar }
}
