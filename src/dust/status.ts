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

/** fills the {places} in a sentence from status.json */
const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (all, key) => values[key] ?? all);

/** mode: which drawing goes with it; name: the words shown */
export type Status = { mode: 'office' | 'sleep' | 'relax'; name: string; left: string; working: boolean; share: number; time: string };

/** Where I am in the day, from the clock in Dhaka. */
export function statusNow(): Status {
  const { office, names, left: leftText, back } = site.status,
    { day, minute, time } = dhaka(),
    from = office.from * 60,
    to = office.to * 60,
    off = (d: number) => office.daysOff.includes(WEEK[d % 7]);
  if (!off(day) && minute >= from && minute < to) {
    const left = to - minute,
      h = Math.floor(left / 60),
      m = left % 60;
    return {
      mode: 'office',
      name: names.office,
      working: true,
      share: (minute - from) / (to - from),
      left: fill(leftText, { time: `${h ? `${h}h ` : ''}${m || !h ? `${m}${h ? 'm' : ' min'}` : ''}`.trim() }),
      time,
    };
  }
  let d = minute < from ? 0 : 1;
  while (d < 8 && off(day + d)) d++;
  const text = d === 0 ? back.today : d === 1 ? back.tomorrow : back.later,
    mode = minute < 420 ? 'sleep' : 'relax';
  return { mode, name: names[mode], working: false, share: 0, left: fill(text, { hour: `${office.from} am`, day: LONG[(day + d) % 7] }), time };
}
export const BUDDY_SAYS: Record<Status['mode'], string> = {
  office: 'a laptop, a keyboard and code',
  sleep: 'a still pool, a moon and a sheep',
  relax: 'headphones, a game controller and a cup of coffee',
};
