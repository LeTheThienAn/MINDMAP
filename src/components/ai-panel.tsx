import { useEffect, useRef, useState } from 'react';
import { Sparkles, X, Loader2, KeyRound, ChevronDown } from 'lucide-react';
import { generateMindmap, loadSettings, saveSettings, PROVIDERS, type AiSettings, type Provider } from './ai-generate';
import type { MapData } from './mindmap-data';

type Props = { open: boolean; onClose: () => void; onGenerated: (d: MapData) => void };

export default function AiPanel({ open, onClose, onGenerated }: Props) {
  const [text, setText] = useState('');
  const [settings, setSettings] = useState<AiSettings>({ provider: 'gemini', apiKey: '', model: PROVIDERS.gemini.defaultModel });
  const [showSettings, setShowSettings] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const abort = useRef<AbortController | null>(null);

  // Load saved key/model on the client only (localStorage does not exist during prerender).
  useEffect(() => { const s = loadSettings(); setSettings(s); setShowSettings(!s.apiKey); }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const close = () => { abort.current?.abort(); setBusy(false); onClose(); };
  const update = (patch: Partial<AiSettings>) => { const next = { ...settings, ...patch }; setSettings(next); saveSettings(next); };
  const pickProvider = (p: Provider) => update({ provider: p, model: PROVIDERS[p].defaultModel });

  const run = async () => {
    setError(''); setBusy(true);
    const ctl = new AbortController(); abort.current = ctl;
    try {
      const data = await generateMindmap(text, settings, ctl.signal);
      onGenerated(data); setBusy(false); onClose();
    } catch (e) {
      if (ctl.signal.aborted) return;
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.'); setBusy(false);
    }
  };

  if (!open) return null;
  const p = PROVIDERS[settings.provider];
  return <div className="ai-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget && !busy) close(); }}>
    <div className="ai-dialog" role="dialog" aria-modal="true" aria-label="Create a mindmap with AI">
      <div className="ai-head"><h3><Sparkles size={19} /> Create a mindmap with AI</h3><button aria-label="Close" onClick={close}><X size={18} /></button></div>
      <p className="ai-lead">Paste your notes, report or any text. The AI reads it and builds a new mindmap in the same Christmas style. Your current map is kept in Undo (Edit → Undo).</p>
      <textarea className="ai-text" value={text} onChange={e => setText(e.target.value)} placeholder="Paste your content here… (Vietnamese or English — the mindmap uses the same language)" rows={9} disabled={busy} autoFocus />
      <div className="ai-count">{text.trim().length.toLocaleString()} characters</div>

      <button className="ai-settings-toggle" onClick={() => setShowSettings(!showSettings)} aria-expanded={showSettings}><KeyRound size={14} /> AI settings {settings.apiKey ? '· key saved' : '· key needed'}<ChevronDown size={14} className={showSettings ? 'open' : ''} /></button>
      {showSettings && <div className="ai-settings">
        <label>Provider<select value={settings.provider} onChange={e => pickProvider(e.target.value as Provider)} disabled={busy}>{(Object.keys(PROVIDERS) as Provider[]).map(k => <option key={k} value={k}>{PROVIDERS[k].label}</option>)}</select></label>
        <label>API key<input type="password" autoComplete="off" spellCheck={false} value={settings.apiKey} placeholder={p.keyHint} onChange={e => update({ apiKey: e.target.value })} disabled={busy} /></label>
        <label>Model<input type="text" spellCheck={false} value={settings.model} onChange={e => update({ model: e.target.value })} disabled={busy} /></label>
        <p className="ai-note">Get a key at <a href={p.keyUrl} target="_blank" rel="noreferrer">{p.keyUrl.replace('https://', '')}</a>. The key is stored only in this browser and sent only to {settings.provider === 'gemini' ? 'Google' : 'Anthropic'}. Do not use a key you cannot afford to lose on a shared computer. If the model name stops working, replace it with a current one.</p>
      </div>}

      {error && <div className="ai-error" role="alert">{error}</div>}
      <div className="ai-actions">
        <button className="ai-cancel" onClick={close}>Cancel</button>
        <button className="ai-generate" onClick={run} disabled={busy || text.trim().length < 40}>{busy ? <><Loader2 size={16} className="ai-spin" /> Building your mindmap…</> : <><Sparkles size={16} /> Generate mindmap</>}</button>
      </div>
    </div>
  </div>;
}
