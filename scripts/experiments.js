// Plans the parts on one set of boards and checks the plan on new boards. Writes report/results.json.
import { writeFileSync } from 'node:fs'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { DESIGNS } from '../src/designs.js'; import { best, boards, build, cheapest, names, plan } from '../src/tolerance.js';
if (!isMainThread) {
  const d = DESIGNS[workerData], a = boards(d, 1000, 11), fresh = boards(d, 10000, 99), p = plan(d, a), low = cheapest(d), all = Object.fromEntries(names(d).map((k) => [k, Math.min(1, d.parts[k][1].length - 1)]));
  const centre = workerData === 'amplifier' ? [140, 150, 160].map((v) => [v, build({ ...d, parts: { ...d.parts, RE1: [v, d.parts.RE1[1]] } }, low, fresh).good]) : null;
  const one = names(d).map((k) => [k, build(d, { ...best(d), [k]: 0 }, a).good]); // best parts everywhere except one
  const c = build(d, low, fresh), q = build(d, p.level, fresh), bins = (r) => { const s = d.specs[d.main], wide = d.specs[d.main], lo = Number.isFinite(wide.hi) ? s.lo - (s.hi - s.lo) : 30, hi = Number.isFinite(wide.hi) ? s.hi + (s.hi - s.lo) : 100, n = 40, h = new Array(n).fill(0); for (const m of r.results) { const k = Math.floor((m[d.main] - lo) / (hi - lo) * n); h[Math.max(0, Math.min(n - 1, k))]++; } return { lo, hi, h }; };
  parentPort.postMessage({ key: workerData, name: d.name, cheap: c.good, step: build(d, all, fresh).good, best: build(d, best(d), fresh).good, centre, plan: p, planned: q.good, one, cheapBins: bins(c), planBins: bins(q) });
} else { const all = await Promise.all(Object.keys(DESIGNS).map((k) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: k }).once('message', ok).once('error', no)))); writeFileSync('report/results.json', JSON.stringify(all)); for (const r of all) console.log(r.name, 'cheap', r.cheap, 'one step', r.step, 'best', r.best, 'planned', r.planned, JSON.stringify(r.plan.level), r.centre ?? '', JSON.stringify(r.one)); }
