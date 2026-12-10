// Offline support: keeps a copy of the game on the phone.
// Online: always tries the newest version first (gives up after 4 seconds).
// Offline: plays the saved copy. Nothing is ever sent anywhere.
const CACHE = 'outlier-v36';
const ART = ['ar_city','cb_obs','cb_theater','cb_overgrown','cb_doors','cb_hourglass','cb_reel','cb_empty','d_clockhall','d_lantern','d_classroom','d_maskhall','d_furnace','cb_board2','d_radiobooth','sv_upside','sv_sheets','sv_overgrown','sv_frozen','sv_negative','sv_red','sv_flooded','cb_cabinet','cb_hall','cb_dusty','d_antenna','d_train','d_kitchen','d_street','d_vanity','d_carnN','d_carnD','d_seesaw','d_ballroom','d_detox','d_lockers','d_swings','d_alley','cb_inst','cb_elev','cb_coats','cb_board','cb_apt','cb_key','cb_ring','d_radio','d_tapes','d_clocks','d_shatter','d_bar','d_cliff','d_planes','d_pages','d_masks','d_mirrors','d_heart','d_prism','d_lab','d_lineup','d_doors','d_interview','d_office','d_ruleout','e_green','e_party','e_alley','e_archive','e_servers','e_board','forming','storming','masks','curtain','diner','stove','spices','rainbow','clinic','glass','opera','factory','basement','carnival','clockwork','greenhouse','hourglass','scale','abcm','ladder','station','vane','cellar','fair','transition'].map(k => 'art/' + k + '.webp');
const VID = ['b_phone','b_lighthouse','b_tv','b_projector','b_machine','b_train'].map(k => 'vid/' + k + '.mp4');
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', ...ART, ...VID];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameSite = url.origin === self.location.origin;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameSite && !isFont) return;

  if (isFont) {
    // Fonts: use the saved copy if there is one, otherwise fetch and save it.
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => hit ||
      fetch(req).then(res => { c.put(req, res.clone()); return res; }))));
    return;
  }

  // Game files: newest version when online, saved copy when offline.
  e.respondWith(
    Promise.race([fetch(req), timeout(4000)])
      .then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('index.html')))
  );
});
