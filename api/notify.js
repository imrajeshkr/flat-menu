// Called by the database when activity is added: sends a phone alert to the other flatmates.
import { db, menu, baseDish, dishName, push, hookOk } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST' || !hookOk(req)) return res.status(401).json({ error: 'no' });
  try {
    const id = Number(req.body?.id);
    const [a] = await db(`activity?id=eq.${id}&select=id,flat_id,kind,data,by_user,by_name`);
    if (!a) return res.status(404).json({ error: 'not found' });
    const M = await menu(), d = a.data || {}, who = a.by_name || 'Someone';
    let msg = null;
    if (a.kind === 'swap') {
      const base = baseDish(M, d.week, d.day, d.slot);
      msg = { title: `${who} swapped ${d.day} ${d.slot === 'L' ? 'lunch' : 'dinner'}`, body: `${dishName(M, d.from || base)} → ${dishName(M, d.to || base)}`, url: '/#activity', tag: `swap-${d.week}-${d.day}-${d.slot}` };
    } else if (a.kind === 'stock' && d.out) {
      msg = { title: `${d.item} is out`, body: `Marked by ${who}. Tap to see which meals need a fix.`, url: `/#stock/${encodeURIComponent(d.item)}`, tag: `stock-${d.item}` };
    } else if (a.kind === 'cooked') {
      msg = { title: `${d.slot === 'L' ? 'Lunch' : 'Dinner'} is ready`, body: `${dishName(M, d.dish)} · cooked just now`, url: '/', tag: `cooked-${d.for}-${d.slot}` };
    } else if (a.kind === 'join') {
      msg = { title: `${who} joined the flat`, body: 'They can now see and swap meals.', url: '/#settings', tag: 'join' };
    }
    if (!msg) return res.json({ sent: 0 });
    const subs = await db(`push_subs?flat_id=eq.${a.flat_id}${a.by_user ? `&user_id=neq.${a.by_user}` : ''}&select=endpoint,sub`);
    res.json({ sent: await push(subs, msg) });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
