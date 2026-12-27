'use strict';
/* ===== 1. CONTENIDO DEL CURSO: edite solo esta sección =====
   Reemplace los textos entre corchetes. No cambie los "id" una vez publicada
   la guía, porque el progreso guardado depende de ellos. */
const CURSO = {
  institucion: '[Nombre de la institución]',
  programa: '[Nombre del diplomado o programa]',
  curso: '[Nombre del curso]',
  docente: '[Nombre del docente]',
  unidades: [{
    nombre: '[Unidad temática 1]',
    sesiones: [{
      id: 's1',
      nombre: 'Sesión [número]: [nombre]',
      contenidos: ['[Contenido académico 1]', '[Contenido académico 2]'],
      practicas: [{
        id: 'p1',
        nombre: 'Práctica 1: [nombre de la actividad]',
        objetivo: '[Objetivo de aprendizaje]',
        materiales: ['[Material 1]', '[Material 2]'],
        producto: '[Producto esperado]',
        pasos: ['[Indicación del paso 1]', '[Indicación del paso 2]', '[Indicación del paso 3]'],
        herramientas: [{ nombre: '[Herramienta digital]', url: '' }],  // url: 'https://...'
        prompt: '[Pegue aquí el prompt de la actividad]',
        verificacion: ['[Criterio de cumplimiento 1]', '[Criterio de cumplimiento 2]']
      }],
      recursos: [{ nombre: '[Documento, enlace o video]', url: '' }],  // p. ej. 'recursos/documentos/lectura.pdf'
      cuestionario: [{
        id: 'q1',
        pregunta: '[Pregunta de evaluación]',
        opciones: ['[Opción A]', '[Opción B]', '[Opción C]'],
        correcta: 0,  // posición de la respuesta correcta: 0 = primera
        retro: '[Retroalimentación que explica la respuesta]'
      }],
      productoFinal: {
        descripcion: '[Descripción del producto final]',
        verificacion: ['[Criterio del producto final]']
      }
    }]
  }]
};

/* ===== 2. ESTADO Y ALMACENAMIENTO ===== */
const CLAVE = 'guia-didactica-v1';
const $ = id => document.getElementById(id);
let estado = {};
try { estado = JSON.parse(localStorage.getItem(CLAVE)) || {}; }
catch (e) { $('aviso').textContent = 'No se pudo leer el progreso guardado.'; }

function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); }
  catch (e) { $('aviso').textContent = 'Este navegador no permite guardar. Imprima sus respuestas antes de salir.'; }
}

const SESIONES = CURSO.unidades.flatMap(u => u.sesiones);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ===== 3. PROGRESO ===== */
function claves(s) {
  const lista = [];
  s.practicas.forEach(p => {
    p.pasos.forEach((_, i) => lista.push(`${s.id}.${p.id}.paso${i}`));
    p.verificacion.forEach((_, i) => lista.push(`${s.id}.${p.id}.ver${i}`));
  });
  s.cuestionario.forEach(q => lista.push(`${s.id}.${q.id}`));
  s.productoFinal.verificacion.forEach((_, i) => lista.push(`${s.id}.final${i}`));
  return lista;
}
// Un cuestionario cuenta al responderlo; una casilla, al marcarla.
const porcentaje = l => l.length ? Math.round(100 * l.filter(k => estado[k] !== undefined && estado[k] !== false).length / l.length) : 0;

function actualizarBarras(s) {
  [['General', porcentaje(SESIONES.flatMap(claves))], ['Sesion', porcentaje(claves(s))]].forEach(([n, v]) => {
    $('bar' + n).value = v;
    $('pct' + n).textContent = v + ' %';
  });
}

/* ===== 4. COMPONENTES ===== */
const tarjeta = (titulo, html) => `<section><h2>${titulo}</h2>${html}</section>`;
const lista = l => `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const casillas = (items, pref) => items.map((t, i) =>
  `<label class="check"><input type="checkbox" data-k="${pref}${i}" ${estado[pref + i] ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('');
const campo = (k, titulo) =>
  `<label>${titulo}<textarea data-k="${k}">${esc(estado[k] || '')}</textarea></label>`;
const enlaces = l => l.map(h => h.url
  ? `<p><a class="btn" href="${esc(h.url)}" target="_blank" rel="noopener">Abrir ${esc(h.nombre)}</a></p>`
  : `<p>${esc(h.nombre)} (enlace pendiente)</p>`).join('');

/* ===== 5. VISTAS ===== */
const VISTAS = {
  inicio: s => tarjeta('Información del curso', `<p>${esc(CURSO.programa)}<br>Docente: ${esc(CURSO.docente)}</p>`)
    + tarjeta('Contenidos de la sesión', lista(s.contenidos))
    + tarjeta('Cómo avanzar', '<p>Complete las prácticas, responda la evaluación y entregue el producto final. Sus respuestas se guardan en este navegador.</p>'),

  practica: (s, p) => {
    const k = `${s.id}.${p.id}`;
    return `<div class="tarjetas">${tarjeta('Objetivo', `<p>${esc(p.objetivo)}</p>`)}${tarjeta('Materiales', lista(p.materiales))}${tarjeta('Producto esperado', `<p>${esc(p.producto)}</p>`)}</div>`
      + tarjeta('Paso a paso', casillas(p.pasos, k + '.paso'))
      + tarjeta('Herramientas digitales', enlaces(p.herramientas))
      + (p.prompt ? tarjeta('Prompt de trabajo', `<pre id="prompt">${esc(p.prompt)}</pre><button data-accion="copiar">Copiar prompt</button>`) : '')
      + tarjeta('Desarrollo', campo(k + '.resp', 'Escriba aquí su trabajo'))
      + tarjeta('Lista de verificación', casillas(p.verificacion, k + '.ver'));
  },

  recursos: s => tarjeta('Recursos educativos', enlaces(s.recursos)),

  evaluacion: s => tarjeta('Cuestionario', s.cuestionario.map(q => {
    const k = `${s.id}.${q.id}`, r = estado[k];
    const retro = r === undefined ? '' : `<p class="${r === q.correcta ? 'bien' : 'mal'}" role="status"><strong>${r === q.correcta ? 'Correcto.' : 'Incorrecto. Puede intentarlo otra vez.'}</strong> ${r === q.correcta ? esc(q.retro) : ''}</p>`;
    return `<fieldset><legend>${esc(q.pregunta)}</legend>${q.opciones.map((o, i) =>
      `<label class="check"><input type="radio" name="${k}" data-k="${k}" value="${i}" ${r === i ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}${retro}</fieldset>`;
  }).join('')),

  final: s => tarjeta('Producto final', `<p>${esc(s.productoFinal.descripcion)}</p>${campo(s.id + '.final.resp', 'Desarrolle su producto o pegue el enlace')}`)
    + tarjeta('Lista de verificación', casillas(s.productoFinal.verificacion, s.id + '.final')),

  informe: s => {
    const bloque = (t, k) => tarjeta(esc(t), `<div class="respuesta">${esc(estado[k] || 'Sin respuesta')}</div>`);
    return `<p><button data-accion="imprimir">Imprimir o guardar como PDF</button></p>`
      + tarjeta('Participante', campo('nombre', 'Nombre completo') + `<p>Avance de la sesión: ${porcentaje(claves(s))} %</p>`)
      + s.practicas.map(p => bloque(p.nombre, `${s.id}.${p.id}.resp`)).join('')
      + bloque('Producto final', s.id + '.final.resp');
  }
};
const TITULOS = { inicio: 'Presentación', recursos: 'Recursos', evaluacion: 'Evaluación', final: 'Producto final', informe: 'Mis respuestas' };
const ETAPAS = ['Explorar', 'Practicar', 'Evaluar', 'Producir'];
const ETAPA = { inicio: 0, recursos: 0, practica: 1, evaluacion: 2, final: 3, informe: 3 };

/* ===== 6. NAVEGACIÓN (dirección: #sesion/vista/practica) ===== */
function actual() {
  const [sid, vista, pid] = location.hash.slice(1).split('/');
  const s = SESIONES.find(x => x.id === sid) || SESIONES[0];
  const p = s.practicas.find(x => x.id === pid);
  const v = Object.hasOwn(VISTAS, vista) && (vista !== 'practica' || p) ? vista : 'inicio';
  return { s, p, v };
}

function pintar() {
  const { s, p, v } = actual();
  const enlace = (ses, vista, texto, pr) => {
    const activo = ses === s && vista === v && (!pr || pr === p);
    return `<a href="#${ses.id}/${vista}${pr ? '/' + pr.id : ''}" ${activo ? 'aria-current="page"' : ''}>${esc(texto)}</a>`;
  };
  $('menu').innerHTML = CURSO.unidades.map(u => `<h2>${esc(u.nombre)}</h2>` + u.sesiones.map(ses =>
    `<h2>${esc(ses.nombre)}</h2>` + enlace(ses, 'inicio', TITULOS.inicio)
    + ses.practicas.map(pr => enlace(ses, 'practica', pr.nombre, pr)).join('')
    + ['recursos', 'evaluacion', 'final', 'informe'].map(x => enlace(ses, x, TITULOS[x])).join('')).join('')).join('')
    + '<button class="peligro" data-accion="reiniciar">Reiniciar progreso</button>';
  $('titulo').textContent = v === 'practica' ? p.nombre : `${TITULOS[v]}: ${s.nombre}`;
  $('etapas').innerHTML = ETAPAS.map((e, i) => `<li class="${i === ETAPA[v] ? 'activa' : ''}">${e}</li>`).join('');
  $('panel').innerHTML = VISTAS[v](s, p);
  actualizarBarras(s);
}

/* ===== 7. EVENTOS ===== */
document.addEventListener('input', e => {
  const k = e.target.dataset.k;
  if (!k) return;
  const t = e.target;
  estado[k] = t.type === 'checkbox' ? t.checked : t.type === 'radio' ? Number(t.value) : t.value;
  guardar();
  if (t.type === 'radio') { pintar(); document.querySelector(`[data-k="${k}"][value="${t.value}"]`).focus(); }
  else actualizarBarras(actual().s);
});

document.addEventListener('click', async e => {
  const accion = e.target.dataset.accion;
  if (accion === 'imprimir') window.print();
  if (accion === 'copiar') {
    try { await navigator.clipboard.writeText($('prompt').textContent); e.target.textContent = 'Prompt copiado'; }
    catch (err) { getSelection().selectAllChildren($('prompt')); e.target.textContent = 'Texto seleccionado: cópielo manualmente'; }
  }
  if (accion === 'reiniciar' && confirm('¿Borrar todo el progreso y las respuestas? No se puede deshacer.')) {
    estado = {}; guardar(); pintar();
  }
});

$('menuBtn').addEventListener('click', () => $('menuBtn').setAttribute('aria-expanded', $('menu').classList.toggle('abierto')));
addEventListener('hashchange', () => {
  $('menu').classList.remove('abierto');
  $('menuBtn').setAttribute('aria-expanded', false);
  pintar();
  scrollTo(0, 0);
});

$('institucion').textContent = CURSO.institucion;
$('curso').textContent = CURSO.curso;
pintar();
