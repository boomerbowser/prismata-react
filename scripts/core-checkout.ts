/*
 * Where core's repository is on this machine, for the scripts that read a local
 * checkout of it. The workspace keeps core beside this repository (`../core`);
 * after the Web repository is restructured this package sits one level deeper
 * (`../../core`); older checkouts used `../prismata-design-system`.
 * PRISMATA_CORE_REPO overrides all of them.
 *
 * CI checks repositories out by their repository names, so it does not use
 * these folders; the scripts that need core there take the installed package.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/* core's npm package: packages/npm after core's restructure, core/ before it. */
const PACKAGE_FOLDERS = ['packages/npm', 'core'];

function isCorePackage(folder: string): boolean {
  const file = join(folder, 'package.json');
  if (!existsSync(file)) return false;
  try {
    return JSON.parse(readFileSync(file, 'utf8')).name === '@prismata/core';
  } catch {
    return false;
  }
}

function packageIn(repo: string): string | null {
  for (const folder of PACKAGE_FOLDERS) {
    if (isCorePackage(join(repo, folder))) return join(repo, folder);
  }
  return null;
}

/** The folder of core's repository on this machine, or null when there is none. */
export function coreCheckout({ root = REPO_ROOT, env = process.env }: { root?: string; env?: NodeJS.ProcessEnv } = {}): string | null {
  if (env.PRISMATA_CORE_REPO) {
    const repo = resolve(env.PRISMATA_CORE_REPO);
    if (!packageIn(repo)) {
      throw new Error(`PRISMATA_CORE_REPO is ${repo}, which holds no @prismata/core package (looked in ${PACKAGE_FOLDERS.join(', ')}).`);
    }
    return repo;
  }
  const candidates = [resolve(root, '../core'), resolve(root, '../../core'), resolve(root, '../prismata-design-system')];
  return candidates.find((repo) => packageIn(repo)) ?? null;
}

/** The npm package inside it: packages/npm, or core/ before the restructure. */
export function corePackage({ root = REPO_ROOT, env = process.env }: { root?: string; env?: NodeJS.ProcessEnv } = {}): string | null {
  const repo = coreCheckout({ root, env });
  return repo ? packageIn(repo) : null;
}
