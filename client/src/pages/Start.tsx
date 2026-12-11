import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, type Me } from '../api';
import { withViewTransition } from '../motion';

const Q = [
  { key: 'level', q: 'Have you crocheted before?', opts: [['new', '🐣', 'Never held a hook'], ['some', '🧵', 'I can chain, that is about it']] },
  { key: 'goal', q: 'What do you want to make first?', opts: [['coaster', '🟨', 'A coaster'], ['granny', '🟥', 'Granny squares'], ['scarf', '🧣', 'A scarf'], ['amigurumi', '🐙', 'Amigurumi'], ['gifts', '🎁', 'Small gifts']] },
  { key: 'minutes', q: 'How long can you practise a day?', opts: [['5', '⏱️', '5 min'], ['10', '☕', '10 min'], ['15', '🛋️', '15 min'], ['20', '📺', '20 min'], ['30', '🌙', '30 min']] },
] as const;

export function StartPage() {
  useEffect(() => { document.title = 'Your 7-day plan · Hooklet (Loopiva Clone)'; }, []);
  const nav = useNavigate();
  const [i, setI] = useState(0);
  const [a, setA] = useState<Record<string, string>>({});
  const [name, setName] = useState('');
  const [reminder, setReminder] = useState('19:30');
  const [plan, setPlan] = useState<Me['plan'] | null>(null);
  const [nextId, setNextId] = useState('');
  const [err, setErr] = useState('');
  const pick = (k: string, v: string) => withViewTransition(() => { setA({ ...a, [k]: v }); setI(i + 1); });
  async function finish() {
    try {
      const r = await api<Me>('/api/onboarding', { json: { name: name || undefined, level: a.level, goal: a.goal, minutes: Number(a.minutes), reminder: reminder || null } });
      withViewTransition(() => { setPlan(r.plan); setNextId(r.next?.id ?? r.plan.startAt); });
    } catch (e) { setErr((e as Error).message); }
  }
  return (
    <main id="main" className="page start">
      <p className="mono kicker">Personal plan · {Math.min(i + 1, 4)} of 4</p>
      <div className="progressdots" aria-hidden="true">{[0, 1, 2, 3].map((d) => <span key={d} className={d <= i ? 'on' : ''} />)}</div>
      {!plan && i < Q.length && (
        <section className="quiz" style={{ viewTransitionName: 'quiz' }}>
          <h1 className="h2">{Q[i].q}</h1>
          <div className="quiz__opts">{Q[i].opts.map(([v, e, l]) => (
            <button key={v} className={`opt ${a[Q[i].key] === v ? 'on' : ''}`} onClick={() => pick(Q[i].key, v)}><span aria-hidden="true">{e}</span>{l}</button>
          ))}</div>
          {i > 0 && <button className="link" onClick={() => setI(i - 1)}>← Back</button>}
        </section>
      )}
      {!plan && i >= Q.length && (
        <section className="quiz" style={{ viewTransitionName: 'quiz' }}>
          <h1 className="h2">Last bit: what should we <em className="serif">call</em> you?</h1>
          <form className="quiz__form" onSubmit={(e) => { e.preventDefault(); finish(); }}>
            <label>Your first name (optional)<input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Maker" /></label>
            <label>Daily practice reminder<input type="time" value={reminder} onChange={(e) => setReminder(e.target.value)} /></label>
            {err && <p className="error" role="alert">{err}</p>}
            <div className="hero__ctas"><button className="btn btn--ink btn--big">Make my plan</button><button type="button" className="link" onClick={() => setI(i - 1)}>← Back</button></div>
          </form>
        </section>
      )}
      {plan && (
        <section className="planout" style={{ viewTransitionName: 'quiz' }}>
          <h1 className="h2">Your plan: <em className="serif">{plan.goal}</em> in {plan.totalDays} days.</h1>
          <p className="muted">{plan.minutesPerDay} minutes a day{reminder ? `, reminder at ${reminder}` : ''}. When the course is done, start with the <strong>{plan.firstPattern.emoji} {plan.firstPattern.name}</strong> pattern.</p>
          <ol className="planlist">{plan.sessions.map((s) => <li key={s.id}><span className="mono">Day {s.day}</span><strong>{s.title}</strong><span className="small">{s.sessions} session{s.sessions > 1 ? 's' : ''}</span></li>)}</ol>
          <div className="hero__ctas"><button className="btn btn--ink btn--big" onClick={() => nav(`/learn/${nextId}`)}>{nextId === plan.startAt ? 'Start the first lesson' : 'Continue where you left off'} →</button><Link className="btn btn--ghost btn--big" to="/learn">See all lessons</Link></div>
        </section>
      )}
    </main>
  );
}
