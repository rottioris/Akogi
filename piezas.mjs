// Dibujos, demostraciones de la portada, páginas del afinador, el metrónomo y los acordes, y sus tablas.
import { ACORDES, BPM, COMPASES, CUERDAS, DESVIOS, alturaPesa, lugarDedo, nombreTempo, xCuerda, yTraste } from './docs/js/datos.js'
import { POSICIONES } from './docs/js/posiciones.js'

const MAPA = ['031302244132', '130244134243', '224130342431', '013421034324', '340234421303', '124304243144', '432013424421']

export const PUA =
  'M100 24C122 24 142 27 154 32.5C162 36.3 165 41 165 49C165 74 155 116 115 164C110 170 105.5 174 100 174C94.5 174 90 170 85 164C45 116 35 74 35 49C35 41 38 36.3 46 32.5C58 27 78 24 100 24Z'

export const pua = (clase) => `<svg class="pua ${clase}" viewBox="28 18 144 162" aria-hidden="true">
<path class="cuerpo" d="${PUA}"/>
<path class="brillo" d="M49 54Q53 42 74 39"/>
<ellipse class="mejilla" cx="64" cy="99" rx="8" ry="5"/><ellipse class="mejilla" cx="136" cy="99" rx="8" ry="5"/>
<g class="contenta"><g class="ojos"><circle cx="78" cy="82" r="7.5"/><circle cx="122" cy="82" r="7.5"/><circle class="luz" cx="80.5" cy="79" r="2.4"/><circle class="luz" cx="124.5" cy="79" r="2.4"/></g><path class="trazo" d="M88 101Q100 113 112 101"/></g>
<g class="celebra"><path class="trazo" d="M69 86Q78 73 87 86M113 86Q122 73 131 86"/><path d="M86 100H114Q113 119 100 119Q87 119 86 100Z"/></g>
</svg>`

/** Borde superior de una sección, que vibra como una cuerda (docs/js/bordes.js). */
export const borde = (clase = '') =>
  `<svg class="borde ${clase}" viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60H100V120H0Z"/></svg>`

export const mapa = () =>
  `<svg class="mapa" viewBox="0 0 237 137" aria-hidden="true">${[...MAPA[0]].map((_, x) =>
    `<g style="--x:${x}">${MAPA.map((fila, y) => `<rect class="c${fila[x]}" x="${x * 20}" y="${y * 20}" width="17" height="17" rx="4"/>`).join('')}</g>`,
  ).join('')}</svg>`

const LLAMA =
  'M12.5 1.5C13.5 5.5 19 8.5 19 14.8A7 7.2 0 1 1 5 14.8C5 11.5 6.5 9 8 7.5C8.3 9.3 9 10.3 10 10.8C9.8 7.5 10.5 4 12.5 1.500ZM12 13C13.800 14.700 15 16 15 17.700A3 3 0 1 1 9 17.700C9 16 10.300 14.600 12 13Z'

/** Dibujo de los cuatro widgets en la pantalla de inicio, para la galería mientras no haya captura. */
export const widgets = (t, idioma, alt) => {
  const tarjeta = (x, y, ancho, alto, viva, dentro) =>
    `<g transform="translate(${x} ${y})"><rect class="tarjeta${viva ? ' viva' : ''}" width="${ancho}" height="${alto}" rx="22"/>${dentro}</g>`
  const mascota = (x, y, ancho) => pua('').replace('<svg', `<svg x="${x}" y="${y}" width="${ancho}" height="${ancho * 1.125}"`)
  const racha = (x, y, letra, texto) =>
    `<path class="llama" d="${LLAMA}" transform="translate(${x} ${y - letra * 0.95}) scale(${letra / 22})"/><text class="cifras" x="${x + letra * 1.25}" y="${y}" font-size="${letra}">${texto}</text>`
  // Cinco días que acaban en domingo, con la inicial de cada idioma.
  const dias = [3, 4, 5, 6, 7].map((d) => new Intl.DateTimeFormat(idioma, { weekday: 'narrow', timeZone: 'UTC' }).format(Date.UTC(2024, 0, d)))
  return `<svg class="telefono dibujo" data-theme="hinoki" viewBox="0 0 360 780" role="img" aria-label="${alt}">
<rect class="pared" width="360" height="780"/>
${tarjeta(16, 56, 328, 88, true, `${mascota(16, 14, 62)}${racha(96, 42, 25, t.temas.dias)}<rect class="carril" x="96" y="58" width="208" height="10" rx="5"/><rect class="lleno" x="96" y="58" width="166" height="10" rx="5"/>`)}
${tarjeta(16, 168, 156, 160, true, `${racha(44, 48, 32, '12')}${mascota(42, 64, 72)}`)}
${[0, 1, 2, 3].map((i) => `<rect class="icono" x="${196 + (i % 2) * 80}" y="${176 + (i >> 1) * 84}" width="58" height="58" rx="17"/>`).join('')}
${tarjeta(16, 352, 328, 160, true, `${racha(18, 46, 27, t.temas.dias)}${dias.map((d, i) => `<rect class="lleno" x="${18 + i * 39}" y="72" width="34" height="64" rx="15"/><text class="dia" x="${35 + i * 39}" y="101" font-size="15">${d}</text><path class="hecho" d="M${28 + i * 39} 117l5 5 9-10"/>`).join('')}${mascota(228, 36, 84)}`)}
${tarjeta(16, 536, 328, 160, false, `${mapa().replace('<svg', '<svg x="16" y="16" width="222" height="128"')}${racha(254, 46, 20, '12')}${mascota(252, 74, 62)}`)}
</svg>`
}

export const guitarra = (t) => `<div class="guitarra">
<div class="cuerdas">
${CUERDAS.map((_, i) => {
  const grosor = 6.5 - i * 0.9
  // Las tres graves llevan entorchado, como en una guitarra acústica.
  const entorchado = i < 3 ? `<path class="entorchado" d="M0 30H100" stroke-width="${grosor}"/>` : ''
  return `<button type="button" class="cuerda" aria-label="${t.cuerda(6 - i, t.notas[i])}"><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30H100" stroke-width="${grosor}"/>${entorchado}</svg><span>${t.notas[i]}</span></button>`
}).join('\n')}
<button type="button" class="guia" aria-label="${t.rasguear}">${pua('grande')}</button>
</div>
<p class="pista">${t.cuerdas}</p>
</div>`

const marcasEscala = Array.from({ length: 21 }, (_, k) => {
  const largo = k === 10 ? 40 : k % 5 === 0 ? 28 : 15
  return `M${k * 25} 0V${largo}`
}).join('')

export const escala = `<div class="escala" aria-hidden="true">
<svg viewBox="0 0 500 40" preserveAspectRatio="none"><rect x="225" width="50" height="40"/><path d="${marcasEscala}"/></svg>
<div class="aguja">${pua('media')}</div>
</div>`

export const afinador = (t, idioma) => {
  const d = t.demoAfinador
  const cents = DESVIOS[1]
  const hz = (CUERDAS[1] * 2 ** (cents / 1200)).toLocaleString(idioma, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return `<div class="demo">
<div class="elegir" role="group" aria-label="${d.elegir}">
${t.notas.map((n, i) => `<button type="button" aria-pressed="${i === 1}">${n}</button>`).join('\n')}
</div>
<div class="medida"><p class="nota">${t.notas[1]}</p><p class="lectura">−${Math.abs(cents)} cents, ${hz} Hz</p></div>
${escala}
<p class="estado" role="status" data-baja="${d.baja}" data-alta="${d.alta}" data-bien="${d.bien}" data-todas="${d.todas}">${d.baja}</p>
<div class="girar">
<button type="button" class="boton" value="-8">${d.aflojar}</button>
<svg class="clavija" viewBox="-34 -34 68 68" aria-hidden="true"><rect x="-32" y="-14" width="64" height="28" rx="14"/><circle class="eje" r="8"/><path d="M-5 0H5"/></svg>
<button type="button" class="boton" value="8">${d.apretar}</button>
</div>
</div>`
}

/** Tempos de 40 a 240, a la altura en la que queda la pesa: el número a un lado y su raya al otro. */
const tempos = Array.from({ length: 11 }, (_, i) => {
  const y = alturaPesa(40 + i * 20)
  const borde = 37 + (y - 48) * 0.103
  const lado = i % 2 ? 1 : -1
  return `<text x="${(200 + lado * borde).toFixed(1)}" y="${y + 5}"${i % 2 ? ' text-anchor="end"' : ''}>${40 + i * 20}</text><path d="M${(200 - lado * borde).toFixed(1)} ${y}h${lado * 10}"/>`
}).join('')

export const caja = `<svg viewBox="50 20 300 408" aria-hidden="true">
<path class="caja" d="M150 34Q152 24 162 24H238Q248 24 250 34L322 410H78Z"/>
<path class="ventana" d="M157 48H243L273 340H127Z"/>
<g class="tempos">${tempos}</g>
<g class="pendulo"><path class="varilla" d="M200 372V44"/><path class="pesa" d="M-18-15H18L12 15H-12Z" style="transform:translate(200px,${alturaPesa(BPM)}px)"/></g>
<path class="caja" d="M126 340H274L282.5 410H117.5Z"/><rect class="caja" x="66" y="408" width="268" height="16" rx="4"/>
<circle class="varilla" cx="200" cy="372" r="7"/>
</svg>`

export const metronomo = (t) => {
  const d = t.demoMetronomo
  return `<div class="demo">
${caja}
<div class="lado"><output>${BPM}</output><p class="tempo">${nombreTempo(BPM)}</p><div class="tiempos" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
<label>${d.tempo}<input type="range" min="30" max="240" value="${BPM}"></label>
<button type="button" class="boton" data-iniciar="${d.iniciar}" data-detener="${d.detener}">${d.iniciar}</button>
</div>`
}

export const acordes = (t) => {
  const d = t.demoAcordes
  const { C } = ACORDES
  return [
    `<div class="demo">
<div class="elegir" role="group" aria-label="${d.elegir}">
${Object.keys(ACORDES).map((id) => `<button type="button" value="${id}" aria-pressed="${id === 'C'}" data-nombre="${d.nombres[id]}">${id}</button>`).join('\n')}
</div>
<p class="nombre" role="status">${d.nombres.C}</p>
<button type="button" class="boton rasguear">${d.rasguear}</button>
</div>`,
    `<svg class="diapason" viewBox="0 0 340 480" aria-hidden="true">
<g class="marcas">${C.trastes.map((n, i) => `<text x="${xCuerda(i)}" y="24">${n < 0 ? '×' : n ? '' : '○'}</text>`).join('')}</g>
<path class="madera" d="M14 40H326V480H14Z"/>
<circle class="punto" cx="170" cy="${yTraste(2.5)}" r="9"/><circle class="punto" cx="170" cy="${yTraste(4.5)}" r="9"/>
<path class="trastes" d="${[1, 2, 3, 4].map((n) => `M14 ${yTraste(n)}H326`).join('')}"/>
${C.trastes.map((_, i) => `<path class="hilo" d="M${xCuerda(i)} 44V480" stroke-width="${6 - i * 0.8}"/>`).join('')}
<rect class="cejuela" x="10" y="36" width="320" height="11" rx="3"/>
${[1, 2, 3].map((n) => `<g class="dedo d${n}" style="transform:translate(${lugarDedo(C, n).join('px,')}px)"><circle r="23"/><text y="8">${n}</text></g>`).join('')}
</svg>`,
  ]
}

const datos = (textos) => Object.entries(textos).map(([clave, texto]) => `data-${clave}="${texto}"`).join(' ')

/** Página del afinador (docs/js/herramienta-afinador.js). */
export const paginaAfinador = (t) => {
  const u = t.tuner
  const { baja, alta, bien, todas } = t.demoAfinador
  return `<section class="util afinador">
<h1>${u.titulo}</h1>
<div class="medida">
<p class="estado" role="status" ${datos({ ...u.estados, baja, alta, bien, todas })}>${u.estados.apagado}</p>
<p class="lectura"></p>
<button type="button" class="boton micro" ${datos(u.micro)}>${u.micro.apagado}</button>
<p class="aviso" role="alert" ${datos(u.errores)}></p>
<p class="nota"></p>
</div>
${escala}
<svg class="oido" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path class="hilo" d="M0 30H100"/></svg>
<div class="elegir" role="group" aria-label="${u.cuerdas}">
${t.notas.map((n, i) => `<button type="button" data-nota="${n}" aria-label="${t.cuerda(6 - i, n)}">${n}</button>`).join('\n')}
</div>
<p class="consejo">${u.ayuda}</p>
</section>`
}

/** Página del metrónomo (docs/js/herramienta-metronomo.js). */
export const paginaMetronomo = (t) => {
  const u = t.metronome
  const d = t.demoMetronomo
  return `<section class="util metronomo">
<h1>${u.titulo}</h1>
${caja}
<div class="pulso">
<output>${BPM}</output>
<p class="tempo">${nombreTempo(BPM)}</p>
<p class="unidad" ${datos({ negras: u.negras, corcheas: u.corcheas })}>${u.negras}</p>
<div class="tiempos" aria-hidden="true"><i class="acento"></i><i></i><i></i><i></i></div>
</div>
<div class="mandos">
<div class="deslizar"><button type="button" value="-1" aria-label="${u.bajar}">−</button><input type="range" min="30" max="240" value="${BPM}" aria-label="${d.tempo}"><button type="button" value="1" aria-label="${u.subir}">+</button></div>
<div class="elegir" role="group" aria-label="${u.compas}">
${Object.keys(COMPASES).map((c) => `<button type="button" value="${c}" aria-pressed="${c === '4/4'}">${c}</button>`).join('\n')}
</div>
<div class="acciones"><button type="button" class="boton iniciar" ${datos({ iniciar: d.iniciar, detener: d.detener })}>${d.iniciar}</button><button type="button" class="boton claro marcar">${u.marcar}</button></div>
<p class="consejo">${u.ayuda} <span class="teclado">${u.teclado}</span></p>
</div>
</section>`
}

const nombreRaiz = ({ raices }, cifra) => (raices ? raices[cifra[0]] + cifra.slice(1) : cifra)

/** Página de los acordes (docs/js/herramienta-acordes.js). Empieza en Do mayor. */
export const paginaAcordes = (t) => {
  const u = t.chords
  const raiz = (cifra) => nombreRaiz(u, cifra)
  const { C } = ACORDES
  const lugares = [1, 2, 3, 4].map((n) => lugarDedo(C, n) ?? lugarDedo(C, 3))
  return `<section class="util acordes">
<h1>${u.titulo}</h1>
<p class="titular"><span class="nombre">${raiz('C')}${u.tipos[0][2]}</span> <span class="cifra">C</span></p>
<div class="selectores">
<div class="elegir notas" role="group" aria-label="${u.nota}">
${Object.keys(POSICIONES).map((c) => `<button type="button" value="${c}" data-nombre="${raiz(c)}" aria-pressed="${c === 'C'}">${raiz(c)}</button>`).join('\n')}
</div>
<div class="elegir tipos" role="group" aria-label="${u.tipo}">
${u.tipos.map(([id, texto, sufijo]) => `<button type="button" value="${id}" data-sufijo="${sufijo}" aria-pressed="${!id}">${texto}</button>`).join('\n')}
</div>
</div>
<svg class="diapason" viewBox="-60 0 400 480" preserveAspectRatio="xMaxYMax" aria-hidden="true">
<text class="traste" x="2" y="${yTraste(0.5) + 10}" data-marca="${u.traste}"></text>
<g class="marcas">${C.trastes.map((n, i) => `<text x="${xCuerda(i)}" y="24">${n < 0 ? '×' : n ? '' : '○'}</text>`).join('')}</g>
<path class="madera" d="M14 40H326V480H14Z"/>
${Array.from({ length: 10 }, (_, i) => `<circle class="punto${i === 4 || i === 8 ? '' : ' fuera'}" cx="170" cy="${yTraste((i >> 1) + 0.5)}" r="9"/>`).join('')}
<path class="trastes" d="${[1, 2, 3, 4].map((n) => `M14 ${yTraste(n)}H326`).join('')}"/>
${C.trastes.map((_, i) => `<path class="hilo" d="M${xCuerda(i)} 44V480" stroke-width="${6 - i * 0.8}"/>`).join('')}
<rect class="cejuela" x="10" y="36" width="320" height="11" rx="3"/>
${lugares.map((lugar, i) => `<g class="dedo d${i + 1}${i === 3 ? ' fuera' : ''}" style="transform:translate(${lugar.join('px,')}px)"><rect x="-23" y="-23" width="46" height="46" rx="23"/><text y="8">${i + 1}</text></g>`).join('')}
</svg>
<div class="toque">
<div class="elegir posiciones" role="group" aria-label="${u.posicion}"><span aria-hidden="true">${u.posicion}</span>${[1, 2, 3, 4].map((n) => `<button type="button" aria-label="${u.posicion} ${n}" aria-pressed="${n === 1}">${n}</button>`).join('')}</div>
<button type="button" class="boton rasguear">${t.demoAcordes.rasguear}</button>
</div>
<ul class="mano">${u.dedos.map((dedo, i) => `<li><i class="d${i + 1}">${i + 1}</i>${dedo}</li>`).join('')}</ul>
<p class="oculto detalle" role="status" ${datos(u.detalle)}></p>
</section>`
}

const fila = ([titulo, ...celdas]) => `<tr><th scope="row">${titulo}</th>${celdas.map((c) => `<td>${c}</td>`).join('')}</tr>`
const OCTAVAS = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4']

/** Filas de las tablas de guias/, sacadas de los mismos datos que usan las herramientas. */
export const filas = {
  afinador: (t, idioma) =>
    CUERDAS.map((hz, i) =>
      fila([
        t.tuner.ordinal(6 - i),
        t.notas[i] === OCTAVAS[i][0] ? OCTAVAS[i] : `${t.notas[i]} (${OCTAVAS[i]})`,
        `${hz.toLocaleString(idioma, { minimumFractionDigits: 2 })} Hz`,
      ]),
    ).join('\n'),
  metronomo: () => {
    const limites = {}
    for (let bpm = 30; bpm <= 240; bpm++) (limites[nombreTempo(bpm)] ??= [bpm])[1] = bpm
    return Object.entries(limites).map(([nombre, [desde, hasta]]) => fila([nombre, `${desde}–${hasta}`])).join('\n')
  },
  acordes: (t) =>
    Object.entries(POSICIONES).map(([cifra, tipos]) => {
      const raiz = nombreRaiz(t.chords, cifra)
      return fila([
        raiz === cifra ? cifra : `${raiz} (${cifra})`,
        ...['', 'm', '7'].map((tipo) => {
          const [trastes, , base] = tipos[tipo][0].split(' ')
          return `<b>${cifra}${tipo}</b> ${trastes.replace(/[1-9]/g, (n) => +n + +base - 1)}`
        }),
      ])
    }).join('\n'),
}
