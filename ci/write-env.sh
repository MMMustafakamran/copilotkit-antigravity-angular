#!/usr/bin/env bash
# CI only: writes this repo's env files from the job's secrets (never logged). Called by the
# generated .github/workflows/daily.yml; this file is the repo-specific part of that workflow.
set -eu
: > backend/.env
if [ -n "${GEMINI_API_KEY:-${GOOGLE_API_KEY:-}}" ]; then
  printf 'GEMINI_API_KEY=%s\n' "${GEMINI_API_KEY:-$GOOGLE_API_KEY}" >> backend/.env
else
  echo "::warning::secret GEMINI_API_KEY is not set; the servers start, but every Antigravity agent call fails"
fi
# Voice page transcription (frontend/server.ts loads backend/.env).
[ -n "${OPENAI_API_KEY:-}" ] && printf 'OPENAI_API_KEY=%s\n' "$OPENAI_API_KEY" >> backend/.env
[ -n "${OPENAI_API_KEY:-}" ] || echo "::warning::secret OPENAI_API_KEY is not set; the Voice page's transcription fails"
printf 'ANTIGRAVITY_WORKSPACE=./.ws\nANTIGRAVITY_SAVE_DIR=./.sessions\n' >> backend/.env
# Threads pages (Intelligence): frontend/server.ts reads CPK_INTELLIGENCE_API_KEY from the job's env
# (the workflow exports every key in registry.json), so no file is written for it here.
