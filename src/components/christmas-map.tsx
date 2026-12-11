import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { Building2, Compass, ChartNoAxesCombined, Gift, Network, Flag, Plus, Minus, Maximize, MousePointer2, Snowflake, Star, ChevronRight, X, Palette, Trash2, ArrowLeftRight } from 'lucide-react';
import type { Actions, Sel } from './mindmap-store';
import type { IconKey, MapData } from './mindmap-data';

const icons: Record<IconKey, typeof Gift> = { building: Building2, compass: Compass, chart: ChartNoAxesCombined, gift: Gift, network: Network, flag: Flag };

// Layout constants (world units). Leaves are stacked per side so any number of ideas fits without overlap.
const PITCH = 92, LEAF_H = 64, GROUP_GAP = 36, TOP = 110, MIN_H = 900;
const WORLD_W = 1400, CENTER_X = 550, CENTER_W = 300;
const LEFT_LEAF_X = 20, LEFT_BRANCH_X = 310, RIGHT_BRANCH_X = 875, RIGHT_LEAF_X = 1140, BRANCH_W = 215, BRANCH_H = 66, LEAF_W = 250;

function computeLayout(data: MapData) {
  const pos: Record<string, { y: number; itemTop: number }> = {};
  let bottom = 0;
  for (const side of ['left', 'right'] as const) {
    let cur = TOP;
    for (const b of data.branches.filter(x => x.side === side)) {
      const n = Math.max(b.items.length, 1);
      const groupH = n * PITCH - (PITCH - LEAF_H);
      pos[b.id] = { itemTop: cur, y: cur + groupH / 2 - BRANCH_H / 2 };
      cur += n * PITCH + GROUP_GAP - (PITCH - LEAF_H);
    }
    bottom = Math.max(bottom, cur);
  }
  return { pos, height: Math.max(MIN_H, bottom + 120) };
}

function Editable({ value, edit, onChange, className = '', placeholder = 'Type here…', multiline = false, onFocus }: { value: string; edit: boolean; onChange: (v: string) => void; className?: string; placeholder?: string; multiline?: boolean; onFocus?: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => { const el = ref.current; if (el) { el.style.height = '0px'; el.style.height = `${el.scrollHeight}px`; } }, [value, edit]);
  if (!edit) return <span className={className}>{value}</span>;
  return <textarea ref={ref} rows={1} className={`editable no-pan ${className}`} value={value} placeholder={placeholder} spellCheck={false} onFocus={onFocus}
    onChange={e => onChange(e.target.value)} onClick={e => e.stopPropagation()} onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter' && !multiline) { e.preventDefault(); e.currentTarget.blur(); } }} />;
}

type Props = { data: MapData; actions: Actions; edit: boolean; expanded: boolean; sel: Sel | null; onSelect: (s: Sel) => void };

export default function ChristmasMap({ data, actions, edit, expanded, sel, onSelect }: Props) {
  const [scale, setScale] = useState(78);
  const [fitScale, setFitScale] = useState(0.78);
  const shell = useRef<HTMLDivElement>(null);
  const { pos, height } = useMemo(() => computeLayout(data), [data]);
  const cy = height / 2;
  useEffect(() => {
    const el = shell.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setFitScale(Math.min(0.78, el.clientWidth / 1460, (el.clientHeight - 20) / height)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [height]);
  const isSel = (s: Sel) => !!sel && JSON.stringify(sel) === JSON.stringify(s);
  const key = (e: React.KeyboardEvent, fn: () => void) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fn(); } };

  return <div ref={shell} style={{ width: '100%', height: '100%' }}><TransformWrapper key={`${fitScale.toFixed(2)}-${Math.round(height)}`} initialScale={fitScale} minScale={0.15} maxScale={2} centerOnInit wheel={{ step: 0.06 }} doubleClick={{ disabled: true }} panning={{ excluded: ['button', 'input', 'textarea', 'no-pan'] }} onInit={() => setScale(Math.round(fitScale * 100))} onTransform={(_, state) => setScale(Math.round(state.scale * 100))}>
    {({ zoomIn, zoomOut, centerView }) => <>
      <TransformComponent wrapperClass="map-viewport" contentClass="map-transform">
        <div className={`map-world ${edit ? 'is-editing' : ''}`} data-testid="mindmap" style={{ width: WORLD_W, height }}>
          <svg className="connections" width={WORLD_W} height={height} aria-hidden="true">
            {data.branches.map(b => {
              const p = pos[b.id] ?? { y: 0, itemTop: 0 }; const left = b.side === 'left';
              const bx = left ? LEFT_BRANCH_X : RIGHT_BRANCH_X; const start = left ? CENTER_X + 12 : CENTER_X + CENTER_W - 12; const end = left ? bx + BRANCH_W : bx; const by = p.y + BRANCH_H / 2;
              return <g key={b.id} className={`line-${b.color}`}><path className="trunk" d={`M ${start} ${cy} C ${left ? 535 : 865} ${cy}, ${left ? 575 : 825} ${by}, ${end} ${by}`} />
                {expanded && b.items.map((_, i) => { const ly = p.itemTop + i * PITCH + LEAF_H / 2; return <path key={i} className="twig" d={`M ${left ? bx : bx + BRANCH_W} ${by} C ${left ? bx - 30 : bx + BRANCH_W + 30} ${by}, ${left ? 290 : 1120} ${ly}, ${left ? LEFT_LEAF_X + LEAF_W : RIGHT_LEAF_X} ${ly}`} />; })}
              </g>;
            })}
          </svg>
          <div role="button" tabIndex={0} className={`center-node ${isSel({ kind: 'center' }) ? 'selected' : ''}`} style={{ left: CENTER_X, top: cy - 64, width: CENTER_W }} onClick={() => onSelect({ kind: 'center' })} onKeyDown={e => key(e, () => onSelect({ kind: 'center' }))}>
            <span className="center-star"><Star size={20} fill="currentColor" /></span>
            <Editable value={data.centerKicker} edit={edit} onChange={v => actions.setCenter('centerKicker', v)} className="center-kicker" />
            <Editable value={data.centerTitle} edit={edit} onChange={v => actions.setCenter('centerTitle', v)} className="center-title" onFocus={() => onSelect({ kind: 'center' })} />
            <span className="center-bottom">{data.tag || 'EROC'} <span>✦</span> {data.origin === 'ai' ? 'Explore the ideas' : 'Explore the business'}</span><span className="node-snow" aria-hidden="true">❄</span>
          </div>
          {data.branches.map(b => { const Icon = icons[b.icon] ?? Gift; const p = pos[b.id] ?? { y: 0, itemTop: 0 }; const left = b.side === 'left';
            const bs: Sel = { kind: 'branch', bid: b.id };
            return <div key={b.id}>
              <div role="button" tabIndex={0} className={`branch-node node-${b.color} ${isSel(bs) ? 'selected' : ''}`} style={{ left: left ? LEFT_BRANCH_X : RIGHT_BRANCH_X, top: p.y }} onClick={() => onSelect(bs)} onKeyDown={e => key(e, () => onSelect(bs))}>
                <Icon size={22} /><span className="branch-text"><Editable value={b.title} edit={edit} onChange={v => actions.setBranchTitle(b.id, v)} className="branch-title" onFocus={() => onSelect(bs)} /></span><span className="branch-count">{b.items.length}</span>
                {edit && <div className="node-tools no-pan">
                  <button type="button" title="Add an idea" onClick={e => { e.stopPropagation(); actions.addItem(b.id); }}><Plus size={14} /> Idea</button>
                  <button type="button" title="Change colour" onClick={e => { e.stopPropagation(); actions.cycleColor(b.id); }}><Palette size={14} /></button>
                  <button type="button" title="Move to the other side" onClick={e => { e.stopPropagation(); actions.moveBranchSide(b.id); }}><ArrowLeftRight size={14} /></button>
                  <button type="button" className="danger" title="Delete branch" onClick={e => { e.stopPropagation(); actions.removeBranch(b.id); }}><Trash2 size={14} /></button>
                </div>}
              </div>
              {expanded && b.items.map((item, i) => { const ls: Sel = { kind: 'leaf', bid: b.id, iid: item.id };
                return <div role="button" tabIndex={0} key={item.id} className={`leaf-node node-${b.color} ${isSel(ls) ? 'selected' : ''}`} style={{ left: left ? LEFT_LEAF_X : RIGHT_LEAF_X, top: p.itemTop + i * PITCH }} onClick={() => onSelect(ls)} onKeyDown={e => key(e, () => onSelect(ls))}>
                  <span className="leaf-dot" /><Editable value={item.title} edit={edit} onChange={v => actions.setItem(b.id, item.id, { title: v })} className="leaf-title" onFocus={() => onSelect(ls)} />
                  {edit ? <button type="button" className="leaf-delete no-pan" title="Delete idea" onClick={e => { e.stopPropagation(); actions.removeItem(b.id, item.id); }}><X size={13} /></button> : <ChevronRight size={14} />}
                </div>; })}
            </div>; })}
          <div className="map-greeting" style={{ top: height - 105 }} aria-hidden="true"><Star size={14} /> A little wonder. A lot of ideas. <Star size={14} /></div>
          <div className="tiny-tree tree-one" style={{ top: height - 192 }} aria-hidden="true">♧</div><Snowflake className="map-flake flake-one" size={32} aria-hidden="true" /><Snowflake className="map-flake flake-two" style={{ top: height - 205 }} size={22} aria-hidden="true" />
        </div>
      </TransformComponent>
      <div className="canvas-hint"><MousePointer2 size={14} /><span>{edit ? 'Click any text to edit it' : 'Drag to move'} <i>·</i> Scroll to zoom</span></div>
      <div className="zoom-controls"><button aria-label="Zoom out" onClick={() => zoomOut()}><Minus size={17} /></button><span data-testid="zoom-value">{scale}%</span><button aria-label="Zoom in" onClick={() => zoomIn()}><Plus size={17} /></button><span className="control-divider" /><button aria-label="Center mindmap" onClick={() => centerView(fitScale)}><Maximize size={16} /></button></div>
    </>}
  </TransformWrapper></div>;
}
