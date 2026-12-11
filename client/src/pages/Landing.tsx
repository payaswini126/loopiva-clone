import { useState } from 'react';
import { Link } from 'react-router-dom';
import { YarnHero } from '../components/YarnHero';
import { StepArt } from '../components/StepArt';
import { Footer } from '../components/Footer';
import { CountUp, Marquee, Reveal, TextEffect, Tilt, useMagnetic, withViewTransition } from '../motion';

const DAYS = [
  ['🧶', 'Yarn & hook', '#F7A8D8'], ['⛓️', 'Slip knot & chain', '#BDEFD5'], ['✳️', 'Single crochet', '#F9D65C'], ['📏', 'Half double & double', '#A99BF0'],
  ['🧮', 'Rows & counting', '#6FA8F5'], ['🟪', 'Granny square', '#F26B5B'], ['🏁', 'First coaster', '#C9F25B'],
] as const;
const TERMS = [
  { us: 'single crochet (sc)', uk: 'double crochet (dc)' }, { us: 'half double (hdc)', uk: 'half treble (htr)' },
  { us: 'double crochet (dc)', uk: 'treble (tr)' }, { us: 'skip', uk: 'miss' },
];

export function Landing() {
  const cta = useMagnetic<HTMLAnchorElement>(0.25);
  const [uk, setUk] = useState(false);
  return (
    <main id="main">
      <section className="hero">
        <div className="hero__copy">
          <p className="tag mono"><span aria-hidden="true">✦</span> 2026 Edition · Startup Clone No.28</p>
          <h1 className="hero__title"><TextEffect text="Learn to crochet," /> <em className="serif">one loop</em> <TextEffect text="at a time." delay={0.3} /></h1>
          <p className="hero__lede">Hooklet turns total beginners into makers in seven short days: picture-led steps, a stitch library in US and UK terms, a fixer for the mistakes everyone makes, beginner patterns and a row counter that remembers where you stopped.</p>
          <div className="hero__ctas">
            <Link ref={cta} to="/start" className="btn btn--ink btn--big">Build my 7-day plan <span aria-hidden="true">→</span></Link>
            <Link to="/learn" className="btn btn--ghost btn--big">Peek at the lessons</Link>
          </div>
          <ul className="stickers" aria-label="Highlights">
            <li className="sticker sticker--pink">7-day course</li>
            <li className="sticker sticker--mint">16 patterns</li>
            <li className="sticker sticker--sun">stitch fix</li>
          </ul>
        </div>
        <YarnHero />
        <a href="#plan" className="scrollcue mono">Scroll to continue <span aria-hidden="true">↓</span></a>
      </section>

      <Marquee className="marquee--pink" items={['Slip knot', 'Chain', 'Single crochet', 'Half double', 'Double crochet', 'Magic ring', 'Granny square', 'Fasten off', 'Row counter', 'Stitch Fix']} />

      <section id="plan" className="plan">
        <Reveal as="p" className="mono kicker">The first week</Reveal>
        <Reveal as="h2" className="h2">Seven days. Ten minutes. <em className="serif">One real coaster.</em></Reveal>
        <Reveal as="p" className="muted lead">Each day is a handful of tiny steps with a diagram, so you practise one move at a time instead of pausing a 20-minute video every few seconds.</Reveal>
        <ol className="daypath">
          {DAYS.map(([e, t, c], i) => (
            <li key={t}><Reveal variant="pop" delay={i * 70} className="daynode" style={{ ['--c' as string]: c }}>
              <span className="daynode__blob" aria-hidden="true">{e}</span><span className="mono">Day {i + 1}</span><strong>{t}</strong>
            </Reveal></li>
          ))}
        </ol>
      </section>

      <section className="showcase">
        <div className="showcase__phone" aria-hidden="true">
          <div className="phone"><div className="phone__notch" /><p className="mono phone__k">Day 3 · step 3 of 4</p><StepArt art="sc" hl={2} color="#F9D65C" /><p className="phone__t">Yarn over, pull through both</p><div className="phone__bar"><span style={{ width: '72%' }} /></div><span className="btn btn--ink phone__btn">Done, next step</span></div>
        </div>
        <div className="showcase__copy">
          <Reveal as="p" className="mono kicker">Picture-led steps</Reveal>
          <Reveal as="h2" className="h2">See it, <em className="serif">then</em> do it.</Reveal>
          <Reveal as="p" className="muted">Every step has its own diagram with the important loop highlighted, a short instruction and the tip people usually learn the hard way. Tick it off and your streak, XP and progress ring update straight away.</Reveal>
          <div className="terms">
            <div className="pilltoggle" role="radiogroup" aria-label="Crochet terms">
              <button role="radio" aria-checked={!uk} className={!uk ? 'on' : ''} onClick={() => withViewTransition(() => setUk(false))}>US terms</button>
              <button role="radio" aria-checked={uk} className={uk ? 'on' : ''} onClick={() => withViewTransition(() => setUk(true))}>UK terms</button>
            </div>
            <ul aria-live="polite">{TERMS.map((t) => <li key={t.us}>{uk ? t.uk : t.us}</li>)}</ul>
            <p className="small muted">Same stitch, different name. Hooklet shows both so any pattern makes sense.</p>
          </div>
        </div>
      </section>

      <section className="bento" aria-labelledby="bento-h">
        <Reveal as="h2" className="h2"><span id="bento-h">Little tools that keep you <em className="serif">going</em></span></Reveal>
        <div className="bento__grid">
          <Tilt className="tile tile--pink tile--wide"><p className="mono">Stitch Fix</p><h3>"Why are my rows getting wider?"</h3><p>Pick a symptom or describe it in your own words. Hooklet matches it to the usual cause, three fixes and the lesson that covers it.</p><p className="tile__big"><CountUp to={10} /> common mistakes</p></Tilt>
          <Tilt className="tile tile--mint"><p className="mono">Row counter</p><h3>Never lose your place</h3><p>Rows, stitches and notes per project, with the current pattern row shown under the big button.</p></Tilt>
          <Tilt className="tile tile--sun"><p className="mono">Patterns</p><h3>Beginner-first library</h3><p>Coasters to amigurumi, filtered by type, level and time.</p></Tilt>
          <Tilt className="tile tile--lilac"><p className="mono">Plan</p><h3>Paced for your evenings</h3><p>Tell it your goal and minutes a day; it spreads the lessons out for you.</p></Tilt>
          <Tilt className="tile tile--sky tile--wide"><p className="mono">Progress</p><h3>Streaks without guilt</h3><p>A streak counts if you practised today or yesterday, and the week strip shows how many steps you did each day.</p><p className="tile__big"><CountUp to={28} /> steps · <CountUp to={280} /> XP</p></Tilt>
        </div>
      </section>

      <section className="final">
        <Reveal as="h2" className="h2">Grab a hook. <em className="serif">Day 1</em> takes ten minutes.</Reveal>
        <div className="hero__ctas center">
          <Link to="/start" className="btn btn--ink btn--big">Start my plan</Link>
          <Link to="/patterns" className="btn btn--ghost btn--big">Browse patterns</Link>
        </div>
      </section>
      <Footer />
    </main>
  );
}
