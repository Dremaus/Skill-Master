// Turns raw probe results (ok / not ok) into stable states:
// online -> degraded on the first failure, -> offline after `downAfter`
// consecutive failures; back to online after `upAfter` consecutive
// successes. No state change happens within `minHoldMs` of the last change
// (except the online -> degraded hint, which is immediate).
// Library: const h = createHysteresis({ downAfter: 3, upAfter: 2, minHoldMs: 30000 });
//          const { state, changed, reason } = h.update(ok, Date.now());
// CLI: node hysteresis.mjs <probes.json>  (array of { "t": ms, "ok": bool })
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function createHysteresis({ downAfter = 3, upAfter = 2, minHoldMs = 0, initial = 'online' } = {}) {
  let state = initial;
  let fails = 0;
  let oks = 0;
  let lastChange = -Infinity;
  const set = (next, now, reason) => {
    if (next === state) return { state, changed: false, reason: null };
    if (now - lastChange < minHoldMs && !(state === 'online' && next === 'degraded')) return { state, changed: false, reason: 'hold' };
    state = next;
    lastChange = now;
    return { state, changed: true, reason };
  };
  return {
    get state() { return state; },
    update(ok, now = Date.now()) {
      if (ok) { oks += 1; fails = 0; } else { fails += 1; oks = 0; }
      if (!ok && fails >= downAfter) return set('offline', now, `${fails} consecutive failures`);
      if (!ok && state === 'online') return set('degraded', now, 'probe failed');
      if (ok && state !== 'online' && oks >= upAfter) return set('online', now, `${oks} consecutive successes`);
      return { state, changed: false, reason: null };
    }
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const file = process.argv[2];
  if (!file) { console.error('usage: hysteresis.mjs <probes.json> (array of {t, ok})'); process.exit(2); }
  const h = createHysteresis({ downAfter: 3, upAfter: 2, minHoldMs: 30000 });
  for (const p of JSON.parse(fs.readFileSync(file, 'utf8'))) {
    const r = h.update(Boolean(p.ok), Number(p.t));
    if (r.changed) console.log(`${new Date(Number(p.t)).toISOString()} -> ${r.state} (${r.reason})`);
  }
  console.log(`final state: ${h.state}`);
}
