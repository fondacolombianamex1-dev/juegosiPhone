// Guarda el juego completo en el teléfono para que funcione sin internet.
// IMPORTANTE: al cambiar cualquier archivo del juego hay que subir VERSION;
// si no, los teléfonos que ya lo tienen instalado no reciben el cambio.
const VERSION = 2;
const CACHE = 'memoria-v' + VERSION;

const ANIMALES = ['perro', 'gato', 'vaca', 'cerdo', 'oveja', 'gallo', 'rana', 'pajaro'];
const FRASES = ['juego-granja', 'juego-burbujas', 'juego-donde', 'juego-parejas', 'bien', 'bravo', 'encontraste', 'encontraste-la',
  'iguales', 'mira', 'dia', 'noche', 'arcoiris', 'pollitos', 'manzanas', 'lluvia'];
const ARCHIVOS = [
  './', 'estilo.css', 'juego.js', 'base.js', 'arte.js', 'sonido.js', 'granja.js', 'burbujas.js', 'donde.js', 'parejas.js',
  'fuente.woff2', 'manifest.webmanifest', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png',
  ...[...ANIMALES, ...ANIMALES.map(a => 'nombre-' + a), ...ANIMALES.map(a => 'donde-' + a), ...FRASES].map(n => `sonidos/${n}.mp3`)
];

// Descarga todo o nada: nunca queda una mezcla de versión vieja y nueva
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' }))))
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('memoria-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('message', e => { if (e.data === 'activar') self.skipWaiting(); });

// Primero lo guardado; si falta algo, internet
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const pagina = e.request.mode === 'navigate';
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(pagina ? './' : e.request, { ignoreSearch: true }))
    .then(r => r || fetch(e.request)));
});
