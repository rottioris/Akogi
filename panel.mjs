// Panel privado con las visitas y el mapa de calor. Solo se abre en este ordenador.
// Uso: node panel.mjs, con VISITAS puesto en generar.mjs y la clave de GoatCounter en .env (copia de .env.example).
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'

const PUERTO = Number(process.env.PUERTO) || 8002
const RAIZ = import.meta.dirname
const TIPOS = { '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' }

if (existsSync(join(RAIZ, '.env'))) process.loadEnvFile(join(RAIZ, '.env'))
const CLAVE = process.env.GOATCOUNTER_TOKEN
const portada = readFileSync(join(RAIZ, 'docs/index.html'), 'utf8')
const API = portada.match(/data-cuenta="(.+?)\/count"/)?.[1]
const BASE = new URL(portada.match(/rel="canonical" href="(.+?)"/)[1]).pathname
const falta = !API ? 'Falta el código: escríbelo en VISITAS, en generar.mjs, y ejecuta node generar.mjs.' : !CLAVE && 'Falta la clave: copia .env.example como .env y escríbela en GOATCOUNTER_TOKEN.'
if (falta) {
  console.error(falta)
  process.exit(1)
}

async function pedir(tema, datos) {
  await new Promise((listo) => setTimeout(listo, 260)) // GoatCounter admite 4 peticiones por segundo.
  const respuesta = await fetch(`${API}/api/v0/stats/${tema}?${new URLSearchParams(datos)}`, { headers: { Authorization: `Bearer ${CLAVE}` } })
  if ([401, 403].includes(respuesta.status)) throw new Error('GoatCounter no acepta la clave. Crea otra con permiso para leer estadísticas y ponla en .env.')
  if (!respuesta.ok) throw new Error(`GoatCounter respondió con el error ${respuesta.status}. Prueba otra vez en un minuto.`)
  return respuesta.json()
}

async function resumen(dias) {
  const inicio = new Date()
  inicio.setDate(inicio.getDate() - dias + 1)
  inicio.setHours(0, 0, 0, 0)
  const rango = { start: inicio.toISOString(), end: new Date(Math.ceil(Date.now() / 36e5) * 36e5).toISOString() }

  const rutas = []
  for (let quedan = true; quedan; ) {
    const vistas = rutas.map((r) => r.path_id).join()
    const { hits, more } = await pedir('hits', { ...rango, group: 'day', limit: 100, ...(vistas && { exclude_paths: vistas }) })
    rutas.push(...(hits ?? []))
    quedan = more && hits?.length > 0
  }

  const paginas = rutas.filter((r) => !r.event)
  const porDia = {}
  const horas = Array(24).fill(0)
  for (const { stats } of paginas)
    for (const { day, daily, hourly } of stats ?? []) {
      porDia[day] = (porDia[day] ?? 0) + daily
      hourly?.forEach((n, h) => (horas[h] += n))
    }

  // Sin include_paths, GoatCounter sumaría también los toques.
  const detalle = {}
  if (paginas.length)
    for (const tema of ['toprefs', 'locations', 'sizes', 'systems', 'browsers'])
      detalle[tema] = (await pedir(tema, { ...rango, limit: 10, include_paths: paginas.map((p) => p.path_id).join() })).stats ?? []

  const eventos = (tipo) =>
    rutas.filter((r) => r.event && r.path.startsWith(`${tipo}/`)).map(({ path, title, count }) => {
      const [, pagina, medida, valor] = path.split('/')
      return { pagina, medida, valor, titulo: title, n: count }
    })
  return {
    dias: Array.from({ length: dias }, (_, i) => {
      const dia = new Date(inicio)
      dia.setDate(dia.getDate() + i)
      const clave = dia.toLocaleDateString('sv') // AAAA-MM-DD
      return { dia: clave, n: porDia[clave] ?? 0 }
    }),
    horas,
    paginas: paginas.map(({ path, count }) => ({ ruta: `${path}/`.replace(BASE, ''), n: count })),
    toques: eventos('toque'),
    bajadas: eventos('bajada'),
    detalle,
  }
}

const servidor = createServer(async (pedido, respuesta) => {
  const responder = (codigo, tipo, cuerpo) => respuesta.writeHead(codigo, { 'Content-Type': tipo, 'Cache-Control': 'no-store' }).end(cuerpo)
  // Otra web abierta en el navegador no puede leer el panel haciéndose pasar por él.
  if (![`127.0.0.1:${PUERTO}`, `localhost:${PUERTO}`].includes(pedido.headers.host)) return responder(403, 'text/plain', '')
  const { pathname, searchParams } = new URL(pedido.url, 'http://127.0.0.1')
  try {
    if (pathname === '/') return responder(200, TIPOS['.html'], readFileSync(join(RAIZ, 'panel.html')))
    if (pathname === '/datos') {
      const dias = [7, 30, 90].find((n) => n === Number(searchParams.get('dias'))) ?? 30
      return responder(200, 'application/json', JSON.stringify(await resumen(dias)))
    }
    if (!pathname.startsWith('/web/')) return responder(404, 'text/plain', '')
    const archivo = pathname.slice('/web/'.length).replace(/(^|\/)$/, '$1index.html')
    responder(200, TIPOS[extname(archivo)] ?? 'application/octet-stream', readFileSync(join(RAIZ, 'docs', archivo)))
  } catch (error) {
    if (error.code === 'ENOENT') return responder(404, 'text/plain', '')
    responder(502, 'application/json', JSON.stringify({ error: error.cause ? 'No se pudo conectar con GoatCounter. Comprueba tu conexión.' : error.message }))
  }
})
servidor.listen(PUERTO, '127.0.0.1', () => console.log(`Panel en http://127.0.0.1:${PUERTO}/ (Ctrl+C para cerrarlo)`))
