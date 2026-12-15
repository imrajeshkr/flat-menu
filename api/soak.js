// Night-before soak reminder. Called by the database scheduler at 21:30 and 22:15 India time.
import { db, menu, dishName, push, hookOk, istDate, mondayKey, weekType } from './_lib.js';

const SOAK = ['Rajma', 'Kabuli chana', 'Whole urad'];
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat'];

export default async function handler(req, res) {
  if (!hookOk(req)) return res.status(401).json({ error: 'no' });
  try {
    const second = req.query?.second === '1';
    const tm = istDate(1);
    if (tm.dow === 6) return res.json({ skipped: 'Sunday tomorrow' });
    const M = await menu(), week = mondayKey(tm), day = DAYS[tm.dow];
    const flats = await db('flats?select=id');
    let sent = 0;
    for (const f of flats) {
      const done = await db(`prep_done?flat_id=eq.${f.id}&for_date=eq.${tm.key}&select=for_date`);
      if (done.length) continue;
      const swaps = await db(`swaps?flat_id=eq.${f.id}&week=eq.${week}&day=eq.${day}&select=slot,dish`);
      const meals = ['L', 'D'].map((s, i) => swaps.find(x => x.slot === s)?.dish || M.PLAN[weekType(week)][tm.dow][i]).filter(id => M.D[id] && M.D[id][6]);
      if (!meals.length) continue;
      const what = meals.map(id => M.D[id][5].filter(([n]) => SOAK.includes(n)).map(([n, q]) => `${q} g ${n === 'Whole urad' ? 'urad' : n.toLowerCase()}`).join(' + ')).join(' + ');
      const subs = await db(`push_subs?flat_id=eq.${f.id}&select=endpoint,sub`);
      sent += await push(subs, {
        title: second ? `Still to soak: ${what}` : `Soak tonight: ${what}`,
        body: `For tomorrow's ${meals.map(id => dishName(M, id)).join(' and ')}. Tap "Done" once it's in water.`,
        url: '/#prep', tag: `soak-${tm.key}`
      });
    }
    res.json({ sent });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
