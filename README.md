# Chubb APAC Claims Management MVP

A take-home assessment starter implementation for the Young Graduate Program (Full-stack Developer).\n

## Scope
This first iteration focuses on backend workflow and business rules, in line with the brief's instruction to prioritize a well-built backend over a rushed full-stack application.

Implemented: create/list/get claims, assign an officer, begin review, request additional information, submit additional information, approve/reject, settle approved claims, and dashboard summary counts/liability.

## Architecture decision
A modular monolith using Spring Boot REST API and H2 persistence. HTTP is used for operations that need an immediate result (claim creation, assignment, review actions, decisions, and status retrieval). Kafka is intentionally deferred in this MVP; event-driven notifications and analytics are a future extension. This avoids introducing infrastructure that would make the local demo harder to run before the core workflow is complete.

## Requirements
- Java 21+
- Gradle 8+ (or compatible Gradle installation)

## Run locally
From `backend/`:

```bash
gradle bootRun
```

The API runs at `http://localhost:8080`. H2 console is at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:file:./data/claimsdb`, username `sa`, blank password).

## API overview
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/claims` | Submit a claim |
| GET | `/api/claims` | List all claims |
| GET | `/api/claims/{id}` | Get claim details |
| PATCH | `/api/claims/{id}/assign` | Assign officer |
| PATCH | `/api/claims/{id}/review` | Begin assessment |
| PATCH | `/api/claims/{id}/request-information` | Ask claimant for more information |
| PATCH | `/api/claims/{id}/additional-information` | Claimant responds with more information |
| PATCH | `/api/claims/{id}/approve` | Approve and set approved amount |
| PATCH | `/api/claims/{id}/reject` | Reject claim |
| PATCH | `/api/claims/{id}/settle` | Mark approved claim settled |
| GET | `/api/dashboard/summary` | Staff metrics and liability summary |

### Example claim submission
```json
{
  "claimantName": "Alicia Tan",
  "claimantEmail": "alicia@example.com",
  "market": "Malaysia",
  "type": "MOTOR",
  "incidentDescription": "Collision at a traffic junction. No injuries reported.",
  "incidentDate": "2026-11-18T09:30:00Z",
  "estimatedLiability": 12000
}
```

### Example approve request
```json
{ "approvedAmount": 9500 }
```
Approval requires the claim to be UNDER_REVIEW and the approved amount must not exceed the estimate. Settlement requires APPROVED status. Rejected and settled claims are treated as closed.

## Known limitations / next steps
- No authentication or role-based authorization yet. Do not expose publicly as-is.
- No attachments, policy validation, fraud review, currency handling, or market-specific rules.
- Additional information is stored as one text field; a history table would be better for multiple requests/responses.
- Dashboard metrics are calculated from current records; more precise exposure accounting and filtering by market/officer can be added.
- Kafka and Angular UI are not included in this backend-first milestone.
- Add pagination, sorting, audit history, and API integration tests before production use.
