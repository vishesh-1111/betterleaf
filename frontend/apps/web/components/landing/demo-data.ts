/** Sample data for the landing demo. One fictional candidate: every job picks
 * and orders these same lines and never rewrites them, as the product does. */

export const LINES = {
  api: "Designed REST APIs in Python and PostgreSQL that serve the web and mobile apps.",
  checkout: "Built React and TypeScript checkout flows used by 40,000 monthly customers.",
  funnel: "Wrote SQL reports that showed where customers dropped out of checkout.",
  queue: "Moved nightly batch jobs to a task queue, ending missed runs.",
  speed: "Cut page load time from 4.1 s to 1.8 s by splitting bundles and lazy-loading images.",
  dashboard: "Built a weekly sales dashboard the product team uses to plan releases.",
  tests: "Added automated tests to the billing service, catching bugs before release.",
  a11y: "Rebuilt the marketing site with accessible, responsive components.",
  records: "Cleaned and merged customer records from three spreadsheets with Python.",
  links: "Link shortener: an API with rate limiting and Redis caching.",
  habits: "Habit tracker: a React app that works offline.",
  transit: "Transit delays: analysed a year of bus data in Python and charted the worst routes.",
} as const;

export type LineId = keyof typeof LINES;
export type Section = "acme" | "brightside" | "projects";

/** Order in the uploaded resume, used to tell which lines moved up. */
export const ORIGINAL: Record<Section, LineId[]> = {
  acme: ["api", "checkout", "funnel", "queue", "speed", "dashboard"],
  brightside: ["tests", "a11y", "records"],
  projects: ["links", "habits", "transit"],
};

export interface Job {
  id: string;
  title: string;
  /** `line` is the resume line that proves the requirement; absent if none. */
  requirements: { text: string; line?: LineId }[];
  resume: Record<Section, LineId[]>;
  skills: string;
}

export const JOBS: Job[] = [
  {
    id: "frontend",
    title: "Frontend developer",
    requirements: [
      { text: "React and TypeScript", line: "checkout" },
      { text: "Web performance", line: "speed" },
      { text: "Accessible interfaces", line: "a11y" },
      { text: "Automated testing", line: "tests" },
      { text: "GraphQL" },
    ],
    resume: {
      acme: ["checkout", "speed", "api"],
      brightside: ["a11y", "tests"],
      projects: ["habits"],
    },
    skills: "TypeScript, React, Python, SQL, PostgreSQL, Redis",
  },
  {
    id: "backend",
    title: "Backend developer",
    requirements: [
      { text: "Python APIs", line: "api" },
      { text: "PostgreSQL", line: "api" },
      { text: "Background jobs", line: "queue" },
      { text: "Caching", line: "links" },
      { text: "Kubernetes" },
    ],
    resume: {
      acme: ["api", "queue", "checkout"],
      brightside: ["tests", "records"],
      projects: ["links"],
    },
    skills: "Python, PostgreSQL, Redis, SQL, TypeScript, React",
  },
  {
    id: "analyst",
    title: "Data analyst",
    requirements: [
      { text: "SQL", line: "funnel" },
      { text: "Dashboards", line: "dashboard" },
      { text: "Data cleaning", line: "records" },
      { text: "Analysis in Python", line: "transit" },
      { text: "Tableau" },
    ],
    resume: {
      acme: ["funnel", "dashboard", "api"],
      brightside: ["records", "tests"],
      projects: ["transit"],
    },
    skills: "SQL, Python, PostgreSQL, Redis, TypeScript, React",
  },
];
