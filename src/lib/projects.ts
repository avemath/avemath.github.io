import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type ProjectType = Project['data']['type'];

export const typeLabels: Record<ProjectType, string> = {
  research: 'Research',
  engineering: 'Engineering',
  'client-site': 'Client site',
  software: 'Software',
  nonprofit: 'Nonprofit',
};

export const statusLabels: Record<Project['data']['status'], string> = {
  live: 'Live',
  // TODO(ave): check wording (Dec 1: was "Ongoing").
  ongoing: 'In progress',
  complete: 'Complete',
  archived: 'Archived',
};

/** "Due Dec 7, 2026" for an ongoing project with a due date, else undefined. */
export const dueLabel = (p: Project) =>
  p.data.due && p.data.status === 'ongoing'
    ? `Due ${new Date(`${p.data.due}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
    : undefined;

/** A project's status as one line: "In progress, due Dec 7, 2026", or just "Live". */
export const statusLine = (p: Project) => {
  const due = dueLabel(p);
  return due ? `${statusLabels[p.data.status]}, ${due.replace(/^Due/, 'due')}` : statusLabels[p.data.status];
};

/** A course project that is still in progress: grouped on /work/ under "In progress this semester". */
export const isCurrentCourse = (p: Project) => !!p.data.course && p.data.status === 'ongoing';

/** All published projects, ordered by `order` and then newest first. */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects', ({ data }) => !data.draft);
  return all.sort(
    (a, b) => a.data.order - b.data.order || b.data.period.start.localeCompare(a.data.period.start),
  );
}

export const isWebsite = (p: Project) => p.data.type === 'client-site' || p.data.tags.includes('client-site');

export const projectHref = (p: Project) => `/work/${p.id}/`;

/** Every tag a project carries, including its main type, without repeats. */
export const allTags = (p: Project) => [...new Set([p.data.type, ...p.data.tags])];

// ---- The /work/ page: four sections, in this order, and the order prev/next follow ----
export type WorkSection = 'engineering' | 'coursework' | 'research' | 'websites';
export const workSections: { id: WorkSection; label: string; intro: string }[] = [
  { id: 'engineering', label: 'Engineering', intro: 'Hardware, radio and software I built, most with something you can run in the browser.' },
  // TODO(ave): check wording.
  { id: 'coursework', label: 'In progress this semester', intro: "Three course projects I'm working on now. Their code stays private; the figures and results are my own." },
  { id: 'research', label: 'Research', intro: 'The research side: sponsored work, described in public wording only, and one question of my own.' },
  // TODO(ave): check wording (Dec 3: was "Websites and client tools", and the intro now names the planner).
  { id: 'websites', label: 'Websites and tools', intro: "Sites I built for small businesses, a nonprofit and a student's portfolio, each still live, tools I built for two small businesses, and the planner I built for myself." },
];
// Tools are filed with the websites, not with engineering: the two built for a client's business, and the
// planner, a personal tool (Dec 3).
const tools = new Set(['little-explorer-swim', 'plv-abstract-builder', 'aves-planner']);
/** Tools built for my own use rather than a client's, labeled "Personal tool" where tools are listed. */
export const personalTools = new Set(['aves-planner']);
export const workSection = (p: Project): WorkSection =>
  isWebsite(p) || tools.has(p.id) ? 'websites' : isCurrentCourse(p) ? 'coursework' : p.data.type === 'research' ? 'research' : 'engineering';

/** Every project in /work/ order: engineering, this semester's course projects, research, then websites. */
export async function getWorkOrder() {
  const all = await getProjects();
  return workSections.flatMap((s) => all.filter((p) => workSection(p) === s.id));
}

/** Where each project's schematic drawing is: a hash naming its tab panel opens that tab. */
export const drawings: Record<string, string> = {
  rampage: '/work/rampage/#rampage-drawing',
  'v2v-bsm-ofdm': '/#v2v-drawing',
  'led-audio-spectrum': '/#led-drawing',
  'signals-playground': '/#signals-drawing',
  'bellhop-sim': '/research/#r3-rays',
  'acoustic-pool-alarm': '/research/#pool-alarm',
};

/** What a project's card offers, as links: a live version, its drawing, its code. */
export function offers(p: Project) {
  const out: { label: string; href: string }[] = [];
  if (p.data.demo) out.push({ label: 'Live', href: `${projectHref(p)}#demo` });
  else if (p.data.links.live) out.push({ label: 'Live', href: p.data.links.live });
  if (drawings[p.id]) out.push({ label: 'Drawing', href: drawings[p.id] });
  if (p.data.links.repo && p.data.confidentiality !== 'limited') out.push({ label: 'Code', href: p.data.links.repo });
  return out;
}
