#!/bin/bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO_DIR"

if ! command -v git &>/dev/null || ! git --version &>/dev/null; then
  echo "Git is not installed. Run: xcode-select --install"
  exit 1
fi

REPO_NAME="${1:-job-main}"
GITHUB_USER="${2:-}"

if [ -z "$GITHUB_USER" ]; then
  if command -v gh &>/dev/null && gh auth status &>/dev/null; then
    GITHUB_USER="$(gh api user -q .login)"
  else
    echo "Usage: ./scripts/push-to-github.sh [repo-name] [github-username]"
    exit 1
  fi
fi

if [ ! -d .git ]; then
  git init
  git branch -M main
fi

git add .
git commit -m "Initial commit: JobSeeker job search application" || true

if command -v gh &>/dev/null && gh auth status &>/dev/null; then
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
  echo "Done! Repository: https://github.com/${GITHUB_USER}/${REPO_NAME}"
else
  git remote remove origin 2>/dev/null || true
  git remote add origin "https://github.com/${GITHUB_USER}/${REPO_NAME}.git"
  git push -u origin main
  echo "Done! Repository: https://github.com/${GITHUB_USER}/${REPO_NAME}"
fi
