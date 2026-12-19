const fs = require('node:fs');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const test = require('node:test');
const assert = require('node:assert/strict');
const path = 'manus/juldrama-2026-3bca35bcc979/';
const key = 'juldrama-2026-3bca35bcc979.reader.v1';

// Snapshot of the complete approved performance script, independent of Git HEAD.
test('approved manuscript and indexing restrictions are preserved', () => {
  const html = fs.readFileSync(path + 'index.html', 'utf8');
  const main = html.match(/<main>[\s\S]*?<\/main>/)[0];
  assert.equal(createHash('sha256').update(main.replace(/\r\n/g, '\n')).digest('hex'), '745dbdb025ef25da853c5dddced86d9ce16cbf952810b3c4385b5ae71e9c2f4c');
  assert.doesNotMatch(html, /<h2>Före spelet<\/h2>/);
  assert.match(html, /sitemap: false/);
  assert.match(html, /noindex, nofollow, noarchive/);
});

function boot(saved, { blocked = false, dark = false } = {}) {
  let value = saved;
  const box = {
    module: { exports: {} },
    matchMedia: () => ({ matches: dark }),
    localStorage: {
      getItem(storageKey) {
        assert.equal(storageKey, key);
        if (blocked) throw Error('Storage blocked');
        return value;
      },
      setItem(storageKey, next) {
        assert.equal(storageKey, key);
        if (blocked) throw Error('Storage blocked');
        value = next;
      }
    }
  };
  vm.runInNewContext(fs.readFileSync(path + 'reader.js', 'utf8'), box);
  return { reader: box.module.exports, saved: () => JSON.parse(value) };
}

test('all eleven speaker roles are available without near-name collisions', () => {
  const { reader } = boot();
  assert.equal(reader.roles.length, 11);
  for (const role of ['Ängeln', 'Änglarna', 'Herde 1', 'Herde 2']) reader.toggleRole(role);
  assert.equal(reader.state.roles.length, 4);
  reader.toggleRole('Ängeln');
  reader.toggleRole('Herde 1');
  assert.deepEqual(Array.from(reader.state.roles), ['Änglarna', 'Herde 2']);
});

test('multiple role selections persist and clearing saves an empty selection', () => {
  const { reader, saved } = boot();
  reader.toggleRole('Josef');
  reader.toggleRole('Pappa');
  assert.deepEqual(saved().roles, ['Josef', 'Pappa']);
  reader.clear();
  assert.deepEqual(saved().roles, []);
});

test('restoration validates roles, rejects unsupported themes, and removes duplicates', () => {
  const { reader } = boot(JSON.stringify({ roles: ['Pelle', 'Lisa', 'Pelle', 'Unknown', 2], theme: 'oops' }));
  assert.deepEqual(Array.from(reader.state.roles), ['Pelle', 'Lisa']);
  assert.equal(reader.state.theme, 'light');
  reader.toggleRole('Unknown');
  assert.equal(reader.state.roles.length, 2);
});

test('corrupt and wrong-shaped saved state safely falls back', () => {
  for (const saved of ['bad', 'null', '[]', '{"roles":"Pelle"}']) {
    assert.equal(boot(saved).reader.state.roles.length, 0);
  }
});

test('theme defaults to OS preference and an explicit choice survives restoration', () => {
  const { reader, saved } = boot(null, { dark: true });
  assert.equal(reader.state.theme, 'dark');
  reader.toggleTheme();
  assert.equal(reader.state.theme, 'light');
  assert.equal(saved().theme, 'light');
  assert.equal(boot(JSON.stringify(saved()), { dark: true }).reader.state.theme, 'light');
  reader.toggleTheme();
  assert.equal(saved().theme, 'dark');
});

test('blocked storage never prevents role selection, clearing, or theme changes', () => {
  const { reader } = boot(null, { blocked: true });
  reader.toggleRole('Pelle');
  assert.equal(reader.state.roles[0], 'Pelle');
  reader.clear();
  assert.equal(reader.state.roles.length, 0);
  reader.toggleTheme();
  assert.equal(reader.state.theme, 'dark');
});
