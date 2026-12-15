// Fridge photo scan: a flat member sends up to 4 photos; Gemini lists what's there. Photos are not stored.
import { member, menu, hookOk } from './_lib.js';

export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const me = hookOk(req) ? { id: 'server-check' } : await member(req).catch(() => null);
  if (!me) return res.status(401).json({ error: 'Sign in as a flat member first' });
  const images = (req.body?.images || []).filter(x => typeof x === 'string' && x.startsWith('data:image/')).slice(0, 4);
  if (!images.length) return res.status(400).json({ error: 'Add at least one photo' });
  const M = await menu();
  const known = Object.keys(M.ING);
  const prompt = `These are photos of a fridge and kitchen shelves in an Indian vegetarian flat.
List the food items you can see. Use these exact names when an item matches one: ${known.join(', ')}.
For anything else (onion, tomato, milk, chillies and so on), use a short common name.
Reply with JSON only, no other text, in this shape:
{"items":[{"item":"Paneer","qty":"1 pack, about 200 g","sure":true}]}
Set "sure" to false when you are guessing. Keep qty short. Do not list containers, brands or non-food.`;
  try {
    // Gemini (key in Vercel env GEMINI_API_KEY). Images go inline as base64.
    const parts = images.map(u => { const [, mime, data] = u.match(/^data:(image\/[a-z+]+);base64,(.*)$/) || []; return { inline_data: { mime_type: mime || 'image/jpeg', data } }; });
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [...parts, { text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } })
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: j.error?.message || `AI error ${r.status}` });
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
    const m = text.match(/\{[\s\S]*\}/);
    const out = m ? JSON.parse(m[0]) : { items: [] };
    const items = (out.items || []).filter(x => x && x.item).slice(0, 40).map(x => ({
      item: String(x.item).slice(0, 40), qty: String(x.qty || '').slice(0, 40), sure: x.sure !== false, known: known.includes(x.item)
    }));
    res.json({ items });
  } catch (e) { res.status(500).json({ error: 'Scan failed. Try again.' }); }
}
