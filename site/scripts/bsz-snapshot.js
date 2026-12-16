'use strict';

// Build-time busuanzi snapshot, emitted as a static file: /bsz-snapshot.json
//
// The visitor card shows: busuanzi live count + BSZ_BASE (frozen github.io
// counter value from the domain cutover). When the client-side busuanzi script
// fails (adblock, network, service down), the page falls back to this file.
// Because it is generated as a ROUTE, it is rewritten on every build — including
// incremental builds that skip re-rendering old pages — so the fallback is at
// most a few hours old instead of months old.
//
// If the API is unreachable at build time (retried once), the last snapshot is
// served from site/var/bsz-snapshot.json.

const fs = require('fs');
const path = require('path');

async function fetchBusuanzi(referer) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch('https://busuanzi.ibruce.info/busuanzi?jsonpCallback=cb', {
      headers: { Referer: referer },
      signal: ctrl.signal
    });
    const text = await res.text();
    const m = text.match(/\{[^}]*\}/);
    if (m) return JSON.parse(m[0]);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

hexo.extend.generator.register('bsz-snapshot', async function (locals) {
  const b = (hexo.theme.config && hexo.theme.config.busuanzi) || {};
  const pvBase = Number(b.pv_base) || 0;
  const uvBase = Number(b.uv_base) || 0;

  const cachePath = path.join(hexo.base_dir, 'var', 'bsz-snapshot.json');
  let snap = null;
  try {
    snap = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  } catch (e) { /* no snapshot yet */ }

  for (let attempt = 0; attempt < 2 && !snap; attempt++) {
    try {
      const d = await fetchBusuanzi('https://opcreport.cn/');
      if (d && typeof d.site_pv === 'number' && typeof d.site_uv === 'number') {
        snap = {
          pv: d.site_pv + pvBase,
          uv: d.site_uv + uvBase,
          updated: new Date().toISOString().slice(0, 19).replace('T', ' ')
        };
        fs.mkdirSync(path.dirname(cachePath), { recursive: true });
        fs.writeFileSync(cachePath, JSON.stringify(snap));
        hexo.log.i('[bsz-snapshot] pv=%d uv=%d (%s)', snap.pv, snap.uv, snap.updated);
        break;
      }
    } catch (e) {
      // transient network failure — retry once, then fall through to cache
    }
  }

  if (!snap) {
    hexo.log.w('[bsz-snapshot] busuanzi API unreachable, serving cached snapshot: ' +
      (snap ? '' : 'none — falling back to frozen base'));
  }

  return {
    path: 'bsz-snapshot.json',
    data: JSON.stringify(snap || { pv: pvBase, uv: uvBase, updated: null })
  };
});
