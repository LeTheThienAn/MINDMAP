import { useCallback, useEffect, useRef, useState } from 'react';
import { defaultData, type Branch, type Color, type MapData } from './mindmap-data';

const STORAGE_KEY = 'noelmap-eroc-mindmap-v1';
export const COLORS: Color[] = ['red', 'green', 'gold'];
const uid = () => Math.random().toString(36).slice(2, 9);

function isValid(d: unknown): d is MapData {
  const x = d as MapData;
  return !!x && typeof x === 'object' && Array.isArray(x.branches) && x.branches.every(b => b && typeof b.title === 'string' && Array.isArray(b.items))
    && typeof x.centerTitle === 'string';
}

type History = { data: MapData; past: MapData[]; future: MapData[] };

export function useMindmap() {
  const [hist, setHist] = useState<History>({ data: defaultData, past: [], future: [] });
  const histRef = useRef(hist);
  const last = useRef<{ key: string; t: number }>({ key: '', t: 0 });
  // Saving happens at the moment of a user change, never from an effect, so loading can't overwrite stored data.
  const apply = useCallback((next: History, persist = true) => {
    histRef.current = next; setHist(next);
    if (!persist) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next.data)); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) { const parsed = JSON.parse(raw); if (isValid(parsed)) apply({ data: { ...defaultData, ...parsed }, past: [], future: [] }, false); }
    } catch { /* storage unavailable: start from the default map */ }
  }, [apply]);

  // Every change is one undo step; typing in the same field within 1s is merged into one step.
  const commit = useCallback((fn: (d: MapData) => MapData, key = '') => {
    const cur = histRef.current;
    const next = fn(cur.data);
    if (next === cur.data) return;
    const now = Date.now();
    const merge = key !== '' && last.current.key === key && now - last.current.t < 1000;
    last.current = { key, t: now };
    apply({ data: next, past: merge ? cur.past : [...cur.past.slice(-59), cur.data], future: [] });
  }, [apply]);

  const undo = useCallback(() => {
    const cur = histRef.current; const prev = cur.past[cur.past.length - 1];
    if (!prev) return;
    last.current = { key: '', t: 0 };
    apply({ data: prev, past: cur.past.slice(0, -1), future: [cur.data, ...cur.future] });
  }, [apply]);
  const redo = useCallback(() => {
    const cur = histRef.current; const [next, ...rest] = cur.future;
    if (!next) return;
    last.current = { key: '', t: 0 };
    apply({ data: next, past: [...cur.past, cur.data], future: rest });
  }, [apply]);

  const mapBranch = (id: string, fn: (b: Branch) => Branch) => (d: MapData): MapData => ({ ...d, branches: d.branches.map(b => (b.id === id ? fn(b) : b)) });

  const actions = {
    setCenter: (field: 'centerKicker' | 'centerTitle' | 'centerDetail', value: string) => commit(d => ({ ...d, [field]: value }), `c-${field}`),
    setBranchTitle: (id: string, title: string) => commit(mapBranch(id, b => ({ ...b, title })), `b-${id}`),
    setItem: (bid: string, iid: string, patch: Partial<{ title: string; detail: string }>) =>
      commit(mapBranch(bid, b => ({ ...b, items: b.items.map(it => (it.id === iid ? { ...it, ...patch } : it)) })), `i-${iid}-${Object.keys(patch).join()}`),
    addItem: (bid: string) => { const id = uid(); commit(mapBranch(bid, b => ({ ...b, items: [...b.items, { id, title: 'New idea', detail: '' }] }))); return id; },
    removeItem: (bid: string, iid: string) => commit(mapBranch(bid, b => ({ ...b, items: b.items.filter(it => it.id !== iid) }))),
    cycleColor: (bid: string) => commit(mapBranch(bid, b => ({ ...b, color: COLORS[(COLORS.indexOf(b.color) + 1) % COLORS.length] ?? 'red' }))),
    addBranch: (side: 'left' | 'right') => { const id = uid(); commit(d => ({ ...d, branches: [...d.branches, { id, title: 'New branch', en: '', color: COLORS[d.branches.length % 3] ?? 'red', side, icon: 'gift', items: [{ id: uid(), title: 'New idea', detail: '' }] }] })); return id; },
    removeBranch: (bid: string) => commit(d => ({ ...d, branches: d.branches.filter(b => b.id !== bid) })),
    moveBranchSide: (bid: string) => commit(mapBranch(bid, b => ({ ...b, side: b.side === 'left' ? 'right' : 'left' }))),
    reset: () => commit(() => defaultData),
    importData: (d: unknown) => { if (!isValid(d)) return false; commit(() => ({ ...defaultData, ...d })); return true; },
  };

  return { data: hist.data, actions, undo, redo, canUndo: hist.past.length > 0, canRedo: hist.future.length > 0 };
}

export type Sel = { kind: 'center' } | { kind: 'branch'; bid: string } | { kind: 'leaf'; bid: string; iid: string };
export type Actions = ReturnType<typeof useMindmap>['actions'];
