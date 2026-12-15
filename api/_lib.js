// Shared server helpers: Supabase admin calls, signed-in member check, menu data, web push.
import * as wpMod from 'web-push';
const webpush = wpMod.default || wpMod;

export const SB_URL = 'https://voyhubujiwhjqrtmtaqc.supabase.co';
const ADMIN = () => ({ apikey: process.env.SUPABASE_SECRET_KEY, 'Content-Type': 'application/json' });

export async function db(path, opts = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { ...opts, headers: { ...ADMIN(), ...(opts.headers || {}) } });
  if (!r.ok) throw new Error(`db ${path.split('?')[0]} ${r.status}`);
  return r.status === 204 ? null : r.json();
}

// The signed-in person behind a request, and their flat. Null if not a member.
export async function member(req) {
  const jwt = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!jwt) return null;
  const u = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: process.env.SUPABASE_SECRET_KEY, Authorization: `Bearer ${jwt}` } });
  if (!u.ok) return null;
  const user = await u.json();
  const rows = await db(`members?user_id=eq.${encodeURIComponent(user.id)}&select=flat_id,name`);
  return rows[0] ? { id: user.id, ...rows[0] } : null;
}

// Menu data is a browser script (window.D etc.); load it from the site.
let MENU = null;
export async function menu() {
  if (MENU) return MENU;
  const code = await (await fetch('https://flat-dish-picks.vercel.app/app/data.js')).text();
  const w = {}; new Function('window', code)(w);
  MENU = w; return w;
}
const START = Date.UTC(2026, 11, 7);
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat'];
export const weekType = key => { const [y,m,d] = key.split('-').map(Number); const idx = Math.round((Date.UTC(y, m-1, d) - START) / (7*864e5)); return ((idx % 2) + 2) % 2 ? 'B' : 'A'; };
export const baseDish = (M, week, day, slot) => M.PLAN[weekType(week)][DAYS.indexOf(day)][slot === 'L' ? 0 : 1];
export const dishName = (M, id) => (M.D[id] ? M.D[id][0] : id);
// India time helpers
export function istDate(offsetDays = 0) {
  const t = new Date(Date.now() + 5.5 * 3600e3 + offsetDays * 864e5);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate(), dow: (t.getUTCDay() + 6) % 7, key: t.toISOString().slice(0, 10) };
}
export function mondayKey(dt) { const t = new Date(Date.UTC(dt.y, dt.m, dt.d - dt.dow)); return t.toISOString().slice(0, 10); }

export async function push(subs, payload) {
  webpush.setVapidDetails('https://flat-dish-picks.vercel.app', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  let sent = 0;
  await Promise.all(subs.map(async s => {
    try { await webpush.sendNotification(s.sub, JSON.stringify(payload), { TTL: 6 * 3600 }); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await db(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: 'DELETE' }).catch(() => {}); }
  }));
  return sent;
}
export const hookOk = req => {
  const h = req.headers['x-hook-secret'], a = req.headers.authorization;
  return (process.env.HOOK_SECRET && h === process.env.HOOK_SECRET) || (process.env.CRON_SECRET && a === `Bearer ${process.env.CRON_SECRET}`);
};
