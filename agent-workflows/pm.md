# Change risk workflow

Screen each change against `agent-context/project-profile.md` before editing. Routine
UI and isolated client helpers may use a short goal/scope/risk/check/rollback plan.

Financial behaviour, authentication or authorization, database schema or migrations,
shared contracts, dependencies, environment, CI, and deployment are high risk. They
require an ordered plan with Mermaid and ASCII affected-flow diagrams, a confidence
and reason for every step, and explicit user approval before implementation. A later
scope expansion requires new approval.

High-risk deliveries record immutable implementation, QA, review, and release evidence
under `.agents/reports/` following `agent-workflows/reporting.md`.
