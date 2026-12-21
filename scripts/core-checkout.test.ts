// @ts-nocheck Strict types pending: see docs/2026-12-21-react-4-plan.md, "Scripts in TypeScript".
// Tests for scripts/core-checkout.ts: how the scripts find core's repository.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { coreCheckout, corePackage } from './core-checkout.ts';

const ws = () => mkdtempSync(join(tmpdir(), 'core-checkout-'));
const pkg = (dir, name = '@prismata/core') => {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name }));
};

test('PRISMATA_CORE_REPO set to a valid folder is returned', () => {
  const w = ws(); pkg(join(w, 'elsewhere', 'core'));
  assert.equal(coreCheckout({ root: join(w, 'web'), env: { PRISMATA_CORE_REPO: join(w, 'elsewhere') } }), join(w, 'elsewhere'));
});

test('PRISMATA_CORE_REPO set to a folder without core throws with the path', () => {
  const w = ws(); const missing = join(w, 'missing');
  assert.throws(() => coreCheckout({ root: join(w, 'web'), env: { PRISMATA_CORE_REPO: missing } }), (e) => (e as Error).message.includes(missing));
});

test('finds ws/core from ws/web', () => {
  const w = ws(); pkg(join(w, 'core', 'core'));
  assert.equal(coreCheckout({ root: join(w, 'web'), env: {} }), join(w, 'core'));
});

test('finds ws/core from ws/web/react', () => {
  const w = ws(); pkg(join(w, 'core', 'core'));
  assert.equal(coreCheckout({ root: join(w, 'web', 'react'), env: {} }), join(w, 'core'));
});

test('a ws/core whose package is not @prismata/core is not core', () => {
  const w = ws(); pkg(join(w, 'core', 'core'), 'something-else');
  assert.equal(coreCheckout({ root: join(w, 'web'), env: {} }), null);
});

test('corePackage prefers packages/npm over core/', () => {
  const w = ws(); pkg(join(w, 'core', 'core')); pkg(join(w, 'core', 'packages', 'npm'));
  assert.equal(corePackage({ root: join(w, 'web'), env: {} }), join(w, 'core', 'packages', 'npm'));
});
