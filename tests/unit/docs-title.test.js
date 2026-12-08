// Dokumentum cím (a fájllistában a név mellett): front matter `title` → első H1 → fájlnév
const test = require('node:test');
const assert = require('node:assert');
const docs = require('../../lib/docs');

const titleOf = (content, name = 'doc.md') => docs.makeDoc({ id: 'r', docsPath: '' }, name, content).title;

test('front matter title wins over the H1', () => {
  assert.strictEqual(titleOf('---\ntitle: Meta cím\ndate: 2024-01-01\n---\n\n# H1 cím\n'), 'Meta cím');
  assert.strictEqual(titleOf('---\r\ntitle: "CRLF cím"\r\n---\r\n\r\n# H1\r\n'), 'CRLF cím');
  assert.strictEqual(titleOf('---\nTitle: Nagybetűs kulcs\n---\n# H1\n'), 'Nagybetűs kulcs');
});

test('invalid YAML: title is still read from the raw block', () => {
  assert.strictEqual(titleOf('---\ntitle: Proxy: beállítás\nsummary: a: b\n---\n\nSzöveg\n'), 'Proxy: beállítás');
  assert.strictEqual(titleOf("---\ntitle: 'Idézett: cím'\nlabels: [a, b\n---\n# H1\n"), 'Idézett: cím');
});

test('front matter without title: the first H1', () => {
  assert.strictEqual(titleOf('---\ncreated: 2025-01-09T11:12:45\ntags: []\nauthor:\n---\n\n# Első cím\n\n# Második\n'), 'Első cím');
  assert.strictEqual(titleOf('---\ndate: 2024-01-01\n---\n\nSetext cím\n==========\n\n# Későbbi\n'), 'Setext cím');
  assert.strictEqual(titleOf('# C# nyelv ##\n'), 'C# nyelv');
});

test('no title and no H1: file name', () => {
  assert.strictEqual(titleOf('---\ntitle: ""\n---\n\n## Csak H2\n', 'leiras.md'), 'leiras');
  assert.strictEqual(titleOf('Sima szöveg\n', 'x.md'), 'x');
});
