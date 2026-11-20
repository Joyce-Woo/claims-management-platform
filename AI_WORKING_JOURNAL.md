# AI Working Journal

## 1. Purpose

AI tools were used as a development assistant during the implementation of the Claims Management Platform. I reviewed the suggestions, checked the generated code, and made the final decisions before applying changes.

The purpose of using AI was to improve development efficiency while understanding the implementation and being able to explain the technical decisions.

## 2. Development Activities and AI Assistance

### 2.1 Project Setup

**Prompt / Request:**

Help me set up a full-stack project using Java 21, Spring Boot, Gradle, Angular, TypeScript, and H2 database.

**AI Assistance:**

Provided guidance on setting up the backend and frontend projects, configuring Gradle, installing dependencies, and connecting the Angular application to the Spring Boot backend.

**Decision: Accepted**

I followed the proposed setup because it matched the technology stack selected for the assessment. I also checked the Java and Gradle versions locally to ensure the environment was configured correctly.

### 2.2 Claim Workflow and Backend Logic

**Prompt / Request:**

Help me implement the claim workflow, including claim submission, assignment, review, requesting additional information, approval, rejection, and settlement.

**AI Assistance:**

Suggested separating responsibilities into controller, service, repository, and entity layers. It also helped implement workflow validation so that claims cannot move through invalid status transitions.

**Decision: Accepted, with review**

I used the layered structure to keep the backend organised. I reviewed the workflow conditions to understand why each action is only allowed for certain claim statuses.

### 2.3 Financial Data and Currency

**Prompt / Request:**

Help me support different currencies and calculate outstanding and approved claim liabilities.

**AI Assistance:**

Suggested using `BigDecimal` for financial values and grouping dashboard liability totals by currency.

**Decision: Accepted**

I used `BigDecimal` to avoid common floating-point precision issues. I also kept liability totals separated by currency because adding different currencies together without conversion would produce misleading results.

An existing H2 database was preserved, and a database migration was applied to add the currency column with a default value of MYR.

### 2.4 Frontend Workflow Interaction

**Prompt / Request:**

Help me improve the Angular interface so that staff can assign, request information, approve, reject, and settle claims.

**AI Assistance:**

Suggested adding inline forms and confirmation panels for staff actions, as well as a claim details view.

**Decision: Accepted, with adjustment**

I used inline panels instead of browser `prompt()`, `confirm()`, and `alert()` dialogs. This keeps the interactions within the application interface and makes the workflow easier to follow.

### 2.5 Debugging Angular Compilation

**Problem:**

Angular reported that the `informationRequest` property did not exist on the `Claim` type.

**AI Assistance:**

Helped identify that the frontend interface was missing a property used by the template.

**Decision: Accepted**

I updated the `Claim` interface to include the relevant optional properties and checked the Angular build again.

### 2.6 Testing and Verification

**Prompt / Request:**

Help me test the backend claim workflow and identify important test cases.

**AI Assistance:**

Helped prepare service-level tests covering claim assignment, approval, invalid approval amounts, settlement rules, currency handling, additional information, and officer workload.

**Decision: Accepted, with verification**

I ran the Gradle test command locally and checked the build result. I also tested the main claim workflow through the Angular application.

## 3. Suggestions Not Fully Implemented

### Kafka-Based Asynchronous Processing

Kafka was part of the assessment's preferred technology considerations.

AI assistance helped explain where event-driven processing could be useful, such as sending notifications, updating analytics, and processing documents after a claim is submitted.

**Decision: Deferred**

I prioritised completing the core claim workflow using synchronous REST APIs and database persistence within the assessment time. Kafka was not implemented in this version.

## 4. My Review and Responsibility

AI-generated suggestions were treated as recommendations rather than automatically accepted solutions.

During development, I:

- Reviewed code changes before applying them.
- Checked compilation and test results.
- Tested claim operations through the application.
- Preserved existing database records when changing the database structure.
- Considered whether financial calculations and workflow transitions were logically correct.
- Kept proposed future enhancements separate from implemented features.

I remain responsible for the final code and technical decisions in this project.

## 5. Current Limitations

The current implementation focuses on the main claims workflow. Some features that would be expected in a production system are not yet implemented, including:

- User authentication and role-based access control.
- Kafka-based asynchronous event processing.
- Claim audit history.
- Document upload and storage.
- Automated email notifications.
- Separate officer management.

These are possible areas for future improvement.