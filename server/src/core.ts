import { getDb } from './db.js';
import { COURSE, FIXES, PATTERNS, STITCHES, type Pattern } from './content.js';

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
const now = () => new Date().toISOString();
export const dayOf = (d = new Date()) => d.toISOString().slice(0, 10);
const addDays = (day: string, n: number) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return dayOf(d); };
const COLORS = ['#F7A8D8', '#BDEFD5', '#F9D65C', '#A99BF0', '#6FA8F5', '#C9F25B', '#F26B5B'];
export const XP_PER_STEP = 10;
export const TOTAL_STEPS = COURSE.reduce((a, l) => a + l.steps.length, 0);

/** First visit: a learner who already did Day 1 yesterday and half of Day 2 today, plus a coaster in progress, so every screen has something real. */
export function ensureLearner(ws: string) {
  const db = getDb();
  if (db.prepare('SELECT 1 FROM learners WHERE ws=?').get(ws)) return;
  const today = dayOf(); const yday = addDays(today, -1);
  db.prepare('INSERT INTO learners (ws, name, created_at) VALUES (?,?,?)').run(ws, 'Maker', now());
  const ins = db.prepare('INSERT OR IGNORE INTO progress (ws, lesson_id, step, done_on) VALUES (?,?,?,?)');
  COURSE[0].steps.forEach((_, i) => ins.run(ws, COURSE[0].id, i, yday));
  [0, 1].forEach((i) => ins.run(ws, COURSE[1].id, i, today));
  const p = PATTERNS[0];
  db.prepare('INSERT INTO projects (ws, name, pattern_slug, rows, stitches, target_rows, notes, color, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run(ws, p.name, p.slug, 4, 0, p.rows.length, 'Using the lilac cotton. Keep the chain loose!', p.color, now(), now());
}

/* ------------------------------------------------------------------ learner + stats */

export function streakFrom(days: string[], today = dayOf()) {
  const set = new Set(days);
  let d = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

export function me(ws: string) {
  const db = getDb();
  const l = db.prepare('SELECT name, level, goal, minutes, reminder, onboarded FROM learners WHERE ws=?').get(ws) as { name: string; level: string | null; goal: string | null; minutes: number | null; reminder: string | null; onboarded: number };
  const rows = db.prepare('SELECT lesson_id, step, done_on FROM progress WHERE ws=?').all(ws) as { lesson_id: string; step: number; done_on: string }[];
  const days = [...new Set(rows.map((r) => r.done_on))];
  const today = dayOf();
  const lessons = COURSE.map((c) => ({ id: c.id, day: c.day, done: rows.filter((r) => r.lesson_id === c.id).length, total: c.steps.length }));
  const next = lessons.find((x) => x.done < x.total) ?? null;
  const week = Array.from({ length: 7 }, (_, i) => { const d = addDays(today, i - 6); return { day: d, steps: rows.filter((r) => r.done_on === d).length }; });
  const projects = db.prepare('SELECT COUNT(*) n, SUM(CASE WHEN finished_at IS NOT NULL THEN 1 ELSE 0 END) f, COALESCE(SUM(rows),0) r FROM projects WHERE ws=?').get(ws) as { n: number; f: number | null; r: number };
  return {
    learner: { ...l, onboarded: !!l.onboarded },
    stats: {
      streak: streakFrom(days, today), xp: rows.length * XP_PER_STEP, stepsDone: rows.length, totalSteps: TOTAL_STEPS,
      lessonsDone: lessons.filter((x) => x.done === x.total).length, todaySteps: rows.filter((r) => r.done_on === today).length,
      rowsCrocheted: Number(projects.r), projects: Number(projects.n), finished: Number(projects.f ?? 0),
    },
    lessons, next, week, plan: planFor(l.level, l.goal, l.minutes),
  };
}

const GOALS: Record<string, { label: string; pattern: string }> = {
  coaster: { label: 'my first coaster', pattern: 'first-coaster' }, scarf: { label: 'a cosy scarf', pattern: 'basic-scarf' },
  granny: { label: 'granny squares', pattern: 'granny-coaster' }, amigurumi: { label: 'cute amigurumi', pattern: 'amigurumi-ball' }, gifts: { label: 'handmade gifts', pattern: 'scrunchie' },
};

/** Personalised plan: how the 7 days are paced and which pattern to start after. */
export function planFor(level: string | null, goal: string | null, minutes: number | null) {
  const g = GOALS[goal ?? 'coaster'] ?? GOALS.coaster;
  const m = minutes ?? 15;
  const skip = level === 'some' ? 1 : 0; // people who already chain start on Day 2
  const sessions = COURSE.slice(skip).map((c) => ({ id: c.id, day: c.day, title: c.title, sessions: Math.max(1, Math.ceil(c.minutes / m)) }));
  const totalDays = sessions.reduce((a, s) => a + s.sessions, 0);
  const firstPattern = PATTERNS.find((p) => p.slug === g.pattern)!;
  return { goal: g.label, minutesPerDay: m, startAt: COURSE[skip].id, totalDays, sessions, firstPattern: { slug: firstPattern.slug, name: firstPattern.name, emoji: firstPattern.emoji } };
}

export function onboard(ws: string, input: { name?: string; level: string; goal: string; minutes: number; reminder?: string | null }) {
  getDb().prepare('UPDATE learners SET name=COALESCE(?, name), level=?, goal=?, minutes=?, reminder=?, onboarded=1 WHERE ws=?')
    .run(input.name ?? null, input.level, input.goal, input.minutes, input.reminder ?? null, ws);
  return me(ws);
}

export function setReminder(ws: string, reminder: string | null) {
  getDb().prepare('UPDATE learners SET reminder=? WHERE ws=?').run(reminder, ws);
  return { reminder };
}

/* ------------------------------------------------------------------ course */

export function course(ws: string) {
  const rows = getDb().prepare('SELECT lesson_id, step FROM progress WHERE ws=?').all(ws) as { lesson_id: string; step: number }[];
  return COURSE.map((c) => ({ ...c, done: rows.filter((r) => r.lesson_id === c.id).map((r) => r.step).sort((a, b) => a - b) }));
}

export function lesson(ws: string, id: string) {
  const c = course(ws).find((x) => x.id === id);
  if (!c) throw new HttpError(404, 'Lesson not found');
  const i = COURSE.findIndex((x) => x.id === id);
  return { ...c, prev: COURSE[i - 1]?.id ?? null, next: COURSE[i + 1]?.id ?? null };
}

export function markStep(ws: string, lessonId: string, step: number, done: boolean) {
  const c = COURSE.find((x) => x.id === lessonId);
  if (!c) throw new HttpError(404, 'Lesson not found');
  if (step < 0 || step >= c.steps.length) throw new HttpError(400, `Step must be 0 to ${c.steps.length - 1}`);
  const db = getDb();
  if (done) db.prepare('INSERT OR IGNORE INTO progress (ws, lesson_id, step, done_on) VALUES (?,?,?,?)').run(ws, lessonId, step, dayOf());
  else db.prepare('DELETE FROM progress WHERE ws=? AND lesson_id=? AND step=?').run(ws, lessonId, step);
  const doneSteps = (db.prepare('SELECT COUNT(*) n FROM progress WHERE ws=? AND lesson_id=?').get(ws, lessonId) as { n: number }).n;
  return { lessonComplete: doneSteps === c.steps.length, doneSteps, ...me(ws).stats };
}

/* ------------------------------------------------------------------ stitches + fixes */

export const stitches = () => STITCHES;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ');
/** Keyword matcher for "describe the problem": scores each fix by keyword hits in the description. */
export function matchFixes(q: string) {
  const text = ` ${norm(q)} `;
  return FIXES.map((f) => ({ f, score: f.keywords.reduce((a, k) => a + (text.includes(` ${k} `) || text.includes(` ${k}`) ? (k.includes(' ') ? 2 : 1) : 0), 0) }))
    .filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 3).map((x) => ({ ...withLesson(x.f), score: x.score }));
}
const withLesson = (f: (typeof FIXES)[number]) => { const l = COURSE.find((c) => c.id === f.lesson)!; return { ...f, lessonTitle: `Day ${l.day}: ${l.title}` }; };
export const fixes = () => FIXES.map(withLesson);

export function logFix(ws: string, id: string, query?: string) {
  if (!FIXES.some((f) => f.id === id)) throw new HttpError(404, 'Fix not found');
  getDb().prepare('INSERT INTO fix_log (ws, fix_id, query, at) VALUES (?,?,?,?)').run(ws, id, query ?? null, now());
  return { ok: true };
}

/* ------------------------------------------------------------------ patterns */

export interface PatternQuery { cat?: string; level?: number; q?: string; maxMinutes?: number; saved?: boolean }
const card = (p: Pattern, saved: Set<string>) => ({ slug: p.slug, name: p.name, cat: p.cat, level: p.level, minutes: p.minutes, color: p.color, emoji: p.emoji, size: p.size, rowsCount: p.rows.length, stitches: p.stitches, saved: saved.has(p.slug) });
const savedSet = (ws: string) => new Set((getDb().prepare('SELECT pattern_slug FROM saved WHERE ws=?').all(ws) as { pattern_slug: string }[]).map((r) => r.pattern_slug));

export function patterns(ws: string, q: PatternQuery) {
  const s = savedSet(ws);
  const text = (q.q ?? '').trim().toLowerCase();
  const list = PATTERNS.filter((p) => (!q.cat || p.cat === q.cat) && (!q.level || p.level === q.level) && (!q.maxMinutes || p.minutes <= q.maxMinutes) && (!q.saved || s.has(p.slug))
    && (!text || `${p.name} ${p.cat} ${p.yarn} ${p.stitches.join(' ')}`.toLowerCase().includes(text)));
  return { total: PATTERNS.length, patterns: list.map((p) => card(p, s)) };
}

export function pattern(ws: string, slug: string) {
  const p = PATTERNS.find((x) => x.slug === slug);
  if (!p) throw new HttpError(404, 'Pattern not found');
  const s = savedSet(ws);
  const project = getDb().prepare('SELECT id, rows FROM projects WHERE ws=? AND pattern_slug=? AND finished_at IS NULL ORDER BY id DESC LIMIT 1').get(ws, slug) as { id: number; rows: number } | undefined;
  return { ...p, saved: s.has(slug), stitchInfo: p.stitches.map((id) => STITCHES.find((x) => x.id === id)!).filter(Boolean), project: project ?? null };
}

export function toggleSave(ws: string, slug: string) {
  if (!PATTERNS.some((p) => p.slug === slug)) throw new HttpError(404, 'Pattern not found');
  const db = getDb();
  const has = db.prepare('SELECT 1 FROM saved WHERE ws=? AND pattern_slug=?').get(ws, slug);
  if (has) db.prepare('DELETE FROM saved WHERE ws=? AND pattern_slug=?').run(ws, slug);
  else db.prepare('INSERT INTO saved (ws, pattern_slug) VALUES (?,?)').run(ws, slug);
  return { saved: !has };
}

/* ------------------------------------------------------------------ projects + row counter */

type ProjectRow = { id: number; name: string; pattern_slug: string | null; rows: number; stitches: number; target_rows: number | null; notes: string; color: string; created_at: string; updated_at: string; finished_at: string | null };
const decorate = (p: ProjectRow) => {
  const pat = p.pattern_slug ? PATTERNS.find((x) => x.slug === p.pattern_slug) : undefined;
  return { ...p, emoji: pat?.emoji ?? '🧶', currentRow: pat ? pat.rows[Math.min(p.rows, pat.rows.length - 1)] : null, nextRow: pat && p.rows + 1 < pat.rows.length ? pat.rows[p.rows + 1] : null };
};
export const projects = (ws: string) => (getDb().prepare('SELECT * FROM projects WHERE ws=? ORDER BY finished_at IS NOT NULL, updated_at DESC').all(ws) as ProjectRow[]).map(decorate);
const project = (ws: string, id: number) => { const r = getDb().prepare('SELECT * FROM projects WHERE ws=? AND id=?').get(ws, id) as ProjectRow | undefined; if (!r) throw new HttpError(404, 'Project not found'); return r; };

export function createProject(ws: string, input: { name?: string; patternSlug?: string; targetRows?: number }) {
  const p = input.patternSlug ? PATTERNS.find((x) => x.slug === input.patternSlug) : undefined;
  if (input.patternSlug && !p) throw new HttpError(404, 'Pattern not found');
  const name = input.name?.trim() || p?.name;
  if (!name) throw new HttpError(400, 'Give the project a name or pick a pattern');
  const n = (getDb().prepare('SELECT COUNT(*) n FROM projects WHERE ws=?').get(ws) as { n: number }).n;
  const r = getDb().prepare('INSERT INTO projects (ws, name, pattern_slug, target_rows, color, created_at, updated_at) VALUES (?,?,?,?,?,?,?)')
    .run(ws, name, p?.slug ?? null, p ? p.rows.length : input.targetRows ?? null, p?.color ?? COLORS[n % COLORS.length], now(), now());
  return decorate(project(ws, Number(r.lastInsertRowid)));
}

export function updateProject(ws: string, id: number, patch: { rowDelta?: number; stitchDelta?: number; rows?: number; stitches?: number; notes?: string; name?: string; finished?: boolean }) {
  const p = project(ws, id);
  let rows = patch.rows ?? p.rows + (patch.rowDelta ?? 0);
  let st = patch.stitches ?? p.stitches + (patch.stitchDelta ?? 0);
  rows = Math.max(0, Math.min(9999, rows)); st = Math.max(0, Math.min(9999, st));
  if (patch.rowDelta && patch.rowDelta > 0) st = 0; // a new row resets the stitch counter
  const finished = patch.finished === undefined ? p.finished_at : patch.finished ? (p.finished_at ?? now()) : null;
  getDb().prepare('UPDATE projects SET rows=?, stitches=?, notes=?, name=?, finished_at=?, updated_at=? WHERE id=?')
    .run(rows, st, patch.notes ?? p.notes, patch.name?.trim() || p.name, finished, now(), id);
  return decorate(project(ws, id));
}

export function deleteProject(ws: string, id: number) { project(ws, id); getDb().prepare('DELETE FROM projects WHERE id=?').run(id); return { ok: true }; }
