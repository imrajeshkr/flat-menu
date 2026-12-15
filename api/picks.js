import { put, get } from '@vercel/blob';

const FLAT = ['Harshit', 'Ajay', 'Rajesh'];
const RATINGS = new Set(['l', 'o', 's']);
const path = (name) => `people/${name.toLowerCase()}.json`;

function clean(name, d) {
  const v = {};
  if (d && typeof d.v === 'object' && d.v && !Array.isArray(d.v)) {
    for (const [k, x] of Object.entries(d.v).slice(0, 300)) {
      if (RATINGS.has(x) && /^[a-z0-9-]{1,60}$/i.test(k)) v[k] = x;
    }
  }
  const ideas = Array.isArray(d?.ideas)
    ? d.ideas
        .filter((i) => i && typeof i.name === 'string' && typeof i.id === 'string' && /^[a-z0-9-]{1,60}$/i.test(i.id))
        .slice(0, 30)
        .map((i) => ({ id: i.id, name: i.name.slice(0, 60), t: i.t === 'd' ? 'd' : 'r' }))
    : [];
  const note = typeof d?.note === 'string' ? d.note.slice(0, 600) : '';
  return { name, v, ideas, note, at: new Date().toISOString() };
}

async function readOne(name) {
  try {
    const r = await get(path(name), { access: 'private', useCache: false });
    if (!r || r.statusCode !== 200) return null;
    return JSON.parse(await new Response(r.stream).text());
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    const all = await Promise.all(FLAT.map(readOne));
    const people = {};
    all.forEach((p, i) => { if (p) people[FLAT[i].toLowerCase()] = p; });
    return res.status(200).json({ people });
  }
  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const name = FLAT.find((n) => n.toLowerCase() === String(body.name || '').toLowerCase());
    if (!name) return res.status(400).json({ error: 'Unknown name' });
    const data = clean(name, body);
    await put(path(name), JSON.stringify(data), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    });
    return res.status(200).json({ ok: true, person: data });
  }
  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
