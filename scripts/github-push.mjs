#!/usr/bin/env node
/**
 * Push repo to GitHub without system git.
 * Usage:
 *   GITHUB_TOKEN=ghp_xxx GITHUB_USER=ananotabatadze node scripts/github-push.mjs ggg
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_DIR = path.resolve(__dirname, '..');
const REPO_NAME = process.argv[2] || 'ggg';
const GITHUB_USER = process.env.GITHUB_USER || 'ananotabatadze';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

const IGNORE = new Set([
  'node_modules',
  '.git',
  '.DS_Store',
  '.env',
  '.claude'
]);

function shouldIgnore(relativePath) {
  const parts = relativePath.split(path.sep);
  return parts.some((part) => IGNORE.has(part));
}

function walk(dir, base = dir) {
  const entries = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = path.relative(base, full);
    if (shouldIgnore(rel)) continue;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      entries.push(...walk(full, base));
    } else {
      entries.push(rel);
    }
  }
  return entries;
}

async function loadGit() {
  const tmpDir = path.join('/tmp', `job-main-git-${Date.now()}`);
  const npmCache = path.join('/tmp', `npm-cache-${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  fs.mkdirSync(npmCache, { recursive: true });

  console.log('Installing isomorphic-git...');
  execSync('npm install isomorphic-git@latest --no-save --prefix ' + JSON.stringify(tmpDir), {
    stdio: 'inherit',
    cwd: tmpDir,
    env: { ...process.env, npm_config_cache: npmCache }
  });

  const git = (await import(path.join(tmpDir, 'node_modules/isomorphic-git/index.js'))).default;
  const http = (await import(path.join(tmpDir, 'node_modules/isomorphic-git/http/node/index.js'))).default;
  return { git, http, tmpDir };
}

async function main() {
  const { git, http, tmpDir } = await loadGit();

  const gitDir = path.join(REPO_DIR, '.git');
  if (!fs.existsSync(gitDir)) {
    console.log('Initializing repository...');
    await git.init({ fs, dir: REPO_DIR, defaultBranch: 'main' });
  }

  const files = walk(REPO_DIR);
  console.log(`Adding ${files.length} files...`);
  for (const filepath of files) {
    await git.add({ fs, dir: REPO_DIR, filepath });
  }

  try {
    await git.commit({
      fs,
      dir: REPO_DIR,
      message: 'first commit',
      author: { name: GITHUB_USER, email: `${GITHUB_USER}@users.noreply.github.com` }
    });
  } catch (err) {
    if (!err.message?.includes('nothing to commit')) {
      throw err;
    }
    console.log('No new changes to commit.');
  }

  const remoteUrl = `https://github.com/${GITHUB_USER}/${REPO_NAME}.git`;

  if (!GITHUB_TOKEN) {
    console.log('');
    console.log('Local git repo ready. To push, run:');
    console.log(`  GITHUB_USER=${GITHUB_USER} GITHUB_TOKEN=ghp_your_token node scripts/github-push.mjs ${REPO_NAME}`);
    fs.rmSync(tmpDir, { recursive: true, force: true });
    return;
  }

  console.log(`Connecting to ${remoteUrl}...`);

  const createRes = await fetch('https://api.github.com/user/repos', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name: REPO_NAME, private: false, auto_init: false })
  });

  if (!createRes.ok && createRes.status !== 422) {
    const err = await createRes.text();
    throw new Error(`Failed to create repo (${createRes.status}): ${err}`);
  }

  try {
    await git.deleteRemote({ fs, dir: REPO_DIR, remote: 'origin' });
  } catch (_) {}

  await git.addRemote({ fs, dir: REPO_DIR, remote: 'origin', url: remoteUrl });

  console.log('Pushing to GitHub...');
  await git.push({
    fs,
    http,
    dir: REPO_DIR,
    remote: 'origin',
    ref: 'main',
    onAuth: () => ({
      username: GITHUB_USER,
      password: GITHUB_TOKEN
    })
  });

  fs.rmSync(tmpDir, { recursive: true, force: true });

  console.log('');
  console.log('Done!');
  console.log(`https://github.com/${GITHUB_USER}/${REPO_NAME}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
