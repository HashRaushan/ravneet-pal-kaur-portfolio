#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
#  deploy.sh — Publish the portfolio to GitHub Pages
#
#  Usage:
#    GITHUB_USERNAME=<username> GITHUB_TOKEN=<token> bash deploy.sh
#
#  The token is read from the environment at runtime ONLY.
#  It is never written to any file, remote, or log.
#  Requires a token with repo + workflow scope (classic) or
#  "Administration: read/write" + "Contents: read/write" +
#  "Pages: read/write" (fine-grained).
# ═══════════════════════════════════════════════════════════════
set -euo pipefail

REPO_NAME="ravneet-pal-kaur-portfolio"
USERNAME="${GITHUB_USERNAME:?Please set GITHUB_USERNAME}"
TOKEN="${GITHUB_TOKEN:?Please set GITHUB_TOKEN}"
API="https://api.github.com"
REPO_URL="https://x-access-token:${TOKEN}@github.com/${USERNAME}/${REPO_NAME}.git"
PAGES_URL="https://${USERNAME}.github.io/${REPO_NAME}/"

echo "── 1/4  Committing files ──────────────────────────────"
cd "$(dirname "$0")"

if [ ! -d .git ]; then
  git init -b main >/dev/null
  git config user.name  "Ravneet Pal Kaur"
  git config user.email "ravneetkour900@gmail.com"
fi

git add -A
if git diff --cached --quiet; then
  echo "       Nothing new to commit."
else
  git commit -m "Portfolio update $(date -u '+%Y-%m-%d %H:%M UTC')" >/dev/null
  echo "       Committed."
fi

echo "── 2/4  Creating GitHub repo (public) ─────────────────"
STATUS=$(curl -s -o /tmp/gh-create.json -w "%{http_code}" \
  -X POST "$API/user/repos" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Accept: application/vnd.github+json" \
  -d "{\"name\":\"${REPO_NAME}\",\"description\":\"Portfolio of Ravneet Pal Kaur — MBA Finance (LPU)\",\"homepage\":\"${PAGES_URL}\",\"public\":true,\"has_issues\":true}")

if [ "$STATUS" = "201" ]; then
  echo "       Repo created."
elif [ "$STATUS" = "422" ]; then
  echo "       Repo already exists — reusing it."
else
  echo "       ERROR creating repo (HTTP ${STATUS}):"; cat /tmp/gh-create.json; exit 1
fi

echo "── 3/4  Pushing to main ───────────────────────────────"
git push -f "$REPO_URL" main:main 2>&1 | sed 's|x-access-token:[^@]*@|***TOKEN***@|g'
echo "       Pushed."

echo "── 4/4  Enabling GitHub Pages (branch: main, folder: /) ─"
STATUS=$(curl -s -o /tmp/gh-pages.json -w "%{http_code}" \
  -X POST "$API/repos/${USERNAME}/${REPO_NAME}/pages" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Accept: application/vnd.github+json" \
  -d '{"source":{"branch":"main","path":"/"}}')

if [ "$STATUS" = "201" ]; then
  echo "       Pages enabled."
elif [ "$STATUS" = "409" ]; then
  echo "       Pages already enabled."
else
  echo "       NOTE (HTTP ${STATUS}):"; cat /tmp/gh-pages.json; echo ""
  echo "       You can enable Pages manually: Repo → Settings → Pages → main / (root)"
fi

echo ""
echo "═══════════════════════════════════════════════════════"
echo "  LIVE LINK : ${PAGES_URL}"
echo "  (First deploy takes 1–3 minutes to build.)"
echo "═══════════════════════════════════════════════════════"
