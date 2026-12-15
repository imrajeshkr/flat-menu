import { put, get } from '@vercel/blob';

// Day swaps for the flat menu. One small JSON file: { "<monday>|<Day>|<L|D>": { d: dishId, by, at } }
const FLAT = ['Harshit', 'Ajay', 'Rajesh'];
const DAYS = new Set(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
const FILE = 'menu/swaps.json';
const ID = /^[a-z0-9-]{1,40}$/;
const WEEK = /^\d{4}-\d{2}-\d{2}$/;

async function readAll() {
  try {
    const r = await get(FILE, { access: 'private', useCache: false });
    if (!r || r.statusCode !== 200) return {};
    const j = JSON.parse(await new Response(r.stream).text());
    return j && typeof j === 'object' && !Array.isArray(j) ? j : {};
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ swaps: await readAll() });
  if (req.method === 'POST') {
    let b;
    try {
      b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    } catch {
      return res.status(400).json({ error: 'Bad JSON' });
    }
    const by = FLAT.find((n) => n.toLowerCase() === String(b.by || '').toLowerCase());
    if (!by) return res.status(400).json({ error: 'Unknown name' });
    if (!WEEK.test(b.week || '') || !DAYS.has(b.day) || !['L', 'D'].includes(b.slot))
      return res.status(400).json({ error: 'Bad slot' });
    if (b.dish !== null && !ID.test(String(b.dish || ''))) return res.status(400).json({ error: 'Bad dish' });
    const all = await readAll();
    // keep only the last 6 weeks of swaps
    const cutoff = new Date(Date.now() - 42 * 864e5).toISOString().slice(0, 10);
    for (const k of Object.keys(all)) if (k.split('|')[0] < cutoff) delete all[k];
    const key = `${b.week}|${b.day}|${b.slot}`;
    if (b.dish === null) delete all[key];
    else all[key] = { d: b.dish, by, at: new Date().toISOString() };
    await put(FILE, JSON.stringify(all), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    });
    return res.status(200).json({ ok: true, swaps: all });
  }
  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
