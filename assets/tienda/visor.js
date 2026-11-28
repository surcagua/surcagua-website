// Visor 3D de la Tienda Foxium: jugador con skin + cosmético (geometría Bedrock .geo.json).
// Espacio de trabajo = espacio Blockbench: Bedrock (x, y, z) -> (-x, y, z); rotación (-rx, -ry, rz), orden ZYX.
import * as THREE from '../vendor/three.module.min.js';

const BASE = new URL('./', import.meta.url).href;
const D2R = Math.PI / 180;

const texCache = new Map();
const loader = new THREE.TextureLoader();
function cargarTextura(url) {
    if (!texCache.has(url)) {
        texCache.set(url, new Promise((ok, ko) => loader.load(url, t => {
            t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
            t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
            ok(t);
        }, undefined, ko)));
    }
    return texCache.get(url);
}
const modCache = new Map();
export function cargarModelo(id) {
    if (!modCache.has(id)) modCache.set(id, fetch(`${BASE}modelos/${id}.json`).then(r => r.json()));
    return modCache.get(id);
}

// ── Geometría ────────────────────────────────────────────────────────────────
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const bbPos = p => v3(-(p?.[0] || 0), p?.[1] || 0, p?.[2] || 0);
const bbRot = r => new THREE.Euler(-(r?.[0] || 0) * D2R, -(r?.[1] || 0) * D2R, (r?.[2] || 0) * D2R, 'ZYX');

function boxUV(u, v, s, mirror) {
    const [w, h, d] = s;
    const f = {
        east: [u, v + d, u + d, v + d + h],
        west: [u + d + w, v + d, u + 2 * d + w, v + d + h],
        up: [u + d + w, v + d, u + d, v],
        down: [u + d + 2 * w, v, u + d + w, v + d],
        south: [u + 2 * d + w, v + d, u + 2 * d + 2 * w, v + d + h],
        north: [u + d, v + d, u + d + w, v + d + h],
    };
    if (mirror) {
        [f.east, f.west] = [f.west, f.east];
        for (const k in f) f[k] = [f[k][2], f[k][1], f[k][0], f[k][3]];
    }
    return f;
}
function faceUV(uv) {
    const f = {};
    for (const k in uv) {
        const [u, v, w, h] = uv[k];
        f[k] = (k === 'up' || k === 'down') ? [u + w, v + h, u, v] : [u, v, u + w, v + h];
    }
    return f;
}

// esquinas por cara: [arribaIzq, arribaDer, abajoIzq, abajoDer] vistas desde fuera
function corners(face, a, b) {
    const [x1, y1, z1] = a, [x2, y2, z2] = b;
    switch (face) {
        case 'north': return [[x2, y2, z1], [x1, y2, z1], [x2, y1, z1], [x1, y1, z1]];
        case 'south': return [[x1, y2, z2], [x2, y2, z2], [x1, y1, z2], [x2, y1, z2]];
        case 'east': return [[x2, y2, z2], [x2, y2, z1], [x2, y1, z2], [x2, y1, z1]];
        case 'west': return [[x1, y2, z1], [x1, y2, z2], [x1, y1, z1], [x1, y1, z2]];
        case 'up': return [[x1, y2, z1], [x2, y2, z1], [x1, y2, z2], [x2, y2, z2]];
        case 'down': return [[x1, y1, z1], [x2, y1, z1], [x1, y1, z2], [x2, y1, z2]];
    }
}
const NORMAL = { north: [0, 0, -1], south: [0, 0, 1], east: [1, 0, 0], west: [-1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };

// cubos Bedrock -> BufferGeometry en coordenadas relativas al pivote del hueso
function geometriaHueso(cubes, bonePivot, tw, th) {
    const pos = [], nor = [], uvs = [], idx = [];
    const m = new THREE.Matrix4(), tmp = new THREE.Vector3(), nm = new THREE.Matrix3();
    for (const c of cubes) {
        const [sx, sy, sz] = c.s, inf = c.i || 0;
        const o = c.o;
        const a = [-(o[0] + sx) - inf, o[1] - inf, o[2] - inf];
        const b = [-o[0] + inf, o[1] + sy + inf, o[2] + sz + inf];
        const uvMap = Array.isArray(c.u) ? boxUV(c.u[0], c.u[1], c.s, c.m) : faceUV(c.u);
        if (c.r) {
            const pv = bbPos(c.pv || [0, 0, 0]);
            m.makeTranslation(pv.x, pv.y, pv.z)
                .multiply(new THREE.Matrix4().makeRotationFromEuler(bbRot(c.r)))
                .multiply(new THREE.Matrix4().makeTranslation(-pv.x, -pv.y, -pv.z));
        } else m.identity();
        nm.getNormalMatrix(m);
        for (const face in uvMap) {
            const uv = uvMap[face];
            if (!uv || !corners(face, a, b)) continue;
            const base = pos.length / 3;
            const cs = corners(face, a, b);
            const n = tmp.set(...NORMAL[face]).applyMatrix3(nm).normalize().toArray();
            const uvc = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[0], uv[3]], [uv[2], uv[3]]];
            for (let i = 0; i < 4; i++) {
                tmp.set(...cs[i]).applyMatrix4(m);
                pos.push(tmp.x - bonePivot.x, tmp.y - bonePivot.y, tmp.z - bonePivot.z);
                nor.push(...n);
                uvs.push(uvc[i][0] / tw, 1 - uvc[i][1] / th);
            }
            idx.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    return g;
}

// ── Jugador ──────────────────────────────────────────────────────────────────
function rigJugador(slim) {
    const aw = slim ? 3 : 4;
    return [
        { n: 'body', pv: [0, 24, 0], c: [{ o: [-4, 12, -2], s: [8, 12, 4], u: [16, 16] }, { o: [-4, 12, -2], s: [8, 12, 4], u: [16, 32], i: 0.25 }] },
        { n: 'head', p: 'body', pv: [0, 24, 0], c: [{ o: [-4, 24, -4], s: [8, 8, 8], u: [0, 0] }, { o: [-4, 24, -4], s: [8, 8, 8], u: [32, 0], i: 0.5 }] },
        { n: 'rightArm', p: 'body', pv: [-5, slim ? 21.5 : 22, 0], c: [{ o: [-4 - aw, 12, -2], s: [aw, 12, 4], u: [40, 16] }, { o: [-4 - aw, 12, -2], s: [aw, 12, 4], u: [40, 32], i: 0.25 }] },
        { n: 'leftArm', p: 'body', pv: [5, slim ? 21.5 : 22, 0], c: [{ o: [4, 12, -2], s: [aw, 12, 4], u: [32, 48] }, { o: [4, 12, -2], s: [aw, 12, 4], u: [48, 48], i: 0.25 }] },
        { n: 'rightLeg', p: 'body', pv: [-1.9, 12, 0], c: [{ o: [-3.9, 0, -2], s: [4, 12, 4], u: [0, 16] }, { o: [-3.9, 0, -2], s: [4, 12, 4], u: [0, 32], i: 0.25 }] },
        { n: 'leftLeg', p: 'body', pv: [1.9, 12, 0], c: [{ o: [-0.1, 0, -2], s: [4, 12, 4], u: [16, 48] }, { o: [-0.1, 0, -2], s: [4, 12, 4], u: [0, 48], i: 0.25 }] },
    ];
}
const ALIAS = {
    head: 'head', armorhead: 'head', helmet: 'head',
    body: 'body', torso: 'body', armorbody: 'body', armorwaist: 'body', chestplate: 'body',
    rightarm: 'rightArm', right_arm: 'rightArm', armorrightarm: 'rightArm',
    leftarm: 'leftArm', left_arm: 'leftArm', armorleftarm: 'leftArm',
    rightleg: 'rightLeg', right_leg: 'rightLeg', armorrightleg: 'rightLeg', armorrightboot: 'rightLeg',
    leftleg: 'leftLeg', left_leg: 'leftLeg', armorleftleg: 'leftLeg', armorleftboot: 'leftLeg',
};
const alias = n => ALIAS[n.toLowerCase()];

function esSlim(img) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    return x.getImageData(54, 20, 1, 1).data[3] === 0;
}

function material(tex, opts = {}) {
    return new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, ...opts });
}

// construye huesos (Bedrock) dentro de `raiz`; `anclar(hueso)` decide el padre de cada raíz
function construir(bones, tw, th, mat, anclar) {
    const grupos = {};
    for (const b of bones) {
        const g = new THREE.Group();
        g.name = b.n;
        const pv = bbPos(b.pv);
        g.userData = { pivot: pv, rot0: bbRot(b.r), pos0: null };
        g.rotation.copy(g.userData.rot0);
        if (b.c?.length) {
            const mesh = new THREE.Mesh(geometriaHueso(b.c, pv, tw, th), mat);
            g.add(mesh);
        }
        grupos[b.n] = g;
    }
    for (const b of bones) {
        const g = grupos[b.n];
        const padre = b.p && grupos[b.p];
        const pv = g.userData.pivot;
        if (padre) { g.position.copy(pv).sub(padre.userData.pivot); padre.add(g); }
        else { g.position.copy(pv); anclar(g, b); }
        g.userData.pos0 = g.position.clone();
    }
    return grupos;
}

// ── Animación ────────────────────────────────────────────────────────────────
const molangCache = new Map();
function molang(expr) {
    if (typeof expr === 'number') return () => expr;
    if (molangCache.has(expr)) return molangCache.get(expr);
    let js = String(expr).toLowerCase()
        .replace(/\b(query|q)\.(anim_time|life_time)\b/g, 't')
        .replace(/\b(query|q)\.[a-z_]+/g, '0')
        .replace(/\b(variable|v|temp|t|context|c)\.[a-z_]+/g, m => (m === 't' ? m : '0'))
        .replace(/math\.sin\(/g, 'S(').replace(/math\.cos\(/g, 'C(')
        .replace(/math\.random(_integer)?\(/g, 'R(').replace(/math\.clamp\(/g, 'K(').replace(/math\.lerp\(/g, 'L(')
        .replace(/math\.pi/g, 'Math.PI').replace(/math\.(abs|floor|ceil|round|sqrt|min|max|pow|exp|atan2|atan|asin|acos)\(/g, 'Math.$1(')
        .replace(/math\.mod\(/g, 'M(')
        .replace(/;\s*$/, '').replace(/return\s+/g, '');
    let fn;
    try {
        const f = new Function('t', 'S', 'C', 'R', 'K', 'L', 'M', `return (${js});`);
        const S = a => Math.sin(a * D2R), C = a => Math.cos(a * D2R), R = (a, b) => (a + b) / 2,
            K = (v, a, b) => Math.min(Math.max(v, a), b), L = (a, b, k) => a + (b - a) * k, M = (a, b) => a % b;
        f(0, S, C, R, K, L, M);
        fn = t => { const v = f(t, S, C, R, K, L, M); return Number.isFinite(v) ? v : 0; };
    } catch { fn = () => 0; }
    molangCache.set(expr, fn);
    return fn;
}
const vec = (val, t) => {
    if (Array.isArray(val)) return val.map(x => molang(x)(t));
    const s = molang(val)(t); return [s, s, s];
};
function canal(ch, t) {
    if (ch == null) return null;
    if (Array.isArray(ch) || typeof ch !== 'object') return vec(ch, t);
    const ks = Object.keys(ch).map(Number).sort((a, b) => a - b);
    const get = (k, lado) => { let v = ch[String(k)] ?? ch[k.toFixed(2)] ?? ch[Object.keys(ch).find(x => Number(x) === k)]; if (v && !Array.isArray(v) && typeof v === 'object') v = v.vector ?? v[lado] ?? v.post ?? v.pre; return vec(v, t); };
    if (t <= ks[0]) return get(ks[0], 'pre');
    if (t >= ks[ks.length - 1]) return get(ks[ks.length - 1], 'post');
    let i = 0; while (ks[i + 1] < t) i++;
    const a = get(ks[i], 'post'), b = get(ks[i + 1], 'pre'), k = (t - ks[i]) / (ks[i + 1] - ks[i]);
    return a.map((x, j) => x + (b[j] - x) * k);
}

function aplicarBedrock(an, grupos, t) {
    const len = an.l || 0;
    const tt = len ? (an.loop ? t % len : Math.min(t, len)) : t;
    for (const nombre in an.b) {
        const g = grupos[nombre] || grupos[alias(nombre) || ''];
        if (!g) continue;
        const ch = an.b[nombre];
        const r = canal(ch.rotation, tt), p = canal(ch.position, tt), s = canal(ch.scale, tt);
        if (r) { g.rotation.x = g.userData.rot0.x - r[0] * D2R; g.rotation.y = g.userData.rot0.y - r[1] * D2R; g.rotation.z = g.userData.rot0.z + r[2] * D2R; }
        if (p) g.position.set(g.userData.pos0.x - p[0], g.userData.pos0.y + p[1], g.userData.pos0.z + p[2]);
        if (s) g.scale.set(s[0] || 1e-4, s[1] || 1e-4, s[2] || 1e-4);
    }
}

// Emotecraft (emote json v3)
const EASE = {
    linear: k => k, constant: () => 0,
    easeinsine: k => 1 - Math.cos(k * Math.PI / 2), easeoutsine: k => Math.sin(k * Math.PI / 2), easeinoutsine: k => -(Math.cos(Math.PI * k) - 1) / 2,
    easeinquad: k => k * k, easeoutquad: k => 1 - (1 - k) ** 2, easeinoutquad: k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2,
    easeincubic: k => k ** 3, easeoutcubic: k => 1 - (1 - k) ** 3, easeinoutcubic: k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2,
};
function prepEmote(em) {
    const pistas = {};
    for (const mv of em.moves || []) {
        for (const parte in mv) {
            if (['tick', 'easing', 'turn'].includes(parte) || typeof mv[parte] !== 'object') continue;
            for (const eje in mv[parte]) {
                const k = parte + '.' + eje;
                (pistas[k] ||= []).push({ t: mv.tick, v: mv[parte][eje], e: (mv.easing || 'linear').toLowerCase() });
            }
        }
    }
    for (const k in pistas) pistas[k].sort((a, b) => a.t - b.t);
    return { ...em, pistas, deg: em.degrees === true || em.degrees === 'true' };
}
function valorPista(p, tick) {
    if (tick <= p[0].t) return p[0].t === 0 ? p[0].v : p[0].v * (tick / p[0].t);
    for (let i = 0; i < p.length - 1; i++) {
        if (tick < p[i + 1].t) {
            const k = (tick - p[i].t) / (p[i + 1].t - p[i].t);
            return p[i].v + (p[i + 1].v - p[i].v) * (EASE[p[i + 1].e] || EASE.linear)(k);
        }
    }
    return p[p.length - 1].v;
}
const PARTE = { head: 'head', torso: 'body', rightArm: 'rightArm', leftArm: 'leftArm', rightLeg: 'rightLeg', leftLeg: 'leftLeg' };
function aplicarEmote(em, grupos, raizJugador, t) {
    const fin = Number(em.endTick) || 20, vuelta = Number(em.returnTick) || 0;
    let tick = t * 20;
    if (em.isLoop === true || em.isLoop === 'true') { if (tick > fin) tick = vuelta + ((tick - vuelta) % Math.max(1, fin - vuelta)); }
    else tick = tick % (Number(em.stopTick) || fin + 10);
    const val = (parte, eje) => { const p = em.pistas[parte + '.' + eje]; return p ? valorPista(p, tick) : 0; };
    const ang = v => em.deg ? v * D2R : v;
    for (const parte in PARTE) {
        const g = grupos[PARTE[parte]]; if (!g) continue;
        g.rotation.set(-ang(val(parte, 'pitch')), -ang(val(parte, 'yaw')), ang(val(parte, 'roll')), 'ZYX');
        g.position.set(g.userData.pos0.x - val(parte, 'x'), g.userData.pos0.y - val(parte, 'y'), g.userData.pos0.z + val(parte, 'z'));
    }
    raizJugador.position.set(-val('body', 'x') * 16, -val('body', 'y') * 16, val('body', 'z') * 16);
    raizJugador.rotation.set(-ang(val('body', 'pitch')), -ang(val('body', 'yaw')), ang(val('body', 'roll')), 'ZYX');
}

// ── Escena ───────────────────────────────────────────────────────────────────
const ANCLA_CAT = { sombreros: 'head', vestimenta: 'body', auras: null, paracaidas: null };
const VISTA_ESPALDA = new Set(['alas', 'capas', 'mochilas', 'paracaidas']);
export const vistaEspalda = (cat, id = '') => VISTA_ESPALDA.has(cat) || /^gluteos_/.test(id);
const CABEZA = /sombrero|peluca|gorro|casco|corona|helmet|head|cabeza|tiara|ushanka|orejeras|astas|gafas|aureola/i;

export class Visor {
    constructor(canvas, { interactivo = true, fondo = null } = {}) {
        this.canvas = canvas;
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !interactivo });
        this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        if (fondo) this.renderer.setClearColor(fondo);
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(30, 1, 1, 2000);
        this.scene.add(new THREE.AmbientLight(0xffffff, 1.9));
        const sol = new THREE.DirectionalLight(0xffffff, 1.5); sol.position.set(-0.6, 1, -1.2); this.scene.add(sol);
        const rim = new THREE.DirectionalLight(0xffffff, 0.6); rim.position.set(1, 0.4, 1); this.scene.add(rim);
        this.mundo = new THREE.Group(); this.mundo.rotation.y = Math.PI; this.scene.add(this.mundo);
        this.contenido = new THREE.Group(); this.mundo.add(this.contenido);
        this.yaw = 0.45; this.auto = interactivo; this.interactivo = interactivo; this.t0 = performance.now();
        this.zoom = 1;
        if (interactivo) this._controles();
        this._resize();
        if (interactivo) {
            new ResizeObserver(() => this._resize()).observe(canvas);
            const loop = () => { this.raf = requestAnimationFrame(loop); this.render((performance.now() - this.t0) / 1000); };
            loop();
        }
    }
    _resize() {
        const w = this.canvas.clientWidth || this.canvas.width, h = this.canvas.clientHeight || this.canvas.height;
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
        this._encuadre();
    }
    _controles() {
        let drag = null;
        const c = this.canvas;
        c.style.touchAction = 'pan-y';
        c.addEventListener('pointerdown', e => { drag = { x: e.clientX, yaw: this.yaw }; this.auto = false; c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; });
        c.addEventListener('pointermove', e => { if (drag) this.yaw = drag.yaw + (e.clientX - drag.x) * 0.012; });
        const fin = () => { drag = null; c.style.cursor = 'grab'; };
        c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
        c.addEventListener('wheel', e => { e.preventDefault(); this.zoom = Math.min(1.6, Math.max(0.6, this.zoom * (e.deltaY > 0 ? 1.08 : 0.92))); this._encuadre(); }, { passive: false });
        c.style.cursor = 'grab';
    }
    destruir() { cancelAnimationFrame(this.raf); this.renderer.dispose(); }

    async mostrar({ skin, id, cat, pose = true }) {
        const token = (this._token = {});
        const [img, mod] = await Promise.all([
            new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = skin; }),
            id ? cargarModelo(id) : null,
        ]);
        const skinTex = await cargarTextura(skin);
        const usaSkin = /^(busto|gluteos)_/.test(id || '');
        const tex = usaSkin ? await cargarTextura(skin) : mod?.t ? await cargarTextura(`${BASE}texturas/${id}.png`) : null;
        if (token !== this._token) return;

        this.contenido.clear(); this.contenido.position.set(0, 0, 0);
        this.mod = mod; this.cat = cat;
        const jugador = new THREE.Group(); this.jugador = jugador;
        this.contenido.add(jugador);
        const slim = esSlim(img);
        const grupos = construir(rigJugador(slim), 64, 64, material(skinTex, { side: THREE.FrontSide }), g => jugador.add(g));
        this.grupos = grupos;
        // el jugador siempre visible por fuera
        grupos.body.traverse(o => { if (o.isMesh) o.material.side = THREE.DoubleSide; });

        this.cosm = {};
        if (mod && mod.k === 'capa' && tex) {
            const capa = construir([{ n: 'capa', pv: [0, 24, 2.5], r: [-8, 180, 0], c: [{ o: [-5, 8, 2], s: [10, 16, 1], u: [0, 0] }] }], 64, 32, material(tex), g => {
                const a = new THREE.Group(); a.position.copy(grupos.body.userData.pivot).negate(); a.add(g); g.position.copy(g.userData.pivot); grupos.body.add(a);
            });
            this.cosm = capa;
        } else if (mod?.b?.length) {
            const mat = material(tex);
            const k = mod.k;
            const anclaCat = ANCLA_CAT[cat];
            const sueltos = new THREE.Group(); // objetos que no siguen al cuerpo
            this.contenido.add(sueltos);
            const enMano = new THREE.Group();
            if (k === 'mano') {
                // Mismo agarre que el visor del launcher (model_scene.dart, item_display thirdperson_righthand)
                const arm = grupos.rightArm, bow = cat === 'arcos';
                enMano.position.set(slim ? 0.5 : 1, slim ? -10 : -10.5, -0.5);
                if (bow) {
                    enMano.rotation.set(40 * D2R, -90 * D2R, 90 * D2R, 'XYZ');
                    enMano.scale.setScalar(0.88);
                } else {
                    enMano.rotation.set(-(90 - 35) * D2R, -90 * D2R, 0, 'XYZ');
                    enMano.scale.setScalar(mod.b[0]?.n === 'baston' ? 0.409 : 0.53);
                }
                arm.add(enMano);
                if (pose) arm.userData.rot0 = new THREE.Euler((bow ? 45 : 22) * D2R, 0, 0, 'ZYX');
            }
            const anclar = (g, b) => {
                const a = alias(b.n);
                const pv = g.userData.pivot;
                let padre, offset;
                if (a && grupos[a]) { padre = grupos[a]; offset = grupos[a].userData.pivot; }
                else if (k === 'mano') { padre = enMano; offset = new THREE.Vector3(); }
                else if (k === 'mascota') { padre = sueltos; offset = new THREE.Vector3(-15, 0, 4); }
                else if (k === 'emote' || anclaCat === null) { padre = sueltos; offset = new THREE.Vector3(); }
                else {
                    const dest = anclaCat || (CABEZA.test(b.n) || CABEZA.test(id) && cat !== 'vestimenta' ? 'head' : 'body');
                    const destino = cat === 'vestimenta' && CABEZA.test(id) ? 'head' : dest;
                    padre = grupos[destino]; offset = grupos[destino].userData.pivot;
                }
                const a2 = new THREE.Group(); a2.position.copy(offset).negate(); padre.add(a2);
                g.position.copy(pv); a2.add(g);
            };
            this.cosm = construir(mod.b, mod.tw, mod.th, mat, anclar);
            // arcos en reposo: sin flecha cargada ni estela (como en el juego)
            if (cat === 'arcos') for (const n in this.cosm) if (n.startsWith('fx_') || n === 'flecha') this.cosm[n].visible = false;
            if (k === 'mascota') sueltos.position.set(0, 0, 0);
        }
        this.emote = mod?.em ? prepEmote(mod.em) : null;
        this.anim = mod?.an || null;
        this.vistaEspalda = vistaEspalda(cat, id);
        if (this.vistaEspalda && this.auto) this.yaw = Math.PI + 0.5;
        else if (this.auto) this.yaw = 0.45;
        this._encuadre(true, this.duracion() ? Array.from({ length: 9 }, (_, i) => this.duracion() * i / 8) : [0.35]);
        this.render(0.35, true);
    }

    // segundos que dura la animación del artículo (0 si no tiene)
    duracion() {
        if (this.emote) return (Number(this.emote.stopTick) || Number(this.emote.endTick) || 20) / 20;
        if (this.anim) return this.anim.l || 2;
        return 0;
    }
    // tiempo "representativo" para la miniatura
    tiempoFoto() {
        if (this.emote) return (Number(this.emote.endTick) || 20) / 20 * 0.45;
        if (this.anim) return this.anim.loop === false ? (this.anim.l || 1) : (this.anim.l || 1) * 0.4;
        return 0.4;
    }

    // caja que cubre el modelo en todos los instantes dados
    _encuadre(recalc, tiempos) {
        if (!this.grupos) return;
        if (recalc || !this.caja) {
            const r = this.mundo.rotation.y; this.mundo.rotation.y = 0;
            this.contenido.position.set(0, 0, 0);
            const box = new THREE.Box3();
            for (const t of tiempos || [this.tUltimo ?? 0.35]) {
                this.posar(t, true); this.mundo.updateMatrixWorld(true);
                this.contenido.traverseVisible(o => { if (o.isMesh) box.expandByObject(o, true); });
            }
            const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
            this.contenido.position.set(-c.x, 0, -c.z);
            this.mundo.rotation.y = r;
            this.caja = { c, s };
        }
        const { c, s } = this.caja;
        const radio = Math.max(s.y / 2, Math.hypot(s.x, s.z) / 2 / Math.max(this.camera.aspect, 0.6)) * (this.interactivo ? 1.32 : 1.12);
        const dist = radio / Math.tan(this.camera.fov * D2R / 2) * this.zoom;
        this.camera.position.set(0, c.y + s.y * 0.04, dist);
        this.camera.lookAt(0, c.y, 0);
    }

    posar(t, quieto) {
        const g = this.grupos;
        this.tUltimo = t;
        for (const n in g) { g[n].rotation.copy(g[n].userData.rot0); g[n].position.copy(g[n].userData.pos0); }
        this.jugador.position.set(0, 0, 0); this.jugador.rotation.set(0, 0, 0);
        const dur = this.duracion();
        // animaciones de una sola vez: se repiten con una pausa
        if (dur && (this.emote ? !(this.emote.isLoop === true || this.emote.isLoop === 'true') : this.anim.loop === false) && !quieto) t = t % (dur + 1.2);
        if (this.emote) aplicarEmote(this.emote, g, this.jugador, t);
        else if (!quieto) {
            g.rightArm.rotation.z += Math.sin(t * 1.1) * 0.04 + 0.04;
            g.leftArm.rotation.z -= Math.sin(t * 1.1) * 0.04 + 0.04;
            g.rightArm.rotation.x += Math.cos(t * 0.9) * 0.03;
            g.leftArm.rotation.x -= Math.cos(t * 0.9) * 0.03;
        }
        if (this.anim) {
            const todos = { ...this.cosm };
            for (const n in g) if (!todos[n]) todos[n] = g[n];
            aplicarBedrock(this.anim, todos, t);
        }
    }

    render(t, quieto) {
        if (!this.grupos) return;
        this.posar(t, quieto);
        if (this.auto && !quieto) this.yaw += 0.006;
        this.mundo.rotation.y = Math.PI + this.yaw;
        this.renderer.render(this.scene, this.camera);
    }

    // miniatura estática (para las tarjetas)
    foto(t = this.tiempoFoto(), tipo = 'image/webp', calidad = 0.9) {
        this._encuadre(true, [t]);
        this.render(t, true);
        return this.canvas.toDataURL(tipo, calidad);
    }
}
