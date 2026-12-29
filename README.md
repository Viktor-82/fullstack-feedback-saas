
# Feedback Hub

A full-stack feedback management platform for collecting feature requests, prioritizing product improvements through community voting, and managing product roadmaps.

[![CI](https://github.com/Viktor-82/fullstack-feedback-saas/actions/workflows/ci.yml/badge.svg)](https://github.com/Viktor-82/fullstack-feedback-saas/actions/workflows/ci.yml)

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-C5F74F?logo=drizzle&logoColor=black)
![Clerk](https://img.shields.io/badge/Clerk-6C47FF?logo=clerk&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38BDF8?logo=tailwindcss&logoColor=white)

## Overview

Feedback Hub connects users and product teams through a centralized feedback board. Users can submit ideas, vote on existing requests, participate in discussions, and track implementation progress.

Administrators can manage feedback, update roadmap statuses, and remove unwanted submissions through a dedicated administration interface.

![Feedback Board](docs/screenshots/fb-saas.png)

## Key Features

- User authentication and session management with Clerk.
- Feature request submission with server-side validation.
- Community voting with transactional consistency.
- Database-level protection against duplicate votes.
- Feedback discussions and user comments.
- Feedback prioritization based on community votes.
- Role-based administration.
- Roadmap status management.
- Feedback deletion with confirmation.
- Responsive interface with animated feedback cards.
- Database schema migrations.
- Automated TypeScript and ESLint checks through GitHub Actions.

## Screenshots

### Feedback Details and Discussions

![Feedback Details](docs/screenshots/details-saas.png)

### Feature Request Submission

![Create Feedback](docs/screenshots/create-saas.png)

### Administration Dashboard

![Administration Dashboard](docs/screenshots/admin-saas.png)

## Architecture

```mermaid
flowchart TD
    U[Authenticated User]
    A[Administrator]
    UI[React 19 / Next.js App Router]
    AUTH[Clerk Authentication]
    RQ[TanStack React Query]
    API[Next.js Route Handlers]
    SA[Server Actions]
    RBAC[Administrator Authorization]
    ORM[Drizzle ORM]
    DB[(Neon PostgreSQL)]

    U --> UI
    A --> UI
    UI <--> AUTH
    UI --> RQ
    RQ --> API
    UI --> SA
    SA --> RBAC
    RBAC --> AUTH
    RBAC --> ORM
    API --> AUTH
    API --> ORM
    UI --> ORM
    ORM --> DB
```

The application uses Next.js App Router to combine server-rendered pages, client-side interactive components, REST API endpoints, and Server Actions within a unified full-stack architecture.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Next.js 16, TypeScript |
| Styling | Tailwind CSS, Radix UI, Motion |
| State and Data Fetching | TanStack React Query |
| Backend | Next.js Route Handlers, Server Actions |
| Authentication | Clerk |
| Authorization | Server-side role verification |
| Database | Neon PostgreSQL |
| ORM | Drizzle ORM |
| Validation | Zod |
| Code Quality | ESLint, TypeScript |
| CI | GitHub Actions |
| Package Manager | Yarn |

## Engineering Highlights

### Transactional Voting

The voting system uses PostgreSQL transactions and row-level locking to maintain consistent vote counts during concurrent requests.

A composite unique constraint on `feedback_id` and `user_id` prevents duplicate votes at the database level.

Users can toggle their votes, while the application recalculates and persists the corresponding vote count within the same transaction.

### Authentication and Authorization

Clerk provides authentication and session management.

Administrative privileges are verified on the server using private user metadata. Both the administration page and administrative mutation operations enforce authorization checks.

### Data Integrity

- Relational database schema with foreign key constraints.
- Unique constraints for vote integrity.
- Cascading deletion of associated votes and comments.
- Server-side validation of feedback submissions and roadmap statuses.
- Version-controlled database migrations.

### Client-Side Data Synchronization

TanStack React Query manages feedback details, voting mutations, and query invalidation to keep interactive components synchronized with server-side data.

## Database Model

```mermaid
erDiagram
    USERS ||--o{ FEEDBACKS : creates
    USERS ||--o{ VOTES : casts
    USERS ||--o{ COMMENTS : writes
    FEEDBACKS ||--o{ VOTES : receives
    FEEDBACKS ||--o{ COMMENTS : contains

    USERS {
        text id PK
        text name
        text email UK
        text image
        timestamp created_at
    }

    FEEDBACKS {
        text id PK
        text title
        text description
        text status
        text category
        integer votes_count
        text author_id FK
        timestamp created_at
        timestamp updated_at
    }

    VOTES {
        text id PK
        text feedback_id FK
        text user_id FK
        timestamp created_at
    }

    COMMENTS {
        text id PK
        text content
        text feedback_id FK
        text author_id FK
        timestamp created_at
    }
```

The diagram represents the core feedback domain.

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/feedback` | Create a feedback request |
| GET | `/api/feedback/[id]` | Retrieve feedback details, votes, and comments |
| POST | `/api/vote` | Toggle a user's vote |
| POST | `/api/comment` | Submit a comment |

Administrative status updates and feedback deletion are implemented through protected Server Actions.

## Feedback Lifecycle

```mermaid
flowchart LR
    P[Planned]
    I[In Progress]
    C[Completed]

    P <--> I
    I <--> C
    P <--> C
```

New feedback requests receive the `PLANNED` status. Administrators manage subsequent status changes.

## Getting Started

### Prerequisites

- Node.js 22
- Yarn Classic
- Neon PostgreSQL database
- Clerk application

### Installation

Clone the repository:

```bash
git clone https://github.com/Viktor-82/fullstack-feedback-saas.git
cd fullstack-feedback-saas
```

Install dependencies:

```bash
yarn install --frozen-lockfile
```

### Environment Configuration

Create a local environment file from the provided template:

```bash
cp .env.example .env.local
```

Configure the following environment variables:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_secret_key

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
```

Obtain the database connection string from Neon and authentication credentials from the Clerk dashboard.

Never commit actual credentials to version control.

### Database Setup

Apply the database migrations to a new, empty PostgreSQL database:

```bash
yarn db:migrate
```

To generate migrations after schema changes:

```bash
yarn db:generate
```

### Administrator Configuration

In the Clerk dashboard, assign the following private metadata to the user who should have administrative access:

```json
{
  "role": "admin"
}
```

The administration dashboard is available at `/admin`.

### Development

```bash
yarn dev
```

Open `http://localhost:3000`.

### Production Build

```bash
yarn build
yarn start
```

## Code Quality

Run TypeScript validation:

```bash
yarn typecheck
```

Run ESLint:

```bash
yarn lint
```

Audit project dependencies:

```bash
yarn audit
```

GitHub Actions performs automated dependency installation, TypeScript validation, and ESLint checks on pushes and pull requests targeting the main branch.

## Security Considerations

- Environment-based credential management.
- Server-side authentication and authorization checks.
- Administrator-only feedback management.
- Transactional database operations.
- Database-level uniqueness constraints.
- Dependency vulnerability auditing.

## Current Limitations

- Single shared feedback board.
- External authentication and database services are required.
- Automated unit and integration test suites are not yet implemented.
- CI currently focuses on static code quality checks.

## Author

**Viktor Sukhov**

Software Engineer — Full-Stack, Backend, Mobile & AI Systems.

[GitHub Profile](https://github.com/Viktor-82)

## Copyright

Copyright © 2026 Viktor Sukhov. All rights reserved for original project code.

Published for portfolio and technical evaluation purposes.

Third-party dependencies and components remain subject to their respective licenses.
