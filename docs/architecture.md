
# System Architecture

## 1. Overview

The Claims Management Platform is a full-stack web application that supports claimants and claims staff through a shared Angular application.

The frontend communicates with a Spring Boot backend through REST APIs. The backend handles business logic, validates requests, manages claim workflows, and stores data in an H2 relational database.

## 2. Technology Architecture

```text
+--------------------------------------+
|          Angular Frontend            |
|                                      |
|  Claimant Interface                  |
|  Claims Staff Dashboard              |
+------------------+-------------------+
                   |
                   | HTTP / REST API
                   |
+------------------v-------------------+
|          Spring Boot Backend          |
|                                      |
|  Claim Controller                    |
|  Claim Service                       |
|  Claim Repository                    |
|  API Exception Handler               |
+------------------+-------------------+
                   |
                   | Spring Data JPA
                   |
+------------------v-------------------+
|              H2 Database              |
|                                      |
|              CLAIMS                  |
+--------------------------------------+
```

## 3. Backend Structure

The backend follows a layered structure to separate responsibilities.

### Controller Layer

`ClaimController`

- Receives HTTP requests from the Angular frontend.
- Maps requests to the appropriate service methods.
- Returns API responses to the frontend.

### Service Layer

`ClaimService`

- Contains the main business logic.
- Validates claim workflow transitions.
- Handles claim assignment, review, information requests, approval, rejection, and settlement.
- Calculates dashboard and officer workload statistics.

### Repository Layer

`ClaimRepository`

- Uses Spring Data JPA to access the database.
- Retrieves, saves, and searches claim records.

### Entity Layer

`Claim`

- Represents a claim stored in the database.
- Contains claimant details, incident information, financial amounts, assigned officer, and claim status.

### Exception Handling

`ApiExceptionHandler`

- Handles application errors centrally.
- Returns consistent error responses.
- Uses appropriate HTTP status codes for missing records, validation errors, and invalid workflow operations.

## 4. Data Model

The current implementation uses a `Claim` entity stored in the `CLAIMS` table.

Important fields include:

| Field | Description |
|---|---|
| id | Unique claim identifier |
| claimantName | Claimant's name |
| claimantEmail | Claimant's email |
| market | Claim market |
| currency | Three-letter currency code |
| type | Claim type, such as MOTOR or PROPERTY |
| incidentDescription | Description of the incident |
| incidentDate | Date of the incident |
| estimatedLiability | Estimated claim amount |
| approvedAmount | Approved claim amount |
| assignedOfficer | Officer responsible for the claim |
| status | Current workflow status |
| informationRequest | Information requested from claimant |
| additionalInformation | Information provided by claimant |
| createdAt | Claim creation timestamp |
| updatedAt | Last update timestamp |

The current design stores the assigned officer's name directly in the claim record. A separate Officer entity could be introduced in a larger system to support officer profiles and more advanced workload management.

## 5. Claim Workflow

The claim workflow is controlled by the backend service layer.

```text
SUBMITTED
    |
    v
ASSIGNED
    |
    v
UNDER_REVIEW
    |
    +----> INFORMATION_REQUESTED
    |                |
    |                v
    |           UNDER_REVIEW
    |
    +----> APPROVED ----> SETTLED
    |
    +----> REJECTED
```

The service layer checks the current claim status before allowing each operation. This prevents invalid transitions, such as settling a claim before approval.

## 6. API Communication

The frontend uses REST APIs to communicate with the backend.

Examples:

- `POST /api/claims` – Submit a new claim.
- `GET /api/claims` – Retrieve claims.
- `PATCH /api/claims/{id}/assign` – Assign a claim to an officer.
- `PATCH /api/claims/{id}/approve` – Approve a claim.
- `GET /api/dashboard/summary` – Retrieve dashboard statistics.

The current implementation uses synchronous HTTP communication. The frontend sends a request and waits for the backend response before updating the relevant interface.

## 7. Synchronous and Asynchronous Processing

### Current Implementation: Synchronous REST

Synchronous communication is suitable for operations that need an immediate result.

Examples:
- Submitting a claim.
- Assigning an officer.
- Requesting additional information.
- Approving or rejecting a claim.

The frontend needs to know whether these operations succeeded so it can display the updated claim status.

### Possible Future Enhancement: Kafka

For a larger claims platform, Kafka could be introduced for event-driven processing.

For example, after a claim is submitted, the backend could publish a `ClaimSubmitted` event. Other services could consume the event to perform tasks such as:

- Sending email notifications.
- Updating analytics.
- Triggering document processing.
- Recording audit events.

This would allow background tasks to run independently without making the claimant wait for every process to finish.

Kafka is a proposed future enhancement and is not implemented in the current version.

## 8. Financial Data Handling

The system supports claims in different currencies.

Estimated and approved liabilities are stored using `BigDecimal` to avoid common floating-point precision issues in financial calculations.

Dashboard liability totals are grouped by currency. This prevents amounts in different currencies from being added together without conversion.

The system also prevents an approved amount from exceeding the estimated liability.

## 9. Error Handling and Validation

The backend validates incoming requests, including:

- Required claimant information.
- Valid email addresses.
- Three-letter currency codes.
- Non-negative financial amounts.
- Required incident details.

The API returns structured error responses with appropriate HTTP status codes, allowing the frontend to handle errors consistently.

## 10. Future Improvements

Potential improvements for a production-ready platform include:

- Kafka-based event processing.
- Authentication and role-based access control.
- Separate claimant and officer entities.
- Audit history for claim status changes.
- Document upload and storage.
- Automated notification services.
- More comprehensive integration and frontend tests.
