// "How was lunch?" alert. Called every 15 minutes by the database scheduler.
// Fires an hour after the cook taps "ready", or at 14:30 (lunch) / 21:45 (dinner) India time if she didn't. Once per meal.
import { db, menu, dishName, push, hookOk, istDate, mondayKey, weekType } from './_lib.js';

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat'];
const FALLBACK = { L: 14.5, D: 21.75 }; // hours, India time

export default async function handler(req, res) {
  if (!hookOk(req)) return res.status(401).json({ error: 'no' });
  try {
    const td = istDate(0);
    if (td.dow === 6) return res.json({ skipped: 'Sunday' });
    const istNow = new Date(Date.now() + 5.5 * 3600e3), hour = istNow.getUTCHours() + istNow.getUTCMinutes() / 60;
    const M = await menu(), week = mondayKey(td), day = DAYS[td.dow];
    const flats = await db('flats?select=id');
    let sent = 0; const fired = [];
    for (const f of flats) {
      const [cooked, asked, swaps, votes] = await Promise.all([
        db(`meals_cooked?flat_id=eq.${f.id}&for_date=eq.${td.key}&select=slot,dish,at`),
        db(`rate_asks?flat_id=eq.${f.id}&for_date=eq.${td.key}&select=slot`),
        db(`swaps?flat_id=eq.${f.id}&week=eq.${week}&day=eq.${day}&select=slot,dish`),
        db(`ratings?flat_id=eq.${f.id}&for_date=eq.${td.key}&select=slot,user_id`)
      ]);
      for (const [i, slot] of ['L', 'D'].entries()) {
        if (asked.some(a => a.slot === slot)) continue;
        const c = cooked.find(x => x.slot === slot);
        const due = c ? Date.now() >= new Date(c.at).getTime() + 3600e3 : hour >= FALLBACK[slot];
        if (!due) continue;
        await db('rate_asks', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' }, body: JSON.stringify({ flat_id: f.id, for_date: td.key, slot }) });
        const dish = c?.dish || swaps.find(x => x.slot === slot)?.dish || M.PLAN[weekType(week)][td.dow][i];
        const done = votes.filter(v => v.slot === slot).map(v => v.user_id);
        const subs = await db(`push_subs?flat_id=eq.${f.id}&select=endpoint,sub,user_id`);
        sent += await push(subs.filter(s => !done.includes(s.user_id)), {
          title: `How was ${slot === 'L' ? 'lunch' : 'dinner'}?`,
          body: `${dishName(M, dish)} · tap 👍 or 👎`,
          url: `/#rate/${td.key}/${slot}`, tag: `rate-${td.key}-${slot}`,
          actions: [{ action: 'up', title: '👍 Good' }, { action: 'down', title: '👎 Not good' }]
        });
        fired.push(`${slot}`);
      }
    }
    res.json({ sent, fired });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
