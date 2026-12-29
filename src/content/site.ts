/**
 * Everything the site says. Change words, links, jobs, projects and skills here, nowhere else.
 */
export type Job = { from: string; to: string; role: string; company: string; text: string; tools: string };
export type SkillGroup = { name: string; usedIn: string[]; now: string[]; before: string[] };
export type Device = 'laptop' | 'laptop-mirrored' | 'phone';
export type Project = {
  name: string;
  kind: string;
  line: string;
  text: string;
  /** my part in it */
  part: string;
  /** names from icons.ts */
  tools: string[];
  device: Device;
  /** a picture of the screen, in public/work: 1600 x 1000 for a laptop, 264 x 572 (or larger) for a phone */
  screen: string;
  /** one sentence on what changed because of it; empty: not shown */
  result: string;
  /** addresses; empty: not shown */
  live: string;
  story: string;
};

export const site = {
  /** the address of the finished site, used for sharing and search */
  url: 'https://shykat-r.vercel.app',
  name: ['Shykat', 'Raha'],
  title: 'Shykat Raha, software engineer in Dhaka',
  description: 'I build fast web apps in React, and run the servers behind them.',
  portrait: '/img/portrait.jpg',

  /** Where the links go. An empty one is shown, but leads nowhere: fill all of them in before launch. */
  links: { github: '', linkedin: '', hackerrank: '', leetcode: '' },
  /** Put the file in public/ and write its address here, for example '/shykat-raha-resume.pdf'. */
  resume: '',
  /** Shown in the footer once it is set. */
  email: '',

  hero: ['I build fast web apps in React, and run', 'the servers behind them.'],

  about: {
    role: 'Software Engineer',
    place: '@ COdesign, Dhaka',
    years: '2+',
    approach: "I build the company's internal products in React, and look after the DevOps that ships them.",
    focus: 'Frontend · DevOps',
    skills: ['React', 'MERN stack', 'Performance', 'DevOps · GitLab · VPS', 'DSA in C++'],
  },

  process: {
    title: 'How I work',
    text: 'From problem to production.',
    steps: [
      { name: 'Understand', text: 'Start with the problem, the people and the constraints before writing any code.' },
      { name: 'Plan', text: 'Break it into small, testable pieces and pick the simplest stack that fits.' },
      { name: 'Build', text: 'Clean React and Node, with performance measured, not guessed.' },
      { name: 'Ship', text: 'Automated CI/CD, monitoring and safe rollbacks, so releases stay calm.' },
      { name: 'The result', text: 'Fast, reliable software that people actually use.' },
    ],
  },

  work: ["Things I've built,", 'and what they changed'],
  projects: [
    {
      name: 'Runway',
      kind: 'Office dashboard',
      line: 'The office day, on one screen',
      text: 'Attendance, leaves and who is out, for everyone at the studio. No more asking around.',
      part: 'Interface and front end',
      tools: ['React'],
      device: 'laptop',
      screen: '/work/runway.webp',
      result: '',
      live: '',
      story: '',
    },
    {
      name: 'Business suite',
      kind: 'Business app, 43 screens',
      line: 'Six modules that feel like one app',
      text: 'Sales, finance, reports, documents, administration and notifications, built from one shared set of parts.',
      part: 'Front-end plan and build',
      tools: ['React', 'Ant Design', 'TanStack Query', 'Zustand'],
      device: 'laptop-mirrored',
      screen: '/work/business-suite.webp',
      result: '',
      live: '',
      story: '',
    },
    {
      name: 'Runtime',
      kind: 'Time and tasks',
      line: 'Knows where the hours went',
      text: 'A timer and a task list that live together. It runs in the browser today; desktop versions come next.',
      part: 'Product, design and build',
      tools: ['Web app'],
      device: 'phone',
      screen: '/work/runtime.webp',
      result: '',
      live: '',
      story: '',
    },
    {
      name: 'Rundown',
      kind: 'Finance dashboard',
      line: 'Every quote and invoice, in one place',
      text: 'From the first estimate to the money receipt: clients, projects, vendors and payments.',
      part: 'Design and front-end plan',
      tools: ['Figma', 'Design tokens'],
      device: 'laptop',
      screen: '/work/rundown.webp',
      result: '',
      live: '',
      story: '',
    },
  ] satisfies Project[],

  experience: ["Where I've worked,", 'and what I learned'],
  /** the newest first; up to five fit on one screen */
  jobs: [
    {
      from: 'Nov 2025',
      to: 'to now',
      role: 'Software Engineer',
      company: 'COdesign',
      text: "I build the studio's internal tools, and look after the servers and releases behind them.",
      tools: 'Next.js, TypeScript, React, Vue.js, Nuxt.js, Tailwind CSS, GitLab, Figma',
    },
    {
      from: 'Jun 2025',
      to: 'to Oct 2025',
      role: 'Jr. Software Engineer',
      company: 'BD Fare Bangladesh Limited',
      text: 'Built a SaaS platform from scratch and connected it to an existing airline ticketing system.',
      tools: 'Next.js, TypeScript, React, Tailwind CSS, Git',
    },
    {
      from: 'Apr 2024',
      to: 'to May 2025',
      role: 'Jr. Frontend Developer',
      company: 'Repliq',
      text: 'Built responsive, interactive interfaces in React and Next.js, with performance in mind.',
      tools: 'React, Next.js, JavaScript, Git',
    },
    {
      from: 'Jan 2023',
      to: 'to May 2023',
      role: 'Web Development Intern',
      company: 'Digital Expressions LTD',
      text: 'Built and maintained website features, fixed bugs, and learned responsive design beside senior developers.',
      tools: 'HTML, CSS, JavaScript, React, Bootstrap',
    },
  ] satisfies Job[],

  skillsTitle: ['What I work with,', 'and how deep it goes'],
  facts: {
    fundamentals: ['DSA in C++,', 'practised every day.'],
    badge: { value: '5 ★', text: 'React badge on HackerRank' },
    years: { value: '2+', text: 'years building for real teams' },
  },
  skills: [
    {
      name: 'Frontend',
      usedIn: ['Runway', 'Business suite', 'Runtime', 'Rundown'],
      now: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Vue', 'Next.js', 'Nuxt', 'GSAP', 'Tailwind CSS'],
      before: ['Framer Motion', 'Redux', 'Sass', 'Formik', 'TanStack Query'],
    },
    { name: 'Backend', usedIn: ['Beauty Clincology'], now: [], before: ['Node.js', 'Express'] },
    { name: 'Database', usedIn: ['Beauty Clincology'], now: [], before: ['MongoDB', 'PostgreSQL'] },
    { name: 'Programming', usedIn: [], now: ['C++', 'JavaScript', 'TypeScript'], before: ['Python', 'SQL'] },
    { name: 'Creative', usedIn: [], now: ['Figma'], before: ['Illustrator', 'Photoshop', 'Unreal Engine'] },
  ] satisfies SkillGroup[],

  footer: {
    title: ["Let's build something", 'worth using'],
    status: 'Open to remote work',
    place: 'Dhaka, Bangladesh',
    made: 'Designed and built by me, in Dhaka',
  },

  /** The small status at the left edge, by the clock in Dhaka. */
  office: { from: 9, to: 18, daysOff: ['Fri', 'Sat'] },
};
