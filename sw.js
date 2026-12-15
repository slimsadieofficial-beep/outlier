// Offline support: keeps a copy of the game on this device.
// - The game page itself: newest version when online, saved copy when offline.
// - Pictures, videos and fonts: saved copy first (they never change once saved).
//   They live in their own cache, so updating the game doesn't re-download them.
// - Videos answer "range" requests, which iPhones need to play video offline.
// Nothing is ever sent anywhere.
const CORE_CACHE = 'outlier-core-v120';
const MEDIA_CACHE = 'outlier-media-v3';
const CORE = ['./', 'index.html', 'sv_replay_engine.js', 'sv_wing1.js', 'sv_wing2.js', 'sv_wing3.js', 'sv_questions_wing3.js', 'sv_wing4.js', 'mirror_wing4_mirror_district.js', 'sv_wing5.js', 'sv_questions_wing5.js', 'mirror_wing6_night_shift.js', 'sv_wing6.js', 'sv_questions_wing6.js', 'mirror_wing7_ensemble.js', 'sv_wing7.js', 'sv_questions_wing7.js', 'sv_wing8.js', 'sv_questions_wing8.js', 'btg_research_exam_pack.js', 'btg_phone_data.js', 'sv_call_voices.js', 'ipad_fix.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
const FONTS = ['karla-latin-400-normal', 'karla-latin-600-normal', 'karla-latin-700-normal', 'karla-latin-800-normal',
  'cormorant-garamond-latin-600-normal', 'cormorant-garamond-latin-700-normal',
  'cormorant-garamond-latin-600-italic', 'cormorant-garamond-latin-700-italic'].map(f => 'fonts/' + f + '.woff2');
// Behind the Glass intro videos (Run 2): saved offline on install.
const BTG_VIDS = ['bt_g', 'bt_cn1', 'bt_cn2', 'bt_dx0', 'bt_dx2', 'bt_dx3', 'bt_dx5', 'bt_dx6', 'bt_dx7', 'bt_pro', 'bt_w1', 'bt_w2', 'bt_w3', 'bt_w4', 'bt_w5', 'bt_w6', 'bt_w6b', 'bt_w7', 'bt_w8', 'bt_g2', 'bt_g3', 'bt_g4', 'bt_d2', 'bt_d3', 'bt_dv1', 'bt_m2', 'bt_c2', 'bt_dx4', 'bt_dxz'].map(v => 'vid/' + v + '.mp4').concat(['g', 'cn1', 'cn2', 'dx0', 'dx2', 'dx3', 'dx5', 'dx6', 'dx7', 'pro', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'g2', 'g3', 'g4', 'd2', 'd3', 'dv1', 'm2', 'c2', 'dx4', 'dxz'].map(v => 'art/btgi_' + v + '.webp'));
// The full list of pictures and videos is sent by the game page itself (see mediaSync in index.html),
// so new files are saved offline automatically once they're listed in the game.

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(CORE_CACHE).then(c => c.addAll(CORE)),
    caches.open(MEDIA_CACHE).then(c => Promise.all(BTG_VIDS.map(u => c.match(u).then(hit => hit || c.add(u).catch(() => {}))))),
    caches.open(MEDIA_CACHE).then(c => Promise.all(FONTS.map(u => c.match(u).then(hit => hit || c.add(u).catch(() => {})))))
  ]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CORE_CACHE && k !== MEDIA_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }

const isMedia = p => /\/(art|vid|fonts|snd)\/[^/]+$/.test(p);

async function rangeResponse(req, res) {
  const range = req.headers.get('range');
  if (!range || !res || res.status !== 200) return res;
  const buf = await res.clone().arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  const size = buf.byteLength;
  let start = m && m[1] ? +m[1] : 0, end = m && m[2] ? +m[2] : size - 1;
  if (m && !m[1] && m[2]) { start = size - +m[2]; end = size - 1; }
  end = Math.min(end, size - 1);
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  return new Response(buf.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': res.headers.get('Content-Type') || 'video/mp4', 'Content-Range': `bytes ${start}-${end}/${size}`,
    'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (isMedia(url.pathname)) {
    // Pictures, videos, fonts: saved copy first; otherwise download (full file) and save it.
    e.respondWith((async () => {
      const c = await caches.open(MEDIA_CACHE);
      let hit = await c.match(url.pathname.replace(/^.*\/(art|vid|fonts|snd)\//, '$1/'), { ignoreSearch: true }) || await c.match(req, { ignoreSearch: true });
      if (!hit) {
        try {
          const full = await fetch(url.href, { credentials: 'same-origin' });
          if (full.ok && full.status === 200) { await c.put(req.url.split('?')[0], full.clone()); }
          hit = full;
        } catch (err) { return new Response('', { status: 504 }); }
      }
      return rangeResponse(req, hit);
    })());
    return;
  }

  // Game page and small files: newest version when online, saved copy when offline.
  e.respondWith(
    Promise.race([fetch(req), timeout(3500)])
      .then(res => {
        if (res && res.ok && res.status === 200) { const copy = res.clone(); caches.open(CORE_CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('index.html')))
  );
});
