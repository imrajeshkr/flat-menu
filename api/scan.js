// AI reading for the kitchen stock bank. Photos are not stored.
//   mode "fridge":  photos of fridge/shelves -> what is there and roughly how much
//   mode "receipt": shop bill photo or Blinkit/Zepto/Flipkart Minutes order screenshot -> what was bought and how much
// Quantities come back in the app's own unit per ingredient (g, ml, pc, bunch).
import { member, menu, hookOk } from './_lib.js';

export const config = { maxDuration: 60 };

const toUnit = (qty, unit, want) => {
  const u = String(unit || '').toLowerCase().trim(), n = Number(qty);
  if (!isFinite(n) || n < 0) return null;
  if (want === 'g') return u.startsWith('kg') ? n * 1000 : u === 'g' || u.startsWith('gram') ? n : null;
  if (want === 'ml') return u === 'l' || u.startsWith('lit') ? n * 1000 : u === 'ml' ? n : u === 'kg' ? n * 1000 : u === 'g' ? n : null;
  if (want === 'pc') return /^(pc|pcs|piece|pieces|nos?|unit|units|head|heads)$/.test(u) || !u ? n : null;
  if (want === 'bunch') return /^bunch/.test(u) || !u ? n : null;
  return null;
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const me = hookOk(req) ? { id: 'server-check' } : await member(req).catch(() => null);
  if (!me) return res.status(401).json({ error: 'Sign in as a flat member first' });
  const mode = req.body?.mode === 'receipt' ? 'receipt' : 'fridge';
  const images = (req.body?.images || []).filter(x => typeof x === 'string' && x.startsWith('data:image/')).slice(0, 4);
  if (!images.length) return res.status(400).json({ error: 'Add at least one photo' });
  const M = await menu();
  const units = Object.fromEntries(Object.entries(M.ING).map(([n, [, u]]) => [n, u]));
  const list = Object.entries(units).map(([n, u]) => `${n} (${u})`).join(', ');
  const task = mode === 'receipt'
    ? `This is a grocery bill photo or a screenshot of a quick-commerce order (Blinkit, Zepto, Flipkart Minutes, Swiggy Instamart, BigBasket) from an Indian vegetarian flat.
List every food item bought, with the total quantity bought (pack size × number of packs). Ignore delivery fees, taxes, bags, discounts and non-food.`
    : `These are photos of a fridge and kitchen shelves in an Indian vegetarian flat.
List the food items you can see and estimate how much of each is left (a 200 g paneer pack, about 250 g of peas in a bag, 4 capsicums and so on).`;
  const prompt = `${task}
These ingredients are tracked, with the unit to use for each: ${list}.
When an item matches one of them (Hindi or brand names too: matar = Green peas, shelled; gajar = Carrot; pyaz = Onion; tamatar = Tomato; dahi = Curd; shimla mirch = Capsicum; aloo = Potato; gobhi = Cauliflower; patta gobhi = Cabbage; bhindi = Bhindi), use that exact name and give qty in that unit.
For anything else (milk and so on), use a short common name with a sensible unit.
Reply with JSON only:
{"items":[{"item":"Paneer","qty":200,"unit":"g","sure":true}]}
qty must be a number. Set "sure" to false when you are guessing the item or the amount.`;
  try {
    const parts = images.map(u => { const [, mime, data] = u.match(/^data:(image\/[a-z+]+);base64,(.*)$/) || []; return { inline_data: { mime_type: mime || 'image/jpeg', data } }; });
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [...parts, { text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.1 } })
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: j.error?.message || `AI error ${r.status}` });
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
    const m = text.match(/\{[\s\S]*\}/);
    const out = m ? JSON.parse(m[0]) : { items: [] };
    const merged = {};
    for (const x of (out.items || []).slice(0, 60)) {
      if (!x || !x.item) continue;
      const name = String(x.item).slice(0, 40), known = !!units[name];
      const q = known ? toUnit(x.qty, x.unit, units[name]) : Number(x.qty);
      const key = name.toLowerCase();
      if (merged[key] && known && q != null) { merged[key].qty += q; continue; }
      merged[key] = { item: name, known, unit: known ? units[name] : String(x.unit || '').slice(0, 10), qty: q != null && isFinite(q) ? Math.round(q * 100) / 100 : null, sure: x.sure !== false };
    }
    res.json({ mode, items: Object.values(merged).sort((a, b) => b.known - a.known) });
  } catch (e) { res.status(500).json({ error: 'Scan failed. Try again.' }); }
}
