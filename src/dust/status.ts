import { site } from '@/content/site';

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** The day of the week and the minute of the day in Dhaka. */
function dhaka() {
  const p: Record<string, string> = {};
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date())
    .forEach((x) => (p[x.type] = x.value));
  return { day: WEEK.indexOf(p.weekday), minute: +p.hour * 60 + +p.minute, time: `${p.hour}:${p.minute}` };
}

export type Status = { name: string; left: string; working: boolean; share: number; time: string };

/** Where I am in the day, from the clock in Dhaka. */
export function statusNow(): Status {
  const { day, minute, time } = dhaka(),
    from = site.office.from * 60,
    to = site.office.to * 60,
    off = (d: number) => site.office.daysOff.includes(WEEK[d % 7]);
  if (!off(day) && minute >= from && minute < to) {
    const left = to - minute,
      h = Math.floor(left / 60),
      m = left % 60;
    return {
      name: 'At the office',
      working: true,
      share: (minute - from) / (to - from),
      left: `${h ? `${h}h ` : ''}${m || !h ? `${m}${h ? 'm' : ' min'}` : ''}`.trim() + ' left',
      time,
    };
  }
  let d = minute < from ? 0 : 1;
  while (d < 8 && off(day + d)) d++;
  const hour = `${site.office.from} am`,
    when = d === 0 ? `at ${hour}` : d === 1 ? `tomorrow, ${hour}` : `on ${LONG[(day + d) % 7]}, ${hour}`;
  return { name: minute < 420 ? 'Asleep' : 'Relaxing', working: false, share: 0, left: `Back ${when}`, time };
}
export const BUDDY_SAYS: Record<string, string> = {
  'At the office': 'a laptop, a keyboard and code',
  Asleep: 'a still pool, a moon and a sheep',
  Relaxing: 'headphones, a game controller and a cup of coffee',
};
