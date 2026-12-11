import { test, expect } from 'vitest';
import { toMapData } from '../components/ai-generate';
test('sanitize', () => {
  const d = toMapData({ title: 'Marketing', kicker: 'chương 2', legend: { red: 'A' }, branches: [
    { title: 'B1', color: 'purple', icon: 'x', items: [{ title: 'i1', detail: 'd' }, { title: 'i2' }] },
    { title: 'B2', items: [{ title: 'i3', detail: 'd' }] },
    { title: '', items: [] }, { title: 'B3', items: [{ title: 'i4', detail: 'd' }] } ] });
  expect(d.branches.length).toBe(3); expect(d.branches[0]!.color).toBe('red'); expect(d.centerKicker).toBe('CHƯƠNG 2');
  expect(d.branches.map(b => b.side)).toEqual(['left', 'right', 'right']);
  expect(() => toMapData({})).toThrow();
});
