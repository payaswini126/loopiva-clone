import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, type Lesson, type Me } from '../api';
import { StepArt } from '../components/StepArt';
import { Reveal, withViewTransition } from '../motion';

function Ring({ pct }: { pct: number }) {
  const r = 46, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="ring" role="img" aria-label={`Course ${Math.round(pct)}% complete`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#fff" strokeWidth="14" />
      <circle cx="60" cy="60" r={r} fill="none" stroke="#24123A" strokeWidth="14" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 60 60)" style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.22,1,.36,1)' }} />
      <text x="60" y="68" textAnchor="middle" fontSize="24" fontWeight="700" fill="#24123A" fontFamily="Fredoka, sans-serif">{Math.round(pct)}%</text>
    </svg>
  );
}

export function LearnPage() {
  useEffect(() => { document.title = 'Learn crochet in 7 days · Hooklet'; }, []);
  const [me, setMe] = useState<Me | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [rem, setRem] = useState('');
  const [note, setNote] = useState('');
  useEffect(() => {
    api<Me>('/api/me').then((m) => { setMe(m); setRem(m.learner.reminder ?? ''); });
    api<{ lessons: Lesson[] }>('/api/course').then((r) => setLessons(r.lessons));
  }, []);
  if (!me) return <main id="main" className="page"><h1 className="h2">Your crochet week</h1><p role="status" className="muted">Loading…</p></main>;
  const s = me.stats;
  const maxDay = Math.max(1, ...me.week.map((w) => w.steps));
  return (
    <main id="main" className="page learn">
      <header className="page__head">
        <p className="mono kicker">{me.learner.onboarded ? `Plan: ${me.plan.goal} · ${me.plan.minutesPerDay} min a day` : 'No plan yet · '}{!me.learner.onboarded && <Link to="/start" className="link">make one</Link>}</p>
        <h1 className="h2">Hi {me.learner.name}, ready for <em className="serif">day {me.next?.day ?? 7}?</em></h1>
      </header>
      <section className="stats" aria-label="Your progress">
        <div className="stat stat--pink"><p className="mono">Streak</p><p className="stat__v">🔥 {s.streak} day{s.streak === 1 ? '' : 's'}</p><p className="small">{s.todaySteps ? `${s.todaySteps} steps today` : 'Practise today to keep it'}</p></div>
        <div className="stat stat--sun"><p className="mono">XP</p><p className="stat__v">{s.xp}</p><p className="small">{s.stepsDone} of {s.totalSteps} steps</p></div>
        <div className="stat stat--mint stat--ring"><Ring pct={(s.stepsDone / s.totalSteps) * 100} /><p className="small">{s.lessonsDone} of 7 days done</p></div>
        <div className="stat stat--lilac"><p className="mono">This week</p>
          <div className="weekstrip" role="img" aria-label={`Steps per day this week: ${me.week.map((w) => w.steps).join(', ')}`}>
            {me.week.map((w) => <span key={w.day} className="weekstrip__col"><span className="weekstrip__bar" style={{ height: `${Math.max(6, (w.steps / maxDay) * 100)}%` }} /><span className="mono">{new Date(`${w.day}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'narrow', timeZone: 'UTC' })}</span></span>)}
          </div>
        </div>
        <form className="stat stat--sky" onSubmit={(e) => { e.preventDefault(); api('/api/me', { method: 'PATCH', json: { reminder: rem || null } }).then(() => setNote(rem ? `Reminder set for ${rem} every day.` : 'Reminder off.')); }}>
          <label className="mono" htmlFor="rem">Daily reminder</label>
          <div className="remrow"><input id="rem" type="time" value={rem} onChange={(e) => setRem(e.target.value)} /><button className="btn btn--ink btn--sm">Save</button></div>
          <p className="small" role="status">{note || (me.learner.reminder ? `Set for ${me.learner.reminder}` : 'Off')}</p>
        </form>
      </section>
      <ol className="lessons">
        {lessons.map((l, i) => {
          const done = l.done.length, total = l.steps.length;
          return (
            <li key={l.id}><Reveal variant="pop" delay={i * 50}>
              <Link to={`/learn/${l.id}`} className={`lessoncard ${done === total ? 'is-done' : ''} ${me.next?.id === l.id ? 'is-next' : ''}`} style={{ ['--c' as string]: l.color }}>
                <span className="lessoncard__blob" aria-hidden="true">{done === total ? '✅' : l.emoji}</span>
                <span className="mono">Day {l.day} · {l.minutes} min</span>
                <strong>{l.title}</strong>
                <span className="small">{l.goal}</span>
                <span className="lessoncard__bar" aria-label={`${done} of ${total} steps`} role="img"><span style={{ width: `${(done / total) * 100}%` }} /></span>
                {me.next?.id === l.id && <span className="sticker sticker--sun lessoncard__next">up next</span>}
              </Link>
            </Reveal></li>
          );
        })}
      </ol>
    </main>
  );
}

export function LessonPage() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const [l, setL] = useState<Lesson | null>(null);
  const [i, setI] = useState(0);
  const [err, setErr] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const load = useCallback(() => api<Lesson>(`/api/lessons/${id}`).then((r) => { setL(r); const first = r.steps.findIndex((_, k) => !r.done.includes(k)); setI(first < 0 ? 0 : first); setCelebrate(false); }).catch((e) => setErr(e.message)), [id]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (l) document.title = `Day ${l.day}: ${l.title} · Hooklet`; }, [l]);
  if (!l) return <main id="main" className="page"><h1 className="h2">Lesson</h1><p className="muted" role="status">{err || 'Loading…'}</p></main>;
  const step = l.steps[i];
  const isDone = l.done.includes(i);
  async function complete() {
    const r = await api<{ lessonComplete: boolean }>('/api/progress', { json: { lessonId: l!.id, step: i, done: true } });
    const done = [...new Set([...l!.done, i])];
    withViewTransition(() => { setL({ ...l!, done }); if (r.lessonComplete) setCelebrate(true); else if (i < l!.steps.length - 1) setI(i + 1); });
  }
  async function undo() { await api('/api/progress', { json: { lessonId: l!.id, step: i, done: false } }); setL({ ...l!, done: l!.done.filter((d) => d !== i) }); }
  return (
    <main id="main" className="page lesson" style={{ ['--c' as string]: l.color }}>
      <header className="lesson__head">
        <Link to="/learn" className="link">← All lessons</Link>
        <p className="mono kicker">Day {l.day} · {l.minutes} min · step {i + 1} of {l.steps.length}</p>
        <h1 className="h2">{l.title}</h1>
        <div className="steps__dots" role="tablist" aria-label="Steps">
          {l.steps.map((s, k) => <button key={k} role="tab" aria-selected={k === i} aria-label={`Step ${k + 1}: ${s.title}${l.done.includes(k) ? ' (done)' : ''}`} className={`${k === i ? 'on' : ''} ${l.done.includes(k) ? 'done' : ''}`} onClick={() => withViewTransition(() => setI(k))} />)}
        </div>
      </header>
      {celebrate ? (
        <section className="celebrate" role="status">
          <p className="celebrate__emoji" aria-hidden="true">🎉🧶✨</p>
          <h2 className="h2">Day {l.day} <em className="serif">done!</em></h2>
          <p>{l.steps.length} steps, {l.steps.length * 10} XP. Your streak is safe for today.</p>
          <div className="hero__ctas center">{l.next ? <button className="btn btn--ink btn--big" onClick={() => nav(`/learn/${l.next}`)}>Next: day {l.day + 1} →</button> : <Link className="btn btn--ink btn--big" to="/patterns">Pick your first pattern →</Link>}<Link className="btn btn--ghost btn--big" to="/counter">Open row counter</Link></div>
        </section>
      ) : (
        <section className="stepcard" style={{ viewTransitionName: 'step' }} aria-labelledby="step-h">
          <StepArt art={step.art} hl={step.hl} color={l.color} />
          <div className="stepcard__body">
            <h2 id="step-h">{step.title}</h2>
            <p>{step.body}</p>
            {step.tip && <p className="tipnote"><span aria-hidden="true">💡</span> {step.tip}</p>}
            <div className="hero__ctas">
              {!isDone ? <button className="btn btn--ink btn--big" onClick={complete}>Done, next step</button> : <><span className="donebadge">✓ Done</span><button className="link" onClick={undo}>Undo</button></>}
              {i > 0 && <button className="btn btn--ghost" onClick={() => withViewTransition(() => setI(i - 1))}>Back</button>}
              {i < l.steps.length - 1 && isDone && <button className="btn btn--ghost" onClick={() => withViewTransition(() => setI(i + 1))}>Next</button>}
            </div>
            <p className="small muted">Stuck? <Link className="link" to="/fix">Try Stitch Fix</Link></p>
          </div>
        </section>
      )}
    </main>
  );
}
