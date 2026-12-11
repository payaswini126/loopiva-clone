import { Link, NavLink, useLocation } from 'react-router-dom';
import { Logo } from './Logo';
import { useMagnetic, useScrolled } from '../motion';

export function Nav() {
  const small = useScrolled();
  const { pathname } = useLocation();
  const cta = useMagnetic<HTMLAnchorElement>(0.2);
  const home = pathname === '/';
  return (
    <header className={`nav ${small || !home ? 'nav--small' : ''}`}>
      <nav className="nav__inner" aria-label="Main">
        <Link to="/" className="nav__brand" aria-label="Hooklet home"><Logo /> <span>Hooklet</span></Link>
        <ul className="nav__links">
          <li><NavLink to="/learn">Learn</NavLink></li>
          <li><NavLink to="/patterns">Patterns</NavLink></li>
          <li><NavLink to="/stitches">Stitches</NavLink></li>
          <li><NavLink to="/fix">Fix<span className="hide-sm"> it</span></NavLink></li>
          <li><NavLink to="/counter">Counter</NavLink></li>
        </ul>
        {home && <Link ref={cta} to="/start" className="btn btn--ink nav__cta">Start day 1 <span aria-hidden="true">→</span></Link>}
      </nav>
    </header>
  );
}
