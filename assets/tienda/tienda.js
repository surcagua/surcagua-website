// Tienda Foxium — catálogo para ver (sin compra). Rutas por hash:
//   #/              destacados        #/c/<cat>        categoría
//   #/colecciones   colecciones       #/col/<n>        una colección
//   #/item/<id>     ficha con visor 3D
const { cats: CATS, items: RAW, colecciones: COLS } = window.FOXIUM_TIENDA;
const BASE = new URL('./', import.meta.url).href;
const DESCARGA = '../foxium/index.html#descargar';

const ITEMS = RAW.map(([id, nombre, cat, rar, precio, nota]) => ({ id, nombre, cat, rar, precio, nota: nota || '' }));
const POR_ID = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const CAT_NOMBRE = Object.fromEntries(CATS);
CAT_NOMBRE.hombro = 'Peluches de hombro';

const SKINS = [
    { id: 'hoodie', nombre: 'Hoodie' },
    { id: 'sentience', nombre: 'Sentience' },
];
let skin = localStorage.getItem('fxt-skin');
if (!SKINS.some(s => s.id === skin)) skin = SKINS[0].id;

const RAR = { comun: 'Común', raro: 'Raro', epico: 'Épico', legendario: 'Legendario' };
const RAR_ORDEN = { comun: 0, raro: 1, epico: 2, legendario: 3 };
const DESC = {
    armaduras: 'El set completo de casco, peto, grebas y botas: se consigue y se lleva entero, nunca por piezas.',
    alas: 'Alas animadas en tu espalda. Las ven todos los jugadores con Foxium.',
    armas: 'Cambia cómo se ve tu arma en la mano, sin tocar cómo funciona.',
    arcos: 'Un arco con efectos propios al tensar y al disparar.',
    emotes: 'Un baile o gesto para expresarte en el servidor, desde la rueda de emotes.',
    sombreros: 'Un accesorio para la cabeza que se pone encima de tu skin.',
    vestimenta: 'Se adapta a tu propia skin: lo ves con tus colores.',
    auras: 'Partículas que te rodean mientras juegas.',
    hombro: 'Un peluche que viaja en tu hombro a todas partes.',
    mascotas: 'Una mascota que te sigue por el mundo.',
    mochilas: 'Una mochila a tu espalda, visible para todos.',
    paracaidas: 'Se abre al saltar del avión en Battle Royale.',
    capas: 'Una capa en tu espalda, con su propio diseño.',
};
const ICON = {
    destacados: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    novedades: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    armaduras: '<path d="M12 3 5 6v5c0 4.6 2.9 8.3 7 10 4.1-1.7 7-5.4 7-10V6z"/>',
    alas: '<path d="M12 8c-3-4-7-5-10-4 1 4 4 7 10 8"/><path d="M12 8c3-4 7-5 10-4-1 4-4 7-10 8"/><path d="M12 8v12"/>',
    armas: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6M16 16l4 4M19 21l2-2"/>',
    arcos: '<path d="M5 3c8 3 12 9 12 18"/><path d="M5 3v18h12"/><path d="m11 11 9-9M17 2h3v3"/>',
    emotes: '<circle cx="12" cy="4.5" r="2"/><path d="M5 9l7 1 7-1M12 10v5l-4 6M12 15l4 6"/>',
    sombreros: '<path d="M3 18h18"/><path d="M6 18 7 8h10l1 10"/><path d="M7 12h10"/>',
    vestimenta: '<path d="M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3c0 2-2 3-4 3S8 5 8 3z"/>',
    auras: '<path d="M12 3c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-7z"/>',
    hombro: '<circle cx="12" cy="13" r="6"/><circle cx="7" cy="6" r="2.5"/><circle cx="17" cy="6" r="2.5"/><path d="M10 13h.01M14 13h.01"/>',
    mascotas: '<circle cx="5.5" cy="10" r="2"/><circle cx="9.5" cy="5.5" r="2"/><circle cx="14.5" cy="5.5" r="2"/><circle cx="18.5" cy="10" r="2"/><path d="M8 16c0-2.5 2-4 4-4s4 1.5 4 4-2 4-4 4-4-1.5-4-4z"/>',
    mochilas: '<rect x="5" y="7" width="14" height="14" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2M9 13h6"/>',
    paracaidas: '<path d="M3 11a9 7 0 0 1 18 0z"/><path d="m3 11 9 9 9-9M8 11l4 9 4-9"/>',
    capas: '<path d="M7 3h10l3 18H4z"/><path d="M9 3c0 2 1.5 3 3 3s3-1 3-3"/>',
    colecciones: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
};
const svg = (k, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ''}</svg>`;
const FLECHA = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => n.toLocaleString('es-MX');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const esNuevo = i => i.nota.startsWith('Nuevo');
const esPase = i => i.precio === null;
const temporada = i => /navid|año nuevo|invierno/i.test(i.nota);
const img = (id, s = skin) => `${BASE}cards/${s}/${id}.webp?v=5`;
const coin = `<img class="fxt-coin" src="${BASE}foxcoin.png" alt="" width="16" height="16">`;

function precio(i, grande) {
    if (i.precio === null) return `<span class="fxt-price fxt-price--pass">${/pase/i.test(i.nota) ? 'Pase de temporada' : 'Recompensa'}</span>`;
    if (i.precio === 0) return '<span class="fxt-price fxt-price--free">Gratis</span>';
    return `<span class="fxt-price">${grande ? coin.replace('16" height="16"', '28" height="28"') : coin}${fmt(i.precio)}${grande ? ' <small>FC</small>' : ''}</span>`;
}
function chip(i) {
    if (temporada(i)) return '<span class="fxt-chip fxt-chip--season">Navidad</span>';
    if (esPase(i)) return '<span class="fxt-chip fxt-chip--pass">Pase</span>';
    return `<span class="fxt-chip">${RAR[i.rar]}</span>`;
}
function tarjeta(i) {
    return `<a class="fxt-card" href="#/item/${i.id}" data-r="${i.rar}">
        <span class="fxt-card-pic"><img src="${img(i.id)}" data-id="${i.id}" alt="" loading="lazy" decoding="async">${chip(i)}</span>
        ${esNuevo(i) ? '<span class="fxt-new">Nuevo</span>' : ''}
        <span class="fxt-card-info"><span class="fxt-card-name">${esc(i.nombre)}</span>${precio(i)}</span>
    </a>`;
}
function fila(titulo, lista, ver) {
    if (!lista.length) return '';
    return `<section class="fxt-sec">
        <div class="fxt-sec-head"><h2>${esc(titulo)}</h2>
            <div class="fxt-sec-actions">
                <button type="button" class="fxt-arrow" data-dir="-1" aria-label="Anterior"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>
                <button type="button" class="fxt-arrow" data-dir="1" aria-label="Siguiente"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>
                ${ver ? `<a class="fxt-btn" href="${ver}">Ver todo ${FLECHA}</a>` : ''}
            </div>
        </div>
        <div class="fxt-row">${lista.map(tarjeta).join('')}</div>
    </section>`;
}
const rejilla = lista => `<div class="fxt-grid">${lista.map(tarjeta).join('')}</div>`;

// ── Cabecera: personajes, categorías y búsqueda ──────────────────────────────
function caraSkin(url) {
    return new Promise(ok => {
        const im = new Image();
        im.onload = () => {
            const c = document.createElement('canvas'); c.width = c.height = 8;
            const x = c.getContext('2d'); x.drawImage(im, 8, 8, 8, 8, 0, 0, 8, 8); x.drawImage(im, 40, 8, 8, 8, 0, 0, 8, 8);
            ok(c.toDataURL());
        };
        im.src = url;
    });
}
async function pintarSkins() {
    const el = document.getElementById('fxtSkins');
    const caras = await Promise.all(SKINS.map(s => caraSkin(`${BASE}skins/${s.id}.png?v=3`)));
    el.innerHTML = SKINS.map((s, k) => `<button type="button" class="fxt-skin" role="radio" data-skin="${s.id}" aria-checked="${s.id === skin}">
        <img src="${caras[k]}" alt="" width="32" height="32"><span>${s.nombre}</span></button>`).join('');
}
function cambiarSkin(s) {
    skin = s; localStorage.setItem('fxt-skin', s);
    document.querySelectorAll('.fxt-skin[data-skin]').forEach(b => b.setAttribute('aria-checked', b.dataset.skin === s));
    document.querySelectorAll('.fxt-card-pic img, .fxt-art img').forEach(im => { if (im.dataset.id) im.src = img(im.dataset.id); });
    if (visor && actual) visor.mostrar({ skin: `${BASE}skins/${skin}.png?v=3`, id: actual.id, cat: actual.cat });
}
document.getElementById('fxtSkins').addEventListener('click', e => { const b = e.target.closest('.fxt-skin'); if (b) cambiarSkin(b.dataset.skin); });

const NAV = [['destacados', 'Destacados', '#/'], ['novedades', 'Novedades', '#/c/novedades'], 'sep',
    ...CATS.map(([k, n]) => [k, k === 'hombro' ? 'Peluches' : n.replace('Arcos con efectos', 'Arcos'), `#/c/${k}`]),
    'sep', ['colecciones', 'Colecciones', '#/colecciones']];
document.getElementById('fxtCats').innerHTML = NAV.map(n => n === 'sep' ? '<span class="fxt-cats-sep"></span>' :
    `<a class="fxt-cat" href="${n[2]}" data-k="${n[0]}">${svg(n[0])}<span>${n[1]}</span></a>`).join('');
// barra de categorías: flechas, rueda del ratón y arrastre para moverse en horizontal
const catsBar = document.getElementById('fxtCats'), catsBox = document.getElementById('fxtCatsBox');
function flechasCats() {
    const max = catsBar.scrollWidth - catsBar.clientWidth;
    catsBox.classList.toggle('puede-izq', catsBar.scrollLeft > 4);
    catsBox.classList.toggle('puede-der', catsBar.scrollLeft < max - 4);
}
catsBox.addEventListener('click', e => {
    const b = e.target.closest('.fxt-cats-btn');
    if (b) catsBar.scrollBy({ left: catsBar.clientWidth * 0.6 * b.dataset.dir, behavior: 'smooth' });
});
catsBar.addEventListener('wheel', e => {
    const max = catsBar.scrollWidth - catsBar.clientWidth;
    if (max <= 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const fin = (e.deltaY < 0 && catsBar.scrollLeft <= 0) || (e.deltaY > 0 && catsBar.scrollLeft >= max);
    if (fin) return;
    e.preventDefault();
    catsBar.scrollLeft += e.deltaY;
}, { passive: false });
let arrastre = null;
catsBar.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') arrastre = { x: e.clientX, s: catsBar.scrollLeft, movido: false }; });
addEventListener('pointermove', e => {
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x;
    if (Math.abs(dx) > 4) { arrastre.movido = true; catsBar.classList.add('arrastrando'); }
    catsBar.scrollLeft = arrastre.s - dx;
});
addEventListener('pointerup', () => { if (arrastre) setTimeout(() => { arrastre = null; catsBar.classList.remove('arrastrando'); }, 0); });
catsBar.addEventListener('click', e => { if (arrastre?.movido) { e.preventDefault(); e.stopPropagation(); } }, true);
catsBar.addEventListener('scroll', flechasCats, { passive: true });
addEventListener('resize', flechasCats);
catsBar.addEventListener('dragstart', e => e.preventDefault());
requestAnimationFrame(flechasCats);

document.getElementById('fxtSearchCat').innerHTML += CATS.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
document.getElementById('fxtTotal').textContent = ITEMS.length;

const buscar = document.getElementById('fxtSearch'), buscarCat = document.getElementById('fxtSearchCat');
let tb;
const alBuscar = () => { clearTimeout(tb); tb = setTimeout(() => { const q = buscar.value.trim(); location.hash = q || buscarCat.value ? `#/buscar/${encodeURIComponent(buscarCat.value)}/${encodeURIComponent(q)}` : '#/'; }, 180); };
buscar.addEventListener('input', alBuscar);
buscarCat.addEventListener('change', alBuscar);

// ── Vistas ───────────────────────────────────────────────────────────────────
const vista = document.getElementById('fxtView');
let visor = null, actual = null;

function marcarNav(k) {
    document.querySelectorAll('.fxt-cat').forEach(a => a.classList.toggle('on', a.dataset.k === k));
    const on = document.querySelector('.fxt-cat.on');
    if (on) {
        const r = on.offsetLeft - (catsBar.clientWidth - on.offsetWidth) / 2;
        catsBar.scrollTo({ left: r, behavior: 'smooth' });
    }
}

function arte(ids, extra = '') {
    return `<span class="fxt-art ${extra}">${ids.map((id, k) => `<img src="${img(id)}" data-id="${id}" alt="" style="--k:${k}" loading="lazy">`).join('')}</span>`;
}

function vistaDestacados() {
    marcarNav('destacados');
    const nuevos = ITEMS.filter(esNuevo);
    const navidad = ITEMS.filter(temporada);
    const legend = ITEMS.filter(i => i.rar === 'legendario' && i.precio);
    const spot = ['alas_sol_luna', 'mascota_dragon', 'emote_griddy', 'espada_katana_relampago', 'capa_galaxia'].map(id => POR_ID[id]).filter(Boolean);
    const COL_SPOT = ['naranja', 'verde', 'violeta', 'teal', 'oro'];
    vista.innerHTML = `
    <section class="fxt-sec">
        <h2 class="fxt-h2">Descubrir</h2>
        <div class="fxt-discover">
            <a class="fxt-tile fxt-tile--big" href="#/c/temporada">
                <span class="fxt-tag">Novedad</span>
                <span class="fxt-tile-copy"><b>Navidad 2026</b><span>Duendes, Noche Buena, Mini-Tú y más: la colección de invierno.</span>
                <span class="fxt-btn fxt-btn--dark">Descubrir ahora <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9z"/></svg></span></span>
                ${arte(['nochebuena_saco', 'minitu_duende'], 'fxt-art--duo')}
            </a>
            <a class="fxt-tile fxt-tile--violeta" href="#/c/emotes">
                <span class="fxt-tile-copy"><b>Nuevos emotes</b><span>Griddy, Floss, Renegade y más</span></span>
                ${arte(['emote_griddy'])}
            </a>
            <a class="fxt-tile fxt-tile--teal" href="#/c/alas">
                <span class="fxt-tile-copy"><b>Alas Celestes</b><span>Descubre la colección limitada</span></span>
                ${arte(['alas_aurora'])}
            </a>
        </div>
    </section>
    <a class="fxt-collection" href="#/colecciones">
        <span class="fxt-collection-copy"><b>Colecciones</b><span>Packs con todo lo de una temporada o una temática, a mejor precio en FoxCoins.</span>
        <span class="fxt-btn fxt-btn--accent">Ver colecciones ${FLECHA}</span></span>
        <span class="fxt-fan">${['alas_crepusculo', 'arsenal_guadana_eclipse', 'peluca_coletas_estelares', 'mascota_fenix_bebe'].map((id, k) => `<span class="fxt-fan-card" style="--k:${k}"><img src="${img(id)}" data-id="${id}" alt="" loading="lazy"></span>`).join('')}</span>
    </a>
    ${fila('Nuevo en la tienda', nuevos.slice(0, 18), '#/c/novedades')}
    ${fila('Navidad 2026', navidad.slice(0, 18), '#/c/temporada')}
    <section class="fxt-sec">
        <h2 class="fxt-h2">Spotlight</h2>
        <div class="fxt-spot">${spot.map((i, k) => `<a class="fxt-spot-card fxt-spot--${COL_SPOT[k]}" href="#/item/${i.id}">
            ${i.rar === 'legendario' ? '<span class="fxt-tag">Legendario</span>' : ''}
            <span class="fxt-spot-pic"><img src="${img(i.id)}" data-id="${i.id}" alt="" loading="lazy"></span>
            <span class="fxt-spot-copy"><small>${esc(CAT_NOMBRE[i.cat] || '')}</small><b>${esc(i.nombre)}</b><span>${esc(DESC[i.cat] || '')}</span>${precio(i)}</span>
            <span class="fxt-btn fxt-btn--dark">Ver ${FLECHA}</span>
        </a>`).join('')}</div>
    </section>
    ${fila('Emotes populares', ITEMS.filter(i => i.cat === 'emotes'), '#/c/emotes')}
    ${fila('Alas', ITEMS.filter(i => i.cat === 'alas'), '#/c/alas')}
    ${fila('Mascotas', ITEMS.filter(i => i.cat === 'mascotas'), '#/c/mascotas')}
    ${fila('Legendarios', legend.slice(0, 20), '#/c/legendarios')}`;
}

const LISTAS = {
    novedades: ['Novedades', () => ITEMS.filter(esNuevo)],
    temporada: ['Navidad 2026', () => ITEMS.filter(temporada)],
    legendarios: ['Legendarios', () => ITEMS.filter(i => i.rar === 'legendario')],
};
let orden = 'def';
function ordenar(l) {
    const pv = i => i.precio ?? Infinity;
    if (orden === 'asc') return [...l].sort((a, b) => pv(a) - pv(b));
    if (orden === 'desc') return [...l].sort((a, b) => (b.precio ?? -1) - (a.precio ?? -1));
    if (orden === 'rar') return [...l].sort((a, b) => RAR_ORDEN[b.rar] - RAR_ORDEN[a.rar]);
    return l;
}
function cabeceraLista(titulo, n, desc) {
    return `<div class="fxt-list-head">
        <div><h1 class="fxt-title">${esc(titulo)}</h1><p class="fxt-sub">${n} artículo${n === 1 ? '' : 's'}${desc ? ' · ' + esc(desc) : ''}</p></div>
        <select class="fxt-sort" id="fxtSort" aria-label="Ordenar">
            ${[['def', 'Destacado'], ['asc', 'Precio: menor a mayor'], ['desc', 'Precio: mayor a menor'], ['rar', 'Rareza']].map(([v, t]) => `<option value="${v}"${v === orden ? ' selected' : ''}>${t}</option>`).join('')}
        </select>
    </div>`;
}
function vistaLista(k) {
    const [titulo, fn] = LISTAS[k] || [CAT_NOMBRE[k], () => ITEMS.filter(i => i.cat === k)];
    if (!titulo) return vistaDestacados();
    marcarNav(LISTAS[k] && k !== 'novedades' ? '' : k);
    const l = fn();
    vista.innerHTML = cabeceraLista(titulo, l.length, DESC[k]) + rejilla(ordenar(l));
}
function vistaBuscar(cat, q) {
    marcarNav('');
    const nq = norm(q);
    const l = ITEMS.filter(i => (!cat || i.cat === cat) && (!nq || norm(i.nombre).includes(nq) || norm(CAT_NOMBRE[i.cat] || '').includes(nq)));
    vista.innerHTML = cabeceraLista(q ? `Resultados para “${q}”` : CAT_NOMBRE[cat] || 'Todos los productos', l.length) +
        (l.length ? rejilla(ordenar(l)) : '<p class="fxt-empty">No encontramos nada con ese nombre.</p>');
}
function vistaColecciones() {
    marcarNav('colecciones');
    vista.innerHTML = `<div class="fxt-list-head"><div><h1 class="fxt-title">Colecciones</h1><p class="fxt-sub">${COLS.length} colecciones · Todo lo de una temática en un solo pack.</p></div></div>
    <div class="fxt-cols">${COLS.map((c, n) => {
        const ids = c.ids.filter(id => POR_ID[id]);
        return `<a class="fxt-col" href="#/col/${n}">
            <span class="fxt-col-pics">${ids.slice(0, 4).map(id => `<img src="${img(id)}" data-id="${id}" alt="" loading="lazy">`).join('')}</span>
            <span class="fxt-col-copy"><b>${esc(c.name)}</b><span>${esc(c.desc)}</span><small>${ids.length} artículos</small></span>
        </a>`;
    }).join('')}</div>`;
}
function vistaColeccion(n) {
    const c = COLS[n]; if (!c) return vistaColecciones();
    marcarNav('colecciones');
    const l = c.ids.map(id => POR_ID[id]).filter(Boolean);
    vista.innerHTML = `<div class="fxt-list-head"><div><a class="fxt-back-link" href="#/colecciones">← Colecciones</a><h1 class="fxt-title">${esc(c.name)}</h1><p class="fxt-sub">${esc(c.desc)}</p></div></div>` + rejilla(l);
}

async function vistaItem(id) {
    const i = POR_ID[id]; if (!i) return vistaDestacados();
    actual = i;
    marcarNav(i.cat);
    const col = COLS.find(c => c.ids.includes(id));
    const look = (col ? col.ids.filter(x => x !== id).map(x => POR_ID[x]) : []).filter(Boolean);
    const misma = ITEMS.filter(x => x.cat === i.cat && x.id !== id);
    const nota = i.nota.replace(/^Nuevo( · )?/, '');   // "Nuevo" ya va en la etiqueta; el resto (temporada, poder de la herramienta) sí
    vista.innerHTML = `
    <div class="fxt-item-head">
        <a class="fxt-back" href="#/c/${i.cat}" aria-label="Volver"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg></a>
        <h1 class="fxt-title">${esc(i.nombre)}</h1>
    </div>
    <div class="fxt-item" data-r="${i.rar}">
        <div class="fxt-stage">
            ${esNuevo(i) ? '<span class="fxt-tag fxt-tag--new">Nuevo</span>' : ''}
            <canvas id="fxtCanvas" aria-label="Vista 3D de ${esc(i.nombre)} sobre tu personaje"></canvas>
            <span class="fxt-stage-floor"></span>
            <span class="fxt-stage-hint"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg> Arrastra para girar</span>
            <div class="fxt-stage-anims" role="radiogroup" aria-label="Animación"></div>
            <div class="fxt-stage-skins">${SKINS.map(s => `<button type="button" class="fxt-skin fxt-skin--sm" data-skin="${s.id}" aria-checked="${s.id === skin}">${s.nombre}</button>`).join('')}</div>
        </div>
        <aside class="fxt-buy">
            <div class="fxt-buy-top">
                <span class="fxt-rar" data-r="${i.rar}">${RAR[i.rar]}</span>
                <span class="fxt-cat-pill">${svg(i.cat, 14)} ${esc(CAT_NOMBRE[i.cat] || '')}</span>
            </div>
            <span class="fxt-buy-label"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18.2 8.5a4 4 0 1 1 0 7c-2.6 0-4-3.5-6.2-3.5S8.4 15.5 5.8 15.5a4 4 0 1 1 0-7c2.6 0 4 3.5 6.2 3.5s3.6-3.5 6.2-3.5z"/></svg> De por vida</span>
            <div class="fxt-buy-price">${precio(i, true)}</div>
            ${nota ? `<p class="fxt-buy-note">${esc(nota)}</p>` : ''}
            <p class="fxt-buy-desc">${esc(DESC[i.cat] || '')}</p>
            <div class="fxt-perks">
                <span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/></svg>Visible en Minecraft para todos los jugadores con Foxium</span>
                <span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>Se guarda en tu vestidor del launcher</span>
            </div>
            <a class="fxt-get" href="${DESCARGA}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12"/><polyline points="6 11 12 17 18 11"/><path d="M5 20h14"/></svg>
                Descargar Foxium Launcher
            </a>
            <p class="fxt-buy-foot">${i.precio ? 'Se consigue con FoxCoins dentro del launcher.' : i.precio === 0 ? 'Gratis para todos en el launcher.' : 'Se desbloquea jugando, dentro del launcher.'}</p>
        </aside>
    </div>
    ${col ? fila(`Completa el look · ${col.name}`, look) : ''}
    ${fila(`Más ${(CAT_NOMBRE[i.cat] || '').toLowerCase()}`, misma.slice(0, 20), `#/c/${i.cat}`)}`;

    const { Visor } = await import('./visor.js?v=4');
    if (actual !== i) return;
    if (visor) visor.destruir();
    const v = visor = new Visor(document.getElementById('fxtCanvas'));
    await v.mostrar({ skin: `${BASE}skins/${skin}.png?v=3`, id: i.id, cat: i.cat });
    if (visor !== v) return;
    const nombres = v.animaciones();
    if (nombres.length > 1) vista.querySelector('.fxt-stage-anims').innerHTML = nombres
        .map(n => `<button type="button" class="fxt-skin fxt-skin--sm" role="radio" data-anim="${n}" aria-checked="${n === v.sel}">${ANIM[n] || n}</button>`).join('');
}
const ANIM = {
    idle: 'Reposo', caminar: 'Caminar', move: 'Caminar', correr: 'Correr', agacharse: 'Agacharse', vuelo: 'Vuelo', planeo: 'Planeo', equipar: 'Equipar',
    ataque: 'Ataque', atacar: 'Atacar', habilidad: 'Habilidad', saludo: 'Saludo', feliz: 'Feliz', sentado: 'Sentado', dormir: 'Dormir', muerte: 'Muerte',
    mochila: 'Plegado', abrir: 'Abrir', abierta: 'Abierta', cerrar: 'Cerrar', soltar: 'Soltar', escudo: 'Escudo', tensar: 'Tensar', disparo: 'Disparo',
};

function ruta() {
    const h = decodeURIComponent(location.hash.slice(1) || '/');
    const [, a, b, c] = h.split('/');
    if (a !== 'item') { if (visor) { visor.destruir(); visor = null; } actual = null; }
    if (a !== 'buscar') { buscar.value = ''; buscarCat.value = ''; }
    if (a === 'c') vistaLista(b);
    else if (a === 'colecciones') vistaColecciones();
    else if (a === 'col') vistaColeccion(+b);
    else if (a === 'item') vistaItem(b);
    else if (a === 'buscar') vistaBuscar(b, c || '');
    else vistaDestacados();
}
addEventListener('hashchange', () => {
    ruta();
    if (!location.hash.startsWith('#/buscar')) {
        const top = document.querySelector('.fxt-cats').getBoundingClientRect().top + scrollY - 80;
        if (scrollY > top) scrollTo({ top, behavior: 'instant' });
    }
});

vista.addEventListener('click', e => {
    const b = e.target.closest('.fxt-arrow');
    if (b) { const row = b.closest('.fxt-sec').querySelector('.fxt-row'); row.scrollBy({ left: row.clientWidth * 0.85 * b.dataset.dir, behavior: 'smooth' }); return; }
    const s = e.target.closest('.fxt-skin');
    if (s?.dataset.anim) {
        visor.elegir(s.dataset.anim);
        s.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === s));
    } else if (s) cambiarSkin(s.dataset.skin);
});
vista.addEventListener('change', e => { if (e.target.id === 'fxtSort') { orden = e.target.value; ruta(); } });

pintarSkins();
ruta();
