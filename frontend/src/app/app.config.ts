import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideClientHydration } from '@angular/platform-browser';
import { provideCopilotKit } from '@copilotkit/angular';
import { basicCatalog } from '@copilotkit/angular/a2ui'; // CHANGED: A2UI catalog from the Copilot Runtime guide (productCatalog is never defined)
import { provideMCPApps } from '@copilotkit/angular/mcp-apps'; // CHANGED: MCP Apps page's provider

import { routes } from './app.routes';
import { setDashboardFilter } from './features/open-generative-ui/app.config'; // CHANGED: Open Generative UI page's sandbox function

// CHANGED: CopilotKit is a root singleton (providedIn: 'root') that reads the ROOT provideCopilotKit
// config, so a route-level provideCopilotKit is ignored. The demo a page loads directly picks its
// page-only options here instead (MCP Apps runtime: server.ts /mcp mount).
const DEMO_PATH = typeof location !== 'undefined' ? location.pathname : '';
const on = (route: string) => DEMO_PATH.startsWith(`/${route}/demo`);



/**
 * One provider at the application root, so a conversation started on any demo
 * route continues on every other route.
 *
 * `runtimeUrl` points at the Copilot Runtime from the quickstart — the
 * supported path, where the browser never talks to the agent server directly.
 * The `HttpAgent` binding that reaches the agent server's AG-UI endpoint lives
 * server-side in frontend/server.ts.
 *
 * `a2ui.recovery` and `openGenerativeUI.sandboxFunctions` are the A2UI and
 * generative-UI guide options. The A2UI page's `productCatalog` is never defined;
 * the A2UI demo gets `basicCatalog` from the Copilot Runtime guide (FINDINGS.md minor notes).
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
    provideClientHydration(),
    // quickstart : connect to copilot runtime start
    provideCopilotKit({
      runtimeUrl: on('mcp-apps') ? 'http://localhost:8430/mcp/api/copilotkit' : 'http://localhost:8430/api/copilotkit', // CHANGED: doc says :8200, runtime runs on 8430 (harness port); MCP Apps demo on the /mcp mount
      // a2ui : recover incomplete streams start
      a2ui: {
        ...(on('a2ui') ? { catalog: basicCatalog } : {}), // CHANGED: A2UI demo only
        recovery: { showAfterMs: 2_000, showAfterAttempts: 2 },
      },
      // a2ui : recover incomplete streams end
      // CHANGED: the Open Generative UI page's route-level config never reaches the root CopilotKit
      // singleton, so its openGenerativeUI is applied here, that demo only.
      ...(on('open-generative-ui') ? { openGenerativeUI: { sandboxFunctions: [setDashboardFilter] } } : {}),
      // CHANGED: the Frontend tools page's Open Generative UI config (openGenerativeUI with
      // setDashboardFilter) is kept verbatim in doc-verbatim/frontend-tools/app.config.ts, not here:
      // registered at the root it gave every page's agent a generateSandboxedUi tool, which on the
      // Native generative UI demo answered with an empty message instead of text.
    }),
    // quickstart : connect to copilot runtime end
    ...(on('mcp-apps') ? [provideMCPApps()] : []), // CHANGED: MCP Apps demo only
  ],
};
