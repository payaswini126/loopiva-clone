import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, CATS, LEVELS, mins, type Pattern, type PatternCard, type Project } from '../api';
import { Reveal, withViewTransition } from '../motion';

export function PatternsPage() {
  useEffect(() => { document.title = 'Beginner crochet patterns · Hooklet'; }, []);
  const [cat, setCat] = useState('');
  const [level, setLevel] = useState(0);
  const [quick, setQuick] = useState(false);
  const [saved, setSaved] = useState(false);
  const [q, setQ] = useState('');
  const [res, setRes] = useState<{ total: number; patterns: PatternCard[] } | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(); if (cat) p.set('cat', cat); if (level) p.set('level', String(level)); if (quick) p.set('maxMinutes', '60'); if (saved) p.set('saved', '1'); if (q) p.set('q', q);
    const t = setTimeout(() => api<{ total: number; patterns: PatternCard[] }>(`/api/patterns?${p}`).then((r) => withViewTransition(() => setRes(r))), 150);
    return () => clearTimeout(t);
  }, [cat, level, quick, saved, q]);
  return (
    <main id="main" className="page">
      <header className="page__head">
        <p className="mono kicker">Pattern library</p>
        <h1 className="h2">Small projects, <em className="serif">big</em> wins.</h1>
        <p className="muted">Beginner-first patterns written for this demo. Start one and Hooklet opens a row counter that shows the exact row you are on.</p>
      </header>
      <div className="filters">
        <div className="pilltoggle" role="radiogroup" aria-label="Category">{CATS.map((c) => <button key={c.id} role="radio" aria-checked={cat === c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>{c.label}</button>)}</div>
        <div className="pilltoggle" role="radiogroup" aria-label="Level">{[0, 1, 2, 3].map((l) => <button key={l} role="radio" aria-checked={level === l} className={level === l ? 'on' : ''} onClick={() => setLevel(l)}>{l ? LEVELS[l] : 'Any level'}</button>)}</div>
        <button className={`chip ${quick ? 'on' : ''}`} aria-pressed={quick} onClick={() => setQuick(!quick)}>⏱ Under an hour</button>
        <button className={`chip ${saved ? 'on' : ''}`} aria-pressed={saved} onClick={() => setSaved(!saved)}>♥ Saved</button>
        <label className="search"><span className="sr-only">Search patterns</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: cotton, granny, dc…" /></label>
      </div>
      <p className="mono small" role="status">{res ? `${res.patterns.length} of ${res.total} patterns` : 'Loading…'}</p>
      <ul className="patgrid">
        {res?.patterns.map((p, i) => (
          <li key={p.slug} style={{ viewTransitionName: `pat-${p.slug}` }}><Reveal variant="pop" delay={Math.min(i, 8) * 40}>
            <Link to={`/patterns/${p.slug}`} className="patcard" style={{ ['--c' as string]: p.color }}>
              <span className="patcard__art" aria-hidden="true">{p.emoji}</span>
              <span className="patcard__meta"><strong>{p.name}</strong><span className="small">{LEVELS[p.level]} · {mins(p.minutes)} · {p.size}</span></span>
              {p.saved && <span className="patcard__heart" aria-label="Saved">♥</span>}
            </Link>
          </Reveal></li>
        ))}
      </ul>
      {res && res.patterns.length === 0 && <p className="muted">Nothing matches those filters.</p>}
    </main>
  );
}

export function PatternPage() {
  const { slug = '' } = useParams();
  const nav = useNavigate();
  const [p, setP] = useState<Pattern | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => { api<Pattern>(`/api/patterns/${slug}`).then(setP).catch((e) => setErr(e.message)); }, [slug]);
  useEffect(() => { if (p) document.title = `${p.name} crochet pattern · Hooklet`; }, [p]);
  if (!p) return <main id="main" className="page"><h1 className="h2">Pattern</h1><p className="muted" role="status">{err || 'Loading…'}</p></main>;
  const start = async () => { if (p.project) return nav(`/counter?p=${p.project.id}`); const pr = await api<Project>('/api/projects', { json: { patternSlug: p.slug } }); nav(`/counter?p=${pr.id}`); };
  const save = async () => { const r = await api<{ saved: boolean }>(`/api/patterns/${p.slug}/save`, { json: {} }); setP({ ...p, saved: r.saved }); };
  return (
    <main id="main" className="page pattern" style={{ ['--c' as string]: p.color }}>
      <Link to="/patterns" className="link">← All patterns</Link>
      <section className="pattern__hero">
        <div className="pattern__art" aria-hidden="true" style={{ viewTransitionName: `pat-${p.slug}` }}><span>{p.emoji}</span></div>
        <div>
          <p className="mono kicker">{p.cat} · {LEVELS[p.level]} · {mins(p.minutes)}</p>
          <h1 className="h2">{p.name}</h1>
          <dl className="specs"><div><dt>Yarn</dt><dd>{p.yarn}</dd></div><div><dt>Hook</dt><dd>{p.hook}</dd></div><div><dt>Size</dt><dd>{p.size}</dd></div><div><dt>Rows</dt><dd>{p.rows.length}</dd></div></dl>
          <div className="hero__ctas"><button className="btn btn--ink btn--big" onClick={start}>{p.project ? `Continue (row ${p.project.rows})` : 'Start with row counter'}</button><button className="btn btn--ghost" aria-pressed={p.saved} onClick={save}>{p.saved ? '♥ Saved' : '♡ Save'}</button></div>
        </div>
      </section>
      <div className="pattern__grid">
        <section className="panel"><h2 className="panel__h">Stitches used</h2><ul className="usedst">{p.stitchInfo.map((s) => <li key={s.id} style={{ background: s.color }}><strong>{s.abbrUs}</strong> {s.us} <span className="small">(UK {s.abbrUk})</span></li>)}</ul><Link className="link" to="/stitches">Open stitch library →</Link></section>
        <section className="panel"><h2 className="panel__h">Instructions</h2><ol className="rowlist">{p.rows.map((r, i) => <li key={i} className={p.project && i < p.project.rows ? 'done' : p.project && i === p.project.rows ? 'now' : ''}>{r}</li>)}</ol></section>
      </div>
    </main>
  );
}
