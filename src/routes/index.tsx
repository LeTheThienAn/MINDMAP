import { ClientOnly, createFileRoute } from '@tanstack/react-router';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Snowflake, ChevronRight, BookOpen, PanelLeft, Expand, Minimize, GitBranch, Check, X, Sparkles, TreePine, CircleHelp, ArrowUpRight, Pencil, Undo2, Redo2, Plus, RotateCcw, Download, Upload, Gift } from 'lucide-react';
import { defaultLegend, type MindmapDetail, type MapData } from '../components/mindmap-data';
import AiPanel from '../components/ai-panel';
import { useMindmap, type Sel } from '../components/mindmap-store';
import { Lights, Santa, SnowCanvas, useChristmasCountdown } from '../components/xmas-effects';
const ChristmasMap = lazy(() => import('../components/christmas-map'));
export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Noelmap · EROC Business & E-CRM' }, { name: 'description', content: 'Explore EROC’s business overview in a Christmas-inspired mindmap.' }, { property: 'og:title', content: 'Noelmap · EROC Business & E-CRM' }, { property: 'og:description', content: 'A little Christmas, a lot of ideas. An interactive mindmap based on your EROC document.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Index,
});
function Index() {
  const [expanded, setExpanded] = useState(true);
  const [snow, setSnow] = useState(true);
  const [outline, setOutline] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [theme, setTheme] = useState('christmas');
  const [sel, setSel] = useState<Sel | null>(null);
  const [edit, setEdit] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const { data, actions, undo, redo, canUndo, canRedo } = useMindmap();
  const fileInput = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const countdown = useChristmasCountdown();
  const [santa, setSanta] = useState<{ id: number; dist: number } | null>(null);
  const sendSanta = () => setSanta(cur => cur ?? { id: Date.now(), dist: (canvasRef.current?.clientWidth ?? 1400) + 620 });
  useEffect(() => {
    if (!snow) return;
    const first = setTimeout(sendSanta, 4500); const every = setInterval(sendSanta, 40000);
    return () => { clearTimeout(first); clearInterval(every); };
  }, [snow]);
  const editing = edit && !presenting;
  const branches = data.branches;
  const itemCount = branches.reduce((n, b) => n + b.items.length, 0);
  const legend = data.legend ?? defaultLegend;
  const isAi = data.origin === 'ai';
  const onGenerated = (d: MapData) => { actions.importData(d); setSel(null); setHelp(null); setExpanded(true); };

  // Resolve the selection against live data so edits show up in the panel immediately.
  let detail: (MindmapDetail & { sel: Sel; editable: 'leaf' | 'branch' | 'center' }) | null = null;
  if (sel?.kind === 'center') detail = { sel, editable: 'center', title: data.centerTitle, color: 'red', detail: data.centerDetail };
  else if (sel?.kind === 'branch') { const b = branches.find(x => x.id === sel.bid); if (b) detail = { sel, editable: 'branch', title: b.title, color: b.color, detail: b.items.map(item => `${item.title}: ${item.detail}`).join('\n\n') }; }
  else if (sel?.kind === 'leaf') { const b = branches.find(x => x.id === sel.bid); const it = b?.items.find(x => x.id === sel.iid); if (b && it) detail = { sel, editable: 'leaf', title: it.title, color: b.color, detail: it.detail }; }
  const showInfo = (title: string, text: string) => { setSel(null); setHelp({ title, detail: text, color: 'green' }); };
  const [help, setHelp] = useState<MindmapDetail | null>(null);
  const panel = detail ?? (help && { ...help, sel: null as Sel | null, editable: null as null });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || !editing) return;
      const t = e.target as HTMLElement; if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT')) return;
      if (e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if (e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing, undo, redo]);
  useEffect(() => { if (!confirmReset) return; const t = setTimeout(() => setConfirmReset(false), 3500); return () => clearTimeout(t); }, [confirmReset]);

  const exportJson = () => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'noelmap-mindmap.json'; a.click(); URL.revokeObjectURL(url); };
  const importJson = async (file?: File) => { if (!file) return; try { if (!actions.importData(JSON.parse(await file.text()))) showInfo('Import failed', 'That file is not a Noelmap mindmap export.'); else setSel(null); } catch { showInfo('Import failed', 'That file could not be read as JSON.'); } if (fileInput.current) fileInput.current.value = ''; };
  return <div className={`app theme-${theme} ${presenting ? 'presenting' : ''}`}>
    <header className="site-header"><a href={import.meta.env.BASE_URL} className="brand"><span className="brand-icon"><Snowflake size={24} /></span><span>noel<span className="brand-red">map</span><span className="brand-dot">✦</span></span></a><div className="breadcrumb"><span>Learning space</span><ChevronRight size={13} /><strong>Your mindmap</strong></div><span className="holiday-pill"><span /> {countdown ?? 'A season of ideas'}</span><span className="avatar">DL</span></header>
    <main>
      <section className="page-heading"><div><div className="eyebrow"><span /> LEARN, CONNECT & CELEBRATE</div><h1>A little Christmas.<br className="mobile-break" /> A lot of ideas<span>.</span></h1><p>Connect knowledge, discover new perspectives — in your own way.</p></div><div className="heading-decoration" aria-hidden="true"><Snowflake size={62} /><span>merry & bright</span><Sparkles size={19} /></div></section>
      <section className="workspace" aria-label="Mindmap workspace">
        <div className="workspace-toolbar"><div className="document-title"><span className="document-icon"><BookOpen size={19} /></span><div><h2>{data.centerTitle}</h2><p>{data.centerKicker} <span>·</span> {data.tag || 'EROC'} <span>·</span> <span className="source-status"><Check size={11} /> {isAi ? 'Made by AI from your text' : 'From your document'}</span></p></div></div><div className="toolbar-actions">{editing && <><button className="toolbar-button" onClick={undo} disabled={!canUndo} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 size={16} /></button><button className="toolbar-button" onClick={redo} disabled={!canRedo} aria-label="Redo" title="Redo (Ctrl+Y)"><Redo2 size={16} /></button><span className="toolbar-divider" /></>}<button className="toolbar-button ai-button" onClick={() => setAiOpen(true)} title="Paste content and let AI build a new mindmap"><Sparkles size={16} /><span>AI mindmap</span></button><button className={`toolbar-button edit-toggle ${editing ? 'active' : ''}`} onClick={() => { setEdit(!edit); if (presenting) setPresenting(false); }} aria-pressed={editing}><Pencil size={16} /><span>{editing ? 'Done editing' : 'Edit'}</span></button><button className={`toolbar-button ${outline ? 'active' : ''}`} onClick={() => setOutline(!outline)} aria-pressed={outline}><PanelLeft size={16} /><span>Outline</span></button><button className="toolbar-button" onClick={() => setExpanded(!expanded)}><GitBranch size={16} /><span>{expanded ? 'Collapse' : 'Expand'}</span></button><span className="toolbar-divider" /><button className="present-button" onClick={() => setPresenting(!presenting)}>{presenting ? <Minimize size={15} /> : <Expand size={15} />}<span>{presenting ? 'Exit presentation' : 'Present'}</span></button></div></div>
        <div className="canvas" data-testid="canvas" ref={canvasRef}>
          <Lights /><SnowCanvas on={snow} />{santa && <Santa key={santa.id} flyDistance={santa.dist} onDone={() => setSanta(null)} />}
          <div className="canvas-topline"><span className="map-label"><span /> OVERVIEW MINDMAP</span><div className="theme-switcher"><span>Mood</span><button aria-label="Christmas theme" aria-pressed={theme === 'christmas'} className="swatch christmas" onClick={() => setTheme('christmas')}>{theme === 'christmas' && <Check size={11} />}</button><button aria-label="Pine forest theme" aria-pressed={theme === 'pine'} className="swatch pine" onClick={() => setTheme('pine')}>{theme === 'pine' && <Check size={11} />}</button><button aria-label="Winter snow theme" aria-pressed={theme === 'snow'} className="swatch winter" onClick={() => setTheme('snow')}>{theme === 'snow' && <Check size={11} />}</button><span className="theme-separator" /><button className={`snow-button ${snow ? 'active' : ''}`} aria-label="Snow and Santa" title="Snow and Santa" aria-pressed={snow} onClick={() => setSnow(!snow)}><Snowflake size={17} /></button><button className="snow-button santa-button" aria-label="Send Santa flying" title="Send Santa flying by" onClick={sendSanta}><Gift size={17} /></button></div></div>
          <ClientOnly fallback={<div className="map-loading">Unwrapping ideas…</div>}><Suspense fallback={<div className="map-loading">Unwrapping ideas…</div>}><ChristmasMap data={data} actions={actions} edit={editing} expanded={expanded} sel={sel} onSelect={s => { setHelp(null); setSel(s); }} /></Suspense></ClientOnly>
          {editing && <div className="edit-bar" role="toolbar" aria-label="Editing tools"><span className="edit-bar-label"><Pencil size={13} /> Editing</span><button onClick={() => actions.addBranch('left')}><Plus size={14} /> Branch left</button><button onClick={() => actions.addBranch('right')}><Plus size={14} /> Branch right</button><span className="edit-bar-sep" /><button onClick={exportJson}><Download size={14} /> Export</button><button onClick={() => fileInput.current?.click()}><Upload size={14} /> Import</button><button className={confirmReset ? 'danger armed' : 'danger'} onClick={() => { if (confirmReset) { actions.reset(); setSel(null); setConfirmReset(false); } else setConfirmReset(true); }}><RotateCcw size={14} /> {confirmReset ? 'Click again to reset' : 'Reset'}</button><input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={e => importJson(e.target.files?.[0])} /></div>}
          <div className="forest" aria-hidden="true">{[58, 88, 48, 112, 73, 52, 100, 66].map((size, i) => <TreePine key={i} size={size} strokeWidth={0.65} />)}</div>
          {outline && <aside className="outline-panel"><div className="panel-title"><h3>{data.centerKicker} outline</h3><button aria-label="Close outline" onClick={() => setOutline(false)}><X size={17} /></button></div><p>{branches.length} knowledge branches · {itemCount} key ideas</p>{branches.map((b, i) => <button key={b.id} onClick={() => { setHelp(null); setSel({ kind: 'branch', bid: b.id }); }}><span>{String(i + 1).padStart(2, '0')}</span>{b.title}<ChevronRight size={14} /></button>)}<div className="outline-note"><BookOpen size={16} />{isAi ? 'Summarized by AI from the text you pasted.' : 'Summarized from the Business & E-CRM Overview document you provided.'}</div></aside>}
          {panel && <aside className={`detail-panel node-${panel.color}`} aria-label="Content details"><div className="panel-title"><span className="eyebrow">{panel.editable && editing ? 'EDIT THE IDEA' : 'EXPLORE THE IDEA'}</span><button aria-label="Close details" onClick={() => { setSel(null); setHelp(null); }}><X size={19} /></button></div>
            {panel.editable && editing ? <>
              <input className="panel-input panel-input-title no-pan" value={panel.title} onChange={e => { const v = e.target.value; if (panel.sel?.kind === 'center') actions.setCenter('centerTitle', v); else if (panel.sel?.kind === 'branch') actions.setBranchTitle(panel.sel.bid, v); else if (panel.sel?.kind === 'leaf') actions.setItem(panel.sel.bid, panel.sel.iid, { title: v }); }} aria-label="Title" />
              {panel.editable === 'branch' ? <div className="detail-text muted">{panel.detail || 'This branch has no ideas yet. Use “+ Idea” on the node.'}<p className="panel-hint">The branch summary is built from its ideas. Edit the ideas to change it.</p></div>
                : <textarea className="panel-input panel-input-text no-pan" rows={10} value={panel.detail} placeholder="Write the details for this idea…" onChange={e => { const v = e.target.value; if (panel.sel?.kind === 'center') actions.setCenter('centerDetail', v); else if (panel.sel?.kind === 'leaf') actions.setItem(panel.sel.bid, panel.sel.iid, { detail: v }); }} aria-label="Details" />}
            </> : <>
              <h3>{panel.title}</h3><div className="detail-text">{panel.detail || 'No details yet. Turn on Edit to write some.'}</div>
              {panel.editable && <button className="panel-edit" onClick={() => setEdit(true)}><Pencil size={14} /> Edit this</button>}
            </>}
            <div className="detail-source"><BookOpen size={14} /> {panel.editable ? (isAi ? 'Source: your pasted text, summarized by AI (editable)' : 'Source: your uploaded Chapter 1 document (editable)') : 'Noelmap'}</div></aside>}
        </div>
        <div className="workspace-footer"><div className="legend"><span><i className="legend-red" /> {legend.red}</span><span><i className="legend-green" /> {legend.green}</span><span><i className="legend-gold" /> {legend.gold}</span></div><span className="node-total"><GitBranch size={13} /> {expanded ? itemCount + branches.length + 1 : branches.length + 1} nodes <span>·</span> {branches.length} branches</span></div>
      </section>
      <footer className="page-footer"><span><Sparkles size={14} /> Every idea is a gift. Unwrap it.</span><button onClick={() => showInfo('How to explore the mindmap', 'Press AI mindmap, paste any text and the AI builds a new map for you (needs your own API key, saved only in this browser). Press Edit to change the map: click any text to rewrite it, use + Idea / + Branch to add nodes, the palette to change a branch colour and the bin to delete. Changes save in this browser automatically, and Export gives you a JSON backup. Drag the background to move the mindmap. Scroll or pinch with two fingers to zoom in and out. Select a branch or key idea to read more. Use the center button beside the zoom controls to restore the initial view. Outline gives quick access to every branch; Collapse helps you focus on the big picture.')}><CircleHelp size={14} /> How to use <ArrowUpRight size={13} /></button></footer>
    </main>
    <AiPanel open={aiOpen} onClose={() => setAiOpen(false)} onGenerated={onGenerated} />
  </div>;
}
