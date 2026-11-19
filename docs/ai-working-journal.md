# AI Working Journal

This is a working record for the assessment. Keep updating it during development; entries should reflect actual decisions, questions, challenges, and overrides rather than treating AI output as automatically correct.


## Entry 1 — Scope and architecture
**Asked AI:** Review the assessment and propose a build plan and technology stack.

**Accepted:** Prioritize the backend workflow before a full UI; use a modular monolith for the time-boxed assessment; use REST for immediate user/staff operations.

**Reason:** The brief explicitly says backend is the foundation and that a well-built backend with partial frontend should score better than a rushed attempt at both.

**Challenged / overridden:** Avoid adding Kafka immediately just to demonstrate it. The assessment asks us to decide where Kafka fits; introducing a broker before the core claim workflow would increase setup and risk in a 2–3 hour sprint.

**Deferred:** Angular screens, Kafka/event publishing, authentication/roles, attachment storage, claim audit history, pagination, market-specific rules.

## Entry 2 — Liability and workflow rules
**AI proposed:** Track estimated and approved liability and enforce basic claim status rules.

**Accepted:** An approval can only happen while a claim is UNDER_REVIEW; approved amount cannot exceed the estimate; settlement is only possible after approval; closed claims cannot be reassigned or reopened through the current service.

**Reason:** These are basic consistency rules that are easy to explain and test. They prevent impossible states in the MVP.

**Review required:** Validate whether estimating liability as the sum of all non-terminal claims is the best business definition. The dashboard currently uses that simple definition and needs explanation/possible refinement.


## Entry 3 — UI milestone
**Asked AI:** Generate a minimal Angular UI to demonstrate claimant and staff flows against the REST API.

**Accepted:** A simple role switch for the demo, claim submission/tracking for claimants, staff queue, status-filtering, basic assignment/review/request-info/approve/reject/settle actions, and dashboard totals.

**Caveat / review:** The role switch is only a demo view and is not authentication or access control. Email-based claim filtering is also not secure in a real system. These must be replaced with authenticated identity and server-side authorization before deployment.

**Not verified yet:** Angular build could not be run because dependency installation timed out in this environment. Spring Boot tests also have not run because Gradle is not installed here. Treat this code as an initial scaffold that needs a local build and review before submission.
