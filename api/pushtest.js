// Sends a test alert to the signed-in person's own phones.
import { member, db, push } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const me = await member(req).catch(() => null);
  if (!me) return res.status(401).json({ error: 'Sign in first' });
  const subs = await db(`push_subs?user_id=eq.${me.id}&select=endpoint,sub`);
  const sent = await push(subs, { title: 'Flat Menu alerts are on', body: 'This is how swaps, out-of-stock and soak reminders will look.', url: '/#settings', tag: 'test' });
  res.status(sent ? 200 : 404).json({ sent });
}
