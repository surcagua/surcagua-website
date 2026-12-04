// ─── BASE PATH (set via data-base attribute on <script> tag) ──
const BASE = (document.currentScript && document.currentScript.getAttribute('data-base')) || '';

// Numbered screenshots: <dir>/1.jpg … <dir>/<count>.jpg
const shots = (dir, count) => Array.from({ length: count }, (_, i) => `${BASE}${dir}/${i + 1}.jpg`);

// ─── DESKTOP CAROUSEL STATE (modal) ──────────────────────
let _deskCurrent = 0;
let _deskTotal   = 0;
let _deskTimer   = null;

// ─── HERO DESKTOP CAROUSEL STATE ─────────────────────────
let _heroDeskCurrent = 0;
let _heroDeskTotal   = 7;
let _heroDeskTimer   = null;

// ─── ICON SVGs ────────────────────────────────────────
const CHEVRON_LEFT  = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`;
const CHEVRON_RIGHT = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;
const STAR_SVG      = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" style="display:inline;vertical-align:middle;margin-right:3px;margin-top:-2px"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;

// ─── APP DATA ─────────────────────────────────────────
const apps = [
    {
        id: 'budgely',
        available: false,
        name: 'Budgely',
        category: 'Finanzas Personales',
        logo: BASE + 'assets/budgely/budgely.png',
        iconBg: 'linear-gradient(135deg, #14b8a6, #0d9488)',
        screenshots: [
            BASE + 'assets/budgely/capturas/0x0ss.png',
            BASE + 'assets/budgely/capturas/1x0ss.png',
            BASE + 'assets/budgely/capturas/2x0ss.png',
            BASE + 'assets/budgely/capturas/3x0ss.png'
        ],
        rating: 0.00, downloads: '∞+', version: '1.0.0', size: '∞ MB',
        platforms: ['iOS'],
        shortDesc: 'Control de presupuesto personal con análisis diario, mensual y anual mediante gráficos intuitivos.',
        description: 'Budgely es tu asistente financiero personal que te ayuda a tomar control de tus gastos e ingresos. Registra transacciones de forma rápida, establece presupuestos personalizados por categoría, y visualiza tu salud financiera con gráficos de barras y circulares.',
        features: [
            'Registro rápido de ingresos y gastos',
            'Presupuestos personalizados por categoría',
            'Gráficos circulares y de barras interactivos',
            'Análisis diario, mensual y anual',
            'Categorías personalizables y etiquetas',
            'Dashboard con resumen financiero'
        ],
        techInfo: 'Desarrollada con Flutter. Compatible con iOS 13+. Todos los datos se almacenan localmente en tu dispositivo para máxima privacidad.'
    },
    {
        id: 'silentvault',
        available: false,
        name: 'SilentVault',
        category: 'Privacidad y Seguridad',
        logo: BASE + 'assets/silentvault/silentvault.png',
        iconBg: 'linear-gradient(135deg, #6366f1, #4f46e5)',
        screenshots: [],
        rating: 0.00, downloads: '∞', version: '1.0.0', size: '∞ MB',
        platforms: ['iOS'],
        shortDesc: 'Bóveda privada para ocultar y proteger fotos y videos almacenados localmente.',
        description: 'SilentVault es la solución definitiva para mantener tus fotos y videos privados completamente seguros. Almacenamiento 100% local, tus archivos multimedia nunca salen de tu dispositivo.',
        features: [
            'Almacenamiento 100% local sin nube',
            'Protección con PIN, patrón, huella o Face ID',
            'Importación masiva de fotos y videos',
            'Álbumes organizados por carpetas',
            'Reproductor de video integrado',
            'Papelera de reciclaje con recuperación'
        ],
        techInfo: 'Desarrollada con Flutter nativo para iOS. Compatible con iOS 13+. Sin acceso a internet requerido, funcionamiento 100% offline.'
    },
    {
        id: 'soundforia',
        available: true,
        storeUrl: 'https://apps.apple.com/hn/app/soundforia/id6761750547',
        name: 'Soundforia',
        category: 'Música y Creatividad',
        logo: BASE + 'assets/soundforia/logo.png',
        iconBg: 'linear-gradient(135deg, #ec4899, #db2777)',
        screenshots: shots('assets/soundforia/capturas', 10),
        rating: 5.0, version: '1.0.14', size: '89.7 MB', ageRating: '4+',
        developer: 'Jean Carlo Emi Flores Cerrato',
        releaseDate: 'Mayo 2026',
        compatibility: 'iPhone · iPad · Mac (M1+) · Apple Vision · Apple Watch',
        minOS: 'iOS 15.5+',
        platforms: ['iOS'],
        desktopScreenshots: [
            BASE + 'assets/soundforia/escritorio/1.png',
            BASE + 'assets/soundforia/escritorio/2.png',
            BASE + 'assets/soundforia/escritorio/3.png',
            BASE + 'assets/soundforia/escritorio/4.png',
            BASE + 'assets/soundforia/escritorio/5.png',
            BASE + 'assets/soundforia/escritorio/6.png',
            BASE + 'assets/soundforia/escritorio/7.png',
            BASE + 'assets/soundforia/escritorio/8.png',
            BASE + 'assets/soundforia/escritorio/9.png',
        ],
        desktopDescriptions: [
            'Panel de canciones con proyección en vivo — muestra letras y versos con fondos artísticos en tu pantalla o proyector',
            'Anima cada verso en tiempo real — la vista de apoyo muestra la diapositiva actual mientras controlas el servicio',
            'Módulo de Biblia integrado — proyecta versículos del Antiguo y Nuevo Testamento con fondos visuales impactantes',
            'Biblioteca de fondos en loop — elige entre paisajes cinematográficos y escenas para enriquecer cada momento del servicio',
            'Arma el escenario del servicio — bienvenida, lectura bíblica, canciones y anuncios en una sola línea de tiempo',
            'Pantalla de bienvenida — recibe a tu congregación con fondos cinematográficos antes de comenzar el servicio',
            'Versículos en pantalla completa — así ve tu congregación cada lectura bíblica en el proyector',
            'Monitor de apoyo para el escenario — el equipo ve el nombre de la canción y la hora sin distraerse con la letra completa',
            'Elige entre más de diez animaciones de texto — desvanecer, deslizar, zoom, rotar y más para cada diapositiva',
        ],
        inAppPurchases: [
            'Plan Estándar — $4.99 / mes',
            'Plan Estándar Anual — $49.99 / año',
            'Plan Premium — $9.99 / mes',
            'Plan Premium Anual — $109.99 / año'
        ],
        shortDesc: 'Suite completa para compositores y bandas: crea canciones con acordes, letras y metrónomo profesional.',
        description: 'Soundforia transforma la manera en que los músicos practican y organizan su música. Diseñada para músicos, bandas y grupos que necesitan gestionar su repertorio, Soundforia permite crear listas de canciones, agregar letras y acordes, y practicar con un metrónomo integrado. Con la colaboración en equipo, puedes compartir tu repertorio con hasta 5 miembros de forma gratuita.',
        features: [
            'Editor de letras con posicionamiento de acordes',
            'Biblioteca de acordes de guitarra y piano',
            'Metrónomo profesional con subdivisiones',
            'Transposición automática de tonalidades',
            'Organización por setlists y categorías',
            'Compartir repertorio con la banda (hasta 5 miembros gratis)',
            'Modo presentación pantalla completa',
            'Chat de equipo con notificaciones',
            'Metrónomo en Apple Watch',
            'Tu ensayo en la Dynamic Island y la pantalla de bloqueo del iPhone'
        ],
        techInfo: 'Desarrollada con Flutter. Compatible con iOS 15.5+, iPadOS 15.5+, macOS 12.4+ (chip M1), visionOS 1.0+ y watchOS 10+. Requiere conexión a internet para sincronización en la nube.'
    },
    {
        id: 'lovelyn',
        available: true,
        storeUrl: 'https://apps.apple.com/hn/app/lovelyn/id6756596999',
        name: 'Lovelyn',
        category: 'Relaciones y Parejas',
        logo: BASE + 'assets/lovelyn/lovelyn.png',
        iconBg: 'linear-gradient(135deg, #f43f5e, #e11d48)',
        screenshots: shots('assets/lovelyn/capturas', 9),
        rating: 5.0, version: '1.0.8', size: '156.5 MB', ageRating: '13+',
        developer: 'Jean Carlo Emi Flores Cerrato',
        releaseDate: 'Agosto 2026',
        compatibility: 'iPhone · iPad · Mac (M1+) · Apple Vision · Apple Watch',
        minOS: 'iOS 16.0+',
        platforms: ['iOS'],
        inAppPurchases: [
            'Plan Mensual Premium — $4.99 / mes',
            'Plan Trimestral Premium — $14.99 / trimestre',
            'Plan Anual Premium — $49.99 / año'
        ],
        shortDesc: 'La app definitiva para parejas: chat privado, álbum compartido, aniversario, mapas, juegos y más.',
        description: 'Lovelyn es el espacio digital perfecto para fortalecer tu relación. Comparte momentos especiales en tu álbum privado, mantén conversaciones íntimas en el chat cifrado y más.',
        features: [
            'Chat privado',
            'Álbum de fotos compartido',
            'Contador de aniversario y días juntos',
            'Mapa de recuerdos con lugares especiales',
            'Calendario compartido de eventos',
            'Notas y listas compartidas',
            'Mini-juegos para parejas',
            'Línea de tiempo de la relación',
            'Recordatorios de fechas especiales',
            'Tema personalizable con fotos de pareja',
            'Pregunta del Día para responder en pareja',
            'En tu Apple Watch, la Dynamic Island y la pantalla de bloqueo'
        ],
        techInfo: 'Desarrollada con Flutter y Firebase. Compatible con iOS 16+. Sincronización en tiempo real entre dispositivos con encriptación de datos.'
    },
    {
        id: 'foxium-app',
        available: true,
        storeUrl: 'https://apps.apple.com/us/app/foxium-tienda-y-mapa/id6826108556',
        name: 'Foxium: Tienda y Mapa',
        category: 'Entretenimiento',
        logo: BASE + 'assets/foxium-app/logo.jpg',
        iconBg: 'linear-gradient(135deg, #fb923c, #f59e0b)',
        screenshots: shots('assets/foxium-app/capturas', 9),
        rating: 0, version: '1.0', size: '70.6 MB', ageRating: '4+',
        developer: 'Jean Carlo Emi Flores Cerrato',
        releaseDate: 'Noviembre 2026',
        compatibility: 'iPhone · iPad',
        minOS: 'iOS 15.0+',
        platforms: ['iOS'],
        inAppPurchases: [
            'Puñado de FoxCoins — $1.99',
            'Bolsita de FoxCoins — $4.99',
            'Pack Inicio — $4.99',
            'Cofre de FoxCoins — $9.99',
            'Verificado StarFox — $9.99',
            'Baúl de FoxCoins — $19.99',
            'Tesoro de FoxCoins — $49.99',
            'Leyenda — $99.99'
        ],
        shortDesc: 'La app de la comunidad Foxium: cosméticos en 3D, pase de batalla, mapa en vivo y amigos desde tu iPhone.',
        description: 'La app para los jugadores del servidor: compra cosméticos, mira tu mundo en el mapa en vivo, sube en el pase de batalla y conecta con tus amigos desde tu iPhone. No es un producto oficial de Minecraft; no está aprobada ni asociada con Mojang ni con Microsoft.',
        features: [
            'Tienda con más de 100 cosméticos vistos en 3D',
            'Ofertas del día, combos, lista de deseos y regalos',
            'Racha diaria y recarga de FoxCoins',
            'Mapa en vivo de tu mundo',
            'Pase de batalla con recompensas gratuitas y premium',
            'Amigos, muro y comentarios, con reporte y bloqueo'
        ],
        techInfo: 'Inicio de sesión con tu cuenta de Minecraft a través de Microsoft. Puedes borrar tu cuenta desde tu Perfil. Las FoxCoins solo se usan dentro del servidor.'
    },

    // ── Escritorio ──
    {
        id: 'notchmate',
        type: 'desktop',
        available: true,
        name: 'NotchMate',
        category: 'Productividad',
        logo: BASE + 'assets/notchmate/logo.png',
        iconBg: 'linear-gradient(135deg, #fd9a8a, #f56f89)',
        screenshots: shots('assets/notchmate/capturas', 4),
        downloadUrl: 'https://www.dropbox.com/scl/fi/asoviz9uzigqj35tc8r73/NotchMate-1.0.dmg?rlkey=znmixibmwv12cle9mmlmgp48t&st=s52dxixc&dl=1',
        status: 'Descarga directa',
        version: '1.0', size: '1.6 MB',
        developer: 'Jean Carlo Emi Flores Cerrato',
        releaseDate: 'Diciembre 2026',
        compatibility: 'Mac con Apple Silicon o Intel',
        minOS: 'macOS 14+',
        platforms: ['macOS'],
        shortDesc: 'Convierte el notch de tu Mac en un centro de control: música, reuniones, archivos y espejo.',
        description: 'NotchMate pone a mano, en el notch de tu Mac, lo que usas todo el día. Pasa el cursor y controla tu música, revisa tu agenda, únete a tu próxima videollamada, guarda archivos para AirDrop o revisa tu imagen en el espejo. Sin cuentas, anuncios ni analítica.',
        features: [
            'Controla Spotify y Apple Music desde el notch',
            'Calendario con botón para unirte a Zoom, Meet, Teams, Webex y FaceTime',
            'Aviso 5 minutos antes de tus videollamadas',
            'Bandeja de archivos con envío por AirDrop',
            'Espejo con la cámara antes de una llamada',
            'Batería, Liquid Glass y varias pantallas',
            'Español e inglés'
        ],
        techInfo: 'App nativa en Swift. Los controles de música necesitan la app de escritorio de Spotify o Apple Music. Liquid Glass requiere macOS 26 o posterior. NotchMate no está afiliada a Spotify ni a Apple.'
    },
    {
        id: 'soundforia-proyector',
        type: 'desktop',
        available: true,
        name: 'Soundforia Proyector',
        category: 'Música y Creatividad',
        logo: BASE + 'assets/soundforia/logo.png',
        iconBg: 'linear-gradient(135deg, #ec4899, #db2777)',
        pageUrl: 'soundforia/index.html#proyector',
        status: 'Versión 1.0.3',
        platforms: ['Windows', 'macOS'],
        shortDesc: 'Proyecta letras, acordes y versículos en vivo durante tu servicio, desde tu computadora.'
    },
    {
        id: 'foxium-launcher',
        type: 'desktop',
        available: true,
        name: 'Foxium Launcher',
        category: 'Juegos',
        logo: BASE + 'assets/foxium-app/logo.jpg',
        iconBg: 'linear-gradient(135deg, #fb923c, #f59e0b)',
        pageUrl: 'foxium/index.html',
        status: 'Próximamente',
        platforms: ['Windows', 'macOS'],
        shortDesc: 'El launcher de Minecraft que instala, actualiza y lanza el juego por ti, con mods, shaders y mapas.'
    }
];

// ─── DESKTOP CAROUSEL ─────────────────────────────────
function renderDesktopSection(app) {
    const slides = app.desktopScreenshots.map((src, i) => `
        <div class="desk-slide${i === 0 ? ' active' : ''}" data-desc="${(app.desktopDescriptions[i] || '').replace(/"/g, '&quot;')}">
            <img src="${src}" alt="Soundforia escritorio ${i + 1}" loading="lazy" draggable="false">
        </div>`).join('');

    const dots = app.desktopScreenshots.map((_, i) =>
        `<button class="desk-dot${i === 0 ? ' active' : ''}" onclick="goDesktopSlide(${i})" aria-label="Vista ${i + 1}"></button>`
    ).join('');

    return `
    <div class="desktop-dl-block">
        <div class="desktop-dl-eyebrow">Proyector para Escritorio</div>
        <h3 class="desktop-dl-title">Descarga Proyector<br>para Windows</h3>

        <div class="desk-carousel" id="deskCarousel">
            ${slides}
            <button class="desk-nav-btn desk-nav-prev" onclick="navDesktop(-1)" aria-label="Anterior">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <button class="desk-nav-btn desk-nav-next" onclick="navDesktop(1)" aria-label="Siguiente">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
            <div class="desk-slide-counter" id="deskCounter">1 / ${app.desktopScreenshots.length}</div>
        </div>

        <p class="desk-carousel-desc" id="deskDesc">${app.desktopDescriptions[0] || ''}</p>
        <div class="desk-dots" id="deskDots" role="tablist" aria-label="Capturas de pantalla">${dots}</div>

        <a href="${BASE}assets/soundforia/app/Soundforia-Setup-1.0.0.exe"
           download="Soundforia-Setup-1.0.0.exe"
           class="btn-win-dl">
            <span class="win-shimmer"></span>
            <span class="win-icon">
                <svg width="22" height="22" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1h9.5v9.5H1z" fill="#f35325"/>
                    <path d="M11.5 1H22v9.5H11.5z" fill="#81bc06"/>
                    <path d="M1 11.5h9.5V22H1z" fill="#05a6f0"/>
                    <path d="M11.5 11.5H22V22H11.5z" fill="#ffba08"/>
                </svg>
            </span>
            <span class="win-label">Descargar para Windows</span>
            <span class="win-dl-arrow">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><polyline points="5 12 12 19 19 12"/></svg>
            </span>
        </a>
        <p class="desk-dl-meta">Soundforia 1.0.0 &nbsp;·&nbsp; Windows 10 / 11 &nbsp;·&nbsp; 64-bit</p>

        <a href="${BASE}assets/soundforia/app/Soundforia-Setup-1.0.0.dmg"
           download="Soundforia-Setup-1.0.0.dmg"
           class="btn-mac-dl">
            <span class="mac-shimmer"></span>
            <span class="mac-icon">
                <svg width="20" height="20" viewBox="0 0 814 1000" fill="#ffffff" xmlns="http://www.w3.org/2000/svg">
                    <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/>
                </svg>
            </span>
            <span class="mac-label">Descargar para Mac</span>
            <span class="mac-dl-arrow">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><polyline points="5 12 12 19 19 12"/></svg>
            </span>
        </a>
        <p class="desk-dl-meta">Soundforia 1.0.0 &nbsp;·&nbsp; macOS 11+ &nbsp;·&nbsp; Apple Silicon (M1+)</p>
    </div>`;
}

function initDesktopCarousel(total) {
    _deskCurrent = 0;
    _deskTotal   = total;
    clearInterval(_deskTimer);
    if (total > 1) {
        _deskTimer = setInterval(() => goDesktopSlide((_deskCurrent + 1) % _deskTotal), 4400);
    }
    const carousel = document.getElementById('deskCarousel');
    if (carousel) _setupDeskTouch(carousel);
}

function goDesktopSlide(index) {
    const slides  = Array.from(document.querySelectorAll('.desk-slide'));
    const dots    = Array.from(document.querySelectorAll('.desk-dot'));
    const descEl  = document.getElementById('deskDesc');
    const counter = document.getElementById('deskCounter');
    if (!slides.length || index === _deskCurrent) return;

    const cur = slides[_deskCurrent];
    const nxt = slides[index];

    // Exit current slide
    cur.style.transition = 'opacity 0.42s ease, transform 0.42s cubic-bezier(0.16,1,0.3,1)';
    cur.style.opacity    = '0';
    cur.style.transform  = 'translateX(-22px) scale(0.98)';
    cur.classList.remove('active');
    setTimeout(() => { cur.style.transition = ''; cur.style.transform = ''; cur.style.opacity = ''; }, 460);

    // Stage new slide off-screen right
    nxt.style.transition = 'none';
    nxt.style.transform  = 'translateX(22px) scale(0.98)';
    nxt.style.opacity    = '0';

    // Animate new slide in
    requestAnimationFrame(() => requestAnimationFrame(() => {
        nxt.style.transition = 'opacity 0.42s ease, transform 0.42s cubic-bezier(0.16,1,0.3,1)';
        nxt.style.opacity    = '1';
        nxt.style.transform  = 'translateX(0) scale(1)';
        nxt.classList.add('active');
        setTimeout(() => { nxt.style.transition = ''; nxt.style.transform = ''; nxt.style.opacity = ''; }, 460);
    }));

    _deskCurrent = index;

    // Update dots
    dots.forEach((d, i) => d.classList.toggle('active', i === index));

    // Update counter
    if (counter) counter.textContent = `${index + 1} / ${_deskTotal}`;

    // Fade description
    if (descEl) {
        descEl.style.opacity = '0';
        setTimeout(() => {
            const s = document.querySelector('.desk-slide.active');
            descEl.textContent = s ? (s.dataset.desc || '') : '';
            descEl.style.opacity = '1';
        }, 190);
    }

    // Reset auto-advance
    clearInterval(_deskTimer);
    _deskTimer = setInterval(() => goDesktopSlide((_deskCurrent + 1) % _deskTotal), 4400);
}

function navDesktop(dir) {
    goDesktopSlide((_deskCurrent + dir + _deskTotal) % _deskTotal);
}

function _setupDeskTouch(el) {
    let sx = 0, sy = 0;
    el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 36) navDesktop(dx < 0 ? 1 : -1);
    }, { passive: true });
    // Mouse drag
    let mx = 0, dragging = false;
    el.addEventListener('mousedown', e => { mx = e.clientX; dragging = true; });
    el.addEventListener('mouseup',   e => {
        if (!dragging) return; dragging = false;
        const dx = e.clientX - mx;
        if (Math.abs(dx) > 36) navDesktop(dx < 0 ? 1 : -1);
    });
    el.addEventListener('mouseleave', () => { dragging = false; });
}

// ─── HERO DESKTOP CAROUSEL ────────────────────────────
function initHeroDesktop() {
    const c = document.getElementById('heroDesktopCarousel');
    if (!c) return;
    const heroImgs = [...c.querySelectorAll('.desk-slide img')].map(img => img.src);

    _heroDeskTotal   = heroImgs.length;
    _heroDeskCurrent = 0;
    clearInterval(_heroDeskTimer);
    _heroDeskTimer = setInterval(() => goHeroDesktopSlide((_heroDeskCurrent + 1) % _heroDeskTotal), 4400);

    let sx = 0, sy = 0, mx = 0, dragging = false, _dragged = false;

    c.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    c.addEventListener('touchend',   e => {
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 36) navHeroDesk(dx < 0 ? 1 : -1);
    }, { passive: true });

    c.addEventListener('mousedown',  e => { mx = e.clientX; dragging = true; _dragged = false; });
    c.addEventListener('mousemove',  e => { if (dragging && Math.abs(e.clientX - mx) > 6) _dragged = true; });
    c.addEventListener('mouseup',    e => {
        if (!dragging) return; dragging = false;
        const dx = e.clientX - mx;
        if (Math.abs(dx) > 36) { navHeroDesk(dx < 0 ? 1 : -1); _dragged = true; }
    });
    c.addEventListener('mouseleave', () => { dragging = false; });

    c.addEventListener('click', e => {
        if (_dragged || e.target.closest('.desk-nav-btn')) { _dragged = false; return; }
        _dragged = false;
        window.currentAppScreenshots = heroImgs;
        window.currentAppName        = c.dataset.name;
        openLightbox(_heroDeskCurrent);
    });
}

function goHeroDesktopSlide(index) {
    const slides  = Array.from(document.querySelectorAll('#heroDesktopCarousel .desk-slide'));
    const dots    = Array.from(document.querySelectorAll('#heroDesktopDots .desk-dot'));
    const descEl  = document.getElementById('heroDesktopDesc');
    const counter = document.getElementById('heroDesktopCounter');
    if (!slides.length || index === _heroDeskCurrent) return;

    const cur = slides[_heroDeskCurrent];
    const nxt = slides[index];

    cur.style.transition = 'opacity 0.42s ease, transform 0.42s cubic-bezier(0.16,1,0.3,1)';
    cur.style.opacity    = '0';
    cur.style.transform  = 'translateX(-22px) scale(0.98)';
    cur.classList.remove('active');
    setTimeout(() => { cur.style.transition = ''; cur.style.transform = ''; cur.style.opacity = ''; }, 460);

    nxt.style.transition = 'none';
    nxt.style.transform  = 'translateX(22px) scale(0.98)';
    nxt.style.opacity    = '0';
    requestAnimationFrame(() => requestAnimationFrame(() => {
        nxt.style.transition = 'opacity 0.42s ease, transform 0.42s cubic-bezier(0.16,1,0.3,1)';
        nxt.style.opacity    = '1';
        nxt.style.transform  = 'translateX(0) scale(1)';
        nxt.classList.add('active');
        setTimeout(() => { nxt.style.transition = ''; nxt.style.transform = ''; nxt.style.opacity = ''; }, 460);
    }));

    _heroDeskCurrent = index;
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
    if (counter) counter.textContent = `${index + 1} / ${_heroDeskTotal}`;

    if (descEl) {
        descEl.style.opacity = '0';
        setTimeout(() => {
            descEl.textContent = nxt.dataset.desc || '';
            descEl.style.opacity = '1';
        }, 190);
    }

    clearInterval(_heroDeskTimer);
    _heroDeskTimer = setInterval(() => goHeroDesktopSlide((_heroDeskCurrent + 1) % _heroDeskTotal), 4400);
}

function navHeroDesk(dir) {
    goHeroDesktopSlide((_heroDeskCurrent + dir + _heroDeskTotal) % _heroDeskTotal);
}

// ─── RESEÑAS DE APP STORE ──────────────────────────────
// Trae reseñas reales desde /api/reviews (feed de Apple, cacheado en el
// servidor) y las renderiza tanto en el modal de cada app como en la
// sección agregada de la home. Todo el texto viene de terceros (usuarios
// de App Store), así que se escapa siempre antes de insertarlo como HTML.
const REVIEWS_TTL_MS = 30 * 60 * 1000; // 30 min — igual al caché del backend
const _reviewsMemCache = new Map();
const STAR_FULL_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
const STAR_LINE_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;

function escHTML(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function appleIdFromStoreUrl(storeUrl) {
    const m = /\/id(\d+)/.exec(storeUrl || '');
    return m ? m[1] : null;
}

function starsSVG(rating) {
    const r = Math.max(0, Math.min(5, Math.round(rating)));
    let out = '';
    for (let i = 0; i < 5; i++) out += i < r ? STAR_FULL_SVG : STAR_LINE_SVG;
    return out;
}

function relativeDate(iso) {
    const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
    if (!isFinite(days) || days < 0) return '';
    if (days === 0) return 'Hoy';
    if (days === 1) return 'Ayer';
    if (days < 30)  return `Hace ${days} días`;
    const months = Math.floor(days / 30);
    if (months < 12) return `Hace ${months} ${months === 1 ? 'mes' : 'meses'}`;
    const years = Math.floor(months / 12);
    return `Hace ${years} ${years === 1 ? 'año' : 'años'}`;
}

function readReviewsCache(appleId) {
    const mem = _reviewsMemCache.get(appleId);
    if (mem && Date.now() - mem.ts < REVIEWS_TTL_MS) return mem.data;
    try {
        const raw = sessionStorage.getItem(`reviews_${appleId}`);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.ts >= REVIEWS_TTL_MS) return null;
        _reviewsMemCache.set(appleId, parsed);
        return parsed.data;
    } catch (_) { return null; }
}

function writeReviewsCache(appleId, data) {
    const entry = { ts: Date.now(), data };
    _reviewsMemCache.set(appleId, entry);
    try { sessionStorage.setItem(`reviews_${appleId}`, JSON.stringify(entry)); } catch (_) {}
}

/** Trae reseñas reales de App Store para una app (cache de sesión → API propia → []). */
async function fetchAppReviews(app) {
    const appleId = appleIdFromStoreUrl(app.storeUrl);
    if (!appleId) return [];

    const cached = readReviewsCache(appleId);
    if (cached) return cached;

    try {
        const res = await fetch(`/api/reviews?id=${appleId}`, { signal: AbortSignal.timeout(9000) });
        if (!res.ok) return [];
        const json = await res.json();
        const reviews = Array.isArray(json.reviews) ? json.reviews : [];
        writeReviewsCache(appleId, reviews);
        return reviews;
    } catch (_) {
        return [];
    }
}

function renderReviewCard(review) {
    return `
        <article class="review-card">
            <div class="review-card-top">
                <div class="review-avatar" aria-hidden="true">${escHTML((review.author || '?').trim().charAt(0).toUpperCase())}</div>
                <div class="review-meta">
                    <span class="review-author">${escHTML(review.author)}</span>
                    <div class="review-stars" aria-label="${review.rating} de 5 estrellas">${starsSVG(review.rating)}</div>
                </div>
                <span class="review-date">${escHTML(relativeDate(review.updated))}</span>
            </div>
            ${review.title ? `<h4 class="review-title">${escHTML(review.title)}</h4>` : ''}
            <p class="review-body">${escHTML(review.content)}</p>
            ${review.version ? `<span class="review-version">v${escHTML(review.version)}</span>` : ''}
        </article>`;
}

/** Rellena la sección de reseñas dentro del modal de una app. */
function renderModalReviews(app) {
    const el = document.getElementById('modalReviews');
    if (!el) return;

    const appleId = appleIdFromStoreUrl(app.storeUrl);
    if (!appleId) { el.innerHTML = ''; return; }

    el.innerHTML = `
        <h3>Reseñas de usuarios</h3>
        <div class="reviews-loading">
            <span class="reviews-spinner"></span> Cargando reseñas de App Store…
        </div>`;

    fetchAppReviews(app).then(reviews => {
        if (window._activeModalAppId !== app.id) return; // el usuario ya cambió de app
        if (!reviews.length) {
            el.innerHTML = `
                <h3>Reseñas de usuarios</h3>
                <div class="reviews-empty">
                    <p>Aún no hay reseñas con comentarios en App Store.</p>
                    <a href="${app.storeUrl}?action=write-review" target="_blank" rel="noopener noreferrer" class="reviews-empty-cta">Sé el primero en escribir una →</a>
                </div>`;
            return;
        }
        el.innerHTML = `
            <h3>Reseñas de usuarios</h3>
            <div class="reviews-container">${reviews.map(renderReviewCard).join('')}</div>
            <a href="${app.storeUrl}" target="_blank" rel="noopener noreferrer" class="reviews-view-all">Ver todas las reseñas en App Store →</a>`;
    });
}

/** Sección agregada de reseñas destacadas de todas las apps, para la home. */
async function initHomeReviews() {
    const section = document.getElementById('homeReviews');
    const track   = document.getElementById('homeReviewsTrack');
    if (!section || !track) return;

    const candidates = apps.filter(a => a.available && a.storeUrl);
    const perApp = await Promise.all(candidates.map(async app => {
        const reviews = await fetchAppReviews(app);
        return reviews.map(r => ({ ...r, app }));
    }));

    const best = perApp.flat()
        .filter(r => r.rating >= 4 && r.content)
        .sort((a, b) => (b.rating - a.rating) || (b.content.length - a.content.length))
        .slice(0, 8);

    // Sin reseñas con texto todavía: el track se queda vacío y la sección
    // se oculta sola vía CSS (.reviews-home:has(#homeReviewsTrack:empty)).
    if (!best.length) return;

    track.innerHTML = best.map(r => `
        <a class="review-home-card" href="${r.app.storeUrl}" target="_blank" rel="noopener noreferrer">
            <div class="review-card-top">
                <div class="review-avatar" aria-hidden="true">${escHTML((r.author || '?').trim().charAt(0).toUpperCase())}</div>
                <div class="review-meta">
                    <span class="review-author">${escHTML(r.author)}</span>
                    <div class="review-stars" aria-label="${r.rating} de 5 estrellas">${starsSVG(r.rating)}</div>
                </div>
            </div>
            ${r.title ? `<h4 class="review-title">${escHTML(r.title)}</h4>` : ''}
            <p class="review-body">${escHTML(r.content)}</p>
            <div class="review-home-app">
                <img src="${r.app.logo}" alt="" class="review-home-app-icon">
                <span>${escHTML(r.app.name)}</span>
            </div>
        </a>`).join('');
}

// ─── RENDER CARD ──────────────────────────────────────
function renderAppCard(app) {
    const badges = app.platforms.map(p =>
        `<span class="platform-badge ${p === 'Android' ? 'android' : ''}">${p}</span>`
    ).join('');
    const ratingDisplay = app.status ? app.status
        : app.rating > 0 ? `${STAR_SVG}${app.rating.toFixed(1)}` : `${STAR_SVG}Nuevo`;
    const tag = app.pageUrl ? 'a' : 'div';
    const clickAttr = app.pageUrl ? `href="${BASE}${app.pageUrl}"`
        : app.available ? `onclick="openModal('${app.id}')"` : '';
    const cardClass = app.available ? 'app-card' : 'app-card coming-soon';
    const soonOverlay = !app.available
        ? `<div class="app-card-soon"><span class="app-card-soon-label">Próximamente</span></div>`
        : '';
    return `
        <${tag} class="${cardClass}" ${clickAttr}>
            ${soonOverlay}
            <div class="app-card-header">
                <div class="app-icon" style="background:${app.iconBg};">
                    <img src="${app.logo}" alt="${app.name}" style="width:100%;height:100%;border-radius:16px;object-fit:cover;">
                </div>
                <div class="app-card-info">
                    <h3>${app.name}</h3>
                    <span class="app-category">${app.category}</span>
                </div>
            </div>
            <div class="app-card-body"><p>${app.shortDesc}</p></div>
            <div class="app-card-footer">
                <div class="app-rating">${ratingDisplay}</div>
                <div class="app-platform">${badges}</div>
            </div>
        </${tag}>`;
}

// ─── INIT APPS ────────────────────────────────────────
function initApps() {
    const homeGrid  = document.getElementById('homeAppsGrid');
    const mobileGrid  = document.getElementById('mobileAppsGrid');
    const desktopGrid = document.getElementById('desktopAppsGrid');
    const appSelect = document.getElementById('app');
    const heroBento = document.getElementById('heroBento');

    if (homeGrid) homeGrid.innerHTML = apps.map(renderAppCard).join('');
    if (mobileGrid)  mobileGrid.innerHTML  = apps.filter(a => a.type !== 'desktop').map(renderAppCard).join('');
    if (desktopGrid) desktopGrid.innerHTML = apps.filter(a => a.type === 'desktop').map(renderAppCard).join('');

    if (document.getElementById('heroDesktopCarousel')) initHeroDesktop();

    if (heroBento) {
        const availableApps = apps.filter(a => a.available && !a.pageUrl);
        heroBento.innerHTML = `
            <div class="hero-carousel-track">
                ${availableApps.map((app, i) => `
                    <div class="hero-carousel-item${i === 0 ? ' active' : ''}" onclick="openModal('${app.id}')" title="${app.name}">
                        <img src="${app.logo}" alt="${app.name}">
                    </div>`).join('')}
            </div>`;

        let current = 0;
        const items = heroBento.querySelectorAll('.hero-carousel-item');

        function goTo(next) {
            if (next === current) return;
            const prev = current;
            items[prev].classList.remove('active');
            items[prev].classList.add('leaving');
            current = next;
            items[current].classList.add('active');
            setTimeout(() => items[prev].classList.remove('leaving'), 450);
        }

        function advance() { goTo((current + 1) % availableApps.length); }
        if (availableApps.length > 1) setInterval(advance, 2800);
    }

    if (appSelect) {
        apps.forEach(app => {
            const opt = document.createElement('option');
            opt.value = app.id;
            opt.textContent = app.name;
            appSelect.appendChild(opt);
        });
        const other = document.createElement('option');
        other.value = 'other';
        other.textContent = 'Otra / General';
        appSelect.appendChild(other);
    }

    initSpotlightCards();
    initHomeReviews();
}

// ─── MODAL ────────────────────────────────────────────
function openModal(appId) {
    const app = apps.find(a => a.id === appId);
    if (!app) return;

    window._activeModalAppId = app.id; // guarda de carrera para el fetch de reseñas

    document.getElementById('modalIcon').style.background = app.iconBg;
    document.getElementById('modalIcon').innerHTML =
        `<img src="${app.logo}" alt="${app.name}" style="width:100%;height:100%;border-radius:20px;object-fit:cover;">`;
    document.getElementById('modalTitle').textContent    = app.name;
    document.getElementById('modalCategory').textContent = app.category;
    document.getElementById('modalDescription').textContent = app.description;

    document.getElementById('modalStats').innerHTML = `
        <div class="modal-stat"><div class="val">${app.size || '—'}</div><div class="lbl">Tamaño</div></div>
        <div class="modal-stat"><div class="val">v${app.version}</div><div class="lbl">Versión</div></div>
        ${app.type === 'desktop'
            ? `<div class="modal-stat"><div class="val">${app.minOS}</div><div class="lbl">Sistema</div></div>`
            : `<div class="modal-stat"><div class="val">${app.ageRating || '4+'}</div><div class="lbl">Edad</div></div>`}`;

    const screenshotsSection = document.getElementById('screenshotsSection');
    if (app.screenshots && app.screenshots.length > 0) {
        window.currentAppScreenshots = app.screenshots;
        window.currentAppName        = app.name;
        screenshotsSection.innerHTML = `
            <h3>Vista previa</h3>
            <div class="modal-screenshots" id="modalScreenshots">
                <button class="screenshot-nav prev" onclick="scrollScreenshots('prev')" aria-label="Anterior">${CHEVRON_LEFT}</button>
                <button class="screenshot-nav next" onclick="scrollScreenshots('next')" aria-label="Siguiente">${CHEVRON_RIGHT}</button>
                <div class="screenshots-container${app.type === 'desktop' ? ' landscape' : ''}" id="screenshotsContainer">
                    ${app.screenshots.map((src, i) =>
                        `<div class="screenshot-wrapper">
                            <img src="${src}" alt="${app.name} ${i+1}" class="screenshot-image" onclick="openLightbox(${i})">
                        </div>`
                    ).join('')}
                </div>
                <div class="screenshot-counter"><span id="screenshotCounter">1</span> / ${app.screenshots.length}</div>
            </div>`;
        setTimeout(() => {
            const c = document.getElementById('screenshotsContainer');
            if (c) c.addEventListener('scroll', updateScreenshotCounter);
        }, 100);
    } else {
        screenshotsSection.innerHTML = `
            <h3>Vista previa</h3>
            <div class="modal-screenshots">
                <div class="screenshots-container">
                    <div class="screenshot-placeholder">Próximamente</div>
                </div>
            </div>`;
    }

    document.getElementById('modalFeatures').innerHTML =
        app.features.map(f => `<li>${f}</li>`).join('');

    document.getElementById('modalTechInfo').innerHTML = [
        app.techInfo,
        app.compatibility ? `<br><br><strong>Compatibilidad:</strong> ${app.compatibility}` : '',
        app.minOS        ? ` — ${app.minOS}` : '',
        app.developer    ? `<br><strong>Desarrollador:</strong> ${app.developer}` : '',
        app.releaseDate  ? `<br><strong>Publicada:</strong> ${app.releaseDate}` : ''
    ].join('');

    const inAppEl = document.getElementById('modalInAppPurchases');
    if (inAppEl) {
        if (app.inAppPurchases && app.inAppPurchases.length > 0) {
            inAppEl.style.display = '';
            inAppEl.querySelector('ul').innerHTML =
                app.inAppPurchases.map(p => `<li>${p}</li>`).join('');
        } else {
            inAppEl.style.display = 'none';
        }
    }

    renderModalReviews(app);

    const headerActionEl = document.getElementById('modalHeaderAction');
    if (headerActionEl) {
        if (app.available && app.storeUrl) {
            headerActionEl.innerHTML =
                `<a href="${app.storeUrl}" class="btn btn-primary btn-store-header" target="_blank" rel="noopener noreferrer">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                    App Store
                </a>`;
        } else if (app.downloadUrl) {
            headerActionEl.innerHTML =
                `<a href="${app.downloadUrl}" class="btn btn-primary btn-store-header" rel="noopener noreferrer">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><polyline points="5 12 12 19 19 12"/></svg>
                    Descargar
                </a>`;
        } else {
            headerActionEl.innerHTML = '';
        }
    }
    document.getElementById('modalActions').innerHTML =
        `<a href="${BASE}soporte/index.html" class="btn btn-ghost">Soporte</a>`;

    document.getElementById('modalOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    clearInterval(_deskTimer);
    document.getElementById('modalOverlay').classList.remove('active');
    document.body.style.overflow = '';
}

function closeModalOutside(e) {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
}

// ─── SCREENSHOTS ──────────────────────────────────────
function scrollScreenshots(dir) {
    const c = document.getElementById('screenshotsContainer');
    if (c) c.scrollBy({ left: dir === 'prev' ? -screenshotStep(c) : screenshotStep(c), behavior: 'smooth' });
}

// Distance between two screenshots: portrait (phone) and landscape (desktop) differ.
function screenshotStep(container) {
    const first = container.querySelector('.screenshot-wrapper');
    return first ? first.offsetWidth + 16 : 196;
}

function updateScreenshotCounter() {
    const c       = document.getElementById('screenshotsContainer');
    const counter = document.getElementById('screenshotCounter');
    if (c && counter) counter.textContent = Math.round(c.scrollLeft / screenshotStep(c)) + 1;
}

// ─── LIGHTBOX ─────────────────────────────────────────
let currentLightboxIndex = 0;

function openLightbox(index) {
    const screenshots = window.currentAppScreenshots;
    if (!screenshots || !screenshots.length) return;
    currentLightboxIndex = index;

    // Preload all screenshots so navigation is instant
    screenshots.forEach(src => { const p = new Image(); p.src = src; });

    const lb      = document.getElementById('lightboxOverlay');
    const img     = document.getElementById('lightboxImage');
    const counter = document.getElementById('lightboxCounter');

    img.src             = screenshots[index];
    img.alt             = `${window.currentAppName} ${index + 1}`;
    counter.textContent = `${index + 1} / ${screenshots.length}`;
    lb.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox(e) {
    if (e && e.target !== document.getElementById('lightboxOverlay') && e.type === 'click') return;
    document.getElementById('lightboxOverlay').classList.remove('active');
    document.body.style.overflow = '';
}

function navigateLightbox(dir) {
    const screenshots = window.currentAppScreenshots;
    if (!screenshots) return;
    currentLightboxIndex = (currentLightboxIndex + dir + screenshots.length) % screenshots.length;
    const img     = document.getElementById('lightboxImage');
    const counter = document.getElementById('lightboxCounter');
    img.src             = screenshots[currentLightboxIndex];
    img.alt             = `${window.currentAppName} ${currentLightboxIndex + 1}`;
    counter.textContent = `${currentLightboxIndex + 1} / ${screenshots.length}`;
}

// ─── KEYBOARD ─────────────────────────────────────────
document.addEventListener('keydown', e => {
    const lb    = document.getElementById('lightboxOverlay');
    const modal = document.getElementById('modalOverlay');
    if (lb && lb.classList.contains('active')) {
        if (e.key === 'Escape')     closeLightbox();
        if (e.key === 'ArrowLeft')  navigateLightbox(-1);
        if (e.key === 'ArrowRight') navigateLightbox(1);
    } else if (modal && modal.classList.contains('active')) {
        if (e.key === 'Escape') closeModal();
    }
});

// ─── AUTO-INIT ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', initApps);
