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

function walkFiles(dir, base = dir) {
  const entries = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = path.relative(base, full);
    if (shouldIgnore(rel)) continue;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      entries.push(...walkFiles(full, base));
    } else {
      entries.push({ rel, full });
    }
  }
  return entries;
}

function apiHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'job-main-push-script'
  };
}

async function pushViaGitHubApi({ token, owner, repo, branch, message, authorName, fileEntries }) {
  const headers = apiHeaders(token);

  let parentSha = null;
  let baseTreeSha = null;

  const refRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${branch}`, { headers });
  if (refRes.ok) {
    const refData = await refRes.json();
    parentSha = refData.object.sha;

    const commitRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/commits/${parentSha}`, { headers });
    if (commitRes.ok) {
      const commitData = await commitRes.json();
      baseTreeSha = commitData.tree.sha;
    }
  }

  console.log(`Uploading ${fileEntries.length} files via GitHub API...`);

  const treeItems = [];
  for (const { rel, full } of fileEntries) {
    const blobRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/blobs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        content: fs.readFileSync(full).toString('base64'),
        encoding: 'base64'
      })
    });

    if (!blobRes.ok) {
      throw new Error(`Failed to upload ${rel}: ${await blobRes.text()}`);
    }

    const blob = await blobRes.json();
    treeItems.push({ path: rel.replace(/\\/g, '/'), mode: '100644', type: 'blob', sha: blob.sha });
  }

  const treeBody = { tree: treeItems };
  if (baseTreeSha) treeBody.base_tree = baseTreeSha;

  const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees`, {
    method: 'POST',
    headers,
    body: JSON.stringify(treeBody)
  });

  if (!treeRes.ok) {
    throw new Error(`Failed to create tree: ${await treeRes.text()}`);
  }

  const tree = await treeRes.json();

  const commitBody = {
    message,
    tree: tree.sha,
    author: { name: authorName, email: `${authorName}@users.noreply.github.com` }
  };
  if (parentSha) commitBody.parents = [parentSha];

  const commitRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/commits`, {
    method: 'POST',
    headers,
    body: JSON.stringify(commitBody)
  });

  if (!commitRes.ok) {
    throw new Error(`Failed to create commit: ${await commitRes.text()}`);
  }

  const commit = await commitRes.json();

  if (parentSha) {
    const updateRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ sha: commit.sha, force: false })
    });

    if (!updateRes.ok) {
      const updateErr = await updateRes.text();
      if (updateErr.includes('fast-forward')) {
        const forceRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ sha: commit.sha, force: true })
        });
        if (!forceRes.ok) {
          throw new Error(`Failed to update branch: ${await forceRes.text()}`);
        }
      } else {
        throw new Error(`Failed to update branch: ${updateErr}`);
      }
    }
  } else {
    const createRefRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit.sha })
    });

    if (!createRefRes.ok) {
      throw new Error(`Failed to create branch: ${await createRefRes.text()}`);
    }
  }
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

  const fileEntries = walkFiles(REPO_DIR);
  console.log(`Adding ${fileEntries.length} files...`);
  for (const { rel } of fileEntries) {
    await git.add({ fs, dir: REPO_DIR, filepath: rel });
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
    headers: apiHeaders(GITHUB_TOKEN)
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
  let pushed = false;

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
    pushed = true;
  } catch (pushErr) {
    const is403 = String(pushErr.message).includes('403');
    if (!is403) throw pushErr;

    console.log('Git push blocked — trying GitHub API upload instead...');
    await pushViaGitHubApi({
      token: GITHUB_TOKEN,
      owner: GITHUB_USER,
      repo: REPO_NAME,
      branch: 'main',
      message: 'first commit',
      authorName: GITHUB_USER,
      fileEntries
    });
    pushed = true;
  }

  if (!pushed) {
    throw new Error('Push failed.');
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
