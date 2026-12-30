// Reads the YAML files in src/data and checks them.
// If something is missing or misspelt, the build stops and says which entry is wrong.
import { parse } from 'yaml';
import { z } from 'astro/zod';

const files = import.meta.glob<string>('../data/*.yaml', { query: '?raw', import: 'default', eager: true });

function load<T extends z.ZodType>(name: string, schema: T): z.infer<T> {
  const raw = files[`../data/${name}.yaml`];
  if (raw === undefined) throw new Error(`src/data/${name}.yaml does not exist`);
  const data = parse(raw);
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const lines = result.error.issues.map((issue) => {
    const [first, ...rest] = issue.path;
    const entry: any = first === undefined ? undefined : (data as any)[first as any];
    const label = entry?.name ?? entry?.title ?? entry?.id ?? String(first ?? 'file');
    return `  - "${label}"${rest.length ? `, field ${rest.join('.')}` : ''}: ${issue.message}`;
  });
  throw new Error(`src/data/${name}.yaml has mistakes:\n${lines.join('\n')}`);
}

const text = z.string().min(1);
const url = z.string().regex(/^(https:\/\/|\/)/, 'must start with https:// or /');
const link = z.strictObject({ text, url });

export const jobs = load(
  'jobs',
  z.array(
    z.strictObject({
      id: text,
      logo: text.optional(),
      icon: text,
      name: text,
      role: text,
      years: text,
      summary: text,
      bullets: z.array(text).min(1),
      links: z.array(link).default([]),
    }),
  ),
);

const position = {
  id: text,
  row: z.int().min(1).max(4),
  col: z.int().min(2).max(13),
  span: z.int().min(1),
  rows: z.int().min(1).default(1),
  kind: z.enum(['technology', 'companies', 'community', 'policy', 'centre']),
  icon: text,
  logo: text.optional(),
  label: text,
};

export const circuit = load(
  'circuit',
  z.array(
    z.union([
      z.strictObject({ ...position, job: text }),
      z.strictObject({ ...position, title: text, role: text, years: text, bullets: z.array(text).min(1), links: z.array(link).default([]) }),
    ]),
  ),
).map((block) => {
  if (!('job' in block)) return block;
  const job = jobs.find((j) => j.id === block.job);
  if (!job) throw new Error(`src/data/circuit.yaml: "${block.label}" points to the job "${block.job}", which is not in jobs.yaml`);
  const { name, role, years, bullets, links } = job;
  return { ...block, title: name, role, years, bullets, links: [...links, { text: 'All my experience', url: `/experience/#${job.id}` }] };
});

export const community = load('community', z.array(z.strictObject({ icon: text, name: text, role: text, text, url: url.optional() })));
export const skills = load('skills', z.array(z.strictObject({ name: text, text })));
export const projects = load(
  'projects',
  z.array(z.strictObject({ group: z.enum(['quantum', 'ai']), name: text, year: text, icon: text, text, url })),
);
export const writing = load('writing', z.array(z.strictObject({ title: text, where: text, url })));
export const papers = load(
  'papers',
  z.array(z.strictObject({ date: text, title: text, role: text, url, highlight: z.boolean().default(false) })),
);
export const euProjects = load('eu-projects', z.array(z.strictObject({ icon: text, name: text, years: text, text, url: url.optional() })));
export const standards = load('standards', z.array(z.strictObject({ icon: text, name: text, text, url: url.optional() })));
export const degrees = load('degrees', z.array(z.strictObject({ years: text, title: text, text, url })));
export const certificates = load(
  'certificates',
  z.array(
    z.strictObject({
      group: z.enum(['quantum', 'software', 'business']),
      date: text,
      title: text,
      issuer: text,
      url: url.optional(),
    }),
  ),
);

export const KINDS = {
  talk: 'Speaking and moderating',
  webinar: 'Q-Wave interviews',
  organise: 'Organising and mentoring',
  attend: 'Taking part',
} as const;

export const events = load(
  'events',
  z.array(
    z.strictObject({
      year: z.int().min(2010).max(2100),
      when: text,
      name: text,
      place: text,
      country: text.optional(),
      kind: z.enum(['talk', 'webinar', 'organise', 'attend']),
      role: text,
      url: url.optional(),
      home: z.boolean().default(false),
    }),
  ),
);

export const europe = load(
  'europe',
  z.record(text, z.strictObject({ x: z.number(), y: z.number(), label: z.enum(['left', 'right', 'below']) })),
);

export const countries = [...new Set(events.map((e) => e.country).filter((c): c is string => !!c))];

const words =
  'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty'.split(' ');
export const inWords = (n: number) => words[n] ?? String(n);
