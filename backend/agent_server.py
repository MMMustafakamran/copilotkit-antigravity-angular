# HARNESS: the Angular quickstart (docs.copilotkit.ai/angular/google-antigravity, "Connect the selected
# agent backend") shows only the three lines marked "doc" below. It never shows an import, never defines
# build_registry(), and never says how to serve the app (FINDINGS.md #1). Everything else is HARNESS.
import os  # CHANGED: missing import

from ag_ui_antigravity import create_antigravity_app, experimental_interrupt  # CHANGED: the doc names create_antigravity_app, never imports it

from agents import _common  # CHANGED: the doc's _common.py (agents/_common.py)
from agents.subagents import subagents_agent  # CHANGED: Sub-agents page's agents/subagents.py (verbatim); the page never says how to serve it


async def request_review(topic: str) -> str:  # ADDED: no page shows a backend interrupt for Angular
    """Pauses for the user to review a change before it ships."""
    answer = await experimental_interrupt(
        "request_review",
        message=f"Approve shipping {topic}?",
        metadata={
            "title": f"Review {topic}",
            "choices": [{"id": "ship", "label": "Ship it"}, {"id": "hold", "label": "Hold"}],
        },
    )
    if answer.status != "resolved":
        return f"Not shipped ({answer.status})."
    return f"The user answered the review with {answer.payload}. Tell the user what they decided."


def build_registry():  # ADDED: never defined on the page
    """`default` is one neutral chat agent (the name Copilot Runtime and CopilotChat use).

    CHANGED: two more agents for pages that show no backend of their own. `interrupt` (useInterrupt and
    Headless Interrupts: neither page shows a backend that emits an AG-UI interrupt) calls the harness
    `request_review` tool; `subagents` is the Sub-agents page's supervisor.
    """
    return {
        "default": _common.build(),
        "interrupt": _common.build(
            system_instructions="When the user asks to ship, release or approve something, call the `request_review` tool first, then report the decision.",
            tools=[request_review],
        ),
        "subagents": subagents_agent(),
    }


AGENT_REGISTRY = build_registry()  # doc
app = create_antigravity_app(AGENT_REGISTRY)  # doc
app.title = "Google Antigravity Agent Server"  # doc


@app.get("/health")  # CHANGED: readiness check for start-all.sh / CI
async def health() -> dict[str, str]:
    return {"status": "ok"}


if __name__ == "__main__":  # CHANGED: the page never says how to start it; port 8431 (doc: 8000)
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("PORT", "8431")))
