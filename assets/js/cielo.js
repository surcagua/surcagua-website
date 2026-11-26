// Cielo de Foxium: nubes de bloques, estrellas que parpadean y estrellas fugaces,
// en un lienzo fijo detrás de la página. De noche (tema oscuro) salen las tres cosas; de día, solo las nubes.
(() => {
    const lienzo = document.createElement('canvas');
    lienzo.className = 'fx-cielo';
    lienzo.setAttribute('aria-hidden', 'true');
    document.body.prepend(lienzo);
    const ctx = lienzo.getContext('2d');
    const reducir = matchMedia('(prefers-reduced-motion: reduce)');
    const entre = (a, b) => a + Math.random() * (b - a);
    const entero = (a, b) => Math.floor(entre(a, b + 1));

    let W = 0, H = 0, anchoNubes = 0;
    let nubes = [], fugaces = [], siguiente = 1.2, anterior = 0, cuadroId = 0;

    // posiciones relativas: las estrellas no se reordenan al cambiar el tamaño de la ventana
    const COLORES = ['#ffffff', '#ffffff', '#ffffff', '#d9f5b8', '#ffe7a3'];
    const estrellas = Array.from({ length: 280 }, () => {
        const azar = Math.random();
        return {
            x: Math.random(), y: Math.random(),
            lado: azar < 0.1 ? 3 : azar < 0.45 ? 2 : 1.5,
            color: COLORES[entero(0, COLORES.length - 1)],
            brillo: entre(0.55, 1), ritmo: entre(0.8, 3.2), fase: entre(0, Math.PI * 2),
            destello: Math.random() < 0.08, // se abre en cruz al brillar
        };
    });

    // ── Nubes ───────────────────────────────────────────────────────────────
    // Una nube = tramos de celdas [columna, fila, ancho]: banda central, joroba arriba y base más estrecha.
    function formaNube() {
        const n = entero(7, 12);
        const tramos = [[0, 2, n]];
        const arriba = entero(Math.ceil(n * 0.35), Math.floor(n * 0.6));
        const x = entero(1, n - arriba - 1);
        tramos.push([x, 1, arriba]);
        if (Math.random() < 0.6) tramos.push([x + entero(0, 1), 0, Math.max(2, arriba - entero(2, 3))]);
        const abajo = entero(Math.ceil(n * 0.45), Math.floor(n * 0.75));
        tramos.push([entero(1, n - abajo), 3, abajo]);
        return { n, tramos };
    }

    function pintarNube({ n, tramos }, celda, cara, sombra) {
        const fondo = Math.round(celda * 0.55); // grosor visible por debajo
        const c = document.createElement('canvas');
        c.width = n * celda;
        c.height = 4 * celda + fondo;
        const g = c.getContext('2d');
        g.fillStyle = sombra;
        for (const [x, y, a] of tramos) g.fillRect(x * celda, y * celda + fondo, a * celda, celda);
        g.fillStyle = cara;
        for (const [x, y, a] of tramos) g.fillRect(x * celda, y * celda, a * celda, celda);
        return c;
    }

    function crearNube(i, total) {
        const cerca = i % 2 === 0;
        const base = W < 700 ? 0.62 : 1;
        const celda = Math.round((cerca ? entre(17, 22) : entre(10, 14)) * base);
        const forma = formaNube();
        return {
            noche: pintarNube(forma, celda, '#d3ead0', '#6f9a78'),
            dia: pintarNube(forma, celda, '#ffffff', '#d6e4d0'),
            x: ((i + entre(0, 0.6)) / total) * (W + 200) - 150,
            y: cerca ? entre(0.07, 0.34) : entre(0.38, 0.74),
            vel: cerca ? entre(10, 15) : entre(4, 7),
            cerca,
        };
    }

    // ── Estrellas fugaces ───────────────────────────────────────────────────
    function lanzarFugaz() {
        const sentido = Math.random() < 0.5 ? 1 : -1;
        const angulo = entre(0.35, 0.7), vel = entre(620, 980);
        fugaces.push({
            x: (sentido > 0 ? entre(0, 0.65) : entre(0.35, 1)) * W,
            y: entre(0.04, 0.45) * H,
            ux: Math.cos(angulo) * sentido, uy: Math.sin(angulo),
            vel, t: 0, vida: entre(0.75, 1.15), cola: entre(130, 240),
        });
    }

    function pintarFugaz(f) {
        const fuerza = Math.max(0, Math.min(1, f.t / 0.12, (f.vida - f.t) / 0.35));
        const cx = f.x + f.ux * f.vel * f.t, cy = f.y + f.uy * f.vel * f.t;
        const pasos = 34;
        for (let i = pasos; i >= 0; i--) {
            const k = i / pasos;
            const lado = k < 0.15 ? 5 : k < 0.5 ? 4 : 3;
            ctx.globalAlpha = fuerza * (1 - k) ** 1.15;
            ctx.fillStyle = k < 0.15 ? '#ffffff' : k < 0.45 ? '#ffe7a3' : '#9bd35a';
            // ajustadas a una rejilla de 2 px: estela escalonada, como pixel art
            ctx.fillRect(Math.round((cx - f.ux * f.cola * k) / 2) * 2, Math.round((cy - f.uy * f.cola * k) / 2) * 2, lado, lado);
        }
        const halo = ctx.createRadialGradient(cx + 2, cy + 2, 0, cx + 2, cy + 2, 16);
        halo.addColorStop(0, 'rgba(255,244,200,.75)');
        halo.addColorStop(1, 'rgba(255,244,200,0)');
        ctx.globalAlpha = fuerza;
        ctx.fillStyle = halo;
        ctx.fillRect(cx - 14, cy - 14, 32, 32);
    }

    // ── Dibujo ──────────────────────────────────────────────────────────────
    function dibujar(t, dt) {
        const claro = document.body.classList.contains('light-mode');
        const animado = !reducir.matches;
        ctx.clearRect(0, 0, W, H);

        if (!claro) {
            const cuantas = Math.min(estrellas.length, Math.round(W * H / 5600));
            for (let i = 0; i < cuantas; i++) {
                const e = estrellas[i];
                const onda = animado ? 0.5 + 0.5 * Math.sin(t * e.ritmo + e.fase) : 0.6;
                const a = e.brillo * (0.12 + 0.88 * onda * onda);
                const x = Math.round(e.x * W), y = Math.round(e.y * H);
                ctx.globalAlpha = a;
                ctx.fillStyle = e.color;
                ctx.fillRect(x, y, e.lado, e.lado);
                if (e.destello && onda > 0.7) {
                    const brazo = Math.round((onda - 0.7) * 20) + 1;
                    ctx.globalAlpha = a * 0.7;
                    ctx.fillRect(x - brazo, y, brazo * 2 + e.lado, e.lado);
                    ctx.fillRect(x, y - brazo, e.lado, brazo * 2 + e.lado);
                }
            }
            if (animado) {
                siguiente -= dt;
                if (siguiente <= 0) {
                    lanzarFugaz();
                    // de vez en cuando caen dos seguidas
                    siguiente = Math.random() < 0.2 ? 0.35 : entre(2.2, 5.5);
                }
                fugaces = fugaces.filter(f => (f.t += dt) < f.vida);
                fugaces.forEach(pintarFugaz);
            }
        }

        // las nubes pierden algo de fuerza al bajar, para no competir con el contenido
        const bajada = Math.max(0.55, 1 - scrollY / (H * 1.8));
        for (const n of nubes) {
            if (animado) {
                n.x += n.vel * dt;
                if (n.x > W + 20) { n.x = -n.noche.width - entre(20, 160); n.y = n.cerca ? entre(0.07, 0.34) : entre(0.38, 0.74); }
            }
            const img = claro ? n.dia : n.noche;
            const x = Math.round(n.x), y = Math.round(n.y * H);
            // tapan las estrellas que quedan detrás
            ctx.globalCompositeOperation = 'destination-out';
            ctx.globalAlpha = 0.8;
            ctx.drawImage(img, x, y);
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = (claro ? (n.cerca ? 0.95 : 0.75) : (n.cerca ? 0.17 : 0.1)) * bajada;
            ctx.drawImage(img, x, y);
        }
        ctx.globalAlpha = 1;
    }

    function ajustar() {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        W = lienzo.clientWidth; H = lienzo.clientHeight;
        lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // en móvil la barra del navegador cambia el alto: las nubes solo se rehacen si cambia el ancho
        if (W !== anchoNubes) {
            anchoNubes = W;
            const total = Math.max(4, Math.min(10, Math.round(W / 180)));
            nubes = Array.from({ length: total }, (_, i) => crearNube(i, total)).sort((a, b) => a.cerca - b.cerca);
        }
        dibujar(anterior, 0);
    }

    function cuadro(ms) {
        cuadroId = requestAnimationFrame(cuadro);
        const t = ms / 1000;
        // sin fugaces en pantalla basta con 30 cuadros por segundo
        if (!fugaces.length && t - anterior < 0.031) return;
        const dt = Math.min(0.05, t - anterior);
        anterior = t;
        dibujar(t, dt);
    }

    function arrancar() {
        cancelAnimationFrame(cuadroId);
        fugaces = [];
        if (reducir.matches) dibujar(0, 0);
        else cuadroId = requestAnimationFrame(cuadro);
    }

    ajustar();
    addEventListener('resize', ajustar);
    reducir.addEventListener('change', arrancar);
    // con animaciones reducidas no hay bucle: se redibuja al cambiar de tema
    new MutationObserver(() => { if (reducir.matches) dibujar(0, 0); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    arrancar();
})();
