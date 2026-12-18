// Modelo de nota por pico — cópia fiel da lógica do painel boletim.html (seção "modelo de geografia").
// Se mudar a lógica no painel, atualize aqui também.
const DEFAULT_W = {size:0.55, wind:0.30, period:0.25, tide:0.05}; // wind agora multiplica direto (ver hourEval)
// Calibração v2 (03/10, feedback do Jonathan):
//  - COAST: o swell do ponto offshore perde energia até a costa (1,3 m lá fora não chega na praia)
//  - vento em km/h; acima de 25 km/h prejudica qualquer direção; rajadas contam (vento efetivo = max(médio, 0,9×rajada média dos modelos))
//  - janela de surf de 5h a 18h, contínua em torno do pico (não mais fixa em 3 h)
const COAST = 0.7; // (v2) mantido só como referência
// v5 (06/10): perda até a costa depende do período — mar curto (7 s) perde mais que swell longo
const coastF = p => (p || 7) < 6 ? Math.max(0.2, 0.5 - 0.12 * (6 - (p || 7))) : clamp(0.2 + 0.04 * (p || 7), 0.5, 0.8); // v34 (22/11): período curto (< 6 s) chega bem menor na praia (5 s → 0,38, 4 s → 0,26) // v19 (06/11): piso 0,45 → 0,5 (mar curto de 6–7 s chegava pequeno demais no leste) // 7 s → 0,48 · 10 s → 0,60 · 12 s → 0,68 · 15 s → 0,80
const WWEIGHT = {ec:1, gfs:1, icon:1}; // v8 (07/10): pesos iguais de novo — na quarta o GFS acertou a manhã (noroeste) e o ECMWF errou (sul)
const CALM = 3; // v10: só vento quase parado (< 3 km/h) ou modelos discordando conta como "variável" — v8 era 7: abaixo de 7 km/h a direção não é confiável (modelos discordam, brisa local) → "quase sem vento"
const KMH = 1.852;
const MODELS = {gfs:"GFS-Wave", mf:"MeteoFrance", ec:"ECMWF"};
const WMODELS = {ec:"ECMWF", gfs:"GFS", icon:"ICON"};
const LABELS = [[3.5,"Ruim","--s0"],[5,"Razoável","--s2"],[8.5,"Bom","--s3"],[99,"Clássico","--s4"]]; // v29 (18/11): Bom a partir de 5 (Jonathan: 19/11 com 5,3 "vai tá bom") · v28 (17/11): só 3 categorias + Clássico (Jonathan) — antes Ruim<2, Regular<4, Surfável<6, Bom<8,5
const PTS = ["N","NNE","NE","ENE","L","ESE","SE","SSE","S","SSO","SO","OSO","O","ONO","NO","NNO"];
const norm = a => ((a % 360) + 360) % 360;
const adiff = (a,b) => { const d = Math.abs(norm(a) - norm(b)); return d > 180 ? 360 - d : d; };
const inArc = (x,f,t) => norm(x - f) <= norm(t - f) + 1e-6 || norm(x - f) >= 360 - 1e-6; // v36: tolerância de arredondamento (334,9999° caía fora de [335°, 10°])
const clamp = (x,a,b) => Math.max(a, Math.min(b, x));
const compass = d => d == null ? "–" : PTS[Math.round(norm(d) / 22.5) % 16];
const fmt = (x,n=1) => x == null || isNaN(x) ? "–" : x.toFixed(n).replace(".", ",");
const hourOf = t => +t.slice(11,13);
const dateOf = t => t.slice(0,10);
const label = s => LABELS.find(l => Math.round(s*10)/10 < l[0]); // v32: compara com a nota arredondada (4,97 = 5,0 = Bom)
function circMean(dirs, weights){
  let x=0,y=0; dirs.forEach((d,i)=>{ const w = weights ? weights[i] : 1; x += w*Math.cos(d*Math.PI/180); y += w*Math.sin(d*Math.PI/180); });
  return norm(Math.atan2(y,x)*180/Math.PI);
}
function dirFactor(d, p, sp){
  const [w0,w1] = sp.window, [c0,c1] = sp.core;
  if (inArc(d,c0,c1)) return 1;
  if (inArc(d,w0,w1)){
    let span, dc;
    if (inArc(d,w0,c0)){ span = norm(c0-w0); dc = norm(c0-d); } else { span = norm(w1-c1); dc = norm(d-c1); }
    return 1 - 0.65 * (span ? dc/span : 1);
  }
  const ext = clamp((p - 8) * 4, 0, 25);
  const dist = Math.min(adiff(d,w0), adiff(d,w1));
  return dist < ext ? 0.35 * (1 - dist/ext) : 0;
}
function components(fc, m, i){
  const W = fc.wave[m]; if (!W) return [];
  const out = [];
  if (W.s1){
    for (const k of ["s1","s2","ww"]){ const c = W[k]; if (c && c.h && c.h[i] != null && c.d[i] != null && c.h[i] > 0.05 && !(k === "ww" && (c.p[i] || 0) < 4)) out.push( /* v34: mar de vento < 4 s não vira onda na praia */ {h:c.h[i], p:c.p[i] || 0, d:c.d[i], k}); }
  }
  if (!out.length && W.h && W.h[i] != null) out.push({h:W.h[i], p:W.p[i] || 0, d:W.d[i], k:"tot"});
  return out;
}
function atBeach(comps, sp){
  let e2 = 0, dom = null, domE = -1;
  for (const c of comps){
    let f = dirFactor(c.d, c.p, sp);
    // v10 (11/10): em alguns picos uma faixa de direção só "encaixa" com energia (ex.: sudeste no Matadeiro, por causa do costão)
    // potência da onda ~ 0,49 · H² · T (kW/m); abaixo de minPower a ondulação entra fraca
    const gt = sp.energyGate;
    if (gt && inArc(c.d, gt.from, gt.to)){ const P = 0.49 * c.h * c.h * (c.p || 7); f *= clamp(P / gt.minPower, gt.floor ?? 0.35, 1); }
    // v15 (04/11): sombra de ilha (Ilha do Campeche segura parte do leste no Campeche central)
    const sh = sp.islandShadow; if (sh && inArc(c.d, sh.from, sh.to)) f *= sh.factor;
    const e = c.h * coastF(c.p) * sp.exposure * f; e2 += e*e; if (e > domE){ domE = e; dom = c; } }
  return comps.length ? {H: Math.sqrt(e2) * (typeof HSCALE !== "undefined" ? HSCALE : 1), dom} : null; // HSCALE: ajuste manual do tamanho (Jonathan)
}
function sizeScore(H, z){
  if (H <= 0) return 0;
  if (H < z.min) return 0.15 * H / z.min;
  if (H < z.ideal) return 0.15 + 0.85 * (H - z.min) / (z.ideal - z.min);
  if (H <= z.max) return 1 - 0.3 * (H - z.ideal) / (z.max - z.ideal);
  return Math.max(0.05, 0.7 - 0.7 * (H - z.max) / z.max);
}
function periodScore(p){ if (p < 5) return 0.1; if (p < 6) return 0.1 + 0.25*(p-5); if (p < 8) return 0.35 + 0.075*(p-6); // v19: 6–7 s vale um pouco mais (06/11: "boas ondas" com 6,5 s)
   if (p < 12) return 0.5 + 0.4*(p-8)/4; if (p < 15) return 0.9 + 0.1*(p-12)/3; return 1; } // v4: 8 s = 0,5 · 10 s = 0,7 · 12 s = 0,9
function windEval(s, d, sp, g, agree){ // s e g em nós (como vem da Open-Meteo)
  let e = Math.max(s, g != null ? 0.45 * g : 0) * KMH; // km/h efetivo (v11: rajada pesa menos — 4 km/h com rajada de 20 é fraco)
  let sheltered = false;
  const eRaw = e;
  if (sp.shelter && inArc(d, sp.shelter.from, sp.shelter.to)){ e *= sp.shelter.factor; sheltered = true; }
  const a = adiff(d, sp.offshore);
  // v4 (06/10): três tipos, como o surfista fala — terral, lateral, maral
  let q, kind;
  if (a <= 45){ q = 1; kind = "terral"; }
  else if (a <= 90){ q = 1 - 0.35*(a-45)/45; kind = "lateral"; }       // lateral puxando pra terral
  else if (a <= 135){ q = 0.65 - 0.3*(a-90)/45; kind = "lateral"; }   // lateral puxando pra maral
  else { q = Math.max(0.1, 0.35 - 0.25*(a-135)/45); kind = "maral"; }
  // regras locais (calibração 05/10): vento de sul/sudeste estraga as praias viradas pro leste;
  // em Matadeiro/Armação (e no norte, Ingleses/Barra) o sul funciona
  const inAny = arcs => (arcs || []).some(r => inArc(d, r[0], r[1]));
  const bad = inAny(sp.badWind); let okw = false;
  if (bad){ q = Math.min(q, 0.12); kind = "maral"; }
  else if (inAny(sp.goodWind)){ q = Math.max(q, 0.95); kind = "terral"; }
  // v16 (04/11): direções laterais que não atrapalham quando o vento é fraco a moderado (ex.: norte nas praias do leste)
  else if (inAny(sp.okWind)){ // v17 (04/11): norte nas praias do leste — fraco não atrapalha; moderado/rajado já encrespa
    if (e < 10){ q = Math.max(q, 0.95); okw = true; if (sp.okWindMod && inArc(d, 330, 360)) kind = "terral"; } // v36: norte/noroeste fraco também é meio terral (v33 valia só 10–15 km/h)
    // v27 (17/11): em picos com okWindMod (Campeche, Morro, Joaquina, Mole) norte moderado (até 22 km/h) ainda dá condição razoável
    // v32 (18/11): norte até 15 km/h efetivos nesses picos é bom (19/11 Campeche "bom" com ~13 km/h); 15–22 fica razoável (18/11, ~17 km/h)
    else if (sp.okWindMod && e <= 15){ q = Math.max(Math.min(q, 0.5), 1.0); if (inArc(d, 330, 360)) kind = "terral"; } // v33: norte/noroeste é meio terral nessas praias (Jonathan, 19/11)
    else if (sp.okWindMod && e <= 22) q = Math.max(Math.min(q, 0.5), sp.okWindMod);
    else q = Math.min(q, 0.5); }
  const sm = s * KMH * (sheltered ? sp.shelter.factor : 1);            // vento médio (sem rajada) em km/h
  // v10 (11/10): mesmo fraco, vento de direção ruim "encrespa" o mar. Pesa a partir de 2 km/h (cheio em 16);
  // nos arcos ruins do pico (badWind) pesa mais rápido (cheio em 9 km/h)
  const dirSc = 1 - (1 - q) * clamp(bad ? (sm - 1) / 6 : (sm - 2) / 14, 0, 1); // v19: nos arcos ruins pesa já a partir de 1 km/h (cheio em 7)
  if (sm < CALM || (agree != null && agree < 0.5)) kind = "calmo";
  // v24 (16/11): vento moderado já balança o mar mesmo terral/abrigado (16/11: sul ~10–15 km/h com rajada 20–30,
  // Matadeiro/Barra/Armação crespos). Antes só descontava acima de 20 km/h; agora a partir de 6 (−35% em 20, −45% em 25)
  // v24: o abrigo segura só metade do efeito do vento no mar (a ondulação chega mexida de fora)
  const eF = sheltered ? eRaw * (1 + sp.shelter.factor) / 2 : e;
  const force = eF <= 6 ? 1 : eF <= 20 ? 1 - 0.35*(eF-6)/14 : eF <= 25 ? 0.65 - 0.1*(eF-20)/5 : Math.max(0.08, 0.55 - 0.47*(eF-25)/10);
  // v18 (05/11): rajada forte mexe o mar mesmo em pico abrigado — acima de 35 km/h desconta (−3% por km/h, até −45%)
  const gk = g != null ? g * KMH : 0; const gustF = gk > 35 ? Math.max(0.55, 1 - 0.03*(gk - 35)) : 1;
  const level = e < 10 ? "fraco" : e <= 25 ? "moderado" : "forte"; // v9 (07/10): ~12–13 km/h com rajada de 20 já é moderado pro Jonathan
  return {sc: dirSc * force * gustF, kind, level, sheltered, eff: e, ok: okw, gust: gk};
}
function tideScore(lv, pref){
  if (lv == null || pref === "qualquer") return 1;
  if (pref === "baixa") return 1 - 0.6*lv;
  if (pref === "cheia") return 0.4 + 0.6*lv;
  return 1 - Math.abs(lv - 0.5) * 0.8; // v7: maré fora da ideal desconta menos ("fecha mais, mas ainda rola")
}
function windAt(fc, i){
  // v5: média VETORIAL ponderada (sul 10 km/h + norte 4 km/h = sul fraco, e não um nordeste inventado)
  let x=0, y=0, sw=0, ws=0, gs=0, gw=0; const per={}, gv=[];
  for (const m of Object.keys(WMODELS)){ const W = fc.wind[m]; if (!W || W.s[i] == null || W.d[i] == null) continue;
    const k = WWEIGHT[m] || 1, r = W.d[i]*Math.PI/180;
    x += k*W.s[i]*Math.cos(r); y += k*W.s[i]*Math.sin(r); ws += k*W.s[i]; sw += k;
    if (W.g && W.g[i] != null){ gs += k*W.g[i]; gw += k; gv.push(W.g[i]); }
    per[m] = {s:W.s[i], d:W.d[i]}; }
  if (!sw) return null;
  const d = norm(Math.atan2(y,x)*180/Math.PI);
  const agree = Math.hypot(x,y) / ws;           // 1 = todos na mesma direção · ~0 = direções opostas
  // v24 (16/11): a média dos modelos subestima a força quando um deles dá mais vento (16/11: média ~8 km/h, ECMWF 13–17 com
  // rajada 26–35; no mar estava sul moderado/forte). Força = metade do caminho entre a média e o modelo mais forte.
  const sv = Object.values(per).map(o => o.s), sMean = ws/sw, sMax = Math.max(...sv);
  const gMean = gw ? gs/gw : null, gMax = gv.length ? Math.max(...gv) : null;
  return {s: sMean + 0.5*(sMax - sMean), d, g: gMean != null ? gMean + 0.5*(gMax - gMean) : null, gMax, per, agree};
}
function tideInfo(fc, i, day){
  const T = fc.tide; if (!T || T[i] == null) return null;
  const idx = fc.t.map((t,j)=>[t,j]).filter(([t])=>dateOf(t)===day).map(([,j])=>j).filter(j=>T[j]!=null);
  const vals = idx.map(j=>T[j]); const lo = Math.min(...vals), hi = Math.max(...vals);
  const lv = hi - lo > 0.05 ? (T[i]-lo)/(hi-lo) : 0.5;
  const nx = T[i+1] != null && dateOf(fc.t[i+1]||"")===day ? T[i+1] : null, pv = T[i-1] != null ? T[i-1] : null;
  const dlt = nx != null ? nx - T[i] : (pv != null ? T[i] - pv : 0);
  const trend = Math.abs(dlt) < 0.02 ? (lv > 0.5 ? "estofo de cheia" : "estofo de baixa") : (dlt > 0 ? "enchendo" : "vazando");
  return {v:T[i], lv, trend};
}
function hourEval(fc, i, sp, day, w){
  const per = {}, Hs = [], ps = [], ds = [], es = [];
  for (const m of Object.keys(MODELS)){
    const r = atBeach(components(fc, m, i), sp);
    if (r){ per[m] = r; Hs.push(r.H); ps.push(r.dom.p); ds.push(r.dom.d); es.push(r.H); }
  }
  if (!Hs.length) return null;
  const H = Hs.reduce((a,b)=>a+b,0)/Hs.length;
  const p = ps.reduce((a,b)=>a+b,0)/ps.length;
  const dir = circMean(ds, es.map(e=>e+0.01));
  const wind = windAt(fc, i);
  let we = wind ? windEval(wind.s, wind.d, sp, wind.g, wind.agree) : {sc:0.7, kind:"sem dado"};
  // v13 (01/11): brisa terral da manhã — até 9h, com vento fraco (< 6 km/h) os modelos erram a direção local;
  // na prática entra terral (31/10 no Matadeiro: modelos davam sudeste 3–5 km/h, no mar estava bem terral)
  // v25 (17/11): só vale com rajada fraca (< 13 km/h) e fora dos arcos ruins do pico — nordeste com rajada de 15+ é vento de verdade
  const inBad = (sp.badWind || []).some(r => inArc(wind ? wind.d : 0, r[0], r[1]));
  if (wind && hourOf(fc.t[i]) <= 9 && wind.s * KMH < 6 && (wind.g == null || wind.g * KMH < 13) && !inBad && we.kind !== "terral")
    we = {...we, sc: Math.max(we.sc, 0.98), kind: "terral", level: "fraco", landBreeze: true};
  const tide = tideInfo(fc, i, day);
  const parts = {size:sizeScore(H, sp.size), wind:we.sc, period:periodScore(p), tide:tideScore(tide && tide.lv, sp.tide)};
  // tamanho, período e maré: média geométrica ponderada; vento multiplica direto (vento forte derruba a nota)
  const tw = w.size + w.period + w.tide;
  let s = 1; for (const k of ["size","period","tide"]) s *= Math.pow(Math.max(parts[k], 0.001), w[k] / tw);
  s *= parts.wind;
  const spread = Hs.length > 1 ? (Math.max(...Hs) - Math.min(...Hs)) / Math.max(H, 0.3) : 0;
  return {i, t:fc.t[i], score:10*s, H, p, dir, wind, we, tide, parts, spread};
}
function spotDay(fc, sp, day, w){
  const hrs = [];
  fc.t.forEach((t,i)=>{ if (dateOf(t)===day){ const e = hourEval(fc,i,sp,day,w); if (e) hrs.push(e); } });
  const surf = hrs.filter(h => hourOf(h.t) >= 5 && hourOf(h.t) <= 18);
  if (!surf.length) return {hrs, best:null};
  // janela: bloco contínuo em torno da melhor hora, com nota >= pico - 1,5
  let k = surf.reduce((bi,h,j,a)=> h.score > a[bi].score ? j : bi, 0);
  const thr = Math.max(surf[k].score - 1.5, 3);
  let a = k, b = k;
  while (a > 0 && surf[a-1].score >= thr) a--;
  while (b < surf.length-1 && surf[b+1].score >= thr) b++;
  const win = surf.slice(a, b+1);
  const avg = win.reduce((x,h)=>x+h.score,0)/win.length;
  const mid = win[Math.floor(win.length/2)];
  return {hrs, best:{avg, from:hourOf(win[0].t), to:hourOf(win[win.length-1].t)+1, mid, peak:surf[k]}};
}
