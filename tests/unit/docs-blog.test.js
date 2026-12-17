// Blog nézet adatai a front matterből: szerző, készítés ideje, többi metaadat
const test = require('node:test');
const assert = require('node:assert');
const docs = require('../../lib/docs');

const doc = (fm) => docs.makeDoc({ id: 'r', docsPath: '' }, 'doc.md', `---\n${fm}\n---\n\n# H1\n`);
const keys = (d) => d.meta.map(([k]) => k);

test('author, created and title are lifted out of the metadata', () => {
  const d = doc('title: T\nAuthor: Teszt Elek\ndate: 2024-01-02\nstatus: kész');
  assert.deepStrictEqual([d.author, d.created, keys(d)], ['Teszt Elek', '2024-01-02', ['status']]);
  assert.strictEqual(doc('authors: [A, B]').author, 'A, B');
});

test('created wins over date; dates are normalized', () => {
  const d = doc('date: 2024-01-02\ncreated: 2023-05-06 07:08');
  assert.deepStrictEqual([d.created, keys(d)], ['2023-05-06T07:08:00', ['date']]);
  assert.strictEqual(doc('created: "2026-11-11T14:45:37.494+0100"').created, '2026-11-11T14:45:37+01:00');
});

test('unusable values stay in the metadata, empty ones are dropped', () => {
  const d = doc('created: tavaly\nauthor: { name: X }\ntags: []\nresolved: ""\nversion: 0');
  assert.deepStrictEqual([d.author, d.created, keys(d)], [null, null, ['created', 'author', 'version']]);
});

test('metadata is escaped, invalid YAML is kept raw', () => {
  assert.strictEqual(doc('note: "<img src=x>"').meta[0][1], '&lt;img src=x&gt;');
  const bad = doc('a: b: <i>');
  assert.strictEqual(bad.meta.length, 1);
  assert.ok(bad.meta[0][1].includes('a: b: &lt;i&gt;'));
});

test('no front matter: no metadata', () => {
  const d = docs.makeDoc({ id: 'r', docsPath: '' }, 'x.md', '# H1\n');
  assert.deepStrictEqual([d.author, d.created, d.meta], [null, null, []]);
});
