// Pure helpers for zooming and panning a numeric chart domain [min, max].
// factor > 1 zooms in (span / factor), factor < 1 zooms out. The anchor value
// (data value under the cursor or pinch centre) stays at the same screen spot.
// limits: { min, max, minSpan } - the domain is kept inside [min, max] and no
// narrower than minSpan.
// CLI demo: node zoom-math.mjs <min> <max> <anchor> <factor>

export function clamp([lo, hi], limits = {}) {
  const lmin = limits.min ?? -Infinity;
  const lmax = limits.max ?? Infinity;
  let span = hi - lo;
  if (limits.minSpan && span < limits.minSpan) { const c = (lo + hi) / 2; lo = c - limits.minSpan / 2; hi = c + limits.minSpan / 2; span = limits.minSpan; }
  if (span >= lmax - lmin) return [lmin, lmax];
  if (lo < lmin) { hi += lmin - lo; lo = lmin; }
  if (hi > lmax) { lo -= hi - lmax; hi = lmax; }
  return [lo, hi];
}

export function zoomAt([lo, hi], anchor, factor, limits = {}) {
  if (!(factor > 0)) throw new Error('factor must be > 0');
  const a = Math.min(Math.max(anchor, lo), hi);
  let nlo = a - (a - lo) / factor;
  let nhi = a + (hi - a) / factor;
  if (limits.minSpan && nhi - nlo < limits.minSpan) {
    const ratio = (a - lo) / (hi - lo || 1);
    nlo = a - limits.minSpan * ratio;
    nhi = nlo + limits.minSpan;
  }
  return clamp([nlo, nhi], limits);
}

export function pan([lo, hi], delta, limits = {}) {
  return clamp([lo + delta, hi + delta], limits);
}

export function wheelFactor(deltaY, k = 0.002) {
  return Math.exp(-deltaY * k);
}

const isMain = typeof process !== 'undefined' && process.argv[1] && (await import('node:url')).pathToFileURL((await import('node:path')).resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const [lo, hi, anchor, factor] = process.argv.slice(2).map(Number);
  if ([lo, hi, anchor, factor].some((x) => !Number.isFinite(x))) { console.error('usage: zoom-math.mjs <min> <max> <anchor> <factor>'); process.exit(2); }
  console.log(JSON.stringify(zoomAt([lo, hi], anchor, factor)));
}
