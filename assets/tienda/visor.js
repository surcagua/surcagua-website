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
    if (!modCache.has(id)) modCache.set(id, fetch(`${BASE}modelos/${id}.json?v=20`).then(r => r.json()));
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

const caras = c => Array.isArray(c.u) ? boxUV(c.u[0], c.u[1], c.s, c.m) : faceUV(c.u);

// esquinas por cara: [arribaIzq, arribaDer, abajoIzq, abajoDer] vistas desde fuera
function corners(face, a, b) {
    const [x1, y1, z1] = a, [x2, y2, z2] = b;
    switch (face) {
        case 'north': return [[x2, y2, z1], [x1, y2, z1], [x2, y1, z1], [x1, y1, z1]];
        case 'south': return [[x1, y2, z2], [x2, y2, z2], [x1, y1, z2], [x2, y1, z2]];
        case 'east': return [[x2, y2, z2], [x2, y2, z1], [x2, y1, z2], [x2, y1, z1]];
        case 'west': return [[x1, y2, z1], [x1, y2, z2], [x1, y1, z1], [x1, y1, z2]];
        case 'up': return [[x1, y2, z1], [x2, y2, z1], [x1, y2, z2], [x2, y2, z2]];
        case 'down': return [[x1, y1, z2], [x2, y1, z2], [x1, y1, z1], [x2, y1, z1]];   // como el juego y el launcher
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
        const uvMap = c.uvm || caras(c);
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
            // un pelo hacia dentro (como el launcher): el borde exacto de la isla puede caer en el téxel de al lado
            const du = Math.sign(uv[2] - uv[0]) * 0.02, dv = Math.sign(uv[3] - uv[1]) * 0.02;
            const uvc = [[uv[0] + du, uv[1] + dv], [uv[2] - du, uv[1] + dv], [uv[0] + du, uv[3] - dv], [uv[2] - du, uv[3] - dv]];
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
    const aw = slim ? 3 : 4, y = slim ? 21.5 : 22;
    const miembro = (n, pv, o, s, u1, u2) => ({ n, p: 'body', pv, c: [{ o, s, u: u1 }, { o, s, u: u2, i: 0.25 }], dobla: true });
    return [
        { n: 'body', pv: [0, 11.2, 0] },
        miembro('torso', [0, 24, 0], [-4, 12, -2], [8, 12, 4], [16, 16], [16, 32]),
        { n: 'head', p: 'body', pv: [0, 24, 0], c: [{ o: [-4, 24, -4], s: [8, 8, 8], u: [0, 0] }, { o: [-4, 24, -4], s: [8, 8, 8], u: [32, 0], i: 0.5 }] },
        miembro('right_arm', [-5, y, 0], [-4 - aw, 12, -2], [aw, 12, 4], [40, 16], [40, 32]),
        miembro('left_arm', [5, y, 0], [4, 12, -2], [aw, 12, 4], [32, 48], [48, 48]),
        miembro('right_leg', [-1.9, 12, 0], [-3.9, 0, -2], [4, 12, 4], [0, 16], [0, 32]),
        miembro('left_leg', [1.9, 12, 0], [-0.1, 0, -2], [4, 12, 4], [16, 48], [0, 48]),
    ];
}
// Cada extremidad (y el torso) va en dos prismas que se juntan en la articulación: el de abajo cuelga del hueso `<n>_bend`
function articular(grupos, b, mat) {
    const g = grupos[b.n], pv = g.userData.pivot, c0 = b.c[0];
    const nudo = v3(-(c0.o[0] + c0.s[0] / 2), c0.o[1] + c0.s[1] / 2, 0);
    const abajo = new THREE.Group();
    abajo.position.copy(nudo).sub(pv); g.add(abajo);
    abajo.userData = { pivot: nudo, rot0: new THREE.Euler(0, 0, 0, 'ZYX'), pos0: abajo.position.clone() };
    grupos[b.n + '_bend'] = abajo;
    const mitades = [true, false].map(arriba => {
        const cubos = b.c.map(c => {
            const uvm = {};
            for (const [cara, [u0, v0, u1, v1]] of Object.entries(caras(c))) {
                const medio = (v0 + v1) / 2;
                if (cara === 'up' || cara === 'down') { if ((cara === 'up') === arriba) uvm[cara] = [u0, v0, u1, v1]; }
                else uvm[cara] = arriba ? [u0, v0, u1, medio] : [u0, medio, u1, v1];
            }
            return { ...c, uvm };
        });
        const origen = arriba ? pv : nudo;
        const geo = geometriaHueso(cubos, origen, 64, 64);
        const pos = geo.attributes.position, junta = [];
        // vértices del extremo que toca la articulación: el borde de abajo de la mitad de arriba y viceversa
        const bordes = b.c.map(c => (arriba ? c.o[1] - (c.i || 0) : c.o[1] + c.s[1] + (c.i || 0)) - origen.y);
        for (let i = 0; i < pos.count; i++) if (bordes.some(y => Math.abs(pos.getY(i) - y) < 1e-3)) junta.push(i);
        (arriba ? g : abajo).add(new THREE.Mesh(geo, mat));
        return { pos, junta, origen };
    });
    return { abajo, nudo, mitades };
}
// Corte a inglete en la articulación (model_scene.dart): doblada, no queda hueco por fuera ni se ven tapas
function doblar({ abajo, nudo, mitades }) {
    const n = v3(0, 1, 0).applyQuaternion(abajo.quaternion).add(v3(0, 1, 0)).normalize();
    const nl = n.clone().applyQuaternion(abajo.quaternion.clone().invert());
    mitades.forEach(({ pos, junta, origen }, k) => {
        const m = k ? nl : n;
        for (const i of junta) {
            const x = pos.getX(i) + origen.x, z = pos.getZ(i) + origen.z;
            pos.setY(i, nudo.y - (m.x * (x - nudo.x) + m.z * (z - nudo.z)) / Math.max(m.y, 0.2) - origen.y);
        }
        pos.needsUpdate = true;
    });
}
const ALIAS = {
    head: 'head', armorhead: 'head', helmet: 'head',
    body: 'torso', torso: 'torso', armorbody: 'torso', armorwaist: 'torso', chestplate: 'torso',
    rightarm: 'right_arm', right_arm: 'right_arm', armorrightarm: 'right_arm',
    leftarm: 'left_arm', left_arm: 'left_arm', armorleftarm: 'left_arm',
    rightleg: 'right_leg', right_leg: 'right_leg', armorrightleg: 'right_leg', armorrightboot: 'right_leg',
    leftleg: 'left_leg', left_leg: 'left_leg', armorleftleg: 'left_leg', armorleftboot: 'left_leg',
};
const alias = n => ALIAS[n.toLowerCase()];

function esSlim(img) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    return x.getImageData(54, 20, 1, 1).data[3] === 0;
}

// Con antialias el píxel del borde de una cara se colorea con la UV interpolada fuera del triángulo: toma el color de lo que
// la textura tenga al lado (costuras de puntos, sobre todo en las mascotas de bloque, con las islas pegadas). `centroid` la deja dentro.
function centroide(m) {
    const dentro = s => s.replace('varying vec2 vMapUv;', 'centroid varying vec2 vMapUv;');
    m.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader.replace('#include <uv_pars_vertex>', dentro(THREE.ShaderChunk.uv_pars_vertex));
        sh.fragmentShader = sh.fragmentShader.replace('#include <uv_pars_fragment>', dentro(THREE.ShaderChunk.uv_pars_fragment));
    };
    m.customProgramCacheKey = () => 'centroide';
    return m;
}

function material(tex, opts = {}) {
    return centroide(new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, ...opts }));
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
        if (b.c?.length && !b.dobla) {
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
// Pistas de los artículos: [t, x, y, z, suave, ...]; la misma interpolación (lineal o catmull-rom) que el mod
function muestra(f, t) {
    const ult = f.length / 5 - 1;
    let i = 0, fin = ult; while (i < fin) { const m = (i + fin) >> 1; if (f[(m + 1) * 5] < t) i = m + 1; else fin = m; }
    if (i === ult || t <= f[0]) { const k = t <= f[0] ? 0 : ult * 5; return [f[k + 1], f[k + 2], f[k + 3]]; }
    const a = i * 5, b = a + 5, k = (t - f[a]) / Math.max(f[b] - f[a], 1e-6);
    const suave = f[a + 4] || f[b + 4], p0 = i > 0 ? a - 5 : a, p3 = i + 1 < ult ? b + 5 : b;
    return [1, 2, 3].map(j => {
        const q = f[p0 + j], u = f[a + j], v = f[b + j], w = f[p3 + j];
        return suave ? 0.5 * (2 * u + (v - q) * k + (2 * q - 5 * u + 4 * v - w) * k * k + (3 * u - q - 3 * v + w) * k * k * k) : u + (v - u) * k;
    });
}
// segundos dentro de la animación: las de una sola vez se repiten tras una pausa
const instante = (an, t, quieto) => !an.l ? 0 : an.loop ? t % an.l : Math.min(quieto ? t : t % (an.l + 1.2), an.l);
// suma una animación a la pose (los huesos parten del reposo)
function sumar(an, grupos, t) {
    for (const nombre in an.b) {
        const g = grupos[nombre];
        if (!g) continue;
        const { r, p, s } = an.b[nombre];
        if (r) { const [x, y, z] = muestra(r, t); g.rotation.x -= x * D2R; g.rotation.y -= y * D2R; g.rotation.z += z * D2R; }
        if (p) { const [x, y, z] = muestra(p, t); g.position.x -= x; g.position.y += y; g.position.z += z; }
        if (s) { const [x, y, z] = muestra(s, t); g.scale.x *= x || 1e-4; g.scale.y *= y || 1e-4; g.scale.z *= z || 1e-4; }
    }
}

// ── Escena ───────────────────────────────────────────────────────────────────
const ANCLA_CAT = { sombreros: 'head', vestimenta: 'torso', auras: null, paracaidas: null };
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
        const usaSkin = /^(busto|gluteos)_|^peluche_mini_tu$/.test(id || '');
        const tex = usaSkin ? await cargarTextura(skin) : mod?.t ? await cargarTextura(`${BASE}texturas/${id}.png?v=18`) : null;
        const brillo = !usaSkin && mod?.g ? await cargarTextura(`${BASE}texturas/${id}_g.png?v=18`) : null;
        if (token !== this._token) return;
        // texturas animadas: la tira vertical, un fotograma a la vista
        this.tiras = [[tex, usaSkin ? 1 : mod?.fr?.[0] || 1], [brillo, mod?.g || 1]].filter(([x, n]) => x && n > 1);
        for (const [x, n] of this.tiras) { x.repeat.set(1, 1 / n); x.offset.set(0, (n - 1) / n); }
        // quieto, como en el launcher: reposo (o planeo, o la primera); en marcha pasan todas por turno, desde la primera
        if (this.id !== id) this.t0 = performance.now();
        this.id = id; this.anims = mod?.ans || {};
        const nombres = this.animaciones();
        this.sel = ['idle', 'planeo'].find(n => nombres.includes(n)) || nombres[0];

        this.contenido.clear(); this.contenido.position.set(0, 0, 0);
        this.mod = mod; this.cat = cat;
        const jugador = new THREE.Group(); this.jugador = jugador;
        this.contenido.add(jugador);
        const slim = esSlim(img);
        const rig = rigJugador(slim), piel = material(skinTex);
        const grupos = construir(rig, 64, 64, piel, g => jugador.add(g));
        this.grupos = grupos;
        this.nudos = rig.filter(b => b.dobla).map(b => articular(grupos, b, piel));

        this.cosm = {}; this.enMano = null;
        if (mod && mod.k === 'capa' && tex) {
            const capa = construir([{ n: 'capa', pv: [0, 24, 2.5], r: [-8, 180, 0], c: [{ o: [-5, 8, 2], s: [10, 16, 1], u: [0, 0] }] }], 64, 32, material(tex), g => {
                const a = new THREE.Group(); a.position.copy(grupos.torso.userData.pivot).negate(); a.add(g); g.position.copy(g.userData.pivot); grupos.torso.add(a);
            });
            this.cosm = capa;
        } else if (mod?.b?.length) {
            // auras que van por capas de luz: el contorno (cajas que solo se ven por dentro) y el resplandor (huesos fondo_*, con alfa)
            const soloLuz = cat === 'auras' && mod.b.some(b => b.n.startsWith('fondo_'));
            const contorno = cat === 'auras' && mod.b.some(b => b.n === 'armorBody');
            const mat = soloLuz || contorno
                ? centroide(new THREE.MeshBasicMaterial({ map: tex, transparent: soloLuz, alphaTest: contorno ? 0.5 : 0, depthWrite: contorno, side: THREE.FrontSide }))
                : material(tex);
            const k = mod.k;
            const anclaCat = ANCLA_CAT[cat];
            const sueltos = new THREE.Group(); // objetos que no siguen al cuerpo
            this.contenido.add(sueltos);
            const enMano = new THREE.Group();
            if (k === 'mano') {
                // Mismo agarre que el visor del launcher (model_scene.dart, item_display thirdperson_righthand)
                const arm = grupos.right_arm, bow = cat === 'arcos';
                enMano.position.set(slim ? 0.5 : 1, slim ? -10 : -10.5, -0.5);
                if (bow) {
                    enMano.rotation.set(40 * D2R, -90 * D2R, 90 * D2R, 'XYZ');
                    enMano.scale.setScalar(0.88);
                } else {
                    enMano.rotation.set(-(90 - 35) * D2R, -90 * D2R, 0, 'XYZ');
                    // como en el juego: nunca más pequeña que la de diamante que reemplaza (las herramientas, que la de hierro)
                    const ys = mod.b.flatMap(b => (b.c || []).flatMap(c => [c.o[1], c.o[1] + c.s[1]]));
                    const minimo = (/_(pico|hacha|pala|azada)(_|$)/.test(id) ? 15.3 : 17.4) / (Math.max(...ys) - Math.min(...ys));
                    enMano.scale.setScalar(mod.b[0]?.n === 'baston' ? 0.409 : Math.max(0.53, minimo));
                }
                arm.add(enMano);
                if (bow) this.enMano = enMano;
                if (pose) arm.userData.rot0 = new THREE.Euler((bow ? 45 : 22) * D2R, 0, 0, 'ZYX');
            }
            const anclar = (g, b) => {
                const a = k !== 'emote' && alias(b.n);   // los accesorios de un emote van sueltos: su animación ya sigue al cuerpo
                const pv = g.userData.pivot;
                let padre, offset;
                if (a && grupos[a]) { padre = grupos[a]; offset = grupos[a].userData.pivot; }
                else if (k === 'mano') { padre = enMano; offset = new THREE.Vector3(); }
                else if (k === 'mascota') { padre = sueltos; offset = new THREE.Vector3(-15, 0, 4); }
                else if (k === 'emote' || anclaCat === null) { padre = sueltos; offset = new THREE.Vector3(); }
                else {
                    const dest = anclaCat || (CABEZA.test(b.n) || CABEZA.test(id) && cat !== 'vestimenta' ? 'head' : 'torso');
                    const destino = cat === 'vestimenta' && CABEZA.test(id) ? 'head' : dest;
                    padre = grupos[destino]; offset = grupos[destino].userData.pivot;
                }
                const a2 = new THREE.Group(); a2.position.copy(offset).negate(); padre.add(a2);
                g.position.copy(pv); a2.add(g);
            };
            this.cosm = construir(mod.b, mod.tw, mod.th, mat, anclar);
            // contorno con brazos finos: el lado de fuera, 1 px más adentro (como el mod)
            if (contorno && slim) for (const n of ['armorRightArm', 'armorLeftArm']) {
                const pos = this.cosm[n]?.children.find(o => o.isMesh)?.geometry.attributes.position;
                for (let i = 0; i < (pos?.count || 0); i++) { const x = pos.getX(i); if (Math.abs(x) > 2) pos.setX(i, x - Math.sign(x)); }
            }
            // Mini-Tú: brazos de 3 px con skin fina y de 4 con la clásica
            for (const n in this.cosm) { const fino = n.endsWith('_slim'); if (fino !== slim && (fino || this.cosm[n + '_slim'])) this.cosm[n].removeFromParent(); }
            if (brillo && !soloLuz && !contorno) {
                // lo que brilla se pinta encima a plena luz con sus colores (sumado sobre la luz del visor salía blanco)
                const luz = centroide(new THREE.MeshBasicMaterial({ map: brillo, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
                for (const g of Object.values(this.cosm)) { const m = g.children.find(o => o.isMesh); if (m) g.add(new THREE.Mesh(m.geometry, luz)); }
            }
            if (k === 'mascota') sueltos.position.set(0, 0, 0);
        }
        this.vistaEspalda = vistaEspalda(cat, id);
        if (this.vistaEspalda && this.auto) this.yaw = Math.PI + 0.5;
        else if (this.auto) this.yaw = 0.45;
        this._encuadre(true, this._muestras());
        this.render(0.35, true);
    }

    // las que se muestran, en el orden en que pasan (el aura va siempre encima; la recarga es un estado del juego)
    animaciones() {
        const n = Object.keys(this.anims || {}).filter(x => x !== 'aura' && x !== 'recarga');
        const p = n.indexOf('planeo'), a = n.indexOf('abrir');
        if (p >= 0 && a > p) { n.splice(p, 1); n.splice(a, 0, 'planeo'); }   // paracaídas: se abre y luego planea
        return n;
    }
    // una tras otra y en bucle: las que se repiten, vueltas enteras durante 2,8 s o más; las de una vez, y una pausa
    _turno(t) {
        const n = this.animaciones();
        if (n.length < 2) return t;
        const dura = x => { const { l, loop } = this.anims[x], v = l || 2; return loop ? Math.ceil(2.8 / v) * v : v + 1; };
        let k = t % n.reduce((s, x) => s + dura(x), 0);
        for (const x of n) { this.sel = x; if (k < dura(x)) break; k -= dura(x); }
        return k;
    }
    // las poses que debe abarcar la cámara: 9 de cada animación, para que no se mueva al pasar de una a otra
    _muestras() {
        const n = this.animaciones();
        return (n.length ? n : [this.sel]).flatMap(x => {
            const an = this.anims[x] || this.anims.aura;
            return an ? Array.from({ length: 9 }, (_, i) => [x, (an.l || 2) * i / 8]) : [[x, 0.35]];
        });
    }

    // tiempo "representativo" para la miniatura
    tiempoFoto() {
        const an = this.anims?.[this.sel] || this.anims?.aura;
        if (this.cat === 'emotes' && an) return this._poseDeFoto(an);
        return an ? (an.l || 1) * (an.loop === false ? 1 : 0.4) : 0.4;
    }

    // la tarjeta de un emote: con sus objetos a la vista (la mayor superficie, no solo la pieza que más dura) y,
    // entre esos instantes, la pose más expresiva
    _poseDeFoto(an) {
        const area = (this.mod.b || []).map(b => [this.cosm[b.n], (b.c || []).reduce((a, { s: [x, y, z] }) => a + x * y + y * z + x * z, 0)]);
        const puntos = [];
        for (let t = 0; t < an.l; t += 0.05) {
            this.posar(t, true);
            let vista = 0, energia = 0;
            for (const [g, a] of area) { let k = a; for (let h = g; h && h !== this.contenido; h = h.parent) k *= Math.min(Math.abs(h.scale.x), 1); vista += k; }
            for (const [n, c] of Object.entries(an.b)) if (this.grupos[n]) {
                if (c.r) energia += Math.hypot(...muestra(c.r, t));
                if (c.p) energia += Math.hypot(...muestra(c.p, t)) * 4;
            }
            puntos.push({ t, vista, energia });
        }
        const min = Math.max(...puntos.map(q => q.vista)) * 0.7;
        return puntos.filter(q => q.vista >= min).reduce((a, q) => q.energia > a.energia ? q : a, { t: 0, energia: -1 }).t;
    }

    // caja que cubre el modelo en todas las tomas [animación, segundo]
    _encuadre(recalc, tomas) {
        if (!this.grupos) return;
        if (recalc || !this.caja) {
            const r = this.mundo.rotation.y; this.mundo.rotation.y = 0;
            this.contenido.position.set(0, 0, 0);
            const box = new THREE.Box3();
            const antes = this.sel;
            for (const [x, t] of tomas || [[antes, this.tUltimo ?? 0.35]]) {
                this.sel = x; this.posar(t, true); this.mundo.updateMatrixWorld(true);
                this.contenido.traverseVisible(o => { if (o.isMesh) box.expandByObject(o, true); });
            }
            this.sel = antes;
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
        for (const h of [...Object.values(g), ...Object.values(this.cosm)]) { h.rotation.copy(h.userData.rot0); h.position.copy(h.userData.pos0); h.scale.set(1, 1, 1); }
        const an = this.anims?.[this.sel], aura = this.anims?.aura;
        if (this.cat === 'emotes') {
            if (an) sumar(an, g, instante(an, t, quieto));
        } else {
            if (!quieto) {
                g.right_arm.rotation.z += Math.sin(t * 1.1) * 0.04 + 0.04;
                g.left_arm.rotation.z -= Math.sin(t * 1.1) * 0.04 + 0.04;
                g.right_arm.rotation.x += Math.cos(t * 0.9) * 0.03;
                g.left_arm.rotation.x -= Math.cos(t * 0.9) * 0.03;
            }
            // el jugador acompaña como en el visor del launcher: anda, corre o tensa el arco
            const paso = { caminar: 35, correr: 60 }[this.sel];
            if (paso && an?.l) {
                const v = Math.sin(t / an.l * 2 * Math.PI) * paso * D2R;
                g.right_arm.rotation.x -= v; g.left_arm.rotation.x += v; g.right_leg.rotation.x += v; g.left_leg.rotation.x -= v;
            }
        }
        const tensa = this.cat === 'arcos' && this.sel === 'tensar';
        if (tensa) { g.right_arm.rotation.x = 90 * D2R; g.left_arm.rotation.x = 90 * D2R; g.left_arm.rotation.z = 25 * D2R; }
        if (this.enMano) this.enMano.rotation.x = tensa ? 0 : 40 * D2R;
        if (aura) sumar(aura, this.cosm, instante(aura, quieto ? t : this.reloj ?? t, quieto));   // sigue sola entre turnos
        if (an) sumar(an, this.cosm, instante(an, t, quieto));
        this.nudos.forEach(doblar);
        // arcos: la flecha cargada solo se ve tensando; la estela y el impacto son de la flecha que vuela
        if (this.cat === 'arcos') for (const n in this.cosm) if (n.startsWith('fx_') || n === 'flecha') this.cosm[n].visible = n === 'flecha' && tensa;
    }

    render(t, quieto) {
        if (!this.grupos) return;
        const frame = quieto || !this.mod?.fr ? 0 : Math.floor(t * 20 / this.mod.fr[1]);
        const t0 = this.reloj = t;
        if (!quieto) t = this._turno(t);
        this.posar(t, quieto);
        for (const [x, n] of this.tiras || []) x.offset.y = (n - 1 - frame % n) / n;
        if (this.auto && !quieto) this.yaw += 0.36 * Math.min(t0 - (this.tGiro ?? t0), 0.1);   // por segundo, no por fotograma: en pantallas de 120 Hz giraba al doble
        this.tGiro = t0;
        this.mundo.rotation.y = Math.PI + this.yaw;
        this.renderer.render(this.scene, this.camera);
    }

    // miniatura estática (para las tarjetas)
    foto(t, tipo = 'image/webp', calidad = 0.9) {
        if (this.cat === 'alas' && this.anims.planeo) this.sel = 'planeo';   // desplegadas, como las tarjetas del launcher
        t ??= this.tiempoFoto();
        this._encuadre(true, [[this.sel, t]]);
        this.render(t, true);
        return this.canvas.toDataURL(tipo, calidad);
    }
}
