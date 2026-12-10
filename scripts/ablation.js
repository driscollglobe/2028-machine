#!/usr/bin/env node
// Phase 1 of PLAN-v2.md: the ablation study. One command:  node scripts/ablation.js
// Turns v1 mechanisms off one at a time and measures what each one does to the default forecast.
// index.html is never edited. Each version applies text patches to the sim source in memory
// (simcore.setSourcePatch), injects rule changes, or moves controls. Writes ablation/REPORT.md and ablation/results.json.
// Node 20, no packages. Env: CHUNKS (10), PER (5000), PAIRS (1000), LDRAWS (100), LPER (5000), BT_RUNS (20000).
'use strict';
const fs = require('fs');
const path = require('path');
const core = require('./simcore');

const ROOT = core.ROOT;
const OUTDIR = path.join(ROOT, 'ablation');
const CHUNKS = +(process.env.CHUNKS || 10);
const PER = +(process.env.PER || 5000);
const PAIRS = +(process.env.PAIRS || 1000);
const LDRAWS = +(process.env.LDRAWS || 100);
const LPER = +(process.env.LPER || 5000);
const BT_RUNS = +(process.env.BT_RUNS || 20000);
const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'markets.json'), 'utf8'));

// ---------- the switches ----------
const P_HEIRS = [
  ['const AOC_POOL=7, AOC_HEIRS=', 'const AOC_POOL=0, AOC_HEIRS='],
  ['AOC_IN_MULT={sanders:0.5,khanna:0.3,elsayed:0.6,fain:0.4,stewart:1}', 'AOC_IN_MULT={sanders:1,khanna:1,elsayed:1,fain:1,stewart:1}'],
  ['if(AOC_HEIRS.includes(mode)&&inRace[mode])endorse=mode;', ''],
  ['if(c.heirIfOut&&c.heirIfOut.ids.every(k=>!inRace[k]))b*=c.heirIfOut.mult;', '']
];
const P_MOM = [['else if(x.s<0.08)mom[x.k]=Math.max(0.4,mom[x.k]*0.88);', '']];
const P_ENV = [
  ['let b=B[c.id]*TM[c.id][theme];', 'let b=B[c.id];'],
  ['const instM=0.92+0.25*panic, popM=1.12-0.25*panic, outM=1.15-0.45*panic;', 'const instM=1, popM=1, outM=1;']
];
const I_NOPOOLS = 'SIMRULES.transferLeak=1;SIMRULES.pool2Weight=0;';
const I_NOEDIT = '(function(){const n=CANDS.filter(c=>c.id!=="other");const m=n.reduce((t,c)=>t+c.base,0)/n.length;n.forEach(c=>{c.base=m;});})();';
const I_NONID = 'NAMEID.on=false;NAMEID.cache={};';
const I_NOMOM = 'SIMRULES.momWin=1;SIMRULES.momSecond=1;';
const ENV_CTL = { selLesson: 'muddle', selBlack: 'div', selLatino: 'split', selDarling: 'none' };

const VERSIONS = [
  { key: 'B', label: 'Full v1 as live today', refit: true },
  { key: 'C', label: 'No pools: dropout transfers go to the whole field by strength; no lane crowding', inject: I_NOPOOLS, ctl: { pCrowd: '0' }, refit: true },
  { key: 'D', label: 'No preset heirs: AOC heir pool, heir multipliers, AOC endorsement and every heirIfOut off', patches: P_HEIRS, refit: true },
  { key: 'E', label: 'No lane crowding', ctl: { pCrowd: '0' }, refit: true },
  { key: 'F', label: 'C, D and E together', inject: I_NOPOOLS, patches: P_HEIRS, ctl: { pCrowd: '0' }, refit: true },
  { key: 'G', label: 'No editorial strength: every named candidate gets the average base strength', inject: I_NOEDIT },
  { key: 'H', label: 'No name ID adjustment', inject: I_NONID },
  { key: 'I', label: 'No momentum', inject: I_NOMOM, patches: P_MOM, refit: true },
  { key: 'J', label: 'No market anchor (anchor at 0): the structural engine alone', ctl: { pAnchor: '0' } },
  { key: 'K', label: 'No environment levers: theme, lesson, approval, Black and Latino voter scenarios and darling at neutral', patches: P_ENV, ctl: ENV_CTL, refit: true },
  { key: 'M', label: 'Stripped: F, G and K together. No hand-set ratings, heirs, pools, crowding or environment levers', inject: I_NOPOOLS + I_NOEDIT, patches: P_HEIRS.concat(P_ENV), ctl: Object.assign({ pCrowd: '0' }, ENV_CTL), refit: true }
];

function patcher(patches) {
  if (!patches || !patches.length) return null;
  return html => {
    patches.forEach(([a, b]) => {
      const n = html.split(a).length - 1;
      if (n !== 1) throw new Error('ablation patch matched ' + n + ' times: ' + a);
      html = html.replace(a, b);
    });
    return html;
  };
}

// ---------- helpers ----------
const r1 = x => Math.round(x * 10) / 10;
const mean = a => a.reduce((t, x) => t + x, 0) / a.length;
const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((t, x) => t + (x - m) * (x - m), 0) / Math.max(1, a.length - 1)); };
const se = a => sd(a) / Math.sqrt(a.length);
const seeds = Array.from({ length: CHUNKS }, (_, i) => core.seedFrom(M.date + ':ablation:' + i));

function marketTarget(sim) {
  const ids = sim.CANDS.map(c => c.id);
  const MA = sim.correctedBlend(M);
  const t = {};
  ids.forEach(id => { t[id] = Math.max(0, MA[id] || 0); });
  const out = sim.zeroRunIds ? sim.zeroRunIds(sim.cfg()) : [];
  if (out.length) {
    const kept = ids.filter(id => !out.includes(id)).reduce((s, id) => s + t[id], 0);
    const all = ids.reduce((s, id) => s + t[id], 0);
    ids.forEach(id => { t[id] = out.includes(id) ? 0 : t[id] * all / kept; });
  }
  return { t, out, MA };
}

let B_MSTR = null;
function build(v) {
  core.setSourcePatch(patcher(v.patches));
  const sim = core.load(undefined, v.inject || '');
  core.applyMarkets(sim, M);
  Object.keys(v.ctl || {}).forEach(k => { sim.controls[k].value = v.ctl[k]; });
  const anchorDefault = sim.controls.pAnchor.value;
  if (v.refit) {
    const { t, out, MA } = marketTarget(sim);
    const fit = core.fitAnchor(sim, t, { seed: core.seedFrom(M.date + ':anchor') });
    out.forEach(id => { fit.mstr[id] = Math.round(Math.max(0, MA[id] || 0) * 1000) / 1000; });
    core.applyAnchor(sim, { mstr: fit.mstr });
    v.fitDistance = fit.distance;
    if (v.key === 'B') B_MSTR = fit.mstr;
  } else if (B_MSTR) core.applyAnchor(sim, { mstr: B_MSTR });
  sim.controls.pAnchor.value = (v.ctl && v.ctl.pAnchor) || anchorDefault;
  core.setSourcePatch(null);
  return sim;
}

function chunks(sim) {
  const ids = sim.CANDS.map(c => c.id);
  const per = {};
  ids.forEach(id => { per[id] = []; });
  seeds.forEach(s => { const r = core.runMany(sim, sim.cfg(), PER, s); ids.forEach(id => per[id].push(r.first[id])); });
  return per;
}

// ---------- main runs ----------
const t0 = Date.now();
const results = {};
const sims = {};
VERSIONS.forEach(v => {
  const sim = build(v);
  sims[v.key] = sim;
  const per = chunks(sim);
  let hm = [];
  if (sim.computeHeatmap) {
    sim.setRng(sim.mb(core.seedFrom(M.date + ':ablation:hm')));
    hm = sim.computeHeatmap(sim.cfg(), PAIRS).map(r => ({ key: r.key, avgSwing: r.avgSwing, mover: r.mover, mv: r.mv })).sort((a, b) => b.avgSwing - a.avgSwing).slice(0, 5);
  }
  results[v.key] = { label: v.label, per, mean: {}, se: {}, heatmap: hm, fitDistance: v.fitDistance };
  Object.keys(per).forEach(id => { results[v.key].mean[id] = r1(mean(per[id])); results[v.key].se[id] = Math.round(se(per[id]) * 100) / 100; });
  console.log(v.key, 'done', Math.round((Date.now() - t0) / 1000) + 's');
});

// A: markets alone (raw blend, what readers see) and the corrected blend the model anchors to, non-runners removed
const Bsim = sims.B;
const ids = Bsim.CANDS.map(c => c.id);
const nm = id => (Bsim.CANDS.find(c => c.id === id) || { name: id }).name;
const { t: Acorr } = marketTarget(Bsim);
const A = {};
ids.forEach(id => { A[id] = r1(Acorr[id] || 0); });
results.A = { label: 'Markets alone: long-shot corrected blend, non-runners removed', mean: A };

// paired differences vs B (same seeds, so chunk-by-chunk differences cancel shared noise)
Object.keys(results).forEach(k => {
  if (k === 'A' || k === 'B') return;
  const R = results[k];
  R.diff = {}; R.diffSe = {};
  ids.forEach(id => {
    const d = R.per[id].map((x, i) => x - results.B.per[id][i]);
    R.diff[id] = r1(mean(d)); R.diffSe[id] = Math.round(se(d) * 100) / 100;
  });
});
const tvd = (a, b) => r1(ids.reduce((t, id) => t + Math.abs((a[id] || 0) - (b[id] || 0)), 0) / 2);
Object.keys(results).forEach(k => { results[k].fromA = tvd(results[k].mean, A); });

// ---------- L: scramble Kevin's ratings ----------
function lcg(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { const u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function scramble(mode) {
  const sim = build({ key: 'L' + mode });
  const named = sim.CANDS.filter(c => c.id !== 'other');
  const orig = named.map(c => ({ c, base: c.base, debate: c.debate }));
  const N = sim.NAMEID;
  const origScore = Object.assign({}, N.score);
  const r = lcg(core.seedFrom(M.date + ':L:' + mode));
  const draws = {};
  ids.forEach(id => { draws[id] = []; });
  for (let d = 0; d < LDRAWS; d++) {
    let bases = orig.map(o => o.base), debs = orig.map(o => o.debate), scs = named.map(c => (origScore[c.id] ? origScore[c.id].score : 1));
    if (mode === 'shuffle') {
      const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      bases = sh(bases); debs = sh(debs); scs = sh(scs);
    } else {
      const sig = Math.log(2);
      bases = bases.map(b => b * Math.exp(sig * gauss(r)));
      debs = debs.map(x => 1 + (x - 1) * Math.exp(sig * gauss(r)));
      scs = scs.map(x => Math.max(1, Math.min(10, Math.round(x * Math.exp(sig * gauss(r))))));
    }
    named.forEach((c, i) => {
      c.base = bases[i]; c.debate = debs[i];
      if (N && N.on) {
        N.score[c.id] = { score: scs[i], reviewed: 'scrambled' };
        N.k[c.id] = Math.max(0, Math.min(1, sim.SIMRULES.nidR * scs[i] / 10 * (N.news[c.id] || 1)));
        if (N.est[c.id]) N.x0[c.id] = Math.min(sim.SIMRULES.nidCap, sim.SIMRULES.nidBase + sim.SIMRULES.nidSlope * scs[i]);
      }
    });
    if (N) N.cache = {};
    const res = core.runMany(sim, sim.cfg(), LPER, core.seedFrom(M.date + ':L:' + mode + ':' + d));
    ids.forEach(id => draws[id].push(res.first[id]));
  }
  orig.forEach(o => { o.c.base = o.base; o.c.debate = o.debate; });
  const q = (a, p) => { const s = a.slice().sort((x, y) => x - y), x = (s.length - 1) * p, i = Math.floor(x); return s[i] + (i + 1 < s.length ? (s[i + 1] - s[i]) * (x - i) : 0); };
  const out = { mean: {}, p10: {}, p90: {}, topWins: {} };
  ids.forEach(id => { out.mean[id] = r1(mean(draws[id])); out.p10[id] = r1(q(draws[id], 0.1)); out.p90[id] = r1(q(draws[id], 0.9)); });
  for (let d = 0; d < LDRAWS; d++) { const top = ids.filter(i => i !== 'other').sort((a, b) => draws[b][d] - draws[a][d])[0]; out.topWins[top] = (out.topWins[top] || 0) + 1; }
  console.log('L ' + mode + ' done', Math.round((Date.now() - t0) / 1000) + 's');
  return out;
}
results.L1 = Object.assign({ label: 'Ratings shuffled at random among candidates (base strength, debate, attention score), ' + LDRAWS + ' draws' }, scramble('shuffle'));
results.L2 = Object.assign({ label: 'Ratings jittered: each multiplied or divided by up to about 2, ' + LDRAWS + ' draws' }, scramble('jitter'));

// ---------- 2020 backtest per version ----------
let BT = null;
try {
  const setup = require(path.join(ROOT, 'backtest-2020', 'setup'));
  const winner = 'biden';
  BT = {};
  VERSIONS.forEach(v => {
    core.setSourcePatch(patcher(v.patches));
    const fitSim = setup.fresh(v.inject || '');
    Object.keys(v.ctl || {}).forEach(k => { if (k !== 'pAnchor') fitSim.controls[k].value = v.ctl[k]; });
    const fit = core.fitAnchor(fitSim, setup.corrected, { seed: core.seedFrom('2019-12-01:anchor') });
    const sim = setup.fresh(v.inject || '');
    core.setSourcePatch(null);
    core.applyAnchor(sim, { mstr: fit.mstr });
    sim.controls.pAnchor.value = '50';
    Object.keys(v.ctl || {}).forEach(k => { sim.controls[k].value = v.ctl[k]; });
    const res = core.runMany(sim, sim.cfg(), BT_RUNS, core.seedFrom('2019-12-01'));
    const bids = sim.CANDS.map(c => c.id);
    const brier = bids.reduce((t, id) => { const p = (res.first[id] || 0) / 100, y = id === winner ? 1 : 0; return t + (p - y) * (p - y); }, 0);
    const pw = Math.max(0.001, (res.first[winner] || 0) / 100);
    const top = bids.filter(i => i !== 'other').sort((a, b) => res.first[b] - res.first[a]).slice(0, 3);
    BT[v.key] = { biden: r1(res.first[winner] || 0), brier: Math.round(brier * 1000) / 1000, logloss: Math.round(-Math.log(pw) * 1000) / 1000, top: top.map(id => [sim.CANDS.find(c => c.id === id).name, res.first[id]]) };
    console.log('2020', v.key, 'done', Math.round((Date.now() - t0) / 1000) + 's');
  });
  const mk = setup.corrected, bp = Math.max(0.001, (mk[winner] || 0) / 100);
  BT.A = { biden: r1(mk[winner] || 0), brier: Math.round(Object.keys(mk).reduce((t, id) => { const p = (mk[id] || 0) / 100, y = id === winner ? 1 : 0; return t + (p - y) * (p - y); }, 0) * 1000) / 1000, logloss: Math.round(-Math.log(bp) * 1000) / 1000, top: [] };
} catch (e) { console.log('2020 backtest skipped: ' + e.message); BT = null; }

// ---------- lines of code per mechanism ----------
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const coreSrc = html.slice(html.indexOf('<script>'), html.indexOf('/*==SIM_CORE_END==*/')).split('\n');
const LOC = {
  'Pools and pool transfers': /POOLOF|POOL2|POOLS\b|POOL_META|COORD_POOLS|pool2Weight|transferLeak|inherit\(/,
  'Preset heirs': /AOC_POOL|AOC_HEIRS|AOC_IN_MULT|heirIfOut|endorse/,
  'Lane crowding': /crowdC|pCrowd/,
  'Momentum': /mom\[|momWin|momSecond|momCap/,
  'Name ID': /NAMEID|nidAt|nidMultAt|nidGrow|nameIdSetup|SIMRULES\.nid/,
  'Environment levers': /\bTM\b|lesson|latino|black|darling|panic|theme/
};
const loc = {};
Object.keys(LOC).forEach(k => { loc[k] = coreSrc.filter(l => LOC[k].test(l)).length; });

// ---------- report ----------
fs.mkdirSync(OUTDIR, { recursive: true });
const json = JSON.parse(JSON.stringify(results));
Object.keys(json).forEach(k => { delete json[k].per; });
fs.writeFileSync(path.join(OUTDIR, 'results.json'), JSON.stringify({ date: M.date, chunks: CHUNKS, per: PER, results: json, backtest2020: BT, loc }, null, 1) + '\n');

const keys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'M'];
const top = ids.filter(id => id !== 'other').sort((a, b) => results.B.mean[b] - results.B.mean[a]).slice(0, 10);
let md = `# Ablation study, markets of ${M.date}\n\n`;
md += `Phase 1 of PLAN-v2.md. Each version turns one v1 mechanism off and reruns the default forecast. index.html is not edited: scripts/ablation.js patches the sim in memory. Reproduce with \`node scripts/ablation.js\`.\n\n`;
md += `Every version runs ${CHUNKS} chunks of ${PER.toLocaleString('en-US')} simulations (${(CHUNKS * PER).toLocaleString('en-US')} total) on the same ${CHUNKS} seeds. Standard errors come from the spread across chunks, which includes the drawn priors. Versions that change the market path (B, C, D, E, F, I, K, M) get their market strengths refit the way the nightly job does, so the anchor still reproduces the market at 100. G, H, J and L reuse B's fit.\n\n`;
md += `## The versions\n\n| Version | What changes | Distance from markets alone |\n|---|---|---|\n`;
keys.forEach(k => { md += `| ${k} | ${results[k].label} | ${results[k].fromA} |\n`; });
md += `\nDistance is total variation distance in points: half the sum of absolute differences across the field. Zero means identical to the market.\n\n`;
md += `## First place share, top ten in the live model\n\n| Candidate | ` + keys.join(' | ') + ` |\n|---|` + keys.map(() => '---').join('|') + `|\n`;
top.forEach(id => { md += `| ${nm(id)} | ` + keys.map(k => (results[k].mean[id] || 0).toFixed(1)).join(' | ') + ` |\n`; });
md += `| Someone else | ` + keys.map(k => (results[k].mean.other || 0).toFixed(1)).join(' | ') + ` |\n`;
md += `\nStandard error on B's shares: ` + top.slice(0, 5).map(id => nm(id) + ' ' + results.B.se[id].toFixed(2)).join(', ') + ` points.\n\n`;
md += `## Change from B, with paired standard error\n\nSame seeds in both, so most noise cancels. A change bigger than about two standard errors is real.\n\n| Candidate | ` + keys.slice(2).join(' | ') + ` |\n|---|` + keys.slice(2).map(() => '---').join('|') + `|\n`;
top.forEach(id => { md += `| ${nm(id)} | ` + keys.slice(2).map(k => { const d = results[k].diff[id], s = results[k].diffSe[id]; return (d > 0 ? '+' : '') + d.toFixed(1) + ' (' + s.toFixed(1) + ')'; }).join(' | ') + ` |\n`; });
const heirs = ['sanders', 'khanna', 'elsayed', 'fain', 'stewart', 'warnock'].filter(id => ids.includes(id));
md += `\n## The stripped model (M)\n\nM removes every hand-set input in one go: base ratings (G), the theme table and other environment levers (K), preset heirs, pools and crowding (F). What is left is the market anchor, name ID and favorability, the calendar, momentum, delegates and the convention. Distance from markets alone: ${results.M.fromA} points, against ${results.B.fromA} for the live model.\n\n| Candidate | Markets (A) | Live (B) | Stripped (M) |\n|---|---|---|---|\n`;
top.forEach(id => { md += `| ${nm(id)} | ${(A[id] || 0).toFixed(1)} | ${results.B.mean[id].toFixed(1)} | ${results.M.mean[id].toFixed(1)} |\n`; });
md += `\n## Where AOC's share goes: B vs. D\n\nAOC is out (overrides.json), so in B her seven base units go to her preset heirs. In D they go nowhere in particular: the field splits by strength. Warnock is shown because heirIfOut also triples him when Harris and Ossoff both stay out.\n\n| Candidate | B | D | Change |\n|---|---|---|---|\n`;
heirs.forEach(id => { md += `| ${nm(id)} | ${results.B.mean[id].toFixed(1)} | ${results.D.mean[id].toFixed(1)} | ${(results.D.diff[id] > 0 ? '+' : '') + results.D.diff[id].toFixed(1)} (${results.D.diffSe[id].toFixed(1)}) |\n`; });
md += `\n## How much of the forecast is Kevin's judgment (L)\n\nKevin's ratings are base strength, debate skill and the 1 to 10 attention score. L1 shuffles them at random among candidates. L2 keeps them but multiplies or divides each by up to about 2. ${LDRAWS} draws of ${LPER.toLocaleString('en-US')} simulations each.\n\n| Candidate | B | L1 mean | L1 10th to 90th | L2 mean | L2 10th to 90th |\n|---|---|---|---|---|---|\n`;
top.forEach(id => { md += `| ${nm(id)} | ${results.B.mean[id].toFixed(1)} | ${results.L1.mean[id].toFixed(1)} | ${results.L1.p10[id].toFixed(1)} to ${results.L1.p90[id].toFixed(1)} | ${results.L2.mean[id].toFixed(1)} | ${results.L2.p10[id].toFixed(1)} to ${results.L2.p90[id].toFixed(1)} |\n`; });
const tw = o => Object.keys(o).sort((a, b) => o[b] - o[a]).map(id => nm(id) + ' ' + o[id]).join(', ');
md += `\nWho leads across the ${LDRAWS} draws. L1: ${tw(results.L1.topWins)}. L2: ${tw(results.L2.topWins)}.\n\n`;
md += `## Turning points by version\n\nTop five levers by average swing in first place share, ${PAIRS.toLocaleString('en-US')} matched seed pairs per lever.\n\n| Version | 1 | 2 | 3 | 4 | 5 |\n|---|---|---|---|---|---|\n`;
keys.slice(1).forEach(k => { const h = results[k].heatmap || []; md += `| ${k} | ` + [0, 1, 2, 3, 4].map(i => h[i] ? h[i].key + ' ' + h[i].avgSwing.toFixed(2) : '').join(' | ') + ` |\n`; });
if (BT) {
  md += `\n## 2020 backtest by version\n\nThe 2028 sim on 2020 data as of 2019-12-01 (backtest-2020/), anchor 50, ${BT_RUNS.toLocaleString('en-US')} runs. Biden won. Brier score across the field and log loss on Biden: lower is better. One race cannot rank close versions; this catches a version that breaks.\n\n| Version | Biden | Brier | Log loss | Top three |\n|---|---|---|---|---|\n`;
  ['A'].concat(keys.slice(1)).forEach(k => { const b = BT[k]; if (!b) return; md += `| ${k} | ${b.biden.toFixed(1)} | ${b.brier.toFixed(3)} | ${b.logloss.toFixed(3)} | ${b.top.map(x => x[0] + ' ' + x[1].toFixed(1)).join(', ')} |\n`; });
  md += `\nA here is the corrected PredictIt book on 2019-11-25.\n\n**A leak in the 2020 backtest.** backtest-2020/priors.js sets pAoc to 100, so the sim treats AOC as running in every 2020 run. That fires AOC_IN_MULT on candidates who were real in 2020: Sanders runs at half strength and Khanna at 30 percent in B. D and F remove that, which is why Sanders jumps there. The 2020 result in backtest-2020/results.md carries the same leak.\n`;
}
md += `\n## Lines of code each mechanism touches\n\nLines in the sim core (index.html, up to SIM_CORE_END) that reference each mechanism. Some lines touch more than one.\n\n| Mechanism | Lines |\n|---|---|\n`;
Object.keys(loc).forEach(k => { md += `| ${k} | ${loc[k]} |\n`; });
md += `\n## What this study does not switch off\n\n* Pools still shape the drawn priors (pool share draws), the lesson of 2026 multipliers, Latino voter scenarios and establishment coordination after the early states. C removes pool-based transfers and crowding only.\n* El-Sayed's rule that he runs only when AOC stays out (runIfAocOut) is a run rule, so D keeps it.\n* K keeps the candidate-specific scenarios (Newsom scrutiny, Harris and Pete, Ossoff's Georgia margin) and random branch events.\n* Kevin decides which mechanisms carry into v2.\n`;
fs.writeFileSync(path.join(OUTDIR, 'REPORT.md'), md);
console.log('wrote ablation/REPORT.md in ' + Math.round((Date.now() - t0) / 1000) + 's');
