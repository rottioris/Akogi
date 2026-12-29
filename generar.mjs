// Crea las páginas de docs/ a partir de textos/, guias/ y legal/. Uso: node generar.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { PUA, acordes, afinador, borde, filas, guitarra, mapa, metronomo, paginaAcordes, paginaAfinador, paginaMetronomo, pua, widgets } from './piezas.mjs'
import en from './textos/en.mjs'
import es from './textos/es.mjs'
import ja from './textos/ja.mjs'
import pt from './textos/pt.mjs'

const WEB = 'https://rottioris.github.io/Akogi/'
const CORREO = 'rottioris@gmail.com'
/**
 * Enlace de la ficha de Google Play. Es lo único que hay que cambiar el día que se publique la app:
 *   const PLAY = 'https://play.google.com/store/apps/details?id=com.akogi.app'
 * Vacío, la web dice «Próximamente en Google Play» y las insignias llevan a la lista de probadores.
 */
const PLAY = ''
/** Código de Google Search Console para demostrar que la web es nuestra. Vacío mientras no se use. */
const VERIFICACION = ''
/** Código de GoatCounter: el «akogi» de akogi.goatcounter.com. Vacío, la web no cuenta visitas y la política de privacidad lo dice así. */
const VISITAS = ''

const IDIOMAS = { en, es, pt, ja }
/** Color de cada página, para la barra del navegador. Los mismos de docs/estilo.css. */
const TONOS = { tuner: '#e2aa50', metronome: '#a682b8', chords: '#98c9a3', 'delete-account': '#e59885', support: '#98c9a3' }
const TEMAS = ['hinoki', 'aizome', 'koke', 'ume', 'washi']
/** Herramientas: dirección (y nombre en textos/), sección de la portada, página y su código en docs/js/. */
const UTILES = [
  ['tuner', 'afinador', paginaAfinador, 'herramienta-afinador.js'],
  ['metronome', 'metronomo', paginaMetronomo, 'herramienta-metronomo.js'],
  ['chords', 'acordes', paginaAcordes, 'herramienta-acordes.js'],
]
/** Páginas de información: dirección, archivo de legal/ y nombre en textos/. */
const LEGALES = [['privacy', 'privacidad'], ['delete-account', 'eliminar'], ['support', 'ayuda']]

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const url = (idioma, ruta) => WEB + carpeta(idioma, ruta)
const carpeta = (idioma, pagina = '') => (idioma === 'en' ? '' : `${idioma}/`) + (pagina && `${pagina}/`)
const correo = (asunto) => `mailto:${CORREO}${asunto ? `?subject=${encodeURIComponent(asunto)}` : ''}`

/** Quién hace Akogi y cuál es su web, para los buscadores. Las páginas lo citan por su @id. */
const AUTOR = { '@type': 'Organization', '@id': `${WEB}#autor`, name: 'rottioris / Mebuki', email: CORREO, url: WEB }
const SITIO = { '@type': 'WebSite', '@id': `${WEB}#web`, name: 'Akogi', alternateName: en.titulo, url: WEB, inLanguage: Object.keys(IDIOMAS), publisher: { '@id': AUTOR['@id'] } }
const GRATIS = { '@type': 'Offer', price: '0', priceCurrency: 'USD' }

/** Camino desde la portada, para los buscadores. */
const migas = (idioma, ruta, nombre) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Akogi', ''], [nombre, ruta]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(idioma, p) })),
})

function pagina({ idioma, ruta, titulo, descripcion, clase, cuerpo, guion, esquema, cabeza = '', cierre = '' }) {
  const t = IDIOMAS[idioma]
  const previa = UTILES.some(([p]) => p === ruta) ? ruta : 'inicio'
  const aqui = carpeta(idioma, ruta)
  const raiz = '../'.repeat(aqui.split('/').length - 1) || './'
  // «#en» evita que la portada en inglés salte al idioma del navegador.
  const enlace = (i, p = '') => raiz + carpeta(i, p) + (i === 'en' && !p ? '#en' : '')
  const esLegal = LEGALES.some(([p]) => p === ruta)
  const menu = esLegal ? t.secciones : t.herramientas
  const imagen = `${WEB}img/${idioma}-${previa}.png`
  const alt = escapar(previa === 'inicio' ? t.lema.replace(/<wbr>/g, '') : t[ruta].titulo)
  const html = `<!doctype html>
<html lang="${idioma}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapar(titulo)}</title>
<meta name="description" content="${escapar(descripcion)}">
<meta name="theme-color" content="${TONOS[ruta] ?? '#79a8df'}">
<link rel="canonical" href="${url(idioma, ruta)}">
${Object.keys(IDIOMAS).map((i) => `<link rel="alternate" hreflang="${i}" href="${url(i, ruta)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${url('en', ruta)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Akogi">
<meta property="og:locale" content="${t.local}">
${Object.values(IDIOMAS).filter((o) => o !== t).map((o) => `<meta property="og:locale:alternate" content="${o.local}">`).join('\n')}
<meta property="og:title" content="${escapar(titulo)}">
<meta property="og:description" content="${escapar(descripcion)}">
<meta property="og:url" content="${url(idioma, ruta)}">
<meta property="og:image" content="${imagen}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapar(titulo)}">
<meta name="twitter:description" content="${escapar(descripcion)}">
<meta name="twitter:image" content="${imagen}">
<meta name="twitter:image:alt" content="${alt}">
<link rel="icon" href="${raiz}img/icono.png">
<link rel="apple-touch-icon" href="${raiz}img/icono-ios.png">
<link rel="stylesheet" href="${raiz}estilo.css">
<script src="${raiz}js/cambio.js"></script>
<script type="module" src="${raiz}js/${guion}"></script>
${VISITAS && `<script type="module" src="${raiz}js/visitas.js" data-cuenta="https://${VISITAS}.goatcounter.com/count"></script>\n`}<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': esquema })}</script>
${cabeza}</head>
<body class="${clase}">
<a class="saltar" href="#contenido">${t.saltar}</a>
<header class="barra">
<a class="logo" href="${enlace(idioma)}">${pua('pequena')}<span>Akogi</span></a>
<nav class="secciones" aria-label="${menu.nombre}">
${(esLegal ? LEGALES : UTILES).map(([p]) => `<a href="${enlace(idioma, p)}"${p === ruta ? ' aria-current="page"' : ''}>${menu[p]}</a>`).join('\n')}
</nav>
<nav class="idiomas" aria-label="${t.idioma}">
${Object.entries(IDIOMAS).map(([i, { nombre }]) => `<a href="${enlace(i, ruta)}" lang="${i}" hreflang="${i}"${i === idioma ? ' aria-current="true"' : ''} aria-label="${nombre}">${i === 'ja' ? '日本語' : i.toUpperCase()}</a>`).join('\n')}
</nav>
</header>
<main id="contenido">
${cuerpo(t, raiz, enlace)}
</main>
<footer>
${cierre}<nav aria-label="${t.contacto}">
${UTILES.map(([p]) => `<a href="${enlace(idioma, p)}">${t.herramientas[p]}</a>`).join('\n')}
${LEGALES.map(([p, nombre]) => `<a href="${enlace(idioma, p)}">${t[nombre]}</a>`).join('\n')}
<a href="${correo()}">${t.contacto}: ${CORREO}</a>
</nav>
<p>${escapar(t.titulo)}. ${t.autor}.<br>${t.marca}</p>
</footer>
</body>
</html>
`
  mkdirSync(`docs/${aqui}`, { recursive: true })
  writeFileSync(`docs/${aqui}index.html`, html)
}

/** Insignia de Google Play. Mientras la app no esté publicada, baja a la llamada del final. */
const insignia = (t) =>
  `<a class="tienda" href="${PLAY || '#descarga'}"><svg viewBox="28 18 144 162" aria-hidden="true"><path d="${PUA}"/></svg><span><small>${t.insignia[PLAY ? 1 : 0]}</small> Google Play</span></a>`

/** Llamada del final de la portada. */
const cierre = (t) => `<section class="cierre" id="descarga">
${pua('media')}
<div>
<h2>${PLAY ? t.publicada : t.pronto}</h2>
${PLAY ? `<p class="acciones">${insignia(t)}</p>` : `<p>${t.probarDetalle}</p>\n<p class="acciones"><a class="boton" href="${correo(t.asuntoProbar)}">${t.probar}</a></p>`}
</div>
</section>
`

/** Capturas de la galería: docs/img/{idioma}-app-{vista}.webp, de 600 × 1300. */
const captura = (idioma, vista) => `img/${idioma}-app-${vista}.webp`
const hayCaptura = (idioma, vista) => existsSync(`docs/${captura(idioma, vista)}`)

/** Una captura con su explicación. Mientras falte la de los widgets, va su dibujo. */
const figura = (t, idioma, raiz) => ([vista, [titulo, texto, alt]]) => {
  if (!hayCaptura(idioma, vista) && vista !== 'widgets') throw new Error(`Falta docs/${captura(idioma, vista)}`)
  const imagen = hayCaptura(idioma, vista)
    ? `<img class="telefono" src="${raiz}${captura(idioma, vista)}" width="600" height="1300" alt="${escapar(alt)}" loading="lazy" decoding="async">`
    : widgets(t, idioma, escapar(alt))
  return `<figure>${imagen}<figcaption><strong>${titulo}</strong>${texto}</figcaption></figure>`
}

/** «C – G» o «G – D – Em – C»: si cabe en una línea, no se parte. */
const CAMBIO = /[A-G]m?(?: – [A-G]m?)+[,、]?/g

const portada = (idioma) => (t, raiz, enlace) => {
  const [controles, diapason] = acordes(t)
  const abrir = Object.fromEntries(UTILES.map(([ruta, seccion]) => [seccion, enlace(idioma, ruta)]))
  const usar = (seccion) => `<p class="usar"><a class="boton claro" href="${abrir[seccion]}">${t.usar[seccion]}</a></p>`
  return `<section class="inicio">
<div class="presentacion">
<h1>${t.lema}</h1>
<p>${t.entrada}</p>
<p class="acciones">${insignia(t)}<a class="boton claro" href="${abrir.afinador}">${t.usar.afinador}</a></p>
</div>
${guitarra(t)}
</section>

<div class="paneles">
<section class="afinador">
${borde()}
<div><h2>${t.afinador[0]}</h2>
<p>${t.afinador[1]}</p></div>
${afinador(t, idioma)}
${usar('afinador')}
</section>
<section class="metronomo">
${borde()}
<div><h2>${t.metronomo[0]}</h2>
<p>${t.metronomo[1]}</p></div>
${metronomo(t)}
${usar('metronomo')}
</section>
</div>

<section class="acordes">
${borde()}
<div>
<h2>${t.acordes[0]}</h2>
<p>${t.acordes[1]}</p>
${controles}
${usar('acordes')}
</div>
${diapason}
</section>

<section class="practica">
${borde()}
<h2>${t.practica.titulo}</h2>
<div>
${t.practica.parrafos.map((p) => `<p>${p}</p>`).join('\n')}
</div>
<div class="galeria" role="region" aria-label="${t.practica.galeria}" tabindex="0">
${Object.entries(t.practica.vistas).map(figura(t, idioma, raiz)).join('\n')}
</div>
</section>

<section class="temas" data-theme="hinoki">
${borde()}
<div>
<h2>${t.temas.titulo}</h2>
<p>${t.temas.texto}</p>
<fieldset>
<legend class="oculto">${t.temas.leyenda}</legend>
${TEMAS.map((id) => `<label><input type="radio" name="tema" value="${id}"${id === 'hinoki' ? ' checked' : ''}><svg data-theme="${id}" viewBox="28 18 144 162" aria-hidden="true"><path d="${PUA}"/></svg><span><strong>${t.temas.nombres[id][0]}</strong> ${t.temas.nombres[id][1]}</span></label>`).join('\n')}
</fieldset>
</div>
<div class="muestra" aria-hidden="true">
${pua('media')}
<p class="dias">${t.temas.dias}</p>
<p class="racha">${t.temas.racha}</p>
<div class="avance"><i></i><span>12 / 15 min</span></div>
${mapa()}
</div>
${borde('abajo')}
</section>

<section class="pro">
<div>
<h2>${t.pro.titulo}</h2>
<p>${t.pro.texto}</p>
<p>${t.pro.nota}</p>
</div>
<div>
<table>
<thead><tr><th scope="col">${t.pro.columnas[0]}</th><th scope="col">${t.pro.columnas[1]}</th><th scope="col">${t.pro.columnas[2]} <small>${t.pro.pago}</small></th></tr></thead>
<tbody>
${t.pro.filas.map(([funcion, ...celdas]) => `<tr><th scope="row">${funcion}</th>${celdas.map((c) => `<td>${c.replace(CAMBIO, (acordes) => `<span>${acordes.replaceAll(' –', '&nbsp;–')}</span>`)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<h3>${t.pro.todos}</h3>
<ul>
${t.pro.incluido.map((p) => `<li>${p}</li>`).join('\n')}
</ul>
</div>
${borde('abajo')}
</section>

<section class="informacion">
<div>
<h2>${t.datos.titulo}</h2>
<dl>
${t.datos.puntos.map(([titulo, texto]) => `<dt>${titulo}</dt><dd>${texto}</dd>`).join('\n')}
</dl>
<p class="enlaces"><a href="${enlace(idioma, 'privacy')}">${t.privacidad}</a><a href="${enlace(idioma, 'delete-account')}">${t.eliminar}</a></p>
</div>
<div>
<h2>${t.preguntas.titulo}</h2>
${t.preguntas.lista.map(([p, r]) => `<details><summary>${p}</summary><p>${typeof r === 'function' ? r(`<a href="${correo()}">${CORREO}</a>`, enlace(idioma, 'support')) : r}</p></details>`).join('\n')}
</div>
</section>`
}

/** Los textos legales traen dos versiones de lo que dicen sobre las visitas. */
const segunVisitas = (texto) =>
  texto.replace(/<!--sin visitas-->([^]*?)<!--con visitas-->([^]*?)<!--fin-->/g, VISITAS ? '$2' : '$1')

/** Lo que va antes del primer <h2> es la portadilla; de los demás sale el índice. */
const legal = (texto) => (t) => {
  const corte = texto.indexOf('<h2')
  const titulos = [...texto.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)]
  return `<header class="portadilla">
${texto.slice(0, corte).trim()}
</header>
<div class="texto">
<details class="indice"><summary>${t.indice}</summary><ul>
${titulos.map(([, id, titulo]) => `<li><a href="#${id}">${titulo}</a></li>`).join('\n')}
</ul></details>
<article>
${texto.slice(corte).trim()}
</article>
</div>`
}

for (const [idioma, t] of Object.entries(IDIOMAS)) {
  const salto = `<script>if(!location.hash){const i=(navigator.language||'').slice(0,2);if(['es','pt','ja'].includes(i))location.replace(i+'/')}</script>\n`
  const app = {
    '@type': 'MobileApplication',
    '@id': `${WEB}#app`,
    name: t.titulo,
    description: t.entrada,
    url: url(idioma, ''),
    image: `${WEB}img/${idioma}-inicio.png`,
    screenshot: Object.keys(t.practica.vistas).filter((v) => hayCaptura(idioma, v)).map((v) => WEB + captura(idioma, v)),
    operatingSystem: 'Android 8.0+',
    applicationCategory: ['MultimediaApplication', 'EducationalApplication'],
    applicationSubCategory: 'Music',
    featureList: Object.values(t.practica.vistas).map(([titulo]) => titulo),
    inLanguage: Object.keys(IDIOMAS),
    offers: { ...GRATIS, description: t.pro.texto },
    author: { '@id': AUTOR['@id'] },
    ...(PLAY && { installUrl: PLAY }),
  }
  pagina({
    idioma,
    ruta: '',
    titulo: t.buscador,
    descripcion: t.descripcion,
    clase: 'portada',
    cuerpo: portada(idioma),
    guion: 'akogi.js',
    esquema: [SITIO, AUTOR, app],
    cabeza: (idioma === 'en' ? salto : '') + (VERIFICACION && `<meta name="google-site-verification" content="${VERIFICACION}">\n`),
    cierre: cierre(t),
  })
  for (const [ruta, seccion, herramienta, guion] of UTILES) {
    const { titulo, buscador, descripcion } = t[ruta]
    const guia = readFileSync(`guias/${seccion}.${idioma}.html`, 'utf8').trim().replace('{filas}', filas[seccion](t, idioma))
    const util = {
      '@type': 'WebApplication',
      name: `${titulo} – Akogi`,
      description: descripcion,
      url: url(idioma, ruta),
      image: `${WEB}img/${idioma}-${ruta}.png`,
      inLanguage: idioma,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Any',
      browserRequirements: 'JavaScript',
      isAccessibleForFree: true,
      offers: GRATIS,
      author: { '@id': AUTOR['@id'] },
      isPartOf: { '@id': SITIO['@id'] },
    }
    pagina({
      idioma,
      ruta,
      titulo: `${buscador} – Akogi`,
      descripcion,
      clase: ruta,
      cuerpo: () => `${herramienta(t)}\n<section class="informacion aprender">\n${guia}\n</section>`,
      guion,
      esquema: [util, migas(idioma, ruta, titulo), SITIO, AUTOR],
    })
  }
  for (const [ruta, archivo] of LEGALES) {
    const texto = segunVisitas(readFileSync(`legal/${archivo}.${idioma}.html`, 'utf8').trim())
    const titulo = t[archivo]
    pagina({ idioma, ruta, titulo: `${t.titulos[ruta] ?? titulo} – Akogi`, descripcion: t.descripciones[ruta], clase: `legal ${archivo}`, cuerpo: legal(texto), guion: 'legal.js', esquema: [migas(idioma, ruta, titulo)] })
  }
}

const RUTAS = ['', ...[...UTILES, ...LEGALES].map(([ruta]) => ruta)]
writeFileSync(
  'docs/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(IDIOMAS).flatMap((i) => RUTAS.map((ruta) => `<url><loc>${url(i, ruta)}</loc></url>`)).join('\n')}
</urlset>
`,
)

// Los buscadores solo leen este archivo en la raíz de un dominio: contará cuando la web tenga el suyo.
writeFileSync('docs/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${WEB}sitemap.xml\n`)

writeFileSync(
  'docs/404.html',
  `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Akogi</title>
<link rel="stylesheet" href="${WEB}estilo.css">
</head>
<body class="legal">
<main>
<header class="portadilla">
<h1>404</h1>
<p lang="es">Esta página no existe. <a href="${WEB}es/">Ir al inicio</a></p>
<p>This page doesn’t exist. <a href="${WEB}#en">Go to the home page</a></p>
<p lang="pt">Esta página não existe. <a href="${WEB}pt/">Ir para o início</a></p>
<p lang="ja">このページはありません。<a href="${WEB}ja/">ホームへ</a></p>
</header>
</main>
</body>
</html>
`,
)
