import { useEffect, useState } from 'react';
import { api, type Stitch } from '../api';
import { Reveal, withViewTransition } from '../motion';

export function StitchesPage() {
  useEffect(() => { document.title = 'Crochet stitch library, US & UK · Hooklet'; }, []);
  const [list, setList] = useState<Stitch[]>([]);
  const [uk, setUk] = useState(false);
  const [open, setOpen] = useState<string | null>('sc');
  useEffect(() => { api<{ stitches: Stitch[] }>('/api/stitches').then((r) => setList(r.stitches)); }, []);
  return (
    <main id="main" className="page">
      <header className="page__head">
        <p className="mono kicker">Stitch library</p>
        <h1 className="h2">Every stitch, <em className="serif">both</em> languages.</h1>
        <p className="muted">US and UK patterns use the same words for different stitches. Flip the toggle and the names, abbreviations and steps follow.</p>
        <div className="pilltoggle" role="radiogroup" aria-label="Crochet terms">
          <button role="radio" aria-checked={!uk} className={!uk ? 'on' : ''} onClick={() => withViewTransition(() => setUk(false))}>🇺🇸 US terms</button>
          <button role="radio" aria-checked={uk} className={uk ? 'on' : ''} onClick={() => withViewTransition(() => setUk(true))}>🇬🇧 UK terms</button>
        </div>
      </header>
      <div className="heights" role="img" aria-label="Relative stitch heights">
        {list.filter((s) => s.height >= 0.5 && s.height <= 4 && !['inc', 'dec'].includes(s.id)).map((s) => (
          <div key={s.id} className="heights__col"><span className="heights__post" style={{ height: `${s.height * 34}px`, background: s.color }} /><span className="mono">{uk ? s.abbrUk : s.abbrUs}</span></div>
        ))}
      </div>
      <ul className="stitchgrid">
        {list.map((s, i) => (
          <li key={s.id}><Reveal variant="pop" delay={i * 40}>
            <article className={`stitch ${open === s.id ? 'open' : ''}`} style={{ ['--c' as string]: s.color }}>
              <button className="stitch__head" aria-expanded={open === s.id} onClick={() => withViewTransition(() => setOpen(open === s.id ? null : s.id))}>
                <span className="stitch__abbr">{uk ? s.abbrUk : s.abbrUs}</span>
                <span><strong>{uk ? s.uk : s.us}</strong><span className="small"> · {uk ? `US: ${s.us}` : `UK: ${s.uk}`}</span></span>
                <span aria-hidden="true" className="stitch__chev">{open === s.id ? '−' : '+'}</span>
              </button>
              {open === s.id && (
                <div className="stitch__body">
                  <p className="mono small">Loops: {s.loops} · turning: {s.turning}</p>
                  <ol>{s.how.map((h) => <li key={h}>{h}</li>)}</ol>
                  <p className="tipnote"><span aria-hidden="true">⚠️</span> {s.mistake}</p>
                </div>
              )}
            </article>
          </Reveal></li>
        ))}
      </ul>
    </main>
  );
}
