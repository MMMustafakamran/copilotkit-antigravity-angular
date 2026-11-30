# Findings: CopilotKit docs, Google Antigravity + Angular

Open doc defects for https://docs.copilotkit.ai/angular/google-antigravity (Angular pages), found by following each page verbatim in this harness. Numbers are stable IDs (code cites `FINDINGS.md #N`); gaps are removed findings.

Stack: `@copilotkit/angular` 0.6.0, `@copilotkit/runtime` 1.90.2 (`@copilotkit/core` 1.90.2), `@ag-ui/client` 1.0.5 (1.0.2 nested under `@copilotkit/angular`), `@angular/core` 22.3.0 · `ag-ui-antigravity` 0.2.1, `google-antigravity` 0.1.24, FastAPI / uvicorn, model gemini-3.1-flash-lite · Node 26.7.0, npm 11, Python 3.13 (uv) · Microsoft Windows 11 Pro · docs snapshot 2026-12-01. CI installs npm `latest` CopilotKit / AG-UI each run (`VERSIONS.md`).

## Dev blockers (seen with `ng serve` and normal use of the page)

### [Quickstart](https://docs.copilotkit.ai/angular/google-antigravity)
**#1 The backend snippet is a fragment and no Node runtime server or start command is given for Angular.**
- **Doc:** "Connect the selected agent backend" shows `_common.py` starting at `def api_key()`: no imports (`os`, `GeminiAPIEndpoint`, `CapabilitiesConfig`, `BuiltinTools`, `get_forwarded_headers`) and none of the constants it uses (`SLUG`, `_FORWARDED_PREFIXES`, `MODEL`, `WORKSPACE`, `SAVE_DIR`, `SESSION_TIMEOUT_SECONDS`, `MAX_SESSIONS`, `MAX_TOOL_CALLS_PER_TURN`). `agent_server.py` is `AGENT_REGISTRY = build_registry()`, and `build_registry` is never defined or imported. The runtime step is only a callout ("Configure Copilot Runtime to register this backend as the `default` agent"); the linked Copilot Runtime guide loops back to the quickstart: no Node runtime server for Angular and no command to start the backend or runtime.
- **Result:** the backend code as published fails at import (`NameError`). No working Angular app can be built from the page without guessing.
- **Confirmed by harness:** `backend/agents/_common.py` (the showcase file the snippet comes from, with its imports and constants), a HARNESS `build_registry()` in `backend/agent_server.py` and `frontend/server.ts` (`CopilotRuntime` + `createCopilotNodeListener` + `HttpAgent` to `http://localhost:8431/default`) make the chat answer.

### [Headless UI](https://docs.copilotkit.ai/angular/google-antigravity/custom-look-and-feel/headless-ui)
**#14 With today's packages the page's `runAgent({ agent })` line fails to compile.**
- **Doc:** `await this.copilotKit.core.runAgent({ agent });` (agent from `injectAgentStore("default")`), with the quickstart's `npm install @copilotkit/angular @angular/cdk @copilotkit/runtime`.
- **Error:** `ng serve`: `TS2739: Type 'AbstractAgent' is missing the following properties from type 'AbstractAgent': _threadId, _maxEnforcedEntries, maxEnforcedEntries`; `ng serve` never serves the app.
- **Cause:** `@copilotkit/angular` 0.6.0 pins `@ag-ui/client` 1.0.2 exactly, while `@copilotkit/core` (what the reader gets through angular's `^1.79.1` range from the unversioned install) uses 1.0.5, so two `AbstractAgent` types meet on this line.
- HARNESS: the page runs in its own app (`frontend-headless/`, :4331, unpatched) because the compile error takes the whole frontend down.

### [Open Generative UI](https://docs.copilotkit.ai/angular/google-antigravity/generative-ui/open-generative-ui)
**#8 Only the frontend config is shown; the runtime `openGenerativeUI` flag is never shown.**
- **Doc:** "An openGenerativeUI object opts the frontend into the built-in sandboxed renderer." and `provideCopilotKit({ …, openGenerativeUI: { sandboxFunctions: [setDashboardFilter] } })`.
- **Result:** no sandbox iframe ever appears; the agent says it generated an interactive dashboard filter UI with All, Open and Closed buttons, but only text shows (with the page's `openGenerativeUI` config applied at the root). The runtime's `openGenerativeUI` option, which turns the middleware on, is never shown or linked.

### [Shared State](https://docs.copilotkit.ai/angular/google-antigravity/shared-state)
**#9 The agent never sees state written with `agent.setState`.**
- **Doc:** "Click **Mark high priority**, then ask the agent for the current priority. It answers \"high\"."
- **Result:** the panel shows `Priority: high`, but the agent never answers with it: the run ends with no reply (some runs end in a backend `RUN_ERROR` "Model produced invalid output", others with no error), or it says it can't determine the priority. The Antigravity agent only reads app state with `experimental_app_state=True` plus a prompt telling it to call `get_shared_state`; the Angular page never shows either.

### [Agent Read-Only Context](https://docs.copilotkit.ai/angular/google-antigravity/shared-state/agent-readonly)
**#10 `connectAgentContext` values never reach the Antigravity agent.**
- **Doc:** `connectAgentContext(() => ({ … }))`, sending "values such as the signed-in user's name … timezone".
- **Result:** after "Use London time", asked for the name, timezone and selected record, the agent never answers with them: the run ends with no reply, or the answer has none of Ada, Europe/London or record-42. The agent needs `experimental_app_context=True` plus an instruction to call `get_app_context`; neither is shown.

### [Pausing the Agent for Input](https://docs.copilotkit.ai/angular/google-antigravity/human-in-the-loop/useInterrupt)
**#11 No Antigravity backend that pauses is shown or linked.**
- **Doc:** "When the backend agent pauses for input" and `injectInterrupt<ReviewRequest>("default")`.
- **Result:** the quickstart's `default` agent never interrupts, so `injectInterrupt("default")` never fires and nothing appears.
- **Confirmed by harness:** with a harness interrupt agent (`backend/agent_server.py`, agent `interrupt`) the interrupt still doesn't complete the way the page says on every run (sometimes the panel shows and resumes, sometimes only "The decision could not be submitted."); the page gives no backend to try it with.

### [Headless Interrupts](https://docs.copilotkit.ai/angular/google-antigravity/human-in-the-loop/headless)
**#12 No Antigravity interrupt backend is shown or linked.**
- **Doc:** "When the backend agent emits an AG-UI interrupt, the agent store already holds the pending decision." and `injectAgentStore("ticketing")`.
- **Result:** no interrupting backend is given and no `ticketing` agent is registered, so no pending decision ever appears.
- **Confirmed by harness:** with the HARNESS interrupt agent mapped to `ticketing`, the message and Approve/Reject appear and Approve resumes the run.

## Minor notes

- Threads Drawer (#3): needs CopilotKit Intelligence (threads license), which the page never mentions.
- Voice (#2): the "Voice backend setup" link opens the generic /voice page, whose backend is a Next.js route only; it is ported to the Node runtime as is (`/voice` mount).
- Headless Threads (#4): `selectedThreadId` is never defined, add a signal; the list needs CopilotKit Intelligence.
- A2UI (#6): `productCatalog` is never defined; `basicCatalog` from the Copilot Runtime guide works.
- MCP Apps (#7): the page never names an MCP app server; the runtime `mcpApps` config is only in the Copilot Runtime guide.
- Sub-agents (#13): the install step leaves out `httpx` (it is in the linked showcase requirements.txt); the Angular snippet is a showcase excerpt with small helpers (`readDelegations`, `subAgentRendererConfig`) not shown.
- Tool Call Rendering (#5): the handler fetches `/api/weather`, a placeholder the page doesn't provide; the card renders, its result line is the app's index.html.
- Quickstart: `HttpAgent` comes from `@ag-ui/client`, which the install step never adds.
- Prebuilt Components: the page's `AppComponent` mounts `copilot-popup` and `copilot-sidebar` together; both launchers sit on the same spot, so "Click the popup launcher button" opens the sidebar.
- Prebuilt Components, Headless Threads: `agentId="support"` is used without saying it must be registered in the runtime.
- Frontend Tools: no imports; `BackgroundToolArgs` and `resolveGradient` are never defined.
- Components as Tools: no imports and no host component; the card has no styles.
- Human-in-the-loop: the page never says where `ApprovalToolsService` is provided.
- WebMCP: `searchOrders` is never defined (TS2304).
- Authentication: `readSessionToken()` and `verifySession()` are never defined.
- MCP Apps, Open Generative UI: `runtimeUrl: "/api/copilotkit"` assumes a same-origin runtime the Angular setup doesn't have.
- Sub-agents: the file is called `subagents.py` in one place and `src/agents/subagents.py` in another.
- Sub-agents: links to `/angular/google-antigravity/shared-state/streaming`, which is a 404.
- Pausing the Agent for Input: the panel reads `event.value.title` / `.choices`, but `injectInterrupt` hands it the whole AG-UI interrupt (fields under `metadata`; the runtime drops top-level extras), so only Cancel shows.
- "Next steps" links drop `/google-antigravity` (e.g. `/angular/prebuilt-components`).

## Build-only
