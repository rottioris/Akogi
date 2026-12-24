// Crea las imágenes que se ven al compartir un enlace: docs/img/<idioma>-<página>.png.
// Uso: node imagenes.mjs, con Firefox instalado. Solo hace falta si cambian los títulos o los dibujos.
import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { acordes, caja, escala, guitarra, pua } from './piezas.mjs'
import en from './textos/en.mjs'
import es from './textos/es.mjs'
import ja from './textos/ja.mjs'
import pt from './textos/pt.mjs'

const IDIOMAS = { en, es, pt, ja }
const VISTAS = {
  inicio: (t) => [t.lema, t.buscador.split(/[:：] ?/)[1], guitarra(t)],
  tuner: (t) => [t.tuner.titulo, t.vista, escala],
  metronome: (t) => [t.metronome.titulo, t.vista, caja],
  chords: (t) => [t.chords.titulo, t.vista, acordes(t)[1]],
}
const TIPOS = { '.css': 'text/css', '.woff2': 'font/woff2' }

const ESTILO = `
html, body { height: 630px; overflow: hidden }
body { position: relative; padding: 56px 72px; background: var(--tono) }
.inicio { --tono: var(--cielo) } .tuner { --tono: var(--oro) } .metronome { --tono: var(--violeta) } .chords { --tono: var(--verde) }
body.inicio { display: block; min-height: 0; padding: 48px 72px }
.logo { gap: 14px; font-size: 46px }
.logo svg { width: 54px }
h1 { max-width: 660px; margin-top: 44px; font-size: 92px; line-height: 1.02 }
:lang(ja) h1 { font-size: 76px }
p { max-width: 620px; margin-top: 22px; font-size: 34px; font-weight: 600; line-height: 1.3 }
.inicio h1 { max-width: 1000px; margin-top: 24px; font-size: 80px }
.inicio:lang(ja) h1 { font-size: 66px }
.inicio p { max-width: none; margin-top: 14px }
.guitarra { position: absolute; inset: auto 0 10px }
.cuerdas { --alto: 280px }
.cuerda { height: 36px }
.cuerda span, .pista { display: none }
.guia { left: 86%; top: 74% }
.tuner h1, .tuner p { max-width: none }
.escala { position: absolute; inset: auto 72px 0; padding-top: 214px }
.escala > svg { height: 84px }
.aguja { --cents: 0; width: 176px }
.metronome > svg { position: absolute; right: 84px; top: 52px; height: 600px }
.pendulo { transform: rotate(16deg) }
.chords h1 { max-width: 560px }
.diapason { position: absolute; right: 72px; top: 36px; width: 440px }
`

const vista = (idioma, pagina) => {
  const [titulo, texto, dibujo] = VISTAS[pagina](IDIOMAS[idioma])
  return `<!doctype html><html lang="${idioma}"><meta charset="UTF-8"><link rel="stylesheet" href="/estilo.css"><style>${ESTILO}</style>
<body class="${pagina}"><div class="logo">${pua('pequena')}<span>Akogi</span></div><h1>${titulo}</h1><p>${texto}</p>${dibujo}`
}

const servidor = createServer((pedido, respuesta) => {
  const [, idioma, pagina] = pedido.url.split('/')
  if (VISTAS[pagina]) return respuesta.setHeader('Content-Type', 'text/html').end(vista(idioma, pagina))
  try {
    const datos = readFileSync(join('docs', new URL(pedido.url, 'http://x').pathname))
    respuesta.setHeader('Content-Type', TIPOS[extname(pedido.url)] ?? 'application/octet-stream').end(datos)
  } catch {
    respuesta.writeHead(404).end()
  }
})
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo))

const perfil = mkdtempSync(join(tmpdir(), 'akogi-'))
try {
  for (const idioma of Object.keys(IDIOMAS))
    for (const pagina of Object.keys(VISTAS)) {
      const archivo = resolve(`docs/img/${idioma}-${pagina}.png`)
      const direccion = `http://127.0.0.1:${servidor.address().port}/${idioma}/${pagina}`
      await promisify(execFile)('firefox', ['--headless', '--no-remote', '--profile', perfil, '--window-size=1200,630', '--screenshot', archivo, direccion])
      console.log(archivo)
    }
} finally {
  servidor.close()
  rmSync(perfil, { recursive: true, force: true })
}
