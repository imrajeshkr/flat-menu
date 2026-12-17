// Flat Menu app. Data: Supabase (auth, invite-only rows, realtime). Menu data: /app/data.js, recipes: /menu/recipes.js.
(() => {
const SB = supabase.createClient('https://voyhubujiwhjqrtmtaqc.supabase.co', window.SB_KEY);
const R = window.RECIPES || {};
const RH = window.RECIPES_HI || {};
const COOK = new URLSearchParams(location.search).get('cook');
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat'];
const FULL = {Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday',Sun:'Sunday'};
const HI_DAY = {Mon:'सोमवार',Tue:'मंगलवार',Wed:'बुधवार',Thu:'गुरुवार',Fri:'शुक्रवार',Sat:'शनिवार',Sun:'रविवार'};
const SL = {L:'Lunch',D:'Dinner'};
const VOTERS = ['Harshit','Ajay','Rajesh'];
const SOAK = ['Rajma','Kabuli chana','Whole urad'];
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const START = new Date(2026, 11, 7);
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const parse = k => { const [y,m,d] = k.split('-').map(Number); return new Date(y, m-1, d); };
const LS = {get:(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const ICON = {
  bell:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  play:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  bigplay:'<svg width="26" height="26" viewBox="0 0 24 24" fill="#1C211D" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  back:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  x:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  week:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>',
  rec:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/></svg>',
  shop:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 4h2l2.5 11h11L21 7H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/></svg>',
  act:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
  g:'<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>'
};

// ---------- state ----------
const S = { navs:0, rq:'', scan:null, push:null, appLang:LS.get('appLang','en'), user:null, flat:null, members:[], me:null, swaps:{}, out:new Set(), outBy:{}, fridge:new Set(), pantry:{}, cooked:{}, ratings:[], cookedAll:[], votes:[], ticks:new Set(), prep:{}, activity:[], off:0, sel:null, lang:LS.get('cookLang','hi'), cookView:null };

// ---------- menu maths ----------
const today = () => new Date();
const dow = () => (today().getDay() + 6) % 7; // Mon 0 .. Sun 6
function weekOf(mon){
  const idx = Math.round((mon - START) / (7*864e5));
  return { mon, key: ymd(mon), type: ((idx % 2) + 2) % 2 ? 'B' : 'A', dates: [...Array(7)].map((_,i) => addDays(mon, i)) };
}
const week = o => { const t = today(); return weekOf(addDays(new Date(t.getFullYear(), t.getMonth(), t.getDate()), -dow() + 7*o)); };
const weekByKey = k => weekOf(parse(k));
function meal(w, di, slot){
  const base = PLAN[w.type][di][slot === 'L' ? 0 : 1];
  const sw = S.swaps[`${w.key}|${DAYS[di]}|${slot}`];
  const ok = sw && D[sw.d];
  return { id: ok ? sw.d : base, base, by: ok ? sw.by : null, day: DAYS[di], di, slot, w, date: w.dates[di] };
}
const name = id => D[id] ? D[id][0] : id;
const HI = () => !S.cookView && S.appLang === 'hi';
const t = s => (HI() && HI_UI[s]) || s;
const dn = id => HI() ? (HI_DISH[id] || name(id)) : name(id);
const ingName = n => HI() ? (HI_ING[n] || n) : n;
const dayFull = d => HI() ? HI_DAY[d] : FULL[d];
const thumb = (id, q = 'mqdefault') => R[id] ? `https://i.ytimg.com/vi/${R[id].v}/${q}.jpg` : '';
const WA_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>';
// One WhatsApp message for the cook: date, both dishes (Hindi + English), video links, soak note, cook link.
function cookMsg(w, di, label){
  const L = meal(w, di, 'L'), Dn = meal(w, di, 'D'), dt = w.dates[di];
  const vid = id => R[id] ? `\nVideo: https://youtu.be/${R[id].v}` : '';
  const line = (lab, m) => `*${lab}:* ${HI_DISH[m.id] || name(m.id)} (${name(m.id)})${side(m.id) ? ` · ${side(m.id)}` : ''}${vid(m.id)}`;
  const soak = [L, Dn].filter(m => isSoak(m.id)).map(m => `${HI_DISH[m.id] || name(m.id)} की दाल रात को भिगो दी गई है।`).join(' ');
  const out = [L, Dn].flatMap(m => needsOut(m.id));
  return `*${label} · ${HI_DAY[DAYS[di]]}, ${dt.getDate()} ${MON[dt.getMonth()]}*\n\n${line('दोपहर (Lunch)', L)}\n\n${line('रात (Dinner)', Dn)}${soak ? `\n\n${soak}` : ''}${out.length ? `\n\n${[...new Set(out)].map(n => HI_ING[n] || n).join(', ')} खत्म है।` : ''}${S.flat?.cook_token ? `\n\nपूरा मेन्यू और recipe: ${location.origin}/?cook=${S.flat.cook_token}` : ''}`;
}
const range = w => { const a = w.dates[0], b = w.dates[6]; return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MON[b.getMonth()]}` : `${a.getDate()} ${MON[a.getMonth()]} – ${b.getDate()} ${MON[b.getMonth()]}`; };
// meals still to come this week (from today); on Sunday, next week
function upcoming(){
  const d = dow();
  const w = d === 6 ? week(1) : week(0), from = d === 6 ? 0 : d, out = [];
  for (let i = from; i < 6; i++) ['L','D'].forEach(s => out.push(meal(w, i, s)));
  return out;
}
const needsOut = id => (D[id][5] || []).map(x => x[0]).filter(n => S.out.has(n));
function votesText(v){
  const c = {L:0,O:0,S:0}; [...v].forEach(x => { if (c[x] !== undefined) c[x]++; });
  if (c.L === 3) return 'Loved by all 3';
  const p = []; if (c.L) p.push(`${c.L} loved`); if (c.O) p.push(`${c.O} OK`); if (c.S) p.push(`${c.S} skip`);
  return p.join(', ') || 'Not rated yet';
}
const score = id => [...D[id][3]].reduce((a,c) => a + (c==='L'?2:c==='O'?1:c==='S'?-3:1), 0) + 1.5 * dishNet(id);
const soakFor = id => (D[id][5] || []).filter(([n]) => SOAK.includes(n)).map(([n,q]) => `${q} g ${n === 'Whole urad' ? 'urad' : n.toLowerCase()}`).join(' + ');
const isSoak = id => !!D[id][6];
function tomorrowMeals(){
  const d = dow();
  if (d === 5) return { date: addDays(today(), 1), meals: [] };
  const w = d === 6 ? week(1) : week(0), di = d === 6 ? 0 : d + 1;
  return { date: w.dates[di], meals: ['L','D'].map(s => meal(w, di, s)) };
}
function soakPlan(){
  // every soak meal still ahead, with the night it must be soaked
  const list = [];
  const ahead = upcoming().filter(m => isSoak(m.id));
  ahead.forEach(m => { const night = addDays(m.date, -1); if (ymd(m.date) > ymd(today()) || dow() === 6) list.push({ m, night, key: ymd(m.date) }); });
  return list;
}
// shopping for the meals still to come
const fmt = (q,u) => { if (u==='g'||u==='ml'){ const big = u==='g'?'kg':'L'; return q>=1000 ? `${+(q/1000).toFixed(2)} ${big}` : `${q} ${u}`; } const fr = q => { const w = Math.floor(q), r = q - w; return (w || '') + (r >= .5 ? '½' : '') || '½'; }; return u==='pc' ? fr(q) : `${fr(q)} ${u}${q>1&&u!=='pack'?'es':''}`; };
function shopMeals(){
  const d = dow();
  if (d >= 5) { const w = week(1); return DAYS.flatMap((_, i) => ['L','D'].map(s => meal(w, i, s))); }
  const w = week(0), out = [];
  for (let i = d + 1; i < 6; i++) ['L','D'].forEach(s => out.push(meal(w, i, s)));
  return out;
}
function shopping(){
  const ms = shopMeals(); if (!ms.length) return [];
  const tot = {}, days = {};
  mealsBetween(today(), mealAt(ms[ms.length - 1])).forEach(m => Object.entries(uses(m.id)).forEach(([n, q]) => { tot[n] = (tot[n] || 0) + q; (days[n] = days[n] || new Set()).add(m.day); }));
  return Object.keys(tot).map(n => { const u = unitOf(n), have = stockNow(n), short = have == null ? tot[n] : Math.max(0, tot[n] - have);
    return { n, need: tot[n], have, short, q: fmt(roundUp(short || tot[n], u), u), days: [...days[n]].join(', '), grp: (ING[n] || ['Other'])[0] }; });
}
const shopWeek = () => (dow() >= 5 ? week(1) : week(0)).key;
// dishes already on this week's menu rank lower as swap picks
const onWeek = (w, id) => DAYS.reduce((n, _, i) => n + ['L','D'].filter(s => meal(w, i, s).id === id).length, 0);

// ---------- kitchen stock bank ----------
// A pantry row is how much we had at one moment (as_of). Every meal cooked after that moment takes its
// share of the recipe, so the amount "now" is an estimate that photos, bills and taps correct.
const MT = { L: 13, D: 20 };
const mealAt = m => { const d = new Date(m.date); d.setHours(MT[m.slot], 0, 0, 0); return d; };
const unitOf = n => (ING[n] || ['', 'g'])[1];
function uses(id){
  const d = D[id], u = {}; const add = (n, q) => u[n] = (u[n] || 0) + q;
  d[5].forEach(([n, q]) => add(n, q)); if (d[1] === 'c') add('Rice', 250); else add('Atta', d[1] === 'p' ? 400 : 300); if (/dahi/.test(side(id))) add('Curd', 450);
  return u;
}
function mealsBetween(a, b){ // meals served after a, up to b
  const out = [];
  for (let d = new Date(a.getFullYear(), a.getMonth(), a.getDate()); d <= b; d = addDays(d, 1)){
    const di = (d.getDay() + 6) % 7; if (di === 6) continue;
    const w = weekOf(addDays(d, -di));
    ['L','D'].forEach(s => { const m = meal(w, di, s), at = mealAt(m); if (at > a && at <= b) out.push(m); });
  }
  return out;
}
function stockNow(n){
  if (S.out.has(n)) return 0;
  const p = S.pantry[n]; if (!p) return null;
  const used = mealsBetween(new Date(p.as_of), today()).reduce((s, m) => s + (uses(m.id)[n] || 0), 0);
  return Math.max(0, +p.qty - used);
}
const weekEnd = () => { const w = dow() === 6 ? week(1) : week(0); const e = new Date(w.dates[5]); e.setHours(23, 0, 0, 0); return e; };
function runway(n, until = addDays(today(), 8)){ // first upcoming meal the stock can't cover
  const h = stockNow(n); if (h == null) return { h: null };
  let left = h;
  for (const m of mealsBetween(today(), until)){ const q = uses(m.id)[n]; if (!q) continue; left -= q; if (left < -1e-6) return { h, short: m }; }
  return { h };
}
const roundUp = (q, u) => u === 'g' || u === 'ml' ? Math.ceil(q / 50) * 50 : u === 'pc' ? Math.ceil(q * 2) / 2 : Math.ceil(q);
const est = (n, q) => { if (q == null) return ''; const u = unitOf(n); const r = u === 'g' || u === 'ml' ? Math.round(q / 10) * 10 : Math.round(q * 2) / 2; return r <= 0 ? (HI() ? 'खत्म' : 'none') : `~${fmt(r, u)}`; };
const mealLabel = m => { const k = ymd(m.date), td = ymd(today()), tm = ymd(addDays(today(), 1)); const s = HI() ? t(SL[m.slot]) : SL[m.slot].toLowerCase(); return k === td ? `${HI() ? 'आज' : 'today'} ${s}` : k === ymd(addDays(today(), -1)) ? `${HI() ? 'कल' : 'yesterday'} ${s}` : k === tm ? `${HI() ? 'कल' : 'tomorrow'} ${s}` : `${m.day} ${s}`; };
const SRC = { scan: ['photo', 'फोटो'], receipt: ['bill', 'बिल'], manual: ['set by hand', 'हाथ से'], cook: ['marked out', 'खत्म'], order: ['bought', 'खरीदा'] };
const srcLabel = p => `${(SRC[p.source] || [p.source, p.source])[HI() ? 1 : 0]} · ${ago(p.as_of)}`;
async function setStock(item, qty, source){
  const { error } = await SB.from('pantry').upsert({ flat_id: S.flat.id, item, qty: Math.max(0, Math.round(qty * 100) / 100), as_of: new Date().toISOString(), source }, { onConflict: 'flat_id,item' });
  if (error) { toast('Could not save'); return false; }
  return true;
}

// ---------- data ----------
async function loadAll(){
  if (!S.flat) return;
  const since = week(-1).key;
  const since95 = ymd(addDays(today(), -95));
  const [sw, out, fr, tk, pr, ac, mem, rt, mc] = await Promise.all([
    SB.from('swaps').select('week,day,slot,dish,by_name,at').gte('week', since),
    SB.from('stock_out').select('item,by_name,at'),
    SB.from('pantry').select('item,qty,as_of,source,by_name'),
    SB.from('shop_ticks').select('week,item').eq('week', shopWeek()),
    SB.from('prep_done').select('for_date,by_name,at').gte('for_date', ymd(addDays(today(), -1))),
    SB.from('activity').select('id,kind,data,by_user,by_name,at').order('at', {ascending:false}).limit(60),
    SB.from('members').select('user_id,name,role,joined_at').order('joined_at'),
    SB.from('ratings').select('for_date,slot,user_id,dish,vote,note,by_name,at').gte('for_date', since95),
    SB.from('meals_cooked').select('for_date,slot,dish,at').gte('for_date', since95)
  ]);
  S.ratings = rt.data || []; S.cookedAll = mc.data || [];
  S.swaps = {}; (sw.data||[]).forEach(r => S.swaps[`${r.week}|${r.day}|${r.slot}`] = { d: r.dish, by: r.by_name || 'Someone', at: r.at });
  S.out = new Set((out.data||[]).map(r => r.item)); S.outBy = {}; (out.data||[]).forEach(r => S.outBy[r.item] = r);
  S.pantry = {}; (fr.data||[]).forEach(r => S.pantry[r.item] = r);
  S.fridge = new Set(Object.keys(ING).filter(n => (stockNow(n) || 0) > 0));
  S.ticks = new Set((tk.data||[]).map(r => r.item));
  S.prep = {}; (pr.data||[]).forEach(r => S.prep[r.for_date] = r);
  S.activity = ac.data || [];
  const lastF = S.activity.find(a => a.kind === 'fridge' || a.kind === 'receipt'); S.fridgeAt = lastF?.at; S.fridgeBy = lastF?.by_name;
  S.members = mem.data || [];
  render();
}
let tmr = null;
const reload = () => { clearTimeout(tmr); tmr = setTimeout(() => S.cookView ? loadCook() : loadAll(), 250); };

// ---------- ui helpers ----------
let toastT;
function toast(t){ const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2600); }
const go = h => { location.hash = h; };
const ago = at => { const s = (Date.now() - new Date(at)) / 1000; if (s < 60) return 'just now'; if (s < 3600) return `${Math.floor(s/60)} min ago`; const d = new Date(at); const t = d.toTimeString().slice(0,5); if (ymd(d) === ymd(today())) return t; if (ymd(d) === ymd(addDays(today(),-1))) return `Yesterday ${t}`; return `${d.getDate()} ${MON[d.getMonth()]} ${t}`; };
const hhmm = at => new Date(at).toTimeString().slice(0,5);
const unread = () => { const seen = LS.get('flatSeen', 0); return S.activity.some(a => a.by_user !== S.user?.id && new Date(a.at).getTime() > seen); };
const nav = cur => `<nav class="tabs" aria-label="Main">${[['','Week',ICON.week],['recipes','Recipes',ICON.rec],['shop','Shopping',ICON.shop],['activity','Activity',ICON.act]].map(([h,l,i]) => `<a href="#${h}"${cur===h?' aria-current="page"':''}>${i}${t(l)}${h==='activity'&&unread()?'<span class="dot" aria-label="new"></span>':''}</a>`).join('')}</nav>`;
// Back goes to the previous screen in the app; opened directly from a link, it goes to its parent screen.
const head = (title, backTo = '', x = false, extra = '') => `<div class="hd"><button class="back" data-act="back" data-to="${backTo}" aria-label="Back">${x ? ICON.x : ICON.back}</button><h1>${esc(title)}</h1>${extra}</div>`;
async function copy(t){ try { await navigator.clipboard.writeText(t); toast('Copied'); } catch(e) { toast('Copy blocked'); } }
const wa = t => `https://wa.me/?text=${encodeURIComponent(t)}`;

// ---------- screens ----------
function home(){
  const d = dow(), w = week(S.off);
  const tile = (m, lab) => `<div class="meal${m.slot==='L'?' l':''}">
     <a class="mimg" href="#recipe/${m.id}" aria-label="Recipe and video: ${esc(name(m.id))}">${thumb(m.id)?`<img src="${thumb(m.id)}" alt="" loading="lazy">`:''}<span class="pbadge">${ICON.play}</span></a>
     <div class="mbody"><small>${esc(lab)}${side(m.id) ? ' · ' + esc(side(m.id).split(' · ')[0]) : ''}</small><strong>${esc(dn(m.id))}</strong>${m.by?`<span class="sw">${t('swapped by')} ${esc(m.by)}</span>`:''}${needsOut(m.id).length?`<span class="sw" style="color:var(--red)">${esc(needsOut(m.id).map(ingName).join(', '))} ${t('out')}</span>`:''}</div>
     <div class="macts"><a href="#recipe/${m.id}">${ICON.play}${t('Recipe')}</a><a href="#swap/${m.w.key}/${m.day}/${m.slot}">⇄ ${t('Swap')}</a></div></div>`;
  let todayCard = '';
  if (S.off === 0){
    const sun = d === 6, tw = sun ? week(1) : week(0), di = sun ? 0 : d, L = meal(tw, di, 'L'), Dn = meal(tw, di, 'D');
    todayCard = `<div class="today"><div class="lab"><b>${sun ? `${t('Today')}, ${dayFull('Sun')} · ${HI()?'कुक की छुट्टी':"cook's off"}` : `${t('Today')}, ${dayFull(DAYS[d])}`}</b><span>${sun ? t('Tomorrow') : `~${D[L.id][2] + D[Dn.id][2]} g ${t('protein')}`}</span></div>
      <div class="two">${tile(L, sun ? `${t('Tomorrow')} ${t('Lunch').toLowerCase()}` : t('Lunch'))}${tile(Dn, sun ? `${t('Tomorrow')} ${t('Dinner').toLowerCase()}` : t('Dinner'))}</div>
      <a class="btn wa" href="${wa(cookMsg(tw, di, sun ? 'कल का खाना' : 'आज का खाना'))}" target="_blank" rel="noopener">${WA_ICON}${t(sun ? "Send tomorrow's menu to cook" : "Send today's menu to cook")}</a></div>`;
  }
  // alerts
  const alerts = [];
  if (S.off === 0) { const rc = rateCard(); if (rc) alerts.push(rc); const kc = kitchenCheck(); if (kc) alerts.push(kc); }
  const broken = upcoming().filter(m => needsOut(m.id).length);
  [...new Set(broken.flatMap(m => needsOut(m.id)))].forEach(item => {
    const ms = broken.filter(m => needsOut(m.id).includes(item));
    alerts.push(`<a class="alert" href="#stock/${encodeURIComponent(item)}"><span class="ic">!</span><span><b>${esc(ingName(item))} ${HI()?'खत्म है':'is out'}</b><span>${ms.map(m => `${m.day} ${t(SL[m.slot]).toLowerCase()}`).join(', ')} ${HI()?'बदलना है · टैप करें':`need${ms.length===1?'s':''} a fix · tap`}</span></span></a>`);
  });
  const tm = tomorrowMeals(), soak = tm.meals.filter(m => isSoak(m.id)), done = S.prep[ymd(tm.date)];
  if (soak.length && !done) alerts.push(`<a class="alert" href="#prep"><span class="ic">💧</span><span><b>${HI()?'आज रात भिगोएं':'Soak tonight'}: ${esc(soak.map(m => soakFor(m.id)).join(' + '))}</b><span>${HI()?'कल के लिए':"For tomorrow's"} ${esc(soak.map(m => dn(m.id)).join(', '))}</span></span></a>`);
  if ((S.push === 'off' || S.push === 'ios-install') && !LS.get('pushAsked', false)) alerts.push(`<div class="alert" style="box-shadow:inset 0 0 0 1.5px var(--line);background:#fff"><span class="ic" style="background:var(--gs)">🔔</span><span style="flex:1"><b>${HI()?'फ़ोन अलर्ट चालू करें':'Get alerts on this phone'}</b><span style="color:var(--mut)">${HI()?'बदलाव, खत्म सामान और भिगोने की याद':'Swaps, out-of-stock and the 21:30 soak reminder'}</span></span><a class="btn sm" href="#settings" style="min-height:40px">${HI()?'चालू':'Set up'}</a><button class="x" data-act="pushlater" aria-label="Not now">${ICON.x}</button></div>`);
  // week rows
  const start = S.off === 0 ? (d === 6 ? 6 : d + 1) : 0;
  let rows = '';
  for (let i = start; i < 6; i++){
    const cells = ['L','D'].map(s => { const m = meal(w, i, s); const prev = i ? DAYS[i-1] : 'Sun'; const notes = [m.by ? `${t('swapped by')} ${esc(m.by)}` : '', isSoak(m.id) ? `${t('soak')} ${prev}` : ''].filter(Boolean).join(' · ');
      return `<a class="cell${m.by?' swapped':''}" href="#swap/${w.key}/${m.day}/${s}"><span>${esc(dn(m.id))}${D[m.id][1]==='c'?` <em>· ${t('rice')}</em>`:''}</span>${notes?`<small>${notes}</small>`:''}${needsOut(m.id).length?`<small style="color:var(--red)">${esc(needsOut(m.id).map(ingName).join(', '))} ${t('out')}</small>`:''}</a>`; }).join('');
    rows += `<div class="day"><b>${DAYS[i]}<small>${w.dates[i].getDate()} ${MON[w.dates[i].getMonth()]}</small></b>${cells}</div>`;
  }
  const nx = week(S.off + 1);
  rows += `<div class="off">${HI()?'रवि · कुक की छुट्टी। सोमवार':"Sun · cook's off. Monday"}: ${esc(dn(meal(nx,0,'L').id))} + ${esc(dn(meal(nx,0,'D').id))}</div>`;
  const initial = (S.me || '?')[0].toUpperCase();
  return `<div class="scr"><div class="band"><div class="top"><div><h1 style="font-size:28px">${t('Flat menu')}</h1><p class="sub">${t(S.off?'Next week':'This week')}, ${range(w)} · menu ${w.type}</p><div class="wk" role="group" aria-label="Which week"><button data-act="off" data-v="0" aria-pressed="${S.off===0}">${t('This week')}</button><button data-act="off" data-v="1" aria-pressed="${S.off===1}">${t('Next week')}</button></div></div><div class="icons"><a class="ib" href="#activity" aria-label="Activity${unread()?', new':''}">${ICON.bell}${unread()?'<span class="dot"></span>':''}</a><a class="ib" href="#settings" aria-label="Settings and profile">${esc(initial)}</a></div></div>${todayCard}</div>
  <div class="body">${alerts.join('')}<div class="hrow"><h2>${t(S.off?'Next week':start===0?'This week':'Rest of the week')}</h2><span>${t('Tap a meal to swap')}</span></div>${rows}
  <div style="display:flex;gap:18px"><a class="minor" href="#pantry">${t('Kitchen stock')}</a><a class="minor" href="#stock">${t('Something ran out?')}</a><a class="minor" href="#prep">${t('Soaking plan')}</a></div></div></div>${nav('')}`;
}

function swapScreen(wk, day, slot){
  const w = weekByKey(wk), di = DAYS.indexOf(day);
  if (di < 0 || !'LD'.includes(slot)) return notFound();
  const m = meal(w, di, slot), kind = D[m.base][1] === 'c' ? 'c' : 'r';
  const same = id => kind === 'c' ? D[id][1] === 'c' : D[id][1] !== 'c';
  // Any dish can go in any slot; dishes of the slot's kind come first and make the top picks.
  const pool = Object.keys(D).filter(id => id !== m.id);
  const rank = id => score(id) - 4 * onWeek(w, id);
  const ok = pool.filter(id => same(id) && !needsOut(id).length).sort((a,b) => rank(b) - rank(a) || D[b][2] - D[a][2]);
  const showAll = S.sel?.all;
  const all = pool.slice().sort((a,b) => (same(b) - same(a)) || (needsOut(a).length - needsOut(b).length) || score(b) - score(a));
  const top = ok.slice(0, 3);
  const list = showAll ? all : [...top, ...all.filter(id => !top.includes(id))];
  const meta = id => { const parts = [votesText(D[id][3]), `~${D[id][2]} g protein`]; const no = needsOut(id); if (no.length) parts.push(`${no.join(', ')} out`); else { const ing = D[id][5].map(x => x[0]); if (ing.length && ing.every(n => S.fridge.has(n))) parts.push('all in fridge'); else { const buy = ing.filter(n => !S.fridge.has(n)); if (S.fridge.size && buy.length) parts.push(`needs ${buy.slice(0,2).join(', ').toLowerCase()}`); } } if (isSoak(id)) parts.push('soak night before'); return parts.join(' · '); };
  const sel = S.sel?.key === `${wk}|${day}|${slot}` ? S.sel.id : null;
  const no = needsOut(m.id);
  const opts = (m.by ? `<button class="opt" role="radio" aria-checked="${sel===m.base}" data-act="pick" data-id="${m.base}"><span class="rad"></span><span><strong>Back to plan: ${esc(name(m.base))}</strong><span class="m">Undo ${esc(m.by)}'s swap</span></span></button>` : '') +
    list.map((id,i) => `<button class="opt${needsOut(id).length?' dim':''}" data-n="${esc([name(id), HI_DISH[id]||'', id.replace(/-/g,' '), ...D[id][5].map(x => x[0])].join(' ').toLowerCase())}"${!showAll && !top.includes(id) ? ' data-more hidden' : ''} role="radio" aria-checked="${sel===id}" data-act="pick" data-id="${id}"><span class="rad"></span><span>${i===0&&!showAll?'<span class="best">BEST PICK</span>':''}<strong>${esc(dn(id))}</strong><span class="m">${esc(meta(id))}</span></span></button>`).join('');
  return `<div class="scr nonav">${head(`${dayFull(day)} ${t(SL[slot]).toLowerCase()}`, '', true)}<div class="body" style="padding-top:0">
   <p style="margin:0;color:var(--mut);font-size:14px">${range(w)} · ${kind==='c'?'Rice night · any dish works, rice dishes first':'Roti slot · any dish works, roti dishes first'}</p>
   <div class="lbl">${t('On the menu now')}</div>
   <div class="card now-card"><div><strong>${esc(dn(m.id))}</strong>${no.length?`<span class="note red">${esc(no.join(', '))} out${S.outBy[no[0]]?.by_name?` · ${esc(S.outBy[no[0]].by_name)}, ${hhmm(S.outBy[no[0]].at)}`:''}</span>`:m.by?`<span class="note">Swapped by ${esc(m.by)}</span>`:''}</div><a class="btn w sm" href="#recipe/${m.id}">Recipe</a></div>
   <div class="lbl">${showAll ? `All ${pool.length} dishes` : 'Swap for · top picks, or search any dish'}</div>
   <input id="sq" class="field" type="search" placeholder="${HI()?'डिश खोजें':'Search dishes'}" autocomplete="off" style="min-height:48px;border-radius:12px;border:1.5px solid var(--line);padding:0 14px;font-size:16px;margin-bottom:10px">
   <div role="radiogroup" id="sqlist" aria-label="Swap for" style="display:flex;flex-direction:column;gap:10px">${opts || '<p class="empty">Nothing else fits right now.</p>'}</div>
   <p class="empty" id="sqnone" hidden>${HI()?'कोई डिश नहीं मिली।':'No dish matches.'}</p>
   <button class="minor" id="sqall" data-act="all">${showAll ? 'Show top picks only' : `See all ${pool.length} dishes`}</button>
  </div><div class="cta"><button class="btn" data-act="doswap" data-k="${wk}|${day}|${slot}"${sel?'':' disabled'}>${t('Swap and tell everyone')}</button></div></div>`;
}

function stockScreen(item){
  if (!item){
    const used = new Set(upcoming().flatMap(m => D[m.id][5].map(x => x[0])));
    const items = Object.keys(ING).filter(n => !['Atta','Rice'].includes(n)).sort((a,b) => (used.has(b) - used.has(a)) || a.localeCompare(b));
    return `<div class="scr nonav">${head('Something ran out?', '')}<div class="body" style="padding-top:0"><p style="margin:0;color:var(--mut)">Tap what's finished. Everyone sees it, and meals that need it get flagged.</p>
     <div class="lbl">Used this week</div><div class="chips">${items.filter(n => used.has(n)).map(n => `<button class="chip" aria-pressed="${S.out.has(n)}" data-act="markout" data-item="${esc(n)}">${esc(n)}${S.out.has(n)?' · out':''}</button>`).join('')}</div>
     <div class="lbl">Other</div><div class="chips">${items.filter(n => !used.has(n)).map(n => `<button class="chip" aria-pressed="${S.out.has(n)}" data-act="markout" data-item="${esc(n)}">${esc(n)}${S.out.has(n)?' · out':''}</button>`).join('')}</div></div></div>`;
  }
  const isOut = S.out.has(item), by = S.outBy[item];
  const broken = upcoming().filter(m => D[m.id][5].some(x => x[0] === item));
  const fix = S.sel?.fix || 'swap';
  const swapPick = S.sel?.picks || {};
  const opts = m => { const kind = D[m.base][1] === 'c' ? 'c' : 'r'; return Object.keys(D).filter(id => (kind==='c'?D[id][1]==='c':D[id][1]!=='c') && id !== m.id && !needsOut(id).length && !D[id][5].some(x => x[0] === item)).sort((a,b) => (score(b) - 4*onWeek(m.w,b)) - (score(a) - 4*onWeek(m.w,a))).slice(0,3); };
  return `<div class="scr nonav">${head(isOut ? `${item} is out` : item, '', true)}<div class="body" style="padding-top:0">
   <p style="margin:0;color:var(--mut)">${isOut ? `Marked by ${esc(by?.by_name || 'someone')} · ${by ? ago(by.at) : ''}` : 'In stock'}</p>
   <div class="lbl">${broken.length ? `Breaks ${broken.length} meal${broken.length>1?'s':''} this week` : 'No meals this week need it'}</div>
   ${broken.map(m => `<div class="card"><b>${m.day} ${SL[m.slot].toLowerCase()}</b> · ${esc(name(m.id))}</div>`).join('')}
   ${isOut ? `<div class="lbl">What should we do?</div>
   <div role="radiogroup" style="display:flex;flex-direction:column;gap:10px">
    ${broken.length ? `<button class="opt" role="radio" aria-checked="${fix==='swap'}" data-act="fix" data-v="swap"><span class="rad"></span><span><strong>Swap the dish${broken.length>1?'es':''}</strong><span class="m">Only dishes we have everything for</span></span></button>
    ${fix==='swap' ? broken.map(m => `<div class="card"><div style="font-size:13px;color:var(--mut);margin-bottom:8px">${m.day} ${SL[m.slot].toLowerCase()} → </div><div class="chips">${opts(m).map(id => `<button class="chip" aria-pressed="${swapPick[`${m.w.key}|${m.day}|${m.slot}`]===id}" data-act="fixpick" data-k="${m.w.key}|${m.day}|${m.slot}" data-id="${id}">${esc(name(id))}</button>`).join('')}</div></div>`).join('') : ''}` : ''}
    <button class="opt" role="radio" aria-checked="${fix==='buy'}" data-act="fix" data-v="buy"><span class="rad"></span><span><strong>We'll buy it</strong><span class="m">Stays on top of the shopping list until someone marks it back</span></span></button>
    <button class="opt" role="radio" aria-checked="${fix==='back'}" data-act="fix" data-v="back"><span class="rad"></span><span><strong>It's back in stock</strong><span class="m">Clears the alert for everyone</span></span></button>
   </div>` : ''}
  </div><div class="cta">${isOut ? `<button class="btn" data-act="dofix" data-item="${esc(item)}">${fix==='swap'?'Confirm swaps':fix==='buy'?'OK, we’ll buy it':'Mark back in stock'}</button>` : `<button class="btn" data-act="markout" data-item="${esc(item)}">Mark ${esc(item)} as out</button>`}</div></div>`;
}

function describe(a){
  const d = a.data || {};
  if (a.kind === 'swap'){ const w = d.week ? weekByKey(d.week) : null, di = DAYS.indexOf(d.day); const base = w && di >= 0 ? PLAN[w.type][di][d.slot==='L'?0:1] : null; const from = d.from || base, to = d.to || base;
    return `${esc(a.by_name||'Someone')} ${d.to ? 'swapped' : 'put back'} ${esc(d.day)} ${d.slot==='L'?'lunch':'dinner'}: ${esc(name(from))} → ${esc(name(to))}`; }
  if (a.kind === 'stock') return d.out ? `${esc(a.by_name||'Someone')} marked ${esc(d.item)} out` : `${esc(d.item)} is back in stock`;
  if (a.kind === 'prep') return `${esc(a.by_name||'Someone')} soaked for ${d.for ? FULL[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][parse(d.for).getDay()]] : 'tomorrow'}`;
  if (a.kind === 'shop') return `${esc(a.by_name||'Someone')} ticked ${d.n||''} item${d.n===1?'':'s'} on the shopping list`;
  if (a.kind === 'fridge') return `${esc(a.by_name||'Someone')} scanned the kitchen: ${d.n||0} item${d.n===1?'':'s'} updated`;
  if (a.kind === 'receipt') return `${esc(a.by_name||'Someone')} added a bill: ${esc((d.items||[]).join(', ') || `${d.n||0} items`)}`;
  if (a.kind === 'cooked') return `Cook made ${d.slot==='L'?'lunch':'dinner'}: ${esc(name(d.dish||''))}`;
  if (a.kind === 'join') return `${esc(a.by_name||'Someone')} joined the flat`;
  return esc(a.kind);
}
function activityScreen(){
  LS.set('flatSeen', Date.now());
  const f = S.sel?.filter || 'all';
  const kinds = {all:null, swap:['swap'], stock:['stock'], prep:['prep']};
  const items = S.activity.filter(a => !kinds[f] || kinds[f].includes(a.kind));
  const latestBySlot = {};
  S.activity.filter(a => a.kind === 'swap').forEach(a => { const k = `${a.data.week}|${a.data.day}|${a.data.slot}`; if (!latestBySlot[k]) latestBySlot[k] = a.id; });
  const summary = upcoming().filter(m => m.by).map(m => `${m.day} ${SL[m.slot].toLowerCase()}: ${name(m.id)} (swapped by ${m.by})`);
  const outs = [...S.out];
  const msg = `*Flat menu update*\n${summary.length ? summary.join('\n') : 'No swaps this week.'}${outs.length ? `\nOut: ${outs.join(', ')}` : ''}\n${location.origin}/`;
  return `<div class="scr">${head(t('Activity'), '')}<div class="body" style="padding-top:0">
   <div class="chips" role="group" aria-label="Show">${[['all','All'],['swap','Swaps'],['stock','Stock'],['prep','Prep']].map(([k,l]) => `<button class="chip" aria-pressed="${f===k}" data-act="filter" data-v="${k}">${t(l)}</button>`).join('')}</div>
   <div class="feed">${items.length ? items.map(a => { const mine = a.by_user === S.user.id; const canUndo = a.kind === 'swap' && mine && latestBySlot[`${a.data.week}|${a.data.day}|${a.data.slot}`] === a.id && a.data.week >= week(0).key;
     return `<div class="fi"><span class="av${a.by_name==='Cook'?' c':''}">${esc((a.by_name||'?')[0])}</span><div><p>${describe(a)}</p><small>${ago(a.at)}</small>${canUndo?`<button class="undo" data-act="undo" data-id="${a.id}">Undo</button>`:''}</div></div>`; }).join('') : '<p class="empty">Nothing yet. Swaps, out-of-stock and prep show up here.</p>'}</div>
   <a class="btn wa" href="${wa(msg)}" target="_blank" rel="noopener">${WA_ICON}${t('Tell the group on WhatsApp')}</a>
   <div class="lbl">${t('Phone alerts')}</div><div style="display:flex;flex-direction:column;gap:10px">${pushBlock()}</div>
  </div></div>${nav('activity')}`;
}

// ---------- ratings ----------
const myVote = (k, slot) => S.ratings.find(r => r.for_date === k && r.slot === slot && r.user_id === S.user?.id);
const cookedAt = (k, slot) => S.cookedAll.find(c => c.for_date === k && c.slot === slot);
const mealOn = (k, slot) => { const dt = parse(k), di = (dt.getDay() + 6) % 7; if (di === 6) return null; return meal(weekOf(addDays(dt, -di)), di, slot); };
const dishOn = (k, slot) => cookedAt(k, slot)?.dish || mealOn(k, slot)?.id;
const dishNet = id => S.ratings.filter(r => r.dish === id && r.for_date >= ymd(addDays(today(), -60))).reduce((s, r) => s + r.vote, 0);
// meals I can still rate: today's once served (or marked ready), and yesterday's dinner until noon
function toRate(){
  const out = [], td = ymd(today()), y = ymd(addDays(today(), -1));
  if (today().getHours() < 12) { const m = mealOn(y, 'D'); if (m && !myVote(y, 'D')) out.push(m); }
  ['L','D'].forEach(s => { const m = mealOn(td, s); if (m && (cookedAt(td, s) || mealAt(m) <= today()) && !myVote(td, s)) out.push(m); });
  return out;
}
function rateCard(){
  const ms = toRate(); if (!ms.length) return '';
  return ms.map(m => { const k = ymd(m.date), id = dishOn(k, m.slot);
    return `<div class="card ratec"><a class="rimg" href="#rate/${k}/${m.slot}">${thumb(id) ? `<img src="${thumb(id)}" alt="">` : ''}</a><div class="rt"><small>${HI() ? `${mealLabel(m)} कैसा था?` : `How was ${mealLabel(m)}?`}</small><b>${esc(dn(id))}</b></div>
      <div class="rbtn"><button data-act="vote" data-k="${k}" data-slot="${m.slot}" data-dish="${id}" data-v="1" aria-label="Good">👍</button><button data-act="vote" data-k="${k}" data-slot="${m.slot}" data-dish="${id}" data-v="-1" aria-label="Not good">👎</button></div></div>`; }).join('');
}
const WHY = { 1: ['Tasty', 'Like home', 'Good quantity', 'On time'], [-1]: ['Too salty', 'Too spicy', 'Too oily', 'Undercooked', 'Bland', 'Too little', 'Late'] };
const WHY_HI = { 'Tasty': 'स्वादिष्ट', 'Like home': 'घर जैसा', 'Good quantity': 'मात्रा ठीक', 'On time': 'समय पर', 'Too salty': 'नमक ज़्यादा', 'Too spicy': 'तीखा ज़्यादा', 'Too oily': 'तेल ज़्यादा', 'Undercooked': 'कच्चा', 'Bland': 'फीका', 'Too little': 'कम पड़ा', 'Late': 'देर से' };
function rateScreen(k, slot, pre){
  const m = /^\d{4}-\d{2}-\d{2}$/.test(k) && 'LD'.includes(slot) ? mealOn(k, slot) : null; if (!m) return notFound();
  const id = dishOn(k, slot), mine = myVote(k, slot), c = cookedAt(k, slot);
  const old = k < ymd(addDays(today(), -3)) || k > ymd(today());
  const v = S.sel?.v ?? mine?.vote ?? 0;
  const note = S.sel?.note ?? mine?.note ?? '';
  const others = S.ratings.filter(r => r.for_date === k && r.slot === slot && r.user_id !== S.user.id);
  return `<div class="scr nonav">${head(HI() ? 'खाना कैसा था?' : 'How was it?', '')}<div class="body" style="padding-top:0">
   ${thumb(id) ? `<img class="rhero" src="${thumb(id, 'hqdefault')}" alt="">` : ''}
   <div><p style="margin:0;color:var(--mut);font-size:14px">${esc(dayFull(m.day))}, ${m.date.getDate()} ${MON[m.date.getMonth()]} · ${t(SL[slot])}${c ? ` · ${HI() ? 'बना' : 'ready at'} ${hhmm(c.at)}` : ''}</p><h1 style="font-size:28px;margin:2px 0 0">${esc(dn(id))}</h1></div>
   ${old ? `<p class="empty">${HI() ? 'सिर्फ़ पिछले 3 दिन के खाने की रेटिंग हो सकती है।' : 'Only meals from the last 3 days can be rated.'}</p>` : `
   <div class="rbig" role="radiogroup" aria-label="Your vote"><button role="radio" aria-checked="${v === 1}" data-act="rsel" data-v="1">👍<span>${HI() ? 'अच्छा था' : 'Good'}</span></button><button role="radio" aria-checked="${v === -1}" data-act="rsel" data-v="-1">👎<span>${HI() ? 'ठीक नहीं' : 'Not good'}</span></button></div>
   ${v ? `<div class="lbl">${HI() ? 'क्यों? (चाहें तो)' : 'Why? (optional)'}</div><div class="chips">${WHY[v].map(w => `<button class="chip" aria-pressed="${note.includes(w)}" data-act="rwhy" data-w="${w}">${HI() ? WHY_HI[w] : w}</button>`).join('')}</div>
   <textarea id="rnote" maxlength="200" rows="2" placeholder="${HI() ? 'कुछ और लिखें' : 'Anything else for the cook'}">${esc(note)}</textarea>` : ''}`}
   ${others.length ? `<div class="lbl">${HI() ? 'बाकी लोग' : 'Flatmates'}</div>${others.map(r => `<div class="mem"><span><b>${esc(r.by_name || '')}</b> ${r.vote > 0 ? '👍' : '👎'}</span><small>${esc(r.note || '')}</small></div>`).join('')}` : ''}
  </div>${old ? '' : `<div class="cta"><button class="btn" data-act="rsave" data-k="${k}" data-slot="${slot}" data-dish="${id}"${v ? '' : ' disabled'}>${mine ? (HI() ? 'बदलें' : 'Update') : (HI() ? 'सेव करें' : 'Save')}</button></div>`}</div>`;
}
async function saveVote(k, slot, dish, vote, note){
  const { error } = await SB.from('ratings').upsert({ flat_id: S.flat.id, for_date: k, slot, user_id: S.user.id, dish, vote, note: note || null, at: new Date().toISOString() }, { onConflict: 'flat_id,for_date,slot,user_id' });
  if (error) { toast('Could not save'); return false; }
  return true;
}

// ---------- monthly cook report ----------
function reportScreen(mk){
  const now = today(), cur = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  mk = /^\d{4}-\d{2}$/.test(mk || '') ? mk : cur;
  const [y, mo] = mk.split('-').map(Number), first = new Date(y, mo - 1, 1), last = new Date(y, mo, 0);
  const end = mk === cur ? now : last, prev = new Date(y, mo - 2, 1), next = new Date(y, mo, 1);
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const inMonth = r => r.for_date.startsWith(mk);
  // meals the cook was due: Mon–Sat, served by now
  // count from the first day the cook used the ready button, so earlier days don't count as missed
  const firstMark = S.cookedAll.map(c => c.for_date).sort()[0], from = firstMark && parse(firstMark) > first ? parse(firstMark) : first;
  let due = 0; for (let d = new Date(from); d <= end; d = addDays(d, 1)) { if (d.getDay() === 0) continue; ['L','D'].forEach(s => { const m = mealOn(ymd(d), s); if (m && mealAt(m) <= today()) due++; }); }
  const cooked = S.cookedAll.filter(inMonth), rs = S.ratings.filter(inMonth);
  const up = rs.filter(r => r.vote > 0).length, down = rs.length - up, pct = rs.length ? Math.round(100 * up / rs.length) : null;
  const meals = new Set(rs.map(r => `${r.for_date}|${r.slot}`)).size;
  const b = S.flat.bonus_pct ?? 80, amt = S.flat.bonus_amt ?? 500, earned = pct != null && pct >= b;
  const byDish = {}; rs.forEach(r => { const x = byDish[r.dish] = byDish[r.dish] || { up: 0, down: 0 }; r.vote > 0 ? x.up++ : x.down++; });
  const dishes = Object.entries(byDish).sort((a, c) => (c[1].up - c[1].down) - (a[1].up - a[1].down));
  const notes = rs.filter(r => r.note).sort((a, c) => c.for_date.localeCompare(a.for_date));
  const mname = `${['January','February','March','April','May','June','July','August','September','October','November','December'][mo - 1]} ${y}`;
  const txt = `*Cook report · ${mname}*\nMeals due: ${due} · marked ready: ${cooked.length}\nRatings: ${up} 👍, ${down} 👎${pct != null ? ` (${pct}% good)` : ''} on ${meals} meals\nBonus rule: ₹${amt} if ${b}% or more are 👍 → ${pct == null ? 'no ratings yet' : earned ? `bonus ₹${amt} ✅` : 'no bonus this month'}${dishes.length ? `\nBest: ${dishes.slice(0, 3).map(([id]) => name(id)).join(', ')}` : ''}${dishes.length > 3 ? `\nNeeds work: ${dishes.slice(-2).filter(([, x]) => x.down > x.up).map(([id]) => name(id)).join(', ') || '-'}` : ''}`;
  return `<div class="scr nonav">${head(HI() ? 'कुक की मासिक रिपोर्ट' : "Cook's monthly report", 'settings')}<div class="body" style="padding-top:0">
   <div class="mnav"><a href="#report/${key(prev)}" aria-label="Previous month">‹</a><b>${mname}</b>${mk < cur ? `<a href="#report/${key(next)}" aria-label="Next month">›</a>` : '<span></span>'}</div>
   <div class="stats"><div><b>${pct == null ? '–' : pct + '%'}</b><span>👍 ${HI() ? 'अच्छा' : 'good'}</span></div><div><b>${up}<small> / ${down}</small></b><span>👍 / 👎</span></div><div><b>${cooked.length}<small> / ${due}</small></b><span>${HI() ? 'बने (मार्क)' : 'marked ready'}</span></div></div>
   <div class="card bonus${earned ? ' yes' : ''}"><b>${pct == null ? (HI() ? 'अभी कोई रेटिंग नहीं' : 'No ratings yet') : earned ? `${HI() ? 'बोनस' : 'Bonus'} ₹${amt} ✅` : (HI() ? 'इस महीने बोनस नहीं' : 'No bonus this month')}</b><span>${HI() ? `नियम: ₹${amt} अगर ${b}% या ज़्यादा 👍` : `Rule: ₹${amt} if ${b}% or more of votes are 👍`}${mk === cur ? (HI() ? ' · महीना अभी चल रहा है' : ' · month still running') : ''}</span>
    <details><summary>${HI() ? 'नियम बदलें' : 'Change the rule'}</summary><div class="row2" style="margin-top:8px"><span class="qin qbig"><input id="bpct" type="number" min="0" max="100" value="${b}" aria-label="Percent"><em>%</em></span><span class="qin qbig"><em>₹</em><input id="bamt" type="number" min="0" value="${amt}" aria-label="Amount"></span><button class="btn sm" data-act="setbonus">${HI() ? 'सेव' : 'Save'}</button></div></details></div>
   <div class="lbl">${HI() ? 'हर डिश' : 'By dish'}</div>
   ${dishes.length ? dishes.map(([id, x]) => `<div class="mem"><span>${esc(dn(id))}</span><small>👍 ${x.up} · 👎 ${x.down}</small></div>`).join('') : `<p class="empty">${HI() ? 'खाने के बाद 👍/👎 देने पर यहाँ दिखेगा।' : 'Votes show up here after meals get 👍 or 👎.'}</p>`}
   ${notes.length ? `<div class="lbl">${HI() ? 'टिप्पणियाँ' : 'Notes'}</div>${notes.slice(0, 20).map(r => `<div class="mem"><span>${r.vote > 0 ? '👍' : '👎'} ${esc(r.note)}</span><small>${esc(name(r.dish))} · ${esc(r.by_name || '')} · ${parse(r.for_date).getDate()} ${MON[mo - 1]}</small></div>`).join('')}` : ''}
   <a class="btn wa" href="${wa(txt)}" target="_blank" rel="noopener">${WA_ICON}${HI() ? 'WhatsApp पर भेजें' : 'Share on WhatsApp'}</a>
  </div></div>`;
}

// Today + tomorrow: ingredients we don't know we have, or estimate we're short of.
function kitchenCheck(){
  const tm = tomorrowMeals();
  const end = tm.meals.length ? mealAt(tm.meals[1]) : (() => { const e = new Date(today()); e.setHours(23, 0, 0, 0); return e; })();
  const ms = mealsBetween(today(), end); if (!ms.length) return '';
  const need = {}, by = {};
  ms.forEach(m => D[m.id][5].forEach(([n, q]) => { need[n] = (need[n] || 0) + q; (by[n] = by[n] || []).push(m); }));
  const rows = Object.keys(need).filter(n => !S.out.has(n)).map(n => { const h = stockNow(n); return h == null ? { n, ask: true } : h + 1e-6 < need[n] ? { n, h } : null; }).filter(Boolean);
  if (!rows.length) return Object.keys(S.pantry).length ? `<div class="kc ok">✓ ${HI() ? 'आज और कल के खाने का सारा सामान है' : 'Everything for today and tomorrow is in the kitchen'}</div>` : '';
  const forTxt = n => by[n].map(m => `${dn(m.id)}, ${mealLabel(m)}`).join(' · ');
  return `<div class="card kc"><div class="kch"><b>${HI() ? 'ये सामान है?' : 'Do we have these?'}</b><span>${HI() ? 'आज और कल के खाने के लिए' : "For today's and tomorrow's meals"}</span></div>
   ${rows.map(x => `<div class="kr"><div class="kt"><b>${esc(ingName(x.n))} <span>${esc(fmt(need[x.n], unitOf(x.n)))}</span></b><small>${esc(forTxt(x.n))}${x.ask ? '' : ` · <span style="color:var(--red)">${HI() ? 'घर में' : 'only'} ${esc(est(x.n, x.h))}${HI() ? '' : ' left'}</span>`}</small></div>${x.ask
      ? `<div class="kb"><button class="btn sm w" data-act="khave" data-item="${esc(x.n)}" data-need="${need[x.n]}">${HI() ? 'है' : 'Yes'}</button><button class="btn sm w" data-act="markout" data-item="${esc(x.n)}">${HI() ? 'नहीं' : 'No'}</button></div>`
      : `<div class="kb"><a class="btn sm w" href="#pantry/${encodeURIComponent(x.n)}">${HI() ? 'ठीक करें' : 'Fix'}</a></div>`}</div>`).join('')}
  </div>`;
}

const CAM = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const BILL = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>';
const scanCards = () => `<div class="scan2">
   <a class="scan" href="#fridge"><span class="cam">${CAM}</span><span><b>${t('Scan the fridge')}</b><span>${HI() ? 'क्या कितना बचा है' : 'What is left, and how much'}</span></span></a>
   <a class="scan alt" href="#bill"><span class="cam">${BILL}</span><span><b>${HI() ? 'बिल या ऑर्डर' : 'Add a bill'}</b><span>${HI() ? 'Blinkit/Zepto स्क्रीनशॉट या दुकान का बिल' : 'Blinkit or Zepto screenshot, or a shop bill'}</span></span></a></div>`;

function shopScreen(){
  const list = shopping(), ups = shopMeals();
  const buy = x => x.short > 0 || S.out.has(x.n);
  const toBuy = list.filter(buy).sort((a,b) => (S.out.has(b.n) - S.out.has(a.n)) || ((b.have != null) - (a.have != null)) || a.grp.localeCompare(b.grp));
  const enough = list.filter(x => !buy(x));
  const unknown = toBuy.filter(x => x.have == null && !S.out.has(x.n)).length;
  const left = toBuy.filter(x => !S.ticks.has(x.n)).length;
  const first = ups[0], last = ups[ups.length-1];
  const txt = `*Shopping, ${first?first.day:''}–${last?last.day:''}*\n` + toBuy.filter(x => !S.ticks.has(x.n)).map(x => `- ${x.n}: ${x.q}`).join('\n') + '\n\nBasics if low:\n' + BASICS.map(([n,q]) => `- ${n}: ${q}`).join('\n');
  const tag = x => S.out.has(x.n) ? `<span class="was">${HI() ? 'खत्म है' : 'out'}</span>`
    : x.have == null ? `<span class="was" style="color:var(--mut)">${HI() ? 'घर में चेक नहीं किया' : 'not checked at home'}</span>`
    : x.have > 0 ? `<span class="was" style="color:var(--tt)">${esc(est(x.n, x.have))} ${HI() ? 'है, कम पड़ेगा' : 'at home, not enough'}</span>` : '';
  return `<div class="scr"><div class="hd"><h1>${t('Shopping list')}</h1></div><div class="body" style="padding-top:0">
   ${scanCards()}
   <a class="stockln" href="#pantry"><span><b>${t('Kitchen stock')}</b> · ${HI() ? 'हर खाने के साथ अपने आप घटता है' : 'goes down by itself with every meal'}</span><span aria-hidden="true">›</span></a>
   <p style="margin:0;color:var(--mut);font-size:14px">${HI() ? 'अभी से' : 'From now to'} ${last ? `${last.day} ${t('Dinner').toLowerCase()}` : ''}, ${HI() ? 'घर के सामान को घटाकर' : 'minus what we have'}${unknown ? ` · ${unknown} ${HI() ? 'चेक नहीं किए' : 'not checked yet: scan to trim the list'}` : ''}</p>
   <h2 style="font-size:18px;margin-top:8px">${t('To buy')} · ${left}</h2>
   <div>${toBuy.map(x => `<label class="it${S.ticks.has(x.n)?' done':''}"><input type="checkbox" data-act="tick" data-item="${esc(x.n)}"${S.ticks.has(x.n)?' checked':''}><span>${esc(ingName(x.n))}${tag(x)}</span><em>${esc(x.q)}<br>${esc(x.days)}</em></label>`).join('') || `<p class="empty">${HI() ? 'सब घर में है' : 'Nothing to buy. Everything is at home.'}</p>`}</div>
   ${enough.length ? `<h2 style="font-size:18px;margin-top:12px">${HI() ? 'घर में काफ़ी है' : 'Enough at home'} · ${enough.length}</h2><div class="have">${enough.map(x => `<a href="#pantry/${encodeURIComponent(x.n)}">${esc(ingName(x.n))} ${esc(est(x.n, x.have))}</a>`).join('')}</div>` : ''}
   <details class="card" style="margin-top:8px"><summary style="cursor:pointer;font-weight:600">${t('Weekly basics')}</summary>${BASICS.map(([n,q]) => `<div class="it" style="cursor:default"><span>${esc(n)}</span><em>${esc(q)}</em></div>`).join('')}</details>
   <button class="btn w" data-act="copytxt" data-txt="${esc(txt)}">${t('Copy list for Zepto / Flipkart Minutes')}</button>
  </div></div>${nav('shop')}`;
}

function pantryScreen(){
  const rows = Object.keys(ING).map(n => ({ n, r: runway(n) }));
  const low = rows.filter(x => x.r.h != null && (x.r.short || x.r.h <= 0)).sort((a,b) => (a.r.short ? mealAt(a.r.short) : 0) - (b.r.short ? mealAt(b.r.short) : 0));
  const ok = rows.filter(x => x.r.h != null && !x.r.short && x.r.h > 0);
  const unk = rows.filter(x => x.r.h == null);
  const row = x => `<a class="it prow" href="#pantry/${encodeURIComponent(x.n)}"><span>${esc(ingName(x.n))}${x.r.short ? `<span class="was">${HI() ? 'कम पड़ेगा' : 'short for'} ${esc(mealLabel(x.r.short))}</span>` : x.r.h != null && S.pantry[x.n] ? `<span class="was" style="color:var(--mut)">${esc(srcLabel(S.pantry[x.n]))}</span>` : ''}</span><em>${x.r.h == null ? (HI() ? 'चेक करें' : 'set') : esc(est(x.n, x.r.h))} ›</em></a>`;
  return `<div class="scr nonav">${head(t('Kitchen stock'), 'shop')}<div class="body" style="padding-top:0">
   <p style="margin:0;color:var(--mut);font-size:14px">${HI() ? 'अंदाज़ा: कुक जो भी बनाता है, उसकी recipe का सामान अपने आप घट जाता है। फ्रिज स्कैन, बिल और आपकी एंट्री से सही होता है।' : 'Estimates. Each meal the cook makes takes its recipe amounts off. Fridge scans, bills and your taps correct it.'}</p>
   ${scanCards()}
   ${low.length ? `<div class="lbl">${HI() ? 'अगले 8 दिन में कम पड़ेगा' : 'Runs short in the next 8 days'} · ${low.length}</div><div>${low.map(row).join('')}</div>` : ''}
   ${ok.length ? `<div class="lbl">${HI() ? 'काफ़ी है' : 'Enough'} · ${ok.length}</div><div>${ok.map(row).join('')}</div>` : ''}
   ${unk.length ? `<details class="card"${ok.length || low.length ? '' : ' open'}><summary style="cursor:pointer;font-weight:600">${HI() ? 'चेक नहीं किया' : 'Not checked yet'} · ${unk.length}</summary><div>${unk.map(row).join('')}</div></details>` : ''}
  </div></div>`;
}

function pantryItem(n){
  if (!ING[n]) return notFound();
  const u = unitOf(n), p = S.pantry[n], h = stockNow(n);
  let left = h;
  const next = mealsBetween(today(), addDays(today(), 8)).filter(m => uses(m.id)[n]).map(m => { const q = uses(m.id)[n]; if (left != null) left -= q;
    return `<div class="it" style="cursor:default"><span>${esc(dn(m.id))}<span class="was" style="color:var(--mut)">${esc(mealLabel(m))}</span></span><em>${esc(fmt(q, u))}${left != null ? `<br><span style="color:${left < -1e-6 ? 'var(--red)' : 'var(--mut)'}">${left < -1e-6 ? (HI() ? 'कम पड़ेगा' : 'short') : `${esc(est(n, left))} ${HI() ? 'बचेगा' : 'left'}`}</span>` : ''}</em></div>`; }).join('');
  const used = p && h != null && !S.out.has(n) ? +p.qty - h : 0;
  const quick = u === 'g' ? [250, 500, 1000] : u === 'ml' ? [200, 500] : [1, 2];
  return `<div class="scr nonav">${head(ingName(n), 'pantry')}<div class="body" style="padding-top:0">
   <div class="card"><b style="font-size:24px">${h == null ? (HI() ? 'पता नहीं' : 'Not checked yet') : esc(est(n, h))}</b><br><span style="font-size:13px;color:var(--mut)">${p ? `${esc(fmt(+p.qty, u))} · ${esc(srcLabel(p))}${p.by_name ? ` · ${esc(p.by_name)}` : ''}${used > 0.5 ? ` · ${HI() ? 'तब से खाने में लगा' : 'meals since used'} ${esc(fmt(Math.round(used), u))}` : ''}` : (HI() ? 'फ्रिज स्कैन करें या नीचे मात्रा लिखें' : 'Scan the fridge, or type the amount below.')}</span></div>
   <div class="lbl">${HI() ? 'अभी कितना है?' : 'How much is there now?'}</div>
   <div class="row2"><span class="qin qbig"><input id="pq" type="number" inputmode="decimal" min="0" step="any" value="${h != null ? Math.round(h * 10) / 10 : ''}" aria-label="Amount in ${u}"><em>${u}</em></span><button class="btn sm" data-act="pset" data-item="${esc(n)}">${HI() ? 'सेव' : 'Save'}</button></div>
   <div class="chips">${quick.map(q => `<button class="chip" data-act="padd" data-item="${esc(n)}" data-q="${q}">+ ${esc(fmt(q, u))} ${HI() ? 'खरीदा' : 'bought'}</button>`).join('')}<button class="chip" data-act="markout" data-item="${esc(n)}">${HI() ? 'खत्म हो गया' : 'Finished'}</button></div>
   <div class="lbl">${HI() ? 'आगे के खाने' : 'Coming up'}</div>${next || `<p class="empty">${HI() ? 'अगले 8 दिन किसी खाने में नहीं' : 'No meal needs it in the next 8 days.'}</p>`}
  </div></div>`;
}

function scanScreen(mode){
  const bill = mode === 'receipt';
  if (!S.scan || S.scan.mode !== mode) S.scan = { mode, photos: [] };
  const sc = S.scan;
  let main;
  if (sc.items){
    const known = sc.items.filter(x => x.known).length;
    main = `<div class="card" style="background:var(--ts)"><b>${HI() ? `AI को ${sc.items.length} चीज़ें मिलीं` : `AI found ${sc.items.length} item${sc.items.length === 1 ? '' : 's'}`}</b><br><span style="font-size:13px;color:var(--tt)">${bill ? (HI() ? 'ये मात्रा घर के स्टॉक में जुड़ेगी। गलत हो तो बदलें।' : 'These amounts get added to the kitchen stock. Fix any number, untick anything wrong.') : (HI() ? 'ये मात्रा अभी की मानी जाएगी। गलत हो तो बदलें।' : 'These become the amounts in the kitchen now. Fix any number, untick anything wrong.')}</span></div>
     <div>${sc.items.map((x, i) => x.known ? `<div class="it srow"><label><input type="checkbox" data-act="scanpick" data-i="${i}"${x.on ? ' checked' : ''}><span>${esc(ingName(x.item))}${x.sure ? '' : `<span class="was" style="color:var(--tt)">${HI() ? 'पक्का नहीं' : 'not sure, check'}</span>`}${bill && stockNow(x.item) ? `<span class="was" style="color:var(--mut)">${HI() ? 'पहले' : 'had'} ${esc(est(x.item, stockNow(x.item)))}</span>` : ''}</span></label><span class="qin"><input type="number" inputmode="decimal" min="0" step="any" data-act="scanqty" data-i="${i}" value="${x.qty ?? ''}" aria-label="${esc(x.item)} amount"><em>${esc(x.unit)}</em></span></div>`
       : `<div class="it dim"><span>${esc(x.item)}<span class="was" style="color:var(--mut)">${HI() ? 'ट्रैक नहीं होता' : 'not tracked'}</span></span><em>${x.qty ?? ''} ${esc(x.unit || '')}</em></div>`).join('') || '<p class="empty">Nothing recognised. Try a closer, brighter photo.</p>'}</div>
     ${known ? '' : `<p class="empty">${HI() ? 'मेन्यू का कोई सामान नहीं मिला' : 'None of these are menu ingredients.'}</p>`}
     <button class="minor" data-act="scanreset">${HI() ? 'फिर से स्कैन करें' : 'Scan again'}</button>`;
  } else {
    const what = bill ? (HI() ? 'बिल की फोटो या ऑर्डर का स्क्रीनशॉट' : 'Bill photo or order screenshot') : (HI() ? 'फ्रिज की 1–4 फोटो लें' : 'Take 1–4 photos');
    const hint = bill ? (HI() ? 'Blinkit, Zepto, Flipkart Minutes, Instamart का ऑर्डर पेज, या दुकान का बिल।' : 'The Blinkit, Zepto, Flipkart Minutes or Instamart order page, or a paper bill. Long order? Add 2–3 screenshots.')
      : (HI() ? 'शेल्फ, सब्ज़ी की ड्रॉअर, किचन की शेल्फ' : 'Fridge shelves, veg drawer and the kitchen shelf. Open the drawers first. Only what is seen gets updated.');
    main = `<div class="card scanbox"><b>${what}</b><span>${hint}</span>
      <div class="thumbs">${sc.photos.map((p,i) => `<span class="th"><img src="${p}" alt="Photo ${i+1}"><button data-act="rmphoto" data-i="${i}" aria-label="Remove photo ${i+1}">${ICON.x}</button></span>`).join('')}
      ${sc.photos.length < 4 ? `${bill ? '' : `<label class="th add"><input type="file" accept="image/*" capture="environment" data-act="photo" hidden><span>📷</span><small>${HI()?'फोटो लें':'Camera'}</small></label>`}<label class="th add"><input type="file" accept="image/*" multiple data-act="photo" hidden><span>🖼️</span><small>${bill ? (HI()?'स्क्रीनशॉट':'Screenshot') : (HI()?'गैलरी':'Gallery')}</small></label>${bill ? `<label class="th add"><input type="file" accept="image/*" capture="environment" data-act="photo" hidden><span>🧾</span><small>${HI()?'बिल की फोटो':'Bill photo'}</small></label>` : ''}` : ''}</div>
      ${sc.busy ? `<p style="margin:0;color:var(--g);font-weight:600">${HI()?'AI देख रहा है…':'Reading your photos… about 10 seconds'}</p>` : ''}${sc.err ? `<p class="err">${esc(sc.err)}</p>` : ''}
      <p style="margin:0;font-size:12px;color:var(--mut)">${HI()?'फोटो सिर्फ़ इस स्कैन के लिए, फिर हटा दी जाती हैं।':'Photos are used for this scan only and not saved.'}</p></div>
      <a class="minor" href="#pantry">${HI() ? 'या हाथ से मात्रा लिखें' : 'Or set amounts by hand'}</a>`;
  }
  const cta = sc.items ? `<button class="btn" data-act="scansave">${bill ? (HI()?'स्टॉक में जोड़ें':'Add to kitchen stock') : (HI()?'स्टॉक अपडेट करें':'Update kitchen stock')}</button>`
    : `<button class="btn" data-act="scan"${sc.photos.length && !sc.busy ? '' : ' disabled'}>${sc.busy ? (HI()?'स्कैन हो रहा है…':'Reading…') : (HI()?'AI से पढ़ें':'Read with AI')}</button>`;
  return `<div class="scr nonav">${head(bill ? (HI() ? 'बिल या ऑर्डर' : 'Add a bill or order') : t("What's in the fridge"), 'shop')}<div class="body" style="padding-top:0">${main}</div><div class="cta">${cta}</div></div>`;
}
async function addPhotos(files){
  const sc = S.scan;
  for (const f of [...files].slice(0, 4 - sc.photos.length)){
    try {
      const bmp = await createImageBitmap(f); const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); sc.photos.push(c.toDataURL('image/jpeg', 0.75));
    } catch (e) { sc.err = 'Could not read that photo.'; }
  }
  render();
}
async function runScan(){
  const sc = S.scan; if (!sc?.photos.length) return;
  sc.busy = true; sc.err = null; render();
  try {
    const { data: { session } } = await SB.auth.getSession();
    const r = await fetch('/api/scan', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` }, body: JSON.stringify({ mode: sc.mode, images: sc.photos }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Scan failed');
    sc.items = j.items.map(x => ({ ...x, on: x.known && x.sure && x.qty != null }));
  } catch (e) { sc.err = e.message || 'Scan failed. Try again.'; }
  sc.busy = false; render();
}

function prepScreen(){
  const tm = tomorrowMeals(), soak = tm.meals.filter(m => isSoak(m.id)), key = ymd(tm.date), done = S.prep[key];
  const coming = soakPlan().filter(p => p.key !== key);
  const tonight = soak.length ? `<div class="card" style="display:flex;flex-direction:column;gap:10px">
     <h2 style="font-size:20px">Soak ${esc(soak.map(m => soakFor(m.id)).join(' + '))}</h2>
     <p style="margin:0;color:var(--mut)">${FULL[soak[0].day]} ${soak.map(m => SL[m.slot].toLowerCase()).join(' and ')} · ${esc(soak.map(m => name(m.id)).join(', '))} · in water by 23:00</p>
     ${done ? `<div class="tip">Done by ${esc(done.by_name||'someone')} at ${hhmm(done.at)}. The cook sees it in the morning.</div><button class="minor" data-act="prepundo" data-d="${key}">Not done after all</button>` :
     `<button class="btn" data-act="prepdone" data-d="${key}">Done, it's soaking</button>
      <a class="btn w" href="${wa(`Can someone soak ${soak.map(m => soakFor(m.id)).join(' + ')} tonight for tomorrow's ${soak.map(m => name(m.id)).join(', ')}?`)}" target="_blank" rel="noopener">Ask on WhatsApp</a>
      <a class="minor" href="#swap/${soak[0].w.key}/${soak[0].day}/${soak[0].slot}">Can't tonight? Swap to a no-soak dish</a>`}
    </div>` : `<div class="card"><b>Nothing to soak tonight.</b><br><span style="color:var(--mut);font-size:14px">Tomorrow: ${tm.meals.length ? esc(tm.meals.map(m => name(m.id)).join(' + ')) : "Sunday, cook's off"}</span></div>`;
  return `<div class="scr nonav">${head(t('Tonight, for tomorrow'), '')}<div class="body" style="padding-top:0">${tonight}
   <div class="lbl">${t('Coming up this week')}</div>
   ${coming.length ? coming.map(p => `<div class="card"><b>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][p.night.getDay()]} night · soak ${esc(soakFor(p.m.id))}</b><br><span style="font-size:13px;color:var(--mut)">For ${p.m.day} ${SL[p.m.slot].toLowerCase()}, ${esc(name(p.m.id))}${p.m.by?`, ${esc(p.m.by)}'s swap`:''}</span></div>`).join('') : '<p style="margin:0;color:var(--mut)">No other soaking this week.</p>'}
   ${done ? `<div class="lbl">Cook sees tomorrow morning</div><div class="tip">दाल भिगोई हुई है · ${esc(done.by_name||'')}, ${hhmm(done.at)}</div>` : ''}
  </div></div>`;
}

function recipesScreen(){
  const g = [['Sabzi with roti','r'],['Parathas','p'],['Rice nights','c']];
  return `<div class="scr"><div class="hd"><h1>${t('Recipes')}</h1></div><div class="body" style="padding-top:0">
   <label class="search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="rq" type="search" placeholder="${t('Search recipes')}: paneer, dal, bhindi…" value="${esc(S.rq)}" autocomplete="off" aria-label="${t('Search recipes')}"></label>
   <p class="empty" id="rqNone" hidden>No dish matches. Try "paneer", "dal" or an ingredient.</p>
   ${g.map(([tt,k]) => `<section class="rsec"><h2 style="font-size:17px;margin:6px 0 10px">${t(tt)}</h2><div class="rgrid">${Object.keys(D).filter(id => D[id][1]===k).map(id => `<a class="rc" href="#recipe/${id}" data-q="${esc([name(id), HI_DISH[id]||'', ...D[id][5].map(x => x[0] + ' ' + (HI_ING[x[0]]||'')), R[id]?.ch||''].join(' ').toLowerCase())}">${R[id]?`<img src="${thumb(id)}" alt="" loading="lazy">`:''}<b>${esc(dn(id))}</b><small>${R[id]?esc(`${R[id].time} · ${R[id].ch}`):''}</small></a>`).join('')}</div></section>`).join('')}</div></div>${nav('recipes')}`;
}
function filterRecipes(){
  const q = S.rq.trim().toLowerCase(); let any = false;
  document.querySelectorAll('.rsec').forEach(sec => { let n = 0; sec.querySelectorAll('.rc').forEach(c => { const ok = !q || q.split(/\s+/).every(w => c.dataset.q.includes(w)); c.hidden = !ok; if (ok) n++; }); sec.hidden = !n; if (n) any = true; });
  const none = $('#rqNone'); if (none) none.hidden = any;
}
function video(r, label){
  return `<div class="vid" data-act="play" data-v="${r.v}" role="button" tabindex="0" aria-label="Play video: ${esc(label)} by ${esc(r.ch)}"><img src="https://i.ytimg.com/vi/${r.v}/hqdefault.jpg" alt=""><span class="pl"><i>${ICON.bigplay}</i></span></div><p style="margin:6px 0 0;font-size:13px;color:var(--mut)">${esc(r.ch)} · ${esc(r.lang)} · ${esc(r.len)}</p>`;
}
function recipeScreen(id){
  if (!D[id]) return notFound();
  const r = R[id];
  const msg = r ? `*${name(id)}* (${r.time}, for 3)\nVideo: https://youtu.be/${r.v}\n\nZaroori: ${r.tip}\n\nSaaman:\n${r.ing.map(x => `- ${x}`).join('\n')}` : name(id);
  return `<div class="scr nonav">${head(dn(id), S.cookView ? '' : 'recipes')}<div class="body" style="padding-top:0">
   ${r ? `${video(r, name(id))}<div class="tip"><b>${t('Most important:')}</b> ${esc(HI() && RH[id] ? RH[id].tip : r.tip)}</div>
   <div class="lbl">Ingredients for 3 · ${esc(r.time)}</div><ul style="margin:0;padding-left:18px">${(HI() && RH[id]?.ing ? RH[id].ing : r.ing).map(x => `<li style="padding:3px 0">${esc(x)}</li>`).join('')}</ul>
   <div class="lbl">${t('Method')}</div><ol class="steps">${(HI() && RH[id] ? RH[id].steps : r.steps).map((s,i) => `<li><input type="checkbox" aria-label="Step ${i+1} done"><span>${esc(s)}</span></li>`).join('')}</ol>` : '<p>No recipe saved yet.</p>'}
   ${S.cookView ? '' : `<a class="btn w" href="${wa(msg)}" target="_blank" rel="noopener">Send to cook on WhatsApp</a>`}
  </div></div>`;
}

function pushBlock(){
  const st = S.push;
  const what = HI() ? 'अलर्ट तब आएगा जब कोई फ़्लैटमेट खाना बदले, कुछ खत्म हो (कुक के बताने पर भी), और रात 21:30 बजे अगर कल के लिए दाल भिगोनी है (22:15 पर फिर, अगर नहीं हुआ)।'
    : "You get an alert when a flatmate swaps a meal, when something runs out (including when the cook marks it), and at 21:30 if tomorrow's dal needs soaking, again at 22:15 if nobody has marked it done.";
  const body = st === 'on' ? `<p class="ok">✓ ${HI()?'इस फ़ोन पर चालू है':'On for this phone'}</p><div class="row2"><button class="btn w sm" data-act="pushtest">${HI()?'टेस्ट अलर्ट भेजें':'Send a test alert'}</button><button class="btn w sm" data-act="pushoff">${t('Turn off')}</button></div>`
    : st === 'ios-install' ? `<p style="margin:0">${HI()?'iPhone पर पहले ऐप को होम स्क्रीन पर जोड़ें: Safari में Share › Add to Home Screen, फिर वहीं से खोलें और यहाँ चालू करें।':'On iPhone, first add the app to your home screen: in Safari tap Share › Add to Home Screen. Open it from there and turn alerts on here.'}</p>`
    : st === 'denied' ? `<p class="err">${HI()?'इस ब्राउज़र में अलर्ट ब्लॉक हैं। फ़ोन की सेटिंग में इस साइट के नोटिफ़िकेशन चालू करें।':'Alerts are blocked for this site. Allow notifications for flat-dish-picks.vercel.app in your browser or phone settings, then come back.'}</p>`
    : st === 'unsupported' ? `<p style="margin:0;color:var(--mut)">${HI()?'यह ब्राउज़र अलर्ट नहीं दिखा सकता। Chrome में खोलें।':"This browser can't show alerts. Open the app in Chrome (Android) or from the home screen (iPhone)."}</p>`
    : `<button class="btn" data-act="pushon">${t('Turn on alerts')}</button>`;
  return `<p style="margin:0;font-size:14px;color:var(--mut)">${what}</p>${body}`;
}
function settingsScreen(){
  return `<div class="scr nonav">${head(t('Our flat'), '')}<div class="body" style="padding-top:0">
   <div class="lbl">${t('Language')}</div><div class="seg3" role="group" aria-label="Language"><button data-act="applang" data-v="en" aria-pressed="${S.appLang==='en'}">English</button><button data-act="applang" data-v="hi" aria-pressed="${S.appLang==='hi'}">हिंदी</button></div>
   <div class="lbl">${t('Phone alerts')}</div><div id="pushBox" style="display:flex;flex-direction:column;gap:10px">${pushBlock()}</div>
   <div class="lbl">${t('Flat name')}</div><div class="row2"><input class="field" id="fname" value="${esc(S.flat?.name||'')}" maxlength="40" style="min-height:48px;border-radius:12px;border:1.5px solid var(--line);padding:0 12px;font-size:16px"><button class="btn sm" data-act="renameflat">Save</button></div>
   <div class="lbl">${t('Flatmates')}</div>${S.members.map(m => `<div class="mem"><span><b>${esc(m.name)}</b>${m.user_id===S.user.id?' (you)':''}</span><small>${m.role==='owner'?'Started the flat':''}</small></div>`).join('')}
   <div class="lbl">${t('Invite a flatmate')}</div><p style="margin:0;font-size:14px;color:var(--mut)">Each code works once, for 7 days. Their Gmail must also be on the Google test-user list.</p>
   <div id="inv"><button class="btn" data-act="invite">Make an invite code</button></div>
   <div class="lbl">${HI() ? 'कुक' : 'Cook'}</div><a class="stockln" href="#report"><span><b>${HI() ? 'मासिक रिपोर्ट और बोनस' : 'Monthly report and bonus'}</b> · 👍/👎</span><span aria-hidden="true">›</span></a>
   <div class="lbl">${t("Cook's link")}</div><p style="margin:0;font-size:14px;color:var(--mut)">Today's meals, recipes and videos in Hindi. No sign-in. The cook can mark items out (खत्म) but can't swap.</p>
   <a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`खाना और recipe: ${location.origin}/?cook=${S.flat?.cook_token||''}`)}">${HI()?'WhatsApp पर कुक को भेजें':'Send to cook on WhatsApp'}</a>
   <button class="btn w" data-act="cooklink">Copy cook's link</button>
   <div class="lbl">${t('Your name')}</div><div class="row2"><input id="myname" value="${esc(S.me||'')}" maxlength="30" style="min-height:48px;border-radius:12px;border:1.5px solid var(--line);padding:0 12px;font-size:16px"><button class="btn sm" data-act="rename">Save</button></div>
   <div class="lbl">Other pages</div><a class="minor" href="/menu/">Old shared menu page</a><a class="minor" href="/poll/">Dish poll</a>
   <button class="btn w" data-act="signout" style="margin-top:14px">Sign out (${esc(S.user.email||'')})</button>
  </div></div>`;
}
const notFound = () => `<div class="scr">${head('Not found', '')}<p class="empty">That page doesn't exist.</p></div>${nav('')}`;

// ---------- cook screen ----------
async function loadCook(){
  const { data, error } = await SB.rpc('cook_data', { p_token: COOK });
  if (error || !data) { $('#app').innerHTML = `<div class="load">यह लिंक काम नहीं कर रहा। This link isn't valid.</div>`; return; }
  S.swaps = {}; (data.swaps||[]).forEach(r => S.swaps[`${r.week}|${r.day}|${r.slot}`] = { d: r.dish, by: r.by_name || '' });
  S.out = new Set(data.out || []); S.prep = {}; (data.prep||[]).forEach(p => S.prep[p.for] = p);
  S.pantry = {}; (data.pantry||[]).forEach(r => S.pantry[r.item] = r);
  S.cooked = {}; (data.cooked||[]).forEach(c => S.cooked[`${c.for}|${c.slot}`] = c);
  S.votes = data.votes || [];
  render();
}
function cookScreen(){
  const hi = S.lang === 'hi', L = (h, e) => hi ? h : e;
  const d = dow(), sunday = d === 6, tm = tomorrowMeals();
  const tw = week(0);
  const dt = today();
  const MON_HI = ['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'];
  const dateTxt = hi ? `${HI_DAY[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dt.getDay()]]}, ${dt.getDate()} ${MON_HI[dt.getMonth()]}` : `${FULL[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dt.getDay()]]}, ${dt.getDate()} ${MON[dt.getMonth()]}`;
  const dish = id => hi ? (HI_DISH[id] || name(id)) : name(id);
  const done = m => S.cooked[`${ymd(m.date)}|${m.slot}`];
  // which meal is open: today's lunch before 3 pm, dinner after; tomorrow when picked (or on Sunday)
  let v = S.sel?.cook || (sunday ? 'K' : today().getHours() >= 15 ? 'D' : 'L');
  if (v === 'K' && !tm.meals.length) v = 'D';
  const m = v === 'K' ? tm.meals[(S.sel?.kslot || 'L') === 'L' ? 0 : 1] : meal(tw, d, v);
  const isTomorrow = v === 'K', r = R[m.id];
  const tile = (mm, lab, val) => `<button class="ctile${(val === v && (!isTomorrow || true)) ? ' on' : ''}" data-act="cv" data-v="${val}"${val === 'K' ? ` data-ks="${mm.slot}"` : ''}>
     ${thumb(mm.id) ? `<img src="${thumb(mm.id)}" alt="">` : ''}<span><small>${lab}</small><b>${esc(dish(mm.id))}</b>${done(mm) ? `<em>✓ ${L('बन गया', 'Cooked')}${(() => { const vs = S.votes.filter(x => x.for === ymd(mm.date) && x.slot === mm.slot); return vs.length ? ` · 👍 ${vs.filter(x => x.vote > 0).length} 👎 ${vs.filter(x => x.vote < 0).length}` : ''; })()}</em>` : ''}</span></button>`;
  const tiles = sunday
    ? `<p class="coff">${L('आज रविवार, छुट्टी है 🙏 कल का खाना:', "Sunday, your day off 🙏 Tomorrow:")}</p><div class="ctiles">${tm.meals.map(mm => tile(mm, mm.slot === 'L' ? L('कल दोपहर', 'Tomorrow lunch') : L('कल रात', 'Tomorrow dinner'), 'K')).join('')}</div>`
    : `<div class="ctiles">${tile(meal(tw, d, 'L'), L('आज दोपहर', 'Lunch today'), 'L')}${tile(meal(tw, d, 'D'), L('आज रात', 'Dinner today'), 'D')}</div>`;

  // ingredients with what the kitchen has
  const before = (n, q) => { const h = stockNow(n); if (h == null) return null; const p = S.pantry[n]; return h + (!isTomorrow && p && mealAt(m) <= today() && new Date(p.as_of) < mealAt(m) ? q : 0); };
  const ing = D[m.id][5].map(([n, q]) => {
    const u = unitOf(n), o = S.out.has(n), h = o ? 0 : before(n, q);
    const st = o ? ['out', L('खत्म', 'Out')] : h == null ? ['unk', ''] : h <= 0 ? ['out', L('घर में नहीं बचा', 'None left at home')] : h + 1e-6 < q ? ['low', `${L('कम है', 'Low')} · ${est(n, h)}`] : ['ok', `${L('है', 'Have')} ${est(n, h)}`];
    return `<div class="cing ${st[0]}"><span class="dotc" aria-hidden="true"></span><span class="nm"><b>${esc(hi ? (HI_ING[n] || n) : n)}</b> ${esc(fmt(q, u))}${st[1] ? `<small>${esc(st[1])}</small>` : ''}</span><button aria-pressed="${o}" data-act="khatam" data-item="${esc(n)}">${o ? L('खत्म ✓', 'Out ✓') : L('खत्म', 'Out')}</button></div>`;
  }).join('');
  const notes = [
    m.by ? `<div class="tip">${L(`आज बदला गया है · ${esc(m.by)} ने बदला`, `Changed by ${esc(m.by)}`)}</div>` : '',
    isSoak(m.id) ? (() => { const s = S.prep[ymd(m.date)]; return `<div class="tip">${s ? L(`दाल रात को भिगोई गई थी · ${esc(s.by_name || '')}`, `Dal was soaked last night · ${esc(s.by_name || '')}`) : L('⚠ दाल भिगोई नहीं गई। फ़्लैट वालों से पूछें।', '⚠ Dal was not marked soaked. Ask the flat.')}</div>`; })() : ''
  ].join('');
  const dn_ = done(m);
  const cta = isTomorrow ? '' : dn_
    ? `<div class="cdone">✓ ${L(`${m.slot === 'L' ? 'दोपहर' : 'रात'} का खाना बन गया`, `${SL[m.slot]} marked cooked`)} · ${hhmm(dn_.at)} <button class="minor" data-act="cookdone" data-slot="${m.slot}" data-dish="${m.id}" data-done="0">${L('वापस', 'Undo')}</button></div>`
    : `<button class="btn cbig" data-act="cookdone" data-slot="${m.slot}" data-dish="${m.id}" data-done="1">✓ ${L(`${m.slot === 'L' ? 'दोपहर' : 'रात'} का खाना बन गया`, `${SL[m.slot]} is ready`)}</button>`;

  // tomorrow: dishes, soaking, what is missing
  let prep = '';
  if (!sunday && tm.meals.length){
    const k = ymd(tm.date), soak = tm.meals.filter(x => isSoak(x.id)), sd = S.prep[k];
    const end = mealAt(tm.meals[1]);
    const need = {}; tm.meals.forEach(x => D[x.id][5].forEach(([n, q]) => need[n] = (need[n] || 0) + q));
    const todayLeft = mealsBetween(today(), end);
    const miss = Object.keys(need).filter(n => { if (S.out.has(n)) return true; const h = stockNow(n); if (h == null) return false; const use = todayLeft.reduce((s, x) => s + (uses(x.id)[n] || 0), 0); return h + 1e-6 < use; });
    prep = `<div class="card cprep"><b>${L('कल की तैयारी', 'For tomorrow')} · ${hi ? HI_DAY[tm.meals[0].day] : FULL[tm.meals[0].day]}</b>
      ${tm.meals.map(x => `<button class="crow" data-act="cv" data-v="K" data-ks="${x.slot}"><span>${x.slot === 'L' ? L('दोपहर', 'Lunch') : L('रात', 'Dinner')}: <b>${esc(dish(x.id))}</b></span><span>${L('रेसिपी', 'Recipe')} ›</span></button>`).join('')}
      ${soak.length ? (sd ? `<p class="ok">✓ ${L('दाल भिगो दी', 'Dal soaked')} · ${esc(sd.by_name || '')} <button class="minor" data-act="cooksoak" data-d="${k}" data-done="0">${L('वापस', 'Undo')}</button></p>`
        : `<div class="csoak"><span>💧 ${L(`आज रात भिगोना है: ${esc(soak.map(x => soakFor(x.id)).join(' + '))}`, `Soak tonight: ${esc(soak.map(x => soakFor(x.id)).join(' + '))}`)}</span><button class="btn sm" data-act="cooksoak" data-d="${k}" data-done="1">${L('भिगो दिया', 'Soaked')}</button></div>`) : ''}
      ${miss.length ? `<p class="cmiss">${L('कल के लिए कम है', 'Short for tomorrow')}: <b>${esc(miss.map(n => hi ? (HI_ING[n] || n) : n).join(', '))}</b>. ${L('फ़्लैट वालों को दिख रहा है।', 'The flat can see this.')}</p>` : ''}
    </div>`;
  }

  return `<div class="cookhd">
    <div class="ctop"><div><small>${L('नमस्ते 🙏', 'Namaste 🙏')}</small><b>${esc(dateTxt)}</b></div><div class="seg2 lang" role="group" aria-label="Language"><button data-act="lang" data-v="hi" aria-pressed="${hi}">हिं</button><button data-act="lang" data-v="en" aria-pressed="${!hi}">En</button></div></div>
    ${tiles}
  </div>
  <div class="body cbody">
    <div><p class="cwhen">${isTomorrow ? (m.slot === 'L' ? L('कल दोपहर', 'Tomorrow lunch') : L('कल रात', 'Tomorrow dinner')) : (m.slot === 'L' ? L('आज दोपहर', 'Lunch today') : L('आज रात', 'Dinner today'))}</p>
      <h1 class="cdish">${esc(dish(m.id))}</h1><p class="cmeta">${hi ? esc(name(m.id)) + ' · ' : ''}${L('3 लोग', 'for 3')}${r ? ` · ${esc(r.time)}` : ''}${side(m.id) ? ` · ${esc(side(m.id))}` : ''}</p></div>
    ${notes}
    <div class="lbl">${L('सामान', 'Ingredients')}</div>
    <p class="chint">${L('कुछ खत्म हो तो "खत्म" दबाएं, सबको पता चल जाएगा।', 'Tap "Out" if something is finished. Everyone gets told.')}</p>
    <div class="cings">${ing}</div>
    ${r ? `<div class="lbl">${L('वीडियो', 'Video')}</div>${video(r, name(m.id))}<div class="tip"><b>${L('सबसे ज़रूरी:', 'Most important:')}</b> ${esc(hi && RH[m.id] ? RH[m.id].tip : r.tip)}</div>
    <div class="lbl">${L('तरीका', 'Method')}</div><ol class="csteps">${(hi && RH[m.id] ? RH[m.id].steps : r.steps).map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <details class="card"><summary style="cursor:pointer;font-weight:600">${L('पूरा सामान (मसाले भी)', 'Full list with spices')}</summary><ul style="margin:8px 0 0;padding-left:18px">${(hi && RH[m.id]?.ing ? RH[m.id].ing : r.ing).map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}
    ${cta}
    ${prep}
  </div>`;
}

// ---------- sign-in / join ----------
const firstName = () => ((S.user?.user_metadata?.full_name || S.user?.user_metadata?.name || '').split(' ')[0] || '').slice(0, 30);
function joinScreen(st){
  const signed = !!S.user, code = (sessionStorage.getItem('flatCode') || '');
  if (signed && st && !st.flat_exists){
    return `<div class="scr nonav" style="padding:28px 20px"><h1 style="font-size:28px">Start your flat</h1><p style="color:var(--mut)">You're the first one here. Start the flat, then invite your flatmates with a code.</p>
     <div class="step"><label class="field">Flat name<input id="gFlat" maxlength="40" placeholder="e.g. Flat 101"></label><label class="field">Your name<input id="gName" maxlength="30" value="${esc(firstName())}" autocomplete="given-name"></label><div class="err" id="gErr" role="alert"></div><button class="btn" data-act="start">Start the flat</button></div>
     <button class="minor" data-act="signout">Not you? Sign out (${esc(S.user.email||'')})</button></div>`;
  }
  return `<div class="scr nonav" style="padding:28px 20px;gap:14px"><h1 style="font-size:28px">Join your flat's menu</h1><p style="margin:0;color:var(--mut)">Invite only. You need a code from someone already in the flat.</p>
   <div class="step"><h3><span class="num${signed?' ok':''}">${signed?'✓':'1'}</span>Sign in with Google</h3>
    ${signed ? `<div style="display:flex;gap:12px;align-items:center"><span class="av">${esc((firstName()||S.user.email||'?')[0].toUpperCase())}</span><div style="flex:1"><b>${esc(firstName()||S.user.email)}</b><br><small style="color:var(--mut)">${esc(S.user.email||'')}</small></div><button class="minor" data-act="signout">Change</button></div>` : `<button class="gbtn" data-act="google">${ICON.g}Sign in with Google</button>`}</div>
   <div class="step${signed?'':' off-step'}"><h3><span class="num">2</span>Enter the invite code</h3>
    <label class="field">6-letter code from your flatmate<input id="gCode" class="code" maxlength="7" value="${esc(code)}" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false"${signed?'':' disabled'}></label>
    <div id="gPrev"></div>
    <label class="field">Your name<input id="gName" maxlength="30" value="${esc(firstName())}" autocomplete="given-name"${signed?'':' disabled'}></label>
    <div class="err" id="gErr" role="alert"></div>
    <button class="btn" data-act="join"${signed?'':' disabled'} id="gJoin">Join the flat</button></div>
   <p style="font-size:13px;color:var(--mut);margin:0">No code? Ask a flatmate: tap their initial on the home screen › Invite. Codes work once and expire in 7 days. The cook uses a cook link, no Google needed.</p></div>`;
}
async function previewCode(){
  const el = $('#gCode'); if (!el) return;
  const c = el.value.replace(/[^A-Za-z0-9]/g, '');
  if (c.length !== 6) { $('#gPrev').innerHTML = ''; return; }
  const { data } = await SB.rpc('invite_preview', { p_code: c });
  $('#gPrev').innerHTML = data ? `<div class="preview"><b>${esc(data.flat)}</b>Invited by ${esc(data.by||'a flatmate')}${(data.members||[]).length>1?` · ${esc(data.members.filter(n => n !== data.by).join(', '))} already joined`:''}</div>` : `<div class="err">That code is wrong, used or expired.</div>`;
  if (data) $('#gJoin').textContent = `Join ${data.flat}`;
}

// ---------- render & routing ----------
let gateState = null;
function render(){
  const app = $('#app');
  if (S.cookView) { app.innerHTML = cookScreen(); return; }
  if (!S.flat) { app.innerHTML = joinScreen(gateState); return; }
  const [r, ...p] = location.hash.slice(1).split('/').map(decodeURIComponent);
  const prevScroll = app.dataset.route === location.hash ? scrollY : 0;
  let h;
  switch (r || ''){
    case '': h = home(); break;
    case 'swap': h = swapScreen(p[0], p[1], p[2]); break;
    case 'stock': h = stockScreen(p[0]); break;
    case 'activity': h = activityScreen(); break;
    case 'shop': h = shopScreen(); break;
    case 'fridge': h = scanScreen('fridge'); break;
    case 'bill': h = scanScreen('receipt'); break;
    case 'pantry': h = p[0] ? pantryItem(p[0]) : pantryScreen(); break;
    case 'prep': h = prepScreen(); break;
    case 'recipes': h = recipesScreen(); break;
    case 'recipe': h = recipeScreen(p[0]); break;
    case 'settings': h = settingsScreen(); break;
    case 'rate': h = rateScreen(p[0], p[1], p[2]); break;
    case 'report': h = reportScreen(p[0]); break;
    default: h = notFound();
  }
  app.innerHTML = h;
  document.documentElement.lang = HI() ? 'hi' : 'en';
  if (r === 'recipes') filterRecipes();
  if (r === 'swap' && S.sq) { const q = $('#sq'); if (q) { q.value = S.sq; filterSwap(S.sq); } }
  app.dataset.route = location.hash;
  scrollTo(0, prevScroll);
}
// 👍/👎 tapped on the phone alert opens #rate/<date>/<slot>/up|down: save it straight away
async function rateLink(){
  const m = location.hash.match(/^#rate\/([\d-]+)\/([LD])\/(up|down)$/); if (!m || !S.flat) return false;
  const v = m[3] === 'up' ? 1 : -1; history.replaceState(null, '', `#rate/${m[1]}/${m[2]}`); S.sel = { v };
  const id = dishOn(m[1], m[2]);
  if (id && await saveVote(m[1], m[2], id, v, myVote(m[1], m[2])?.note || null)) { toast(v > 0 ? (HI()?'👍 सेव हो गया':'👍 saved. Thanks!') : (HI()?'👎 सेव · क्या गलत था?':'👎 saved. What was off?')); await loadAll(); if (v > 0) go(''); }
  return true;
}
addEventListener('hashchange', () => { S.sel = null; S.sq = ''; if (/\/(up|down)$/.test(location.hash)) { rateLink(); return; } S.navs++; if (!/^#(fridge|bill)/.test(location.hash)) S.scan = null; render(); });

async function swapTo(k, id){
  const [wk, day, slot] = k.split('|'); const w = weekByKey(wk); const m = meal(w, DAYS.indexOf(day), slot);
  const dish = id === m.base ? null : id;
  const q = dish ? SB.from('swaps').upsert({ flat_id: S.flat.id, week: wk, day, slot, dish }, { onConflict: 'flat_id,week,day,slot' })
                 : SB.from('swaps').delete().match({ flat_id: S.flat.id, week: wk, day, slot });
  const { error } = await q; if (error) { toast('Could not save. Try again.'); return false; }
  return true;
}

document.addEventListener('click', async e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act, v = t.dataset.v;
  if (t.tagName === 'INPUT') return; // checkboxes handled on change
  const err = msg => { const el = $('#gErr'); if (el) el.textContent = msg; };
  switch (a){
    case 'google': {
      const c = new URLSearchParams(location.search).get('code'); if (c) sessionStorage.setItem('flatCode', c.toUpperCase());
      await SB.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/', queryParams: { prompt: 'select_account' } } }); break; }
    case 'signout': await SB.auth.signOut(); location.replace('/'); break;
    case 'start': case 'join': {
      const nm = $('#gName').value.trim(); if (!nm) return err('Add your name.');
      t.disabled = true;
      const { error } = a === 'start' ? await SB.rpc('start_flat', { p_name: nm }) : await SB.rpc('join_flat', { p_code: $('#gCode').value, p_name: nm });
      if (!error && a === 'start' && $('#gFlat').value.trim()) await SB.rpc('rename_flat', { p_name: $('#gFlat').value.trim() });
      t.disabled = false; if (error) return err(error.message);
      sessionStorage.removeItem('flatCode'); history.replaceState(null, '', '/'); boot(); break; }
    case 'off': S.off = +v; render(); break;
    case 'back': if (S.navs > 0) history.back(); else go(t.dataset.to || ''); break;
    case 'applang': S.appLang = v; LS.set('appLang', v); render(); break;
    case 'pushlater': LS.set('pushAsked', true); render(); break;
    case 'pushon': await enablePush(); render(); break;
    case 'pushoff': await disablePush(); render(); break;
    case 'pushtest': { const { data: { session } } = await SB.auth.getSession(); const r = await fetch('/api/pushtest', { method: 'POST', headers: { Authorization: `Bearer ${session?.access_token}` } }); toast(r.ok ? (HI()?'अलर्ट भेजा':'Test alert sent') : 'Could not send'); break; }
    case 'rmphoto': S.scan.photos.splice(+t.dataset.i, 1); render(); break;
    case 'scan': runScan(); break;
    case 'scanreset': S.scan = { photos: [] }; render(); break;
    case 'scansave': { const sc = S.scan, bill = sc.mode === 'receipt';
      const picked = sc.items.filter(x => x.on && x.known && x.qty != null && x.qty >= 0);
      if (!picked.length) return toast(HI() ? 'कुछ चुना नहीं' : 'Nothing ticked');
      t.disabled = true; const at = new Date().toISOString();
      const rows = picked.map(x => ({ flat_id: S.flat.id, item: x.item, qty: Math.round(((bill ? (stockNow(x.item) || 0) : 0) + +x.qty) * 100) / 100, as_of: at, source: bill ? 'receipt' : 'scan' }));
      const { error } = await SB.from('pantry').upsert(rows, { onConflict: 'flat_id,item' });
      if (error) { t.disabled = false; return toast('Could not save. Try again.'); }
      await SB.from('activity').insert({ flat_id: S.flat.id, kind: bill ? 'receipt' : 'fridge', data: { n: rows.length, items: picked.slice(0, 6).map(x => x.item) } });
      S.scan = null; toast(HI() ? 'किचन स्टॉक अपडेट हो गया' : `${rows.length} item${rows.length === 1 ? '' : 's'} updated`); await loadAll(); go(bill ? 'shop' : 'pantry'); break; }
    case 'khave': { const n = t.dataset.item; const wk = mealsBetween(today(), weekEnd()).reduce((s, m) => s + (uses(m.id)[n] || 0), 0);
      const need = +t.dataset.need || 0; if (await setStock(n, Math.max(wk, need), 'manual')) { toast(HI() ? 'ठीक है, हफ़्ते भर का मान लिया' : `Noted: enough for this week. Fix the amount in Kitchen stock any time.`); loadAll(); } break; }
    case 'pset': { const v = parseFloat($('#pq')?.value); if (!(v >= 0)) return toast(HI() ? 'मात्रा लिखें' : 'Type an amount'); if (await setStock(t.dataset.item, v, 'manual')) { toast(HI() ? 'सेव हो गया' : 'Saved'); loadAll(); } break; }
    case 'padd': { const n = t.dataset.item; if (await setStock(n, (stockNow(n) || 0) + +t.dataset.q, 'order')) { toast(HI() ? 'जोड़ दिया' : 'Added'); loadAll(); } break; }
    case 'vote': { const on = +v; if (await saveVote(t.dataset.k, t.dataset.slot, t.dataset.dish, on, null)) { toast(on > 0 ? (HI()?'👍 सेव हो गया':'👍 saved. Thanks!') : (HI()?'👎 सेव · क्या गलत था?':'👎 saved. What was off?')); await loadAll(); if (on < 0) go(`rate/${t.dataset.k}/${t.dataset.slot}`); } break; }
    case 'rsel': S.sel = { ...(S.sel||{}), v: +v, note: S.sel?.v === +v ? (S.sel?.note ?? $('#rnote')?.value ?? '') : '' }; render(); break;
    case 'rwhy': { const w = t.dataset.w, cur = ($('#rnote')?.value || '').trim(); const parts = cur ? cur.split(/,\s*/) : []; const i = parts.indexOf(w); i >= 0 ? parts.splice(i, 1) : parts.unshift(w); S.sel = { ...(S.sel||{}), note: parts.join(', ') }; render(); break; }
    case 'rsave': { const vv = S.sel?.v ?? myVote(t.dataset.k, t.dataset.slot)?.vote; if (!vv) return; t.disabled = true; if (await saveVote(t.dataset.k, t.dataset.slot, t.dataset.dish, vv, ($('#rnote')?.value || '').trim())) { toast(HI()?'सेव हो गया':'Saved. Thanks!'); await loadAll(); go(''); } else t.disabled = false; break; }
    case 'setbonus': { const p = parseInt($('#bpct').value, 10), m = parseInt($('#bamt').value, 10); if (!(p >= 0 && p <= 100 && m >= 0)) return toast('Check the numbers'); const { error } = await SB.rpc('set_bonus', { p_pct: p, p_amt: m }); if (error) return toast('Could not save'); S.flat.bonus_pct = p; S.flat.bonus_amt = m; toast(HI()?'नियम सेव':'Rule saved'); render(); break; }
    case 'pick': { const k = location.hash.slice(6).split('/').map(decodeURIComponent).join('|'); S.sel = { ...(S.sel||{}), key: k, id: t.dataset.id }; render(); break; }
    case 'all': S.sel = { ...(S.sel||{}), all: !S.sel?.all }; render(); break;
    case 'doswap': { if (!S.sel?.id) return; t.disabled = true; const ok = await swapTo(t.dataset.k, S.sel.id); t.disabled = false; if (ok) { toast('Swapped. Everyone sees it now.'); go(''); loadAll(); } break; }
    case 'markout': { const item = t.dataset.item; if (S.out.has(item)) { go(`stock/${encodeURIComponent(item)}`); break; }
      const { error } = await SB.from('stock_out').insert({ flat_id: S.flat.id, item }); if (error) return toast('Could not save'); toast(`${item} marked out`); await loadAll(); go(`stock/${encodeURIComponent(item)}`); break; }
    case 'fix': S.sel = { ...(S.sel||{}), fix: v }; render(); break;
    case 'fixpick': { const picks = { ...(S.sel?.picks||{}) }; picks[t.dataset.k] = picks[t.dataset.k] === t.dataset.id ? null : t.dataset.id; S.sel = { ...(S.sel||{fix:'swap'}), picks }; render(); break; }
    case 'dofix': { const item = t.dataset.item, fix = S.sel?.fix || 'swap';
      if (fix === 'swap'){ const picks = Object.entries(S.sel?.picks||{}).filter(([,id]) => id); if (!picks.length) return toast('Pick a dish for each meal first'); t.disabled = true; for (const [k,id] of picks) await swapTo(k, id); toast('Swapped. Everyone sees it now.'); }
      else if (fix === 'back'){ await SB.from('stock_out').delete().match({ flat_id: S.flat.id, item }); await SB.from('pantry').delete().match({ flat_id: S.flat.id, item }); toast(`${item} is back in stock`); go(`pantry/${encodeURIComponent(item)}`); loadAll(); break; }
      else toast(`${item} stays on the shopping list`);
      go(''); loadAll(); break; }
    case 'filter': S.sel = { filter: v }; render(); break;
    case 'undo': { const ac = S.activity.find(x => String(x.id) === t.dataset.id); if (!ac) return; const d = ac.data; const w = weekByKey(d.week); const base = PLAN[w.type][DAYS.indexOf(d.day)][d.slot==='L'?0:1];
      if (await swapTo(`${d.week}|${d.day}|${d.slot}`, d.from || base)) { toast('Undone'); loadAll(); } break; }
    case 'copytxt': copy(t.dataset.txt); break;
    case 'fridgeclear': await SB.from('fridge_items').delete().eq('flat_id', S.flat.id); loadAll(); break;
    case 'fridgedone': await SB.from('activity').insert({ flat_id: S.flat.id, kind: 'fridge', data: { n: S.fridge.size } }); go('shop'); break;
    case 'prepdone': { const { error } = await SB.from('prep_done').insert({ flat_id: S.flat.id, for_date: t.dataset.d }); if (error) return toast('Could not save'); toast('Marked. The cook will see it.'); loadAll(); break; }
    case 'prepundo': await SB.from('prep_done').delete().match({ flat_id: S.flat.id, for_date: t.dataset.d }); loadAll(); break;
    case 'play': t.outerHTML = `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${t.dataset.v}?autoplay=1&rel=0" title="Recipe video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`; break;
    case 'invite': { t.disabled = true; const { data: code, error } = await SB.rpc('create_invite'); t.disabled = false; if (error) return toast(error.message);
      const link = `${location.origin}/?code=${code}`;
      $('#inv').innerHTML = `<div class="big">${code.slice(0,3)} ${code.slice(3)}</div><button class="btn" data-act="copytxt" data-txt="${esc(`Join our flat menu: ${link}\nSign in with Google, then enter code ${code} (works once, for 7 days).`)}">Copy invite for WhatsApp</button>`; break; }
    case 'cooklink': copy(`खाना और recipe: ${location.origin}/?cook=${S.flat.cook_token}`); break;
    case 'rename': { const n = $('#myname').value.trim(); if (!n) return; const { error } = await SB.from('members').update({ name: n }).eq('user_id', S.user.id); if (error) return toast('Could not save'); S.me = n; toast('Saved'); loadAll(); break; }
    case 'renameflat': { const n = $('#fname').value.trim(); if (!n) return; const { error } = await SB.rpc('rename_flat', { p_name: n }); if (error) return toast('Could not save'); S.flat.name = n; toast('Saved'); break; }
    // cook
    case 'cv': S.sel = { ...(S.sel||{}), cook: v, ...(t.dataset.ks ? { kslot: t.dataset.ks } : {}) }; render(); scrollTo(0,0); break;
    case 'cookdone': { const on = t.dataset.done === '1', d0 = ymd(today()); t.disabled = true;
      const { error } = await SB.rpc('cook_done', { p_token: COOK, p_date: d0, p_slot: t.dataset.slot, p_dish: t.dataset.dish, p_done: on });
      if (error) { t.disabled = false; return toast(S.lang==='hi'?'नहीं भेजा गया, फिर से दबाएं':'Not sent, try again'); }
      toast(on ? (S.lang==='hi'?'बढ़िया! सबको बता दिया':'Great! Everyone is told') : (S.lang==='hi'?'वापस किया':'Undone')); loadCook(); break; }
    case 'cooksoak': { const on = t.dataset.done === '1'; t.disabled = true;
      const { error } = await SB.rpc('cook_soaked', { p_token: COOK, p_for: t.dataset.d, p_done: on });
      if (error) { t.disabled = false; return toast(S.lang==='hi'?'नहीं भेजा गया, फिर से दबाएं':'Not sent, try again'); }
      toast(on ? (S.lang==='hi'?'ठीक है, लिख दिया':'Noted') : (S.lang==='hi'?'वापस किया':'Undone')); loadCook(); break; }
    case 'lang': S.lang = v; LS.set('cookLang', v); render(); break;
    case 'khatam': { const item = t.dataset.item, out = !S.out.has(item); const { error } = await SB.rpc('cook_mark', { p_token: COOK, p_item: item, p_out: out }); if (error) return toast('नहीं भेजा गया, फिर से दबाएं'); out ? S.out.add(item) : S.out.delete(item); toast(out ? (S.lang==='hi'?'भेज दिया · सबको पता चल गया':'Sent to everyone') : (S.lang==='hi'?'वापस ठीक':'Marked back')); render(); break; }
  }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.vid[data-act=play]')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('change', async e => {
  const t = e.target; const a = t.dataset?.act; if (!a) return;
  if (a === 'tick'){ const item = t.dataset.item, wk = shopWeek();
    t.checked ? (S.ticks.add(item), await SB.from('shop_ticks').insert({ flat_id: S.flat.id, week: wk, item })) : (S.ticks.delete(item), await SB.from('shop_ticks').delete().match({ flat_id: S.flat.id, week: wk, item }));
    render(); }
  if (a === 'photo'){ await addPhotos(t.files); return; }
  if (a === 'scanpick'){ S.scan.items[+t.dataset.i].on = t.checked; return; }
  if (a === 'scanqty'){ const v = parseFloat(t.value); S.scan.items[+t.dataset.i].qty = isFinite(v) ? v : null; return; }
  if (a === 'fridge'){ const item = t.dataset.item;
    t.checked ? (S.fridge.add(item), await SB.from('fridge_items').insert({ flat_id: S.flat.id, item })) : (S.fridge.delete(item), await SB.from('fridge_items').delete().match({ flat_id: S.flat.id, item })); }
});
function filterSwap(q){
  S.sq = q; q = q.trim().toLowerCase(); let n = 0;
  document.querySelectorAll('#sqlist .opt[data-n]').forEach(el => { const show = q ? el.dataset.n.includes(q) : !el.hasAttribute('data-more'); el.hidden = !show; if (show) n++; });
  document.getElementById('sqnone').hidden = !q || n > 0;
  document.getElementById('sqall').hidden = !!q;
}
document.addEventListener('input', e => { if (e.target.id === 'sq') { filterSwap(e.target.value); return; } if (e.target.id === 'rq') { S.rq = e.target.value; filterRecipes(); return; } if (e.target.id === 'gCode') { clearTimeout(tmr); tmr = setTimeout(previewCode, 300); } });

// ---------- phone alerts ----------
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
async function pushState(){
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return isIOS && !standalone ? 'ios-install' : 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  const reg = await navigator.serviceWorker.getRegistration('/'); const sub = reg && await reg.pushManager.getSubscription();
  return sub ? 'on' : 'off';
}
const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
async function enablePush(){
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { S.push = await pushState(); return toast(HI()?'अलर्ट की इजाज़त नहीं मिली':'Alerts not allowed'); }
    const reg = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(window.VAPID_PUBLIC) });
    const { error } = await SB.from('push_subs').upsert({ endpoint: sub.endpoint, flat_id: S.flat.id, sub: sub.toJSON() }, { onConflict: 'endpoint' });
    if (error) throw error;
    S.push = 'on'; LS.set('pushAsked', true); toast(HI()?'अलर्ट चालू हो गए':'Alerts are on for this phone');
  } catch (e) { toast('Could not turn on alerts: ' + (e.message || e)); }
}
async function disablePush(){
  const reg = await navigator.serviceWorker.getRegistration('/'); const sub = reg && await reg.pushManager.getSubscription();
  if (sub) { await SB.from('push_subs').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); }
  S.push = 'off';
}

async function boot(){
  if (COOK){ S.cookView = true; document.title = 'आज का खाना · Flat Menu'; await loadCook(); setInterval(loadCook, 60000); addEventListener('visibilitychange', () => !document.hidden && loadCook()); return; }
  const c = new URLSearchParams(location.search).get('code'); if (c) sessionStorage.setItem('flatCode', c.toUpperCase());
  const { data: { session } } = await SB.auth.getSession();
  S.user = session?.user || null;
  if (!S.user){ gateState = null; S.flat = null; render(); return; }
  const { data: st, error } = await SB.rpc('flat_status');
  if (error){ $('#app').innerHTML = `<div class="load">Could not reach the flat. <button class="minor" onclick="location.reload()">Try again</button></div>`; return; }
  if (!st.member){ gateState = st; S.flat = null; render(); previewCode(); return; }
  const [{ data: flat }, { data: mine }] = await Promise.all([SB.from('flats').select('id,name,cook_token,bonus_pct,bonus_amt').single(), SB.from('members').select('name').eq('user_id', S.user.id).single()]);
  S.flat = flat; S.me = mine?.name || firstName();
  if (location.search) history.replaceState(null, '', '/' + location.hash);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  pushState().then(s => { S.push = s; render(); });
  await loadAll();
  rateLink();
  const ch = SB.channel('flat');
  ['swaps','stock_out','activity','shop_ticks','pantry','prep_done','members','ratings','meals_cooked'].forEach(tb => ch.on('postgres_changes', { event: '*', schema: 'public', table: tb }, reload));
  ch.subscribe();
  setInterval(() => !document.hidden && loadAll(), 60000);
  addEventListener('visibilitychange', () => !document.hidden && loadAll());
}
SB.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && !COOK) location.replace('/'); });
boot();
})();
