import { useEffect, useRef, useState, type CSSProperties } from 'react';

/* ---------- Falling snow (canvas, pointer-transparent) ---------- */
type Flake = { x: number; y: number; r: number; v: number; phase: number; freq: number; spin: number; rot: number };

export function SnowCanvas({ on }: { on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; const host = canvas?.parentElement;
    if (!canvas || !host || !on) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, last = performance.now(), wind = 0;
    let flakes: Flake[] = [];
    const make = (anywhere: boolean): Flake => {
      const big = Math.random() < 0.16; const r = big ? 4.5 + Math.random() * 3.5 : 1.3 + Math.random() * 2.6;
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -12, r, v: 0.35 + r * 0.17, phase: Math.random() * 6.28, freq: 0.0006 + Math.random() * 0.0012, spin: (Math.random() - 0.5) * 0.02, rot: Math.random() * 6.28 };
    };
    const resize = () => {
      const rect = host.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(170, Math.max(55, (w * h) / 8500)));
      flakes = Array.from({ length: n }, () => make(true));
    };
    const draw = (f: Flake) => {
      ctx.save(); ctx.translate(f.x, f.y);
      if (f.r > 4.4) { // crisp six-arm crystal for the big ones
        ctx.rotate(f.rot); ctx.strokeStyle = 'rgba(110,145,180,.85)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, f.r * 1.5); ctx.moveTo(0, f.r * 0.9); ctx.lineTo(f.r * 0.45, f.r * 1.3); ctx.moveTo(0, f.r * 0.9); ctx.lineTo(-f.r * 0.45, f.r * 1.3); ctx.stroke(); }
      } else {
        ctx.beginPath(); ctx.arc(0, 0, f.r, 0, 6.283); ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.fill(); ctx.strokeStyle = 'rgba(120,155,190,.55)'; ctx.lineWidth = 0.9; ctx.stroke();
      }
      ctx.restore();
    };
    const frame = (now: number) => {
      const dt = Math.min(48, now - last) / 16.67; last = now;
      wind = Math.sin(now * 0.00018) * 0.55;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v * dt; f.x += (Math.sin(now * f.freq + f.phase) * 0.45 + wind) * dt; f.rot += f.spin * dt;
        if (f.y > h + 14 || f.x > w + 20 || f.x < -20) Object.assign(f, make(false), f.x > w + 20 ? { x: -10 } : f.x < -20 ? { x: w + 10 } : {});
        draw(f);
      }
      raf = requestAnimationFrame(frame);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(host);
    if (reduce) { flakes.forEach(draw); } else raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); ctx.clearRect(0, 0, w, h); };
  }, [on]);
  return <canvas ref={ref} className="snow-canvas" aria-hidden="true" style={{ display: on ? 'block' : 'none' }} />;
}

/* ---------- Twinkling garland ---------- */
const BULBS = ['#d64545', '#e8b040', '#3f9b6a', '#4a8fd4', '#e07aa8'];
const SCALLOP = 120;
export function Lights() {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(14);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setCount(Math.ceil(el.clientWidth / SCALLOP) + 1)); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const bulbs = Array.from({ length: count }, (_, s) => [0.2, 0.5, 0.8].map((t, k) => ({ x: s * SCALLOP + SCALLOP * t, y: 2 + 56 * t * (1 - t), i: s * 3 + k }))).flat();
  return <div ref={ref} className="lights" aria-hidden="true">
    <svg className="lights-wire" width="100%" height="34"><defs><pattern id="scallop" width={SCALLOP} height="34" patternUnits="userSpaceOnUse"><path d="M0 2 Q60 30 120 2" fill="none" stroke="oklch(0.45 0.03 80 / .55)" strokeWidth="1.5" /></pattern></defs><rect width="100%" height="34" fill="url(#scallop)" /></svg>
    {bulbs.map(b => <i key={b.i} style={{ left: b.x, top: b.y, '--c': BULBS[b.i % BULBS.length], animationDelay: `${(b.i % 7) * -0.35}s` } as CSSProperties} />)}
  </div>;
}

/* ---------- Santa + reindeer fly-by ---------- */
function Reindeer({ x, nose }: { x: number; nose?: boolean }) {
  const leg = (cx: number, ex: number, ey: number, cls: string) => <path className={`leg ${cls}`} style={{ transformOrigin: `${cx}px 70px` }} d={`M${cx} 70 L${ex} ${ey}`} stroke="#7a4e32" strokeWidth="4" strokeLinecap="round" />;
  return <g transform={`translate(${x},12)`}>
    {leg(40, 48, 94, 'a')}{leg(34, 26, 92, 'b')}{leg(20, 8, 94, 'a')}{leg(26, 30, 92, 'b')}
    <ellipse cx="30" cy="62" rx="25" ry="12" fill="#8a5a3c" /><ellipse cx="30" cy="68" rx="18" ry="6" fill="#c49a72" opacity=".55" />
    <path d="M46 58 L55 34 L67 39 L56 66 Z" fill="#8a5a3c" />
    <ellipse cx="67" cy="35" rx="10" ry="7.5" fill="#8a5a3c" /><ellipse cx="76" cy="39" rx="6.5" ry="4.5" fill="#a46f4c" />
    <circle cx="81" cy="39" r="3" fill={nose ? '#e63946' : '#3b2a20'} className={nose ? 'nose' : ''} />
    <circle cx="69" cy="32" r="1.5" fill="#2b1d15" />
    <path d="M62 29 L58 14 M58 14 L52 10 M59.5 20 L66 12 M68 28 L68 13 M68 13 L62 9 M68.5 19 L74 11" stroke="#6a4129" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <circle cx="5" cy="58" r="4" fill="#f7efe4" />
    <path d="M50 52 Q58 50 62 42" stroke="#e8b040" strokeWidth="2.4" fill="none" /><circle cx="60" cy="52" r="2.2" fill="#e8b040" />
  </g>;
}
export function Santa({ flyDistance, onDone }: { flyDistance: number; onDone: () => void }) {
  return <div className="santa-lane" style={{ '--fly': `${flyDistance}px` } as CSSProperties} onAnimationEnd={e => { if (e.target === e.currentTarget) onDone(); }} aria-hidden="true">
    <div className="santa-bob">
      <span className="santa-bubble">Ho ho ho!</span>
      <div className="santa-trail">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ animationDelay: `${i * -0.22}s`, top: `${22 + ((i * 37) % 60)}%` }}>{i % 3 === 0 ? '✦' : '✧'}</i>)}</div>
      <svg viewBox="0 0 540 130" width="460" height="111">
        <path d="M120 78 L346 76 M120 82 L346 80" stroke="#e8b040" strokeWidth="1.4" fill="none" opacity=".9" />
        <Reindeer x={170} /><Reindeer x={262} /><Reindeer x={354} nose />
        <g transform="translate(0,28)">
          <path d="M0 84 Q0 92 14 92 L132 92 Q160 92 150 70" stroke="#e8b040" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M40 72 L40 92 M108 72 L108 92" stroke="#e8b040" strokeWidth="3.5" />
          <path d="M8 34 Q8 66 40 72 L120 72 Q144 72 146 44 L146 30 Q124 48 100 48 L40 48 Q22 48 8 34 Z" fill="#b8323a" /><path d="M14 40 Q26 52 42 52 L100 52 Q124 52 142 38" stroke="#e8b040" strokeWidth="2.6" fill="none" />
          <ellipse cx="34" cy="34" rx="22" ry="19" fill="#d9a86c" /><rect x="22" y="2" width="15" height="15" rx="2" fill="#2f7d4f" /><path d="M29.5 2 V17 M22 9.5 H37" stroke="#e8b040" strokeWidth="2" /><rect x="40" y="6" width="13" height="13" rx="2" fill="#e8b040" /><path d="M46.5 6 V19" stroke="#b8323a" strokeWidth="2" />
          <rect x="72" y="6" width="34" height="42" rx="13" fill="#d63f45" /><rect x="72" y="26" width="34" height="5" fill="#2b1d15" opacity=".8" />
          <circle cx="89" cy="0" r="12" fill="#f8d9b8" /><circle cx="92" cy="-2" r="1.5" fill="#2b1d15" /><circle cx="86" cy="4" r="3" fill="#f0a9a0" opacity=".7" />
          <path d="M77 2 Q89 34 101 2 Q89 14 77 2 Z" fill="#fff" />
          <path d="M77 -4 Q80 -28 104 -14 Q98 -8 101 -3 Z" fill="#d63f45" /><rect x="76" y="-6" width="27" height="6" rx="3" fill="#fff" /><circle cx="106" cy="-15" r="4.5" fill="#fff" />
          <path d="M100 16 L132 26 L150 24" stroke="#d63f45" strokeWidth="7" strokeLinecap="round" fill="none" /><circle cx="152" cy="24" r="4" fill="#fff" />
        </g>
      </svg>
    </div>
  </div>;
}

/* ---------- Days until Christmas ---------- */
export function useChristmasCountdown() {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const now = new Date(); const xmas = new Date(now.getFullYear(), 11, 25);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.round((xmas.getTime() - today.getTime()) / 86400000);
    if (days === 0) setLabel('Merry Christmas!');
    else if (days === 1) setLabel('1 day to Christmas');
    else if (days > 1) setLabel(`${days} days to Christmas`);
    else setLabel(null);
  }, []);
  return label;
}
