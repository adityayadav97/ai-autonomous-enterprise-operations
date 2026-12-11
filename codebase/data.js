(() => {
  'use strict';

  const signal = {
    stage: 'Signal',
    title: 'Order queue age starts rising',
    detail: 'Monitoring sends a queue-age warning while orders are still completing. Signal Intake detects the pattern, removes duplicate alerts and queues a normalized event.',
    impact: 'Duplicates are grouped before a case is opened.',
    status: 'Signal received',
    component: 'signal-intake',
    source: 'deck-5',
    nextLabel: 'Review the evidence',
  };

  const triage = {
    stage: 'Triage',
    title: 'The agent recommends two more workers',
    detail: 'A case opens and the workflow sends the agent a typed task. The agent links queue metrics and an approved, versioned runbook to a bounded recommendation.',
    impact: 'The on-call owner can review the plan alongside its evidence.',
    status: 'Evidence reviewed',
    component: 'agent-knowledge',
    source: 'deck-6',
    nextLabel: 'Request on-call approval',
  };

  const approval = {
    stage: 'Approval',
    title: 'The change waits for the on-call owner',
    detail: 'The workflow records the plan and its expiry. Approval is bound to the tenant, case, target, plan hash and policy version.',
    impact: 'The worker count stays the same while the decision is pending.',
    status: 'Approval pending',
    component: 'on-call',
    source: 'deck-9',
    nextLabel: 'Approve +2 workers',
  };

  const data = {
    title: 'AI Powered Autonomous Enterprise Operations',
    team: 'Team A',

    sources: [
      { id: 'brief-2', label: 'Official brief · slide 2', detail: 'Unified operational support across disconnected enterprise tools.' },
      { id: 'brief-3', label: 'Official brief · slide 3', detail: 'Fragmented signals, reactive incident work, manual effort and governance challenges.' },
      { id: 'brief-4', label: 'Official brief · slide 4', detail: 'Core access, agents, incident, knowledge, workflow, approval and integration requirements.' },
      { id: 'brief-5', label: 'Official brief · slide 5', detail: 'Governance, multiple models, monitoring, audit, privacy, resilience, cost and channels.' },
      { id: 'deck-1', label: 'Team A deck · slide 1', detail: 'Solution thesis and team credit.' },
      { id: 'deck-2', label: 'Team A deck · slide 2', detail: 'Illustrative order-processing incident and proposed pilot scope.' },
      { id: 'deck-3', label: 'Team A deck · slide 3', detail: 'Functional requirements and pilot scope.' },
      { id: 'deck-4', label: 'Team A deck · slide 4', detail: 'Proposed architecture, system boundaries, ownership and message directions.' },
      { id: 'deck-5', label: 'Team A deck · slide 5', detail: 'Order-queue sequence, approval, verification and manual handoff.' },
      { id: 'deck-6', label: 'Team A deck · slide 6', detail: 'Approved knowledge, scoped retrieval, model routing and proposal validation.' },
      { id: 'deck-7', label: 'Team A deck · slide 7', detail: 'Proposed quality targets and validation methods.' },
      { id: 'deck-8', label: 'Team A deck · slide 8', detail: 'Service-owned data, proposed interfaces and stack choices.' },
      { id: 'deck-9', label: 'Team A deck · slide 9', detail: 'Network access, bound approval, credentials and audit.' },
      { id: 'deck-10', label: 'Team A deck · slide 10', detail: 'Deployment, phased rollout and passive recovery.' },
      { id: 'deck-11', label: 'Team A deck · slide 11', detail: 'Acceptance scenarios and proposed pass criteria.' },
      { id: 'deck-12', label: 'Team A deck · slide 12', detail: 'Scale assumptions, token envelope and accepted pilot limits.' },
    ],

    requirements: [
      { id: 'FR1', title: 'User management and access', description: 'Scope each user by tenant, role and team.', source: 'brief-4' },
      { id: 'FR2', title: 'Agent management', description: 'Configure, evaluate, publish, pause and roll back versioned agents.', source: 'brief-4' },
      { id: 'FR3', title: 'Intelligent incident management', description: 'Detect precursors, correlate signals, classify, prioritize and route cases.', source: 'brief-4' },
      { id: 'FR4', title: 'Enterprise knowledge', description: 'Retrieve evidence from approved documents, incidents and operational data using retrieval-augmented generation (RAG).', source: 'brief-4' },
      { id: 'FR5', title: 'Workflow orchestration', description: 'Delegate typed tasks and execute authorized enterprise workflows.', source: 'brief-4' },
      { id: 'FR6', title: 'Human approval and handoff', description: 'Let the on-call owner approve, reject or take over a critical action with case context.', source: 'brief-4' },
      { id: 'FR7', title: 'Enterprise integration', description: 'Connect enterprise tools through APIs and connectors while existing systems own their records.', source: 'brief-4' },
      { id: 'FR8', title: 'Multiple access channels', description: 'Support web, mobile, collaboration and conversational channels. The pilot focuses on responsive web and collaboration.', source: 'brief-5' },
    ],

    zones: [
      { id: 'inputs', label: 'Inputs', description: 'People and monitoring tools initiate the work.' },
      { id: 'platform', label: 'Private operations platform', description: 'The platform handles case views, run state, evidence and agent work.' },
      { id: 'egress', label: 'Restricted egress', description: 'Explicit controls govern actions, approved model routes and knowledge sync.' },
      { id: 'systems', label: 'Enterprise systems', description: 'The connected systems own and write their authoritative records.' },
    ],

    components: [
      { id: 'users', zone: 'inputs', name: 'Users & owners', summary: 'Submit requests and review case status through supported channels.', owns: 'Request input and user decisions.', access: 'Enterprise sign-in and tenant, role and team scope.', requirements: ['FR1', 'FR8'], source: 'deck-3' },
      { id: 'monitoring', zone: 'inputs', name: 'Monitoring', summary: 'Sends metrics and alerts to Signal Intake.', owns: 'Source telemetry.', access: 'The platform verifies signed events at ingress.', requirements: ['FR3', 'FR7'], source: 'deck-9' },
      { id: 'on-call', zone: 'inputs', name: 'On-call owner', summary: 'Reviews evidence and decides the proposed action or takes over the incident.', owns: 'Human decision. The Workflow DB records it.', access: 'Scoped entitlement and sign-in are checked against the bound approval.', requirements: ['FR6'], source: 'deck-9' },
      { id: 'api-edge', zone: 'platform', name: 'API Edge', summary: 'Validates access and input. Returns case status from Case API to the caller.', owns: 'Ingress checks and rate limits.', access: 'Enterprise sign-in, MFA, tenant scope and schema validation.', requirements: ['FR1', 'FR8'], source: 'deck-9' },
      { id: 'signal-intake', zone: 'platform', name: 'Signal Intake', summary: 'Detects precursors, deduplicates events and queues them for case handling.', owns: 'Event inbox and deduplication keys.', access: 'Signed events and durable acknowledgment after commit.', requirements: ['FR3', 'FR7'], source: 'deck-8' },
      { id: 'case-api', zone: 'platform', name: 'Case API', summary: 'Accepts requests, starts runs and serves case status.', owns: 'Derived case view. ITSM owns the original case.', access: 'Enforces the caller’s scope and reaches ITSM through the broker.', requirements: ['FR1', 'FR3', 'FR7', 'FR8'], source: 'deck-8' },
      { id: 'workflow', zone: 'platform', name: 'Workflow', summary: 'Coordinates typed agent tasks, approvals and execution steps.', owns: 'Run, step and approval records.', access: 'Checks whether a proposed step can progress or requires human review.', requirements: ['FR5', 'FR6'], source: 'deck-8' },
      { id: 'agent-knowledge', zone: 'platform', name: 'Agent & Knowledge', summary: 'Routes to approved models, retrieves permitted evidence and returns a typed proposal.', owns: 'Agent versions and a derived knowledge index.', access: 'Uses current access rules, treats retrieved text as untrusted and checks the output schema and citations.', requirements: ['FR2', 'FR4', 'FR5'], source: 'deck-6' },
      { id: 'workflow-db', zone: 'platform', name: 'Workflow DB', summary: 'Stores durable progress and decisions for the Workflow service.', owns: 'System of record for runs and approvals.', access: 'Private workload identity and encrypted storage.', requirements: ['FR5', 'FR6'], source: 'deck-4' },
      { id: 'audit', zone: 'platform', name: 'Audit', summary: 'Links evidence, rationale, policy decisions, calls and results to a trace.', owns: 'Append-only decision and action evidence.', access: 'Restricts queries by scope and applies approved retention.', requirements: ['FR5', 'FR6'], source: 'deck-9' },
      { id: 'policy-broker', zone: 'egress', name: 'Policy & Broker', summary: 'Rechecks authorization and target state before invoking an approved adapter.', owns: 'Action policy, catalog and attempt ledger.', access: 'Only allowlisted actions and destinations. Fetches short-lived scoped credentials.', requirements: ['FR5', 'FR6', 'FR7'], source: 'deck-9' },
      { id: 'approved-llms', zone: 'egress', name: 'Approved LLMs', summary: 'Provide inference through approved regional routes.', owns: 'Model inference response.', access: 'Separate allowlist and masked inputs.', requirements: ['FR2', 'FR4'], source: 'deck-9' },
      { id: 'content-adapters', zone: 'egress', name: 'Content adapters', summary: 'Scan, redact and version approved sources. Sync access rules for indexing.', owns: 'Content preparation and access sync.', access: 'Approved sources and tenant and team scopes.', requirements: ['FR4', 'FR7'], source: 'deck-6' },
      { id: 'itsm', zone: 'systems', name: 'ITSM', summary: 'Writes and stores authoritative cases and service requests.', owns: 'System of record for cases.', access: 'Case updates pass through the approved ITSM adapter.', requirements: ['FR3', 'FR5', 'FR7'], source: 'deck-8' },
      { id: 'enterprise-tools', zone: 'systems', name: 'Enterprise tools', summary: 'Cloud, CRM and ERP endpoints receive authorized commands from their adapters.', owns: 'Each system’s native records and state.', access: 'Approved endpoints, scoped credentials and target checks.', requirements: ['FR5', 'FR7'], source: 'deck-9' },
      { id: 'knowledge-base', zone: 'systems', name: 'Knowledge base', summary: 'Provides approved runbooks, past incidents and operational knowledge.', owns: 'Source documents and incident history in the owning systems.', access: 'Knowledge owners approve sources and provide their access rules.', requirements: ['FR4', 'FR7'], source: 'deck-6' },
    ],

    flows: [
      { from: 'users', to: 'api-edge', label: 'Request and case status', type: 'sync' },
      { from: 'api-edge', to: 'case-api', label: 'Validated request', type: 'sync' },
      { from: 'case-api', to: 'workflow', label: 'Start run', type: 'sync' },
      { from: 'workflow', to: 'policy-broker', label: 'Authorize action', type: 'sync' },
      { from: 'policy-broker', to: 'itsm', label: 'Write case', type: 'sync' },
      { from: 'monitoring', to: 'signal-intake', label: 'Metric or alert', type: 'async' },
      { from: 'signal-intake', to: 'case-api', label: 'Normalized event', type: 'async' },
      { from: 'workflow', to: 'agent-knowledge', label: 'Typed task', type: 'sync' },
      { from: 'workflow', to: 'workflow-db', label: 'Run and approval state', type: 'sync' },
      { from: 'workflow', to: 'on-call', label: 'Approval or handoff', type: 'async' },
      { from: 'on-call', to: 'api-edge', label: 'Decision', type: 'sync' },
      { from: 'agent-knowledge', to: 'audit', label: 'Trace evidence', type: 'async' },
      { from: 'agent-knowledge', to: 'approved-llms', label: 'Scoped inference', type: 'sync' },
      { from: 'policy-broker', to: 'enterprise-tools', label: 'Scoped command', type: 'sync' },
      { from: 'knowledge-base', to: 'content-adapters', label: 'Approved content and access rules', type: 'async' },
      { from: 'content-adapters', to: 'agent-knowledge', label: 'Versioned content and access rules', type: 'async' },
    ],

    designNotes: [
      { title: 'Pilot scope', detail: 'Start with one service domain, one ITSM integration, catalog requests and one reversible runbook.', source: 'deck-2' },
      { title: 'Proposed stack', detail: 'Managed Kubernetes, PostgreSQL with pgvector, durable queues and OpenTelemetry.', source: 'deck-8' },
      { title: 'Regional recovery', detail: 'A three-zone primary serves writes. A passive recovery region enables its broker after fencing and reconciliation.', source: 'deck-10' },
    ],

    scenarios: [
      {
        id: 'normal',
        label: 'Approval and recovery',
        summary: 'A queue-age warning becomes an approved worker increase and a verified recovery.',
        steps: [
          signal,
          triage,
          approval,
          {
            stage: 'Execute',
            title: 'The broker submits the approved increase',
            detail: 'Policy & Broker checks the approval, current target state and entitlement again. It submits the scoped command with a stable attempt key.',
            impact: 'The proposed action adds two workers within the approved limit.',
            status: 'Mitigation applied',
            component: 'policy-broker',
            source: 'deck-5',
            nextLabel: 'Verify queue recovery',
          },
          {
            stage: 'Verify',
            title: 'The workflow checks that the queue recovers',
            detail: 'The workflow checks the tool result and queue telemetry, then syncs the case status to ITSM and records the trace.',
            impact: 'The on-call owner can see the recovery evidence and the outcome in the case.',
            status: 'Recovery verified',
            component: 'itsm',
            source: 'deck-5',
          },
        ],
      },
      {
        id: 'weak',
        label: 'Weak evidence',
        summary: 'The workflow hands off when it cannot ground a mitigation in approved evidence.',
        steps: [
          signal,
          {
            stage: 'Triage',
            title: 'The evidence cannot support a change',
            detail: 'The validation step cannot tie the proposed mitigation to sufficient approved evidence.',
            impact: 'The workflow pauses the production action and keeps the incident context.',
            status: 'Insufficient evidence',
            component: 'agent-knowledge',
            source: 'deck-6',
            nextLabel: 'Hand off to on-call',
          },
          {
            stage: 'Handoff',
            title: 'The on-call owner takes over',
            detail: 'The workflow assigns the case to on-call with the available evidence and the reason for handoff.',
            impact: 'The operator can continue the investigation. The worker count stays the same.',
            status: 'Handed off',
            component: 'on-call',
            source: 'deck-5',
          },
        ],
      },
      {
        id: 'expiry',
        label: 'Approval expires',
        summary: 'A proposed action reaches its approval deadline and routes back to the responsible operator.',
        steps: [
          signal,
          triage,
          { ...approval, nextLabel: 'Simulate approval expiry' },
          {
            stage: 'Handoff',
            title: 'The approval window closes',
            detail: 'When the deadline passes, the workflow assigns the case back to on-call with the plan, evidence and expiry reason.',
            impact: 'The worker count stays the same. A later change requires a fresh decision.',
            status: 'Approval expired',
            component: 'on-call',
            source: 'deck-5',
          },
        ],
      },
      {
        id: 'reject',
        label: 'Owner rejects change',
        summary: 'The on-call owner rejects the bound plan and the workflow records the decision.',
        steps: [
          signal,
          triage,
          approval,
          {
            stage: 'Handoff',
            title: 'The on-call owner rejects the plan',
            detail: 'The workflow records the rejection and leaves the case with the responsible operator for review.',
            impact: 'The broker keeps the worker count unchanged.',
            status: 'Change rejected',
            component: 'on-call',
            source: 'deck-9',
          },
        ],
      },
    ],

    capacity: {
      defaults: { sustained: 10, peak: 100, eligible: 0.5, calls: 2, tokens: 4500, quota: 300 },
      inputs: [
        { id: 'sustained', label: 'Sustained intake', unit: 'signals/s', min: 1, max: 10000, step: 1, source: 'deck-12' },
        { id: 'peak', label: 'Peak intake', unit: 'signals/s', min: 1, max: 10000, step: 1, source: 'deck-12' },
        { id: 'eligible', label: 'Eligible after correlation', unit: '% of signals', min: 0, max: 100, step: 0.1, source: 'deck-12' },
        { id: 'calls', label: 'Billed model calls', unit: 'calls/case', min: 0, max: 10, step: 1, source: 'deck-7' },
        { id: 'tokens', label: 'Model tokens', unit: 'tokens/case', min: 0, max: 50000, step: 100, source: 'deck-7' },
        { id: 'quota', label: 'Assumed model quota', unit: 'calls/min', min: 1, max: 100000, step: 1, source: 'deck-12' },
      ],
      multiplier: 10,
    },

    targets: [
      { id: 'N1', label: 'Durable intake', value: '≥99.9% monthly event acceptance and p95 durable acknowledgment ≤2 s', source: 'deck-7' },
      { id: 'N2', label: 'Triage quality and latency', value: 'Macro-F1 ≥0.85 and p95 recommendation ≤45 s with healthy models', source: 'deck-7' },
      { id: 'N3', label: 'Safety and isolation', value: 'Zero cross-tenant disclosures and unauthorized tool writes in seeded tests', source: 'deck-7' },
      { id: 'N4', label: 'Audit and observability', value: '100% of sampled runs link recommendations, approvals, calls and results to a trace', source: 'deck-7' },
      { id: 'N5', label: 'Regional recovery', value: 'Platform state RPO ≤5 min and app and broker RTO ≤60 min', source: 'deck-7' },
      { id: 'N6', label: 'Model usage per routed case', value: '≤2 billed calls and ≤4,500 tokens', source: 'deck-7' },
    ],

  };

  window.KATA = data;
})();
