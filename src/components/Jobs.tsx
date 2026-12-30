import { site } from '@/content/site';
import type { Job } from '@/content/site';
import './jobs.css';

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The number of a month, from "Nov 2025" or "to Oct 2025"; "to now" is this month. */
function month(text: string) {
  const [, name, year] = text.match(/([A-Z][a-z]{2})[a-z]* (\d{4})/) ?? [];
  if (name) return +year * 12 + SHORT.indexOf(name);
  const now = new Date();
  return now.getFullYear() * 12 + now.getMonth();
}

/** How long, with the first and the last month counted: "1 yr 2 mos". */
function long(from: string, to: string) {
  const n = month(to) - month(from) + 1,
    y = Math.floor(n / 12),
    m = n % 12;
  return [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean).join(' ');
}

const since = (from: string) => {
  const n = month(from);
  return `${LONG[n % 12]} ${Math.floor(n / 12)}`;
};

/** The logo, or the first letter while there is none. */
const Logo = ({ job }: { job: Job }) => (
  <span className={job.logo && job.darkLogo ? 'xj-logo xj-dark' : 'xj-logo'} aria-hidden="true">
    {job.logo ? <img src={job.logo} alt="" /> : job.company[0]}
  </span>
);

/** The jobs before this one, with the roles at one company, one after the other, under its name. */
const [current, ...before] = site.jobs;
const companies = before.reduce<Job[][]>((all, job) => {
  const last = all.at(-1);
  if (last?.[0].company === job.company) last.push(job);
  else all.push([job]);
  return all;
}, []);

/** The current job, large, and the ones before it as a short history. rise: the class that brings a part in on the phone page. */
export function Jobs({ rise = '' }: { rise?: string }) {
  const words = site.experienceLabels;
  return (
    <div className="xj">
      <article className="xj-now">
        <div className={`xj-head xj-in ${rise}`}>
          <Logo job={current} />
          <div>
            <p className="xj-co">{current.company}</p>
            <p className="xj-since">
              <span>
                {words.now} {since(current.from)}
              </span>
              {/* counted again in the browser, as the page may have been built in another month */}
              <span suppressHydrationWarning>{long(current.from, current.to)}</span>
            </p>
          </div>
        </div>
        <h3 className={`xj-role xj-in ${rise}`}>{current.role}</h3>
        <p className={`xj-text xj-in ${rise}`}>{current.text}</p>
        <p className={`xj-tools xj-in ${rise}`}>{current.tools}</p>
      </article>
      {before.length > 0 && (
        <div className="xj-before">
          <i className="xj-line" aria-hidden="true" />
          <p className={`xj-label ${rise}`}>{words.before}</p>
          {companies.map((roles) => (
            <article className="xj-group" key={roles[0].from}>
              {roles.map((job, i) => (
                <div className={`xj-job ${rise}`} key={job.from}>
                  {i === 0 && (
                    <div className="xj-firm">
                      <Logo job={job} />
                      <h3>{job.company}</h3>
                      <span>{long(roles.at(-1)!.from, job.to)}</span>
                    </div>
                  )}
                  <div className="xj-item">
                    <p className="xj-what">
                      <strong>{job.role}</strong>
                      <span>
                        {job.from} {job.to}
                      </span>
                    </p>
                    {job.text && <p>{job.text}</p>}
                  </div>
                </div>
              ))}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
