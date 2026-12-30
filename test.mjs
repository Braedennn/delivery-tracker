// node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('index.html', import.meta.url), 'utf8').match(/\/\/ #region logic([\s\S]*?)\/\/ #endregion/)[1].replace(/^.*\n/, '');
const { problem, tally, filterEntries, merge } = new Function(src + ';return {problem,tally,filterEntries,merge}')();

const ld = (id, date, hospital, role, type, boys, girls) => ({ id, date, hospital, unit: 'ld', role, type, boys, girls });
const list = [
  ld('1', '2026-01-02', 'A', 'labor', 'vaginal', 1, 0),
  ld('2', '2026-02-02', 'B', 'baby', 'csection', 1, 1), // twins: one delivery, two babies
  ld('3', '2025-12-31', 'A', 'labor', 'csection', 0, 1),
  { id: '4', date: '2026-03-01', hospital: 'A', unit: 'pp', boys: 3, girls: 2 },
  { id: '5', date: '2026-03-02', hospital: 'B', unit: 'nursery', boys: 0, girls: 4 },
];
list.forEach(e => assert.equal(problem(e), ''));
assert.deepEqual(tally(filterEntries(list, '2026', '')), {
  deliveries: 2, multiples: 1, vaginal: 1, csection: 1, labor: 1, baby: 1,
  ld: { boys: 2, girls: 1 }, pp: { boys: 3, girls: 2 }, nursery: { boys: 0, girls: 4 } });
assert.equal(tally(filterEntries(list, '', 'A')).deliveries, 2);
for (const bad of [{ boys: 0 }, { type: undefined }, { role: 'x' }, { hospital: ' ' }, { date: '2026-13-01' }, { boys: -1 }, { boys: '1' }])
  assert.notEqual(problem({ ...list[0], ...bad }), '', JSON.stringify(bad));
assert.equal(merge(list, list).length, 5);
assert.equal(merge(list.slice(0, 2), [...list, null, { id: '9' }]).length, 5);
assert.deepEqual(merge([], { not: 'a list' }), []);
console.log('ok');
