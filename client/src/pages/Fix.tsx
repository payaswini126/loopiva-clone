import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api, type Fix } from '../api';
import { Reveal, withViewTransition } from '../motion';

export function FixPage() {
  useEffect(() => { document.title = 'Stitch Fix: crochet mistake fixer · Hooklet'; }, []);
  const [all, setAll] = useState<Fix[]>([]);
  const [sel, setSel] = useState<Fix | null>(null);
  const [q, setQ] = useState('');
  const [matches, setMatches] = useState<Fix[] | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => { api<{ fixes: Fix[] }>('/api/fixes').then((r) => setAll(r.fixes)); }, []);
  async function describe(e: FormEvent) {
    e.preventDefault(); setErr('');
    try { const r = await api<{ matches: Fix[] }>('/api/fixes/match', { json: { q } }); withViewTransition(() => { setMatches(r.matches); setSel(r.matches[0] ?? null); }); }
    catch (e2) { setErr((e2 as Error).message); }
  }
  return (
    <main id="main" className="page fix">
      <header className="page__head">
        <p className="mono kicker">Stitch Fix</p>
        <h1 className="h2">What went <em className="serif">wonky?</em></h1>
        <p className="muted">Describe the problem in your own words or tap a symptom. You get the usual cause, what to do about it and the lesson that covers it.</p>
      </header>
      <form className="describe" onSubmit={describe}>
        <label htmlFor="q" className="sr-only">Describe your crochet problem</label>
        <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. my square keeps curling and the edges are wavy" minLength={3} required />
        <button className="btn btn--ink">Find the fix</button>
      </form>
      {err && <p className="error" role="alert">{err}</p>}
      {matches && matches.length === 0 && <p className="muted" role="status">No match yet. Try words like tight, wider, curling, holes or count, or pick a symptom below.</p>}
      <div className="fix__grid">
        <ul className="symptoms" aria-label="Common symptoms">
          {all.map((f, i) => (
            <li key={f.id}><Reveal variant="pop" delay={i * 30}>
              <button className={`symptom ${sel?.id === f.id ? 'on' : ''} ${matches?.some((m) => m.id === f.id) ? 'match' : ''}`} aria-pressed={sel?.id === f.id} onClick={() => withViewTransition(() => setSel(f))}>
                <span aria-hidden="true">{f.emoji}</span>{f.symptom}
              </button>
            </Reveal></li>
          ))}
        </ul>
        <section className="diagnosis" aria-live="polite" style={{ viewTransitionName: 'diag' }}>
          {sel ? (
            <>
              <p className="diagnosis__emoji" aria-hidden="true">{sel.emoji}</p>
              <h2>{sel.symptom}</h2>
              <p className="mono small">Why it happens</p>
              <p>{sel.why}</p>
              <p className="mono small">Try this</p>
              <ol className="fixsteps">{sel.fixes.map((x) => <li key={x}>{x}</li>)}</ol>
              <Link className="btn btn--ink" to={`/learn/${sel.lesson}`}>Revisit {sel.lessonTitle} →</Link>
            </>
          ) : <p className="muted">Pick a symptom to see the fix.</p>}
        </section>
      </div>
    </main>
  );
}
