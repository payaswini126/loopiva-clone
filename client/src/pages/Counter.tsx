import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, type Project } from '../api';
import { Pop, withViewTransition } from '../motion';

export function CounterPage() {
  useEffect(() => { document.title = 'Crochet row counter · Hooklet'; }, []);
  const [params, setParams] = useSearchParams();
  const [list, setList] = useState<Project[]>([]);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState('');
  const sel = list.find((p) => p.id === Number(params.get('p'))) ?? list.find((p) => !p.finished_at) ?? list[0];
  const load = useCallback(() => api<{ projects: Project[] }>('/api/projects').then((r) => setList(r.projects)), []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { setNotes(sel?.notes ?? ''); }, [sel?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = async (body: Record<string, unknown>) => {
    if (!sel) return;
    try { const up = await api<Project>(`/api/projects/${sel.id}`, { method: 'PATCH', json: body }); setList((l) => l.map((p) => (p.id === up.id ? up : p))); if ('rowDelta' in body && navigator.vibrate) navigator.vibrate(12); }
    catch (e) { setErr((e as Error).message); }
  };
  const create = async (e: FormEvent) => { e.preventDefault(); const p = await api<Project>('/api/projects', { json: { name } }).catch((e2) => { setErr(e2.message); return null; }); if (p) { setName(''); await load(); setParams({ p: String(p.id) }); } };
  const remove = async () => { if (!sel) return; await api(`/api/projects/${sel.id}`, { method: 'DELETE' }); setParams({}); load(); };

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest('input,textarea')) return; if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); patch({ rowDelta: 1 }); } if (e.key === 'ArrowDown') { e.preventDefault(); patch({ rowDelta: -1 }); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  return (
    <main id="main" className="page counter">
      <header className="page__head">
        <p className="mono kicker">Row counter · saved automatically</p>
        <h1 className="h2">Tap. <em className="serif">Row</em> done.</h1>
        <p className="muted">One counter per project. Space or ↑ adds a row, ↓ takes one back. Pattern projects show the row you are on.</p>
      </header>
      <div className="counter__grid">
        <aside className="projlist" aria-label="Projects">
          <ul>
            {list.map((p) => (
              <li key={p.id}><button className={`proj ${sel?.id === p.id ? 'on' : ''}`} style={{ ['--c' as string]: p.color }} aria-pressed={sel?.id === p.id} onClick={() => withViewTransition(() => setParams({ p: String(p.id) }))}>
                <span aria-hidden="true">{p.emoji}</span><span><strong>{p.name}</strong><br /><span className="small">{p.finished_at ? 'Finished 🎉' : `Row ${p.rows}${p.target_rows ? ` / ${p.target_rows}` : ''}`}</span></span>
              </button></li>
            ))}
          </ul>
          <form onSubmit={create} className="newproj">
            <label htmlFor="pn" className="sr-only">New project name</label>
            <input id="pn" value={name} onChange={(e) => setName(e.target.value)} placeholder="New project, e.g. Lilac scarf" required maxLength={60} />
            <button className="btn btn--ink btn--sm">Add</button>
          </form>
          <Link to="/patterns" className="link small">or start from a pattern →</Link>
        </aside>
        {sel ? (
          <section className="tally" style={{ ['--c' as string]: sel.color, viewTransitionName: 'tally' }} aria-labelledby="tally-h">
            <h2 id="tally-h" className="tally__name">{sel.emoji} {sel.name}</h2>
            <div className="tally__main">
              <button className="tally__minus" onClick={() => patch({ rowDelta: -1 })} aria-label="Undo one row">−</button>
              <button className="tally__big" onClick={() => patch({ rowDelta: 1 })} aria-label={`Rows done ${sel.rows}. Tap to add a row`}>
                <span className="mono">Rows done</span><span className="tally__num" aria-live="polite"><Pop v={sel.rows} /></span>{sel.target_rows && <span className="small">of {sel.target_rows}</span>}
              </button>
            </div>
            {sel.target_rows && <div className="tally__bar" role="progressbar" aria-label="Pattern progress" aria-valuemin={0} aria-valuemax={sel.target_rows} aria-valuenow={sel.rows}><span style={{ width: `${Math.min(100, (sel.rows / sel.target_rows) * 100)}%` }} /></div>}
            {sel.currentRow && <div className="nowrow"><p className="mono small">You are on</p><p className="nowrow__t">{sel.currentRow}</p>{sel.nextRow && <p className="small">Then: {sel.nextRow}</p>}</div>}
            <div className="tally__stitch" role="group" aria-label="Stitch counter">
              <span className="mono">Stitches this row</span>
              <button onClick={() => patch({ stitchDelta: -1 })} aria-label="One stitch less">−</button><output aria-live="polite">{sel.stitches}</output><button onClick={() => patch({ stitchDelta: 1 })} aria-label="One stitch more">+</button>
            </div>
            <label className="notes">Notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== sel.notes && patch({ notes })} rows={3} placeholder="Yarn, hook, changes you made…" /></label>
            <div className="hero__ctas">
              <button className="btn btn--ink" onClick={() => patch({ finished: !sel.finished_at })}>{sel.finished_at ? 'Mark unfinished' : 'Mark finished 🎉'}</button>
              <button className="btn btn--ghost" onClick={() => patch({ rows: 0, stitches: 0 })}>Reset count</button>
              <button className="link link--danger" onClick={remove}>Delete project</button>
            </div>
            {err && <p className="error" role="alert">{err}</p>}
          </section>
        ) : <p className="muted">No projects yet. Add one on the left.</p>}
      </div>
    </main>
  );
}
