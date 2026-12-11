import type { Art } from '../api';

/** Hand-built SVG diagrams for every lesson step (own artwork). `hl` picks which part glows. */
const INK = '#24123A', PINK = '#F7A8D8', MINT = '#BDEFD5', SUN = '#F9D65C', LILAC = '#A99BF0', CORAL = '#F26B5B', SKY = '#6FA8F5';
const S = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const Chain = ({ x, y, on = false, rot = 0 }: { x: number; y: number; on?: boolean; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}><ellipse rx="15" ry="9" fill={on ? SUN : MINT} {...S} /><ellipse rx="6" ry="2.5" fill="none" {...S} strokeWidth={2} /></g>
);
const Hook = ({ x, y, rot = -35 }: { x: number; y: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M0 0 V120" {...S} strokeWidth={10} /><path d="M0 0 V120" stroke={LILAC} strokeWidth={5} strokeLinecap="round" />
    <path d="M-7 4 a6 6 0 0 0 10 2" fill="none" {...S} strokeWidth={4} /><rect x="-9" y="62" width="18" height="30" rx="7" fill={SUN} {...S} />
  </g>
);
const Post = ({ x, base, h, on, w = 22 }: { x: number; base: number; h: number; on?: boolean; w?: number }) => (
  <g><rect x={x - w / 2} y={base - h} width={w} height={h} rx={w / 2.4} fill={on ? PINK : '#fff'} {...S} /><ellipse cx={x} cy={base - h} rx={w / 1.6} ry="6" fill={on ? SUN : MINT} {...S} />
    {h > 40 && <path d={`M${x - w / 2} ${base - h * 0.55} L${x + w / 2} ${base - h * 0.45}`} {...S} strokeWidth={2.4} />}
    {h > 70 && <path d={`M${x - w / 2} ${base - h * 0.3} L${x + w / 2} ${base - h * 0.2}`} {...S} strokeWidth={2.4} />}</g>
);
const Loops = ({ n, x, y, on }: { n: number; x: number; y: number; on?: boolean }) => (
  <g>{Array.from({ length: n }, (_, i) => <ellipse key={i} cx={x} cy={y + i * 13} rx="16" ry="6" fill={on ? SUN : 'none'} {...S} strokeWidth={2.6} />)}</g>
);
const Label = ({ x, y, t }: { x: number; y: number; t: string }) => <text x={x} y={y} fontFamily="'Space Mono', monospace" fontSize="12" fontWeight="700" fill={INK}>{t}</text>;

export function StepArt({ art, hl = 0, color }: { art: Art; hl?: number; color: string }) {
  let body: JSX.Element;
  switch (art) {
    case 'yarn': body = (<g><circle cx="120" cy="115" r="62" fill={PINK} {...S} />{[-30, -10, 10, 30].map((d) => <ellipse key={d} cx="120" cy="115" rx="60" ry={Math.abs(d) + 6} transform="rotate(35 120 115)" fill="none" {...S} strokeWidth={2} />)}
      <rect x="196" y="60" width="96" height="58" rx="12" fill="#fff" {...S} /><Label x={208} y={84} t="WEIGHT 4" /><Label x={208} y={104} t="HOOK 5 MM" /><path d="M170 145 C220 150 230 190 290 180" fill="none" {...S} strokeWidth={5} /></g>); break;
    case 'hook': body = (<g><Hook x={70} y={40} rot={-75} />{[['HEAD', 64, 34], ['THROAT', 110, 54], ['SHAFT', 160, 80], ['THUMB REST', 214, 112]].map(([t, x, y], i) => (
      <g key={String(t)}><circle cx={Number(x)} cy={Number(y) + 20} r="6" fill={i === hl ? CORAL : '#fff'} {...S} /><Label x={Number(x) - 14} y={Number(y) + 48} t={String(t)} /></g>))}</g>); break;
    case 'hold': body = (<g><path d="M60 170 C70 110 120 90 170 100 C210 108 240 130 260 160" fill="#FFE0CC" {...S} /><Hook x={120} y={70} rot={-60} />
      <path d="M150 100 C180 80 210 90 230 70 S270 40 290 50" fill="none" stroke={hl === 1 ? CORAL : PINK} strokeWidth={6} strokeLinecap="round" /><Label x={20} y={30} t={hl === 1 ? 'YARN OVER INDEX FINGER' : 'PENCIL OR KNIFE GRIP'} /></g>); break;
    case 'slipknot': body = (<g><path d="M40 170 C90 170 110 60 160 70 C210 80 200 150 150 150 C110 150 120 100 170 110 L290 120" fill="none" stroke={PINK} strokeWidth={9} strokeLinecap="round" /><path d="M40 170 C90 170 110 60 160 70 C210 80 200 150 150 150 C110 150 120 100 170 110 L290 120" fill="none" {...S} strokeWidth={1.5} />
      {hl === 1 && <Hook x={175} y={40} rot={20} />}<Label x={30} y={30} t={hl === 1 ? 'PULL A LOOP THROUGH' : 'CROSS TO MAKE A LOOP'} /></g>); break;
    case 'yarnover': body = (<g><Hook x={110} y={60} rot={-70} /><path d="M120 50 C150 20 175 70 140 80 C120 85 130 120 200 140 L290 150" fill="none" stroke={CORAL} strokeWidth={6} strokeLinecap="round" /><path d="M150 32 l12 6 -4 12" fill="none" {...S} /><Label x={30} y={200} t="BACK → OVER → FRONT" /></g>); break;
    case 'chain': case 'count': body = (<g>{Array.from({ length: 7 }, (_, i) => <Chain key={i} x={40 + i * 34} y={130} on={art === 'count' ? true : i === 6 && hl === 1} />)}<Hook x={285} y={70} rot={-20} />
      {art === 'count' && Array.from({ length: 7 }, (_, i) => <Label key={i} x={36 + i * 34} y={164} t={String(i + 1)} />)}<Label x={30} y={40} t={art === 'count' ? 'COUNT THE VS' : 'YO, PULL THROUGH = 1 CH'} /></g>); break;
    case 'sc': body = (<g>{Array.from({ length: 7 }, (_, i) => <Chain key={i} x={40 + i * 34} y={170} on={i === 5 && hl === 0} />)}<Post x={240} base={162} h={36} on={hl === 2} /><Loops n={hl === 0 ? 1 : 2} x={260} y={70} on={hl >= 1} /><Hook x={262} y={40} rot={-10} /><Label x={24} y={34} t={['2ND CH FROM HOOK', '2 LOOPS ON HOOK', 'PULL THROUGH BOTH'][hl] ?? 'SC'} /></g>); break;
    case 'hdc': body = (<g>{[60, 100, 140].map((x) => <Post key={x} x={x} base={180} h={36} />)}<Post x={190} base={180} h={64} on /><Loops n={3} x={250} y={70} on /><Hook x={252} y={40} rot={-10} /><Label x={24} y={34} t="YO FIRST · PULL THROUGH 3" /></g>); break;
    case 'dc': body = (<g>{[50, 90].map((x) => <Post key={x} x={x} base={190} h={36} />)}<Post x={140} base={190} h={64} /><Post x={190} base={190} h={96} on /><Loops n={hl === 0 ? 3 : 2} x={255} y={70} on /><Hook x={257} y={40} rot={-10} /><Label x={24} y={34} t={hl === 0 ? '3 LOOPS ON HOOK' : 'THROUGH 2, THEN 2'} /></g>); break;
    case 'turn': body = (<g><Post x={70} base={190} h={36} on={hl !== 1} /><Post x={130} base={190} h={64} /><Post x={190} base={190} h={96} /><Label x={52} y={210} t="SC" /><Label x={110} y={210} t="HDC" /><Label x={176} y={210} t="DC" />
      {[1, 2, 3].map((n) => <g key={n}>{Array.from({ length: n }, (_, i) => <Chain key={i} x={250} y={190 - (i + 1) * 22 - (n - 1) * 0} rot={90} on={hl === 1} />)}</g>)}<Label x={226} y={60} t="TURN CH" /><path d="M240 40 c30 -20 60 0 50 30" fill="none" {...S} /><path d="M286 64 l4 8 7 -6" fill="none" {...S} /></g>); break;
    case 'rows': body = (<g>{Array.from({ length: 4 }, (_, r) => Array.from({ length: 8 }, (_, c) => <Post key={`${r}-${c}`} x={50 + c * 30} base={200 - r * 40} h={34} w={24} on={hl === 1 ? c === 0 || c === 7 : hl === 2 ? r === 3 : r === 0} />))}
      {hl === 2 && <g><rect x="282" y="50" width="34" height="50" rx="10" fill={SUN} {...S} /><Label x={290} y={81} t="+1" /></g>}</g>); break;
    case 'ring': body = (<g><circle cx="150" cy="115" r="48" fill="none" stroke={PINK} strokeWidth={8} /><circle cx="150" cy="115" r="48" fill="none" {...S} strokeWidth={1.5} />{Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <Chain key={i} x={150 + Math.cos(a) * 62} y={115 + Math.sin(a) * 62} rot={(a * 180) / Math.PI + 90} on={i < 3} />; })}<path d="M150 167 C150 200 190 205 230 200" fill="none" {...S} strokeWidth={4} /><Label x={190} y={30} t="PULL TAIL TO CLOSE" /></g>); break;
    case 'granny': body = (<g transform="translate(160 115)">{[0, 1, 2, 3].map((q) => <g key={q} transform={`rotate(${q * 90})`}>{[-14, 0, 14].map((x) => <rect key={x} x={x - 5} y={-62} width="10" height="34" rx="5" fill={hl === 2 ? (q % 2 ? SKY : CORAL) : q === 0 && hl === 0 ? SUN : '#fff'} {...S} strokeWidth={2.4} transform="rotate(45)" />)}</g>)}
      <circle r="14" fill="none" stroke={PINK} strokeWidth={6} />{hl >= 1 && <circle cx="0" cy="-48" r="8" fill={SUN} {...S} />}</g>); break;
    case 'fasten': body = (<g>{Array.from({ length: 6 }, (_, i) => <Post key={i} x={50 + i * 30} base={200} h={36} w={24} />)}<Loops n={1} x={240} y={110} on /><path d="M240 116 C260 150 230 170 280 200" fill="none" stroke={CORAL} strokeWidth={6} strokeLinecap="round" /><path d="M200 60 l20 20 m0 -20 l-20 20" {...S} /><Label x={150} y={50} t="CUT 15 CM" /></g>); break;
    case 'weave': body = (<g>{Array.from({ length: 3 }, (_, r) => Array.from({ length: 7 }, (_, c) => <Post key={`${r}${c}`} x={50 + c * 32} base={200 - r * 40} h={34} w={26} />))}<path d="M40 165 C80 150 120 175 160 158 S230 150 290 120" fill="none" stroke={CORAL} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" /><path d="M280 110 l26 -22" {...S} strokeWidth={5} /><circle cx="300" cy="93" r="4" fill="#fff" {...S} /></g>); break;
    case 'coaster': default: body = (<g><rect x="90" y="40" width="140" height="140" rx="22" fill={SUN} {...S} />{Array.from({ length: 6 }, (_, r) => <path key={r} d={`M100 ${58 + r * 22} q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0`} fill="none" {...S} strokeWidth={2} />)}<g transform="translate(240 50) rotate(14)"><rect width="64" height="30" rx="15" fill={PINK} {...S} /><Label x={10} y={20} t="DONE!" /></g><circle cx="160" cy="110" r="0" /></g>);
  }
  return (
    <svg viewBox="0 0 320 220" className="stepart" role="img" aria-label={`Diagram: ${art}`} style={{ background: color }}>
      <circle cx="290" cy="26" r="40" fill="#fff" opacity=".35" />
      {body}
    </svg>
  );
}
