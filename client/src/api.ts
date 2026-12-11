const KEY = 'hooklet-learner';

export function workspaceId(): string {
  let id = '';
  try { id = localStorage.getItem(KEY) ?? ''; } catch { /* private mode */ }
  if (!/^[a-z0-9-]{6,48}$/.test(id)) { id = `ln-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`; try { localStorage.setItem(KEY, id); } catch { /* ignore */ } }
  return id;
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(path, {
    ...rest, method: init.method ?? (json !== undefined ? 'POST' : 'GET'),
    headers: { 'x-workspace': workspaceId(), ...(json !== undefined ? { 'content-type': 'application/json' } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `Request failed (${res.status})`);
  return data as T;
}

export type Art = 'yarn' | 'hook' | 'hold' | 'slipknot' | 'yarnover' | 'chain' | 'count' | 'sc' | 'hdc' | 'dc' | 'turn' | 'rows' | 'ring' | 'granny' | 'fasten' | 'weave' | 'coaster';
export interface Step { title: string; body: string; tip?: string; art: Art; hl?: number }
export interface Lesson { id: string; day: number; title: string; minutes: number; goal: string; color: string; emoji: string; steps: Step[]; done: number[]; prev?: string | null; next?: string | null }
export interface Me {
  learner: { name: string; level: string | null; goal: string | null; minutes: number | null; reminder: string | null; onboarded: boolean };
  stats: { streak: number; xp: number; stepsDone: number; totalSteps: number; lessonsDone: number; todaySteps: number; rowsCrocheted: number; projects: number; finished: number };
  lessons: { id: string; day: number; done: number; total: number }[]; next: { id: string; day: number; done: number; total: number } | null;
  week: { day: string; steps: number }[];
  plan: { goal: string; minutesPerDay: number; startAt: string; totalDays: number; sessions: { id: string; day: number; title: string; sessions: number }[]; firstPattern: { slug: string; name: string; emoji: string } };
}
export interface Stitch { id: string; us: string; uk: string; abbrUs: string; abbrUk: string; height: number; turning: string; loops: string; color: string; how: string[]; mistake: string }
export interface Fix { id: string; symptom: string; emoji: string; why: string; fixes: string[]; lesson: string; lessonTitle: string; score?: number }
export interface PatternCard { slug: string; name: string; cat: string; level: number; minutes: number; color: string; emoji: string; size: string; rowsCount: number; stitches: string[]; saved: boolean }
export interface Pattern extends Omit<PatternCard, 'rowsCount'> { yarn: string; hook: string; rows: string[]; stitchInfo: Stitch[]; project: { id: number; rows: number } | null }
export interface Project { id: number; name: string; pattern_slug: string | null; rows: number; stitches: number; target_rows: number | null; notes: string; color: string; emoji: string; currentRow: string | null; nextRow: string | null; finished_at: string | null; updated_at: string }

export const LEVELS = ['', 'Beginner', 'Easy', 'Intermediate'];
export const CATS = [{ id: '', label: 'All' }, { id: 'home', label: 'Home' }, { id: 'wearables', label: 'Wearables' }, { id: 'gifts', label: 'Gifts' }, { id: 'amigurumi', label: 'Amigurumi' }];
export const mins = (m: number) => (m >= 120 ? `${Math.round(m / 60)} h` : `${m} min`);
