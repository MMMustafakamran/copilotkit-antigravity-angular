#!/usr/bin/env bash
# HARNESS: starts every Google Antigravity + Angular server on its harness ports (QA-RULES §4: never 3000/8000).
#   8431 agent server (backend/agent_server.py: the quickstart's create_antigravity_app, completed by HARNESS;
#        doc: 8000). One AG-UI endpoint per agent at /<name> (default, interrupt, subagents).
#   8430 Copilot Runtime (frontend/server.ts; doc: 8200), /threads, /mcp, /voice, /auth mounts
#   4330 ng serve (doc: 4200)
#   4331 ng serve for frontend-headless/ (Headless UI page only: its verbatim code fails to compile with
#        today's packages, FINDINGS.md #14, so it runs apart and the other pages still build)
# Keys: backend/.env (GEMINI_API_KEY, OPENAI_API_KEY for Voice), frontend/.env.intelligence
# (CPK_INTELLIGENCE_API_KEY); see .env.example.
cd "$(dirname "$0")"
mkdir -p logs
[ -f backend/.env ] || cp backend/.env.example backend/.env  # HARNESS: --env-file needs the file; empty key = no model calls

# HARNESS: --with httpx: the Sub-agents page's subagents.py imports httpx, but its install step never installs it.
(cd backend && uv run --env-file .env --with httpx python agent_server.py > ../logs/backend-8431.log 2>&1) &
echo "waiting for the agent server on :8431 ..."
for _ in $(seq 1 90); do
  curl -sf http://localhost:8431/health > /dev/null 2>&1 && break
  sleep 2
done

(cd frontend && npx tsx server.ts > ../logs/runtime-8430.log 2>&1) &
(cd frontend && npm start > ../logs/angular-4330.log 2>&1) &
(cd frontend-headless && npm start > ../logs/angular-headless-4331.log 2>&1) &  # HARNESS: isolated Headless UI app
wait
