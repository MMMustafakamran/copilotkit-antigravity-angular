# Backend: Google Antigravity over AG-UI

`agent_server.py` is the Angular quickstart's `create_antigravity_app(AGENT_REGISTRY)` on FastAPI, port 8431
(the doc uses 8000). One AG-UI endpoint per agent at `/<name>`:

| Path | Agent |
|---|---|
| `/default` | the quickstart's neutral chat agent (`agents/_common.py` `build()`) |
| `/interrupt` | HARNESS agent with a `request_review` interrupt tool (useInterrupt, Headless Interrupts pages) |
| `/subagents` | the Sub-agents page's supervisor (`agents/subagents.py`, verbatim) |
| `/health` | readiness check |

`agents/_common.py` is the quickstart's `_common.py` snippet plus the imports and constants the page leaves out
(FINDINGS.md #1). The model is the cheapest Gemini Flash-Lite while building (`ANTIGRAVITY_MODEL` overrides it).

## Run

```bash
cp .env.example .env   # set GEMINI_API_KEY
uv sync
uv run --env-file .env --with httpx python agent_server.py
```

`--with httpx`: the Sub-agents page's `subagents.py` imports `httpx`, which its install step never installs.
The server starts without a key; model calls fail until `GEMINI_API_KEY` is set.
