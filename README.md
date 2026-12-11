# AI-Powered Autonomous Enterprise Operations

## [▶ Open the live demo](https://adityayadav97.github.io/ai-autonomous-enterprise-operations/)

[![Team A Design Kata demo cover showing the order queue and a button to open the live demo](docs/live-demo-cover.webp)](https://adityayadav97.github.io/ai-autonomous-enterprise-operations/)

**Try it in your browser.** Follow a rising order queue from the first warning to on-call approval and a recovery check. Then try the weak-evidence path to see when the case passes to a person.

[Run the incident](https://adityayadav97.github.io/ai-autonomous-enterprise-operations/#incident) · [Explore the architecture](https://adityayadav97.github.io/ai-autonomous-enterprise-operations/#architecture) · [Try the capacity calculator](https://adityayadav97.github.io/ai-autonomous-enterprise-operations/#capacity) · [Run locally](#run-locally)

### Approval, recovery and handoff

[![Animated preview of three incident states: approval pending, recovery verified and handed off](docs/incident-outcomes.webp)](https://adityayadav97.github.io/ai-autonomous-enterprise-operations/#incident)

<details>
<summary>Watch the full 14-second walkthrough</summary>

[![Full animated walkthrough from the opening screen to warning, approval, recovery and handoff](docs/incident-walkthrough.gif)](https://adityayadav97.github.io/ai-autonomous-enterprise-operations/)

</details>

The website runs scripted scenarios and capacity calculations using illustrative data. The architecture describes how a future platform could connect agents and enterprise tools.

## Explore the demo

1. **Run the incident.** Watch the queue warning open triage. Review the evidence, request approval, select **Approve +2 workers**, and verify recovery. Future steps unlock as you progress. Use **Back** to revisit earlier evidence.
2. **Try a path that stops.** Select **Weak evidence** to hand the case to the on-call owner. Select **Approval expires** to see what happens when a decision misses its deadline. Use **Reject** at the approval step to see the owner explicitly decline the change.
3. **Inspect the proposed architecture.** Select a component to see what data it owns, how access is scoped, and which systems it talks to. Switch between the workflow, agent, policy broker and case system to follow a proposed action to its destination.
4. **Change the sizing assumptions.** Adjust intake, the share of signals eligible after correlation, model calls and tokens per case, or the assumed quota. The calculator updates peak demand, a 10× stress case and the daily token ceiling.

## Where decisions and writes happen

[![The architecture explorer showing the request-to-record path and the trust zones](docs/architecture.jpg)](https://adityayadav97.github.io/ai-autonomous-enterprise-operations/#architecture)

- **Signal intake and cases.** The proposed intake deduplicates alerts before they become cases. The Case API serves case status, and the existing IT service management system (ITSM) owns the authoritative case record.
- **Agents and evidence.** The workflow delegates a typed task. The agent uses approved, access-scoped knowledge and returns a structured recommendation with supporting evidence.
- **Approval and execution.** The workflow records the on-call decision against the specific plan and its expiry. The policy broker rechecks the approval, entitlements and target state before dispatching through an approved adapter. A stable attempt key identifies the action.
- **Verification and audit.** The workflow checks the tool result and queue telemetry, updates the case through ITSM, and links the recommendation, approval, call and outcome in a trace.

Team A proposed managed Kubernetes, PostgreSQL with pgvector, durable queues and OpenTelemetry for a pilot. The design starts with one service domain, one ITSM integration and one reversible runbook. A three-zone primary accepts writes, with a passive recovery region that enables its broker after fencing and reconciliation. These are design choices. The website runs no model calls, infrastructure changes or writes to enterprise systems.

## Capacity assumptions

[![The calculator shows 60 peak calls per minute and 600 calls per minute under the stress assumption](docs/capacity-preview.jpg)](https://adityayadav97.github.io/ai-autonomous-enterprise-operations/#capacity)

The calculator uses arithmetic to estimate demand. The inputs and quota are adjustable planning assumptions.

```text
Peak calls/min   = peak signals/s × eligible fraction × calls/case × 60
Stress calls/min = peak calls/min × 10
Daily token cap  = sustained signals/s × 86,400 × eligible fraction × tokens/case
```

For example, 100 peak signals per second, 0.5% eligibility and two calls per case yield 60 peak calls per minute and 600 in the stress scenario. With a quota of 300 calls per minute, the baseline peak fits and the stress scenario exceeds the quota.

The **Proposed pilot targets** panel includes event intake reliability, triage quality, audit coverage, regional recovery and model usage. The values are acceptance targets to validate in a pilot.

## Run locally

With Python 3, run these commands from the repository root. The browser needs no installed JavaScript packages.

```sh
python3 inline.py
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [the standalone demo](http://127.0.0.1:8765/) or [the canonical source page](http://127.0.0.1:8765/codebase/). Use `Ctrl+C` to stop the server. The generated root `index.html` also bundles the scripts, styles and referenced assets into a single file for offline use.

## Project files

- [`codebase/index.html`](codebase/index.html) defines the layout and controls.
- [`codebase/styles.css`](codebase/styles.css) contains the responsive layout, themes and motion styles.
- [`codebase/data.js`](codebase/data.js) holds the scenario steps, architecture, pilot assumptions and design targets.
- [`codebase/app.js`](codebase/app.js) renders the interactive views and controls trace progress and capacity inputs.
- [`inline.py`](inline.py) generates the standalone root [`index.html`](index.html) from the source files.

Edit the files in `codebase/` and regenerate the standalone page with `python3 inline.py`.

## Checks on this portfolio build

- Built the standalone HTML and checked JavaScript syntax.
- Walked through approval and recovery, weak-evidence handoff, expired approval and rejection in the browser.
- Checked the policy broker details, capacity recalculation and validation, and theme persistence after reload.

Created as a **Team A Design Kata** project and shared as a portfolio demo by **Aditya Yadav**.
