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

  // Verify token can write to this repo before pushing
  const repoCheck = await fetch(`https://api.github.com/repos/${GITHUB_USER}/${REPO_NAME}`, {
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'job-main-push-script'
    }
  });

  if (repoCheck.status === 404) {
    throw new Error(
      `Token cannot access ${GITHUB_USER}/${REPO_NAME}.\n` +
      'Create a classic token with "repo" scope, or a fine-grained token with access to this repo.'
    );
  }

  if (!repoCheck.ok) {
    const err = await repoCheck.text();
    throw new Error(`GitHub API error (${repoCheck.status}): ${err}`);
  }

  const repoData = await repoCheck.json();
  if (repoData.permissions && !repoData.permissions.push) {
    throw new Error(
      'Your token can read the repo but cannot PUSH (write).\n\n' +
      'Fix: https://github.com/settings/tokens\n' +
      '  Classic token → check "repo"\n' +
      '  Fine-grained token → Repository access: ggg → Contents: Read and write'
    );
  }

  console.log('Token OK — push access confirmed.');

  try {
    await git.deleteRemote({ fs, dir: REPO_DIR, remote: 'origin' });
  } catch (_) {}

  await git.addRemote({ fs, dir: REPO_DIR, remote: 'origin', url: remoteUrl });

  console.log('Pushing to GitHub...');
  try {
    await git.push({
      fs,
      http,
      dir: REPO_DIR,
      remote: 'origin',
      ref: 'main',
      onAuth: () => ({
        username: 'x-access-token',
        password: GITHUB_TOKEN
      })
    });
  } catch (pushErr) {
    if (String(pushErr.message).includes('403')) {
      throw new Error(
        'Push rejected (403). Your token needs write permission.\n\n' +
        'Create a NEW classic token:\n' +
        '  1. https://github.com/settings/tokens/new\n' +
        '  2. Note: "push ggg"\n' +
        '  3. Expiration: 30 days\n' +
        '  4. Scopes: check "repo" (full control)\n' +
        '  5. Generate → copy token → run push command again'
      );
    }
    throw pushErr;
  }

  fs.rmSync(tmpDir, { recursive: true, force: true });

  console.log('');
  console.log('Done!');
  console.log(`https://github.com/${GITHUB_USER}/${REPO_NAME}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
