import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { getDb } from './db.js';
import { HttpError, course, createProject, deleteProject, ensureLearner, fixes, lesson, logFix, markStep, matchFixes, me, onboard, pattern, patterns, projects, setReminder, stitches, toggleSave, updateProject } from './core.js';
import { COURSE, PATTERNS } from './content.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

/** Each browser is one learner (x-workspace header) with its own progress, projects and saved patterns. */
const ws = (req: Request) => { const h = String(req.header('x-workspace') ?? ''); return /^[a-z0-9-]{6,48}$/i.test(h) ? h.toLowerCase() : 'public'; };
const wrap = (fn: (req: Request, res: Response) => unknown) => (req: Request, res: Response, next: NextFunction) => {
  try { getDb(); ensureLearner(ws(req)); fn(req, res); } catch (e) { next(e); }
};
const parse = <T>(schema: z.ZodType<T>, body: unknown): T => {
  const p = schema.safeParse(body);
  if (!p.success) throw new HttpError(400, p.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; '));
  return p.data;
};
const id = (req: Request) => { const n = Number(req.params.id); if (!Number.isInteger(n) || n < 1) throw new HttpError(400, 'Bad id'); return n; };
const Time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'use HH:MM');

app.get('/api/health', wrap((_req, res) => res.json({ ok: true, service: 'hooklet-api', storage: 'sqlite', lessons: COURSE.length, patterns: PATTERNS.length, time: new Date().toISOString() })));

app.get('/api/me', wrap((req, res) => res.json(me(ws(req)))));
app.post('/api/onboarding', wrap((req, res) => {
  const b = parse(z.object({ name: z.string().trim().min(1).max(40).optional(), level: z.enum(['new', 'some']), goal: z.enum(['coaster', 'scarf', 'granny', 'amigurumi', 'gifts']), minutes: z.union([z.literal(5), z.literal(10), z.literal(15), z.literal(20), z.literal(30)]), reminder: Time.nullable().optional() }), req.body);
  res.json(onboard(ws(req), b));
}));
app.patch('/api/me', wrap((req, res) => res.json(setReminder(ws(req), parse(z.object({ reminder: Time.nullable() }), req.body).reminder))));

app.get('/api/course', wrap((req, res) => res.json({ lessons: course(ws(req)) })));
app.get('/api/lessons/:lid', wrap((req, res) => res.json(lesson(ws(req), req.params.lid))));
app.post('/api/progress', wrap((req, res) => {
  const b = parse(z.object({ lessonId: z.string().max(40), step: z.number().int().min(0).max(20), done: z.boolean().default(true) }), req.body);
  res.json(markStep(ws(req), b.lessonId, b.step, b.done ?? true));
}));

app.get('/api/stitches', (_req, res) => res.json({ stitches: stitches() }));
app.get('/api/fixes', (_req, res) => res.json({ fixes: fixes() }));
app.post('/api/fixes/match', wrap((req, res) => {
  const b = parse(z.object({ q: z.string().trim().min(3).max(300) }), req.body);
  const matches = matchFixes(b.q);
  if (matches[0]) logFix(ws(req), matches[0].id, b.q);
  res.json({ matches });
}));

app.get('/api/patterns', wrap((req, res) => {
  const q = parse(z.object({ cat: z.enum(['home', 'wearables', 'gifts', 'amigurumi']).optional(), level: z.coerce.number().int().min(1).max(3).optional(), q: z.string().max(60).optional(), maxMinutes: z.coerce.number().int().positive().optional(), saved: z.enum(['1', 'true']).optional() }), req.query);
  res.json(patterns(ws(req), { ...q, saved: !!q.saved }));
}));
app.get('/api/patterns/:slug', wrap((req, res) => res.json(pattern(ws(req), req.params.slug))));
app.post('/api/patterns/:slug/save', wrap((req, res) => res.json(toggleSave(ws(req), req.params.slug))));

app.get('/api/projects', wrap((req, res) => res.json({ projects: projects(ws(req)) })));
app.post('/api/projects', wrap((req, res) => {
  const b = parse(z.object({ name: z.string().trim().max(60).optional(), patternSlug: z.string().max(60).optional(), targetRows: z.number().int().min(1).max(999).optional() }), req.body);
  res.status(201).json(createProject(ws(req), b));
}));
app.patch('/api/projects/:id', wrap((req, res) => {
  const b = parse(z.object({ rowDelta: z.number().int().min(-1).max(1).optional(), stitchDelta: z.number().int().min(-1).max(1).optional(), rows: z.number().int().min(0).max(9999).optional(),
    stitches: z.number().int().min(0).max(9999).optional(), notes: z.string().max(1000).optional(), name: z.string().max(60).optional(), finished: z.boolean().optional() }), req.body);
  res.json(updateProject(ws(req), id(req), b));
}));
app.delete('/api/projects/:id', wrap((req, res) => res.json(deleteProject(ws(req), id(req)))));

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err instanceof SyntaxError) return res.status(400).json({ error: 'Invalid JSON body' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

export default app;
