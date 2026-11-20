
# Claims Management Platform

A full-stack claims management application built to demonstrate a digital claims workflow, including claim submission, assessment, approval, rejection and settlement.

The platform supports two types of users:

- **Claimants** – Submit insurance claims, track claim progress, and provide additional information when requested.
- **Claims Staff** – Review submitted claims, assign claims to officers, request additional information, approve or reject claims, and manage settlements.

## Technology Stack

### Frontend
- Angular
- TypeScript
- HTML and CSS

### Backend
- Java 21
- Spring Boot 3.4.4
- Gradle 8.14.3
- Spring Data JPA
- REST API

### Database
- H2 Database
- File-based database for local development
- Separate in-memory database for automated tests

## Main Features

### Claimant
- Submit a new claim.
- Track claims using claimant email.
- View claim details and current status.
- Provide additional information when requested.

### Claims Staff
- View claims dashboard and workload statistics.
- Assign claims to officers.
- Start reviewing claims.
- Request additional information from claimants.
- Approve or reject claims.
- Settle approved claims.
- View claim details.

### Dashboard
- Total claims and open claims.
- Claims by workflow status.
- Outstanding estimated liability grouped by currency.
- Approved liability grouped by currency.
- Officer workload statistics.

## Claim Workflow

```text
SUBMITTED
    |
    v
ASSIGNED
    |
    v
UNDER_REVIEW
    |
    +------> INFORMATION_REQUESTED
    |                  |
    |                  v
    |             UNDER_REVIEW
    |
    +------> APPROVED
    |            |
    |            v
    |         SETTLED
    |
    +------> REJECTED
```

## Prerequisites

Install the following before running the application:

- Java 21
- Node.js and npm
- Git

## Run the Backend

Open a terminal:

```bash
cd backend
./gradlew bootRun
```

The backend API will run at:

http://localhost:8080

H2 database console:

http://localhost:8080/h2-console

## Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm start
```

The Angular application will run at:

http://localhost:4200

## Run Backend Tests

From the project root:

```bash
cd backend
./gradlew clean test
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/claims` | Retrieve claims |
| POST | `/api/claims` | Submit a claim |
| GET | `/api/claims/{id}` | Retrieve claim details |
| PATCH | `/api/claims/{id}/assign` | Assign a claim |
| PATCH | `/api/claims/{id}/review` | Start claim review |
| PATCH | `/api/claims/{id}/request-information` | Request additional information |
| PATCH | `/api/claims/{id}/additional-information` | Submit additional information |
| PATCH | `/api/claims/{id}/approve` | Approve a claim |
| PATCH | `/api/claims/{id}/reject` | Reject a claim |
| PATCH | `/api/claims/{id}/settle` | Settle an approved claim |
| GET | `/api/dashboard/summary` | Retrieve dashboard summary |
| GET | `/api/dashboard/officers` | Retrieve officer workload |

## Project Status

The application currently uses synchronous REST API calls with Spring Boot and a relational H2 database.

Kafka-based asynchronous messaging has not been implemented in this version.
