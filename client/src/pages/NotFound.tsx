import { useEffect } from 'react';
import { Link } from 'react-router-dom';
export function NotFound() {
  useEffect(() => { document.title = 'Not found · Hooklet'; const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); return () => m.remove(); }, []);
  return (
    <main id="main" className="page center">
      <p className="mono kicker">404 · dropped stitch</p>
      <h1 className="h2">This page <em className="serif">unravelled.</em></h1>
      <p className="muted">Frog it and start again from the top.</p>
      <Link to="/" className="btn btn--ink btn--big">Back home</Link>
    </main>
  );
}
