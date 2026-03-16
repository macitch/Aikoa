# Architecture

Technical reference for the Aikoa platform. Covers backend modules, frontend structure, data models, API schemas, and system flows.

---

## Table of Contents

- [System Overview](#system-overview)
- [Backend](#backend)
  - [Directory Structure](#backend-directory-structure)
  - [Core Modules](#core-modules)
  - [API Endpoints](#api-endpoints)
  - [Schemas](#schemas)
  - [Services](#services)
  - [Background Workers](#background-workers)
  - [Utilities](#utilities)
- [Frontend](#frontend)
  - [Directory Structure](#frontend-directory-structure)
  - [Pages & Routing](#pages--routing)
  - [Components](#components)
  - [Context & Auth](#context--auth)
  - [Models & Types](#models--types)
  - [Lib & Utilities](#lib--utilities)
- [Data Models (Firestore)](#data-models-firestore)
- [Authentication Flow](#authentication-flow)
- [Task Execution Flow](#task-execution-flow)
- [Environment Variables](#environment-variables)

---

## System Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                        Client (Browser)                          │
│  Next.js 15 App Router · React 19 · Tailwind CSS · Framer Motion│
│  JWT stored in localStorage · Firebase client SDK                │
└─────────────────────────────┬────────────────────────────────────┘
                              │ REST API (JSON)
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                    FastAPI Backend (:8000)                        │
│                                                                  │
│  /auth          JWT issue + validation (HS256, bcrypt)           │
│  /agents        CRUD + Claude-powered description generation     │
│  /tasks         CRUD + lifecycle management + background exec    │
│  /tasks/chat    Agent chat with Claude within task context       │
│                                                                  │
├──────────────┬──────────────────────────┬────────────────────────┤
│  Anthropic   │  Google Cloud Firestore  │  Background Worker     │
│  Claude SDK  │  users · agents · tasks  │  TaskScheduler class   │
│  (async)     │  messages subcollection  │  (periodic scan loop)  │
└──────────────┴──────────────────────────┴────────────────────────┘
```

---

## Backend

### Backend Directory Structure

```
backend/
├── main.py                              # FastAPI app init, CORS, router mount
├── requirements.txt                     # Python dependencies
├── process.json                         # PM2 config for background worker
│
├── core/
│   ├── config/
│   │   └── config.py                    # Env loader: CORS, Firebase, JWT, Claude
│   ├── auth/
│   │   └── token_utils.py              # bcrypt hashing, JWT create/decode, get_current_user
│   ├── firebase/
│   │   ├── firebase_service.py         # Firebase Admin SDK init, Firestore client
│   │   └── firebase_credentials.json   # Service account key (gitignored)
│   └── llm/
│       └── claude_service.py           # AsyncAnthropic client, call_claude() wrapper
│
├── interfaces/api/
│   ├── routes/
│   │   ├── __init__.py                 # Router aggregation (/auth, /agents, /tasks)
│   │   ├── auth.py                     # Register, login, /me
│   │   ├── agent_routes.py             # Agent CRUD, perform task
│   │   ├── tasks_routes.py             # Task CRUD, cancel, postpone, background exec
│   │   └── chat_routes.py             # Chat with agent, save messages
│   ├── schemas/
│   │   ├── agent_schema.py            # AgentCreateRequest
│   │   ├── task_schema.py             # TaskBase, TaskCreate, TaskUpdate, TaskResponse
│   │   └── chat_schema.py            # ChatMessageResponse
│   └── service/
│       ├── agent_service.py           # Description generation, capability enhancement
│       └── task_service.py            # Task execution via Claude, chat logging
│
├── background/
│   ├── background_worker.py           # TaskScheduler: periodic scan, concurrent exec, retry
│   ├── task_scheduler.py              # CLI: python scheduler.py <task_id>
│   └── task_runner.py                 # Standalone loop: scan due tasks, spawn subprocesses
│
├── utils/
│   ├── time.py                        # ISO formatting, relative time helpers
│   └── logging.py                     # Colored console + optional file logging
│
└── tests/
    ├── test_agents.py
    ├── test_tasks.py
    └── test_projects.py
```

### Core Modules

#### `core/config/config.py`

Central configuration loader via `python-dotenv`:

| Setting | Source | Default |
|---------|--------|---------|
| `FRONTEND_ORIGINS` | hardcoded + `PROD_FRONTEND_URL` | `localhost:3000`, `127.0.0.1:3000` |
| `FIREBASE_PROJECT_ID` | env | — |
| `FIREBASE_CREDENTIAL_PATH` | env | `firebase.json` |
| `JWT_SECRET_KEY` | env (required) | raises `ValueError` if missing |
| `JWT_ALGORITHM` | hardcoded | `HS256` |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | hardcoded | `1440` (24 hours) |
| `ANTHROPIC_API_KEY` | env | `""` |
| `DEFAULT_CLAUDE_MODEL` | env | `claude-sonnet-4-20250514` |
| `ENVIRONMENT` | env | `development` |
| `DEBUG` | derived | `True` when `ENVIRONMENT == "development"` |

#### `core/auth/token_utils.py`

| Function | Purpose |
|----------|---------|
| `hash_password(password)` | bcrypt hash via passlib |
| `verify_password(plain, hashed)` | bcrypt verify |
| `create_access_token(data, expires_delta)` | JWT encode with `exp` and `iat` claims |
| `get_current_user(token)` | FastAPI dependency — decodes JWT, fetches user from Firestore, returns `{uid, email, displayName, photoURL, role, fetchedAt}` |

Uses `OAuth2PasswordBearer(tokenUrl="token")` for automatic token extraction from `Authorization: Bearer` header.

#### `core/firebase/firebase_service.py`

- Initializes Firebase Admin SDK once (guards with `firebase_admin._apps` check)
- Loads service account from `core/firebase/firebase_credentials.json`
- Exports `db` — shared Firestore client instance used across all modules

#### `core/llm/claude_service.py`

- Creates a global `AsyncAnthropic` client
- `call_claude(messages, model, max_tokens)` — async call, returns `response.content[0].text`
- Defaults: model from config, 1024 max tokens

### API Endpoints

#### Authentication (`/auth`)

| Method | Endpoint | Auth | Request Body | Response |
|--------|----------|------|-------------|----------|
| POST | `/auth/register` | No | `{email, password (min 8 chars), displayName}` | `{uid, email, displayName, photoURL}` |
| POST | `/auth/login` | No | `{email, password}` | `{access_token, token_type: "bearer"}` |
| GET | `/auth/me` | Yes | — | `{uid, email, displayName, photoURL}` |

Registration auto-generates an avatar via `ui-avatars.com`. Login returns a generic `"Invalid email or password"` for both unknown user and wrong password (prevents user enumeration).

#### Agents (`/agents`)

| Method | Endpoint | Auth | Request Body | Response |
|--------|----------|------|-------------|----------|
| POST | `/agents` | Yes | `{name, role, capabilities[], description?}` | `{id, name, role, description, capabilities, created_at}` |
| GET | `/agents` | Yes | — | `[{id, name, role, description, capabilities, created_at}, ...]` |
| DELETE | `/agents/{agent_id}` | Yes | — | `{message}` |
| POST | `/agents/{agent_id}/perform/{task_id}` | Yes | — | `{result}` |

- Agent ID format: `{uid}_{name_with_underscores}`
- Capabilities are enhanced via Claude before storage
- Description is auto-generated by Claude if not provided
- `perform` constructs a prompt from agent role/capabilities + task details, calls Claude, updates task to "Done"

#### Tasks (`/tasks`)

| Method | Endpoint | Auth | Request Body | Response |
|--------|----------|------|-------------|----------|
| GET | `/tasks` | Yes | — | `[TaskResponse, ...]` |
| GET | `/tasks/{task_id}` | Yes | — | `TaskResponse` |
| POST | `/tasks` | Yes | `TaskCreate` | `TaskResponse` |
| PUT | `/tasks/{task_id}` | Yes | `TaskUpdate` | `TaskResponse` |
| DELETE | `/tasks/{task_id}` | Yes | — | `204 No Content` |
| POST | `/tasks/{task_id}/cancel` | Yes | — | `{message}` |
| POST | `/tasks/{task_id}/postpone` | Yes | `{new_due_date}` | `{message}` |
| GET | `/tasks/{task_id}/chat` | Yes | — | `[ChatMessageResponse, ...]` |

- Creating a task without `dueDate` sets status to "In Progress" and triggers immediate background execution
- Creating with `dueDate` sets status to "Scheduled"
- Cancel works on "Scheduled" or "Processing" tasks
- Postpone works on "Scheduled" tasks only

#### Chat (`/tasks/chat`)

| Method | Endpoint | Auth | Request Body | Response |
|--------|----------|------|-------------|----------|
| POST | `/tasks/chat` | Yes | `{taskId, agentId, message}` | `{reply}` |
| POST | `/tasks/chat/save` | Yes | `{taskId, messages: [{sender, message}]}` | `{status, count}` |

- `POST /tasks/chat` stores the user message, constructs a context-aware prompt (agent role + task context + follow-up), calls Claude directly, stores the reply
- `POST /tasks/chat/save` bulk-saves messages (used for UI-driven state sync)

### Schemas

#### `AgentCreateRequest`
```python
name: str
role: str
capabilities: List[str]
description: Optional[str] = None
```

#### `TaskBase` / `TaskCreate` / `TaskUpdate`
```python
title: str
description: Optional[str] = None
status: str                          # "To Do" | "In Progress" | "Scheduled" | ...
dueDate: Optional[datetime] = None
agentId: Optional[str] = None
projectId: Optional[str] = None
output: Optional[str] = None
```

#### `TaskResponse` (extends TaskBase)
```python
id: str                              # Firestore document ID
```

#### `ChatMessageResponse`
```python
sender: Literal["user", "agent"]
message: str
createdAt: str                       # ISO 8601
```

### Services

#### `agent_service.py`

| Function | Purpose |
|----------|---------|
| `generate_agent_description(name, role, capabilities)` | Prompts Claude to write a professional agent description |
| `enhance_capabilities(raw_capabilities)` | Sends raw capabilities to Claude, returns cleaned bullet-point list. Falls back to original on parse failure. |

#### `task_service.py`

`execute_task(agent, task, task_id)`:
1. Constructs a role-play prompt from agent name, role, capabilities + task title/description
2. Calls Claude via `call_claude()` with the agent's configured model
3. Saves the response to Firestore `tasks/{task_id}/messages` subcollection
4. On failure: logs error message to chat, updates task status to "Failed", re-raises

### Background Workers

Three background execution strategies exist (not yet integrated with the main app):

#### `background_worker.py` — `TaskScheduler`
- `asyncio.Semaphore` limiting to 5 concurrent tasks
- Task deduplication via `running_tasks` set
- Per-task timeout: 300 seconds
- Exponential backoff retry for Firestore reads (3 attempts)
- Periodic scan every 60 seconds for "Scheduled" tasks with `dueDate <= now`
- Status flow: Scheduled -> In Progress -> Done/Failed

#### `task_runner.py` — Subprocess runner
- Scans every 300 seconds
- Spawns `subprocess.Popen` per due task for process isolation

#### `task_scheduler.py` — Single-task CLI
- `python background/scheduler.py <task_id>` — executes one task and exits

### Utilities

#### `utils/time.py`

| Function | Returns |
|----------|---------|
| `get_utc_now_iso()` | Current UTC as ISO string |
| `fromisoformat_z(iso_str)` | Parses ISO with trailing `Z` |
| `to_iso_format(value)` | datetime or string -> UTC ISO 8601 |
| `extract_timestamp(doc, field)` | Firestore timestamp -> ISO string |
| `time_since(past)` | `"2 days ago"`, `"just now"` |
| `time_until_due(due)` | `"in 3 hours"`, `"overdue by 2 days"` |

#### `utils/logging.py`

- Colored console logging via `colorlog` (logger name: `aioka`)
- Optional file logging to `logs/aioka.log` (rotating, 10MB, 3 backups) via `LOG_TO_FILE=true`

---

## Frontend

### Frontend Directory Structure

```
frontend/src/
├── app/
│   ├── layout.tsx                       # Root: AuthProvider, Be Vietnam Pro font, SpeedInsights
│   ├── page.tsx                         # Landing: HeroSection, AgentProfiles, PowerUps, HowItWorks, Footer
│   ├── globals.css
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── dashboard/
│       ├── layout.tsx                   # Sidebar + NavBar + content area
│       ├── page.tsx                     # Welcome + user info
│       ├── agents/page.tsx              # AgentList
│       ├── agents/(id)/page.tsx         # Agent detail
│       ├── tasks/page.tsx               # TaskList
│       ├── tasks/(id)/page.tsx          # Task detail + AgentChatPanel
│       ├── projects/page.tsx            # ProjectList (local state only)
│       ├── projects/(id)/page.tsx       # Project detail
│       ├── activity/page.tsx            # Placeholder
│       ├── notifications/page.tsx       # Placeholder
│       └── settings/page.tsx            # Placeholder
│
├── components/
│   ├── Homepage/                        # HeroSection, AgentProfiles, AgentCard, PowerUps,
│   │                                    # HowItWorks, Footer, MotionWrapper
│   ├── Agent/                           # AgentList, AgentCard, CreateAgentModal
│   ├── Tasks/                           # TaskList, TaskCard, CreateEditTaskModal
│   ├── Projects/                        # ProjectList, ProjectCard, CreateEditProjectModal
│   ├── AgentChat/                       # AgentChatPanel
│   ├── Sidebar/                         # Sidebar (pill-shaped, fixed left, Iconsax icons)
│   ├── NavBar/                          # NavBar (search, notifications, user menu)
│   ├── AuthForm/                        # Shared login/register form
│   └── ui/                              # Radix/Shadcn: button, card, badge, input, textarea,
│                                        # dialog, select, scroll-area, dropdown-menu
│
├── context/
│   ├── AuthProvider.tsx                 # JWT decode, useAuth() hook
│   └── ProtectedRoute.tsx              # Redirect guard
│
├── models/                              # TypeScript interfaces (Firestore-aligned)
│   ├── UserModel.ts
│   ├── AgentModel.ts
│   ├── TaskModel.ts
│   ├── ProjectModel.ts
│   └── NotificationModel.ts
│
├── types/                               # Lightweight shared types
│   ├── tasks.ts                         # TaskStatus, TASK_STATUSES, statusColor
│   ├── agents.ts                        # Agent
│   ├── projects.ts                      # Project
│   └── chat.ts                          # Message
│
├── lib/
│   ├── api.ts                           # apiPost, apiGet, apiPut, apiDelete (with auth headers)
│   ├── auth.ts                          # signUp, signIn, logout, getCurrentUser
│   ├── firebase.ts                      # Firebase client init + Firestore + Auth
│   └── utils.ts                         # cn() (clsx + tailwind-merge)
│
└── hooks/
    └── userUser.ts                      # Placeholder
```

### Pages & Routing

| Route | Description | Status |
|-------|-------------|--------|
| `/` | Landing page — animated hero (GSAP typewriter), agent showcase, features, how-it-works | Done |
| `/login` | Login form -> JWT stored in localStorage | Done |
| `/register` | Register form -> user created in Firestore | Done |
| `/dashboard` | Welcome page with user info from JWT | Done |
| `/dashboard/agents` | Agent listing + create modal | Done |
| `/dashboard/agents/(id)` | Agent detail page | Done |
| `/dashboard/tasks` | Task listing + create/edit modal | Done |
| `/dashboard/tasks/(id)` | Task detail + chat panel | Done |
| `/dashboard/projects` | Project listing (local state CRUD, no backend) | Partial |
| `/dashboard/projects/(id)` | Project detail | Partial |
| `/dashboard/activity` | — | Placeholder |
| `/dashboard/notifications` | — | Placeholder |
| `/dashboard/settings` | — | Placeholder |

### Components

#### Landing Page
| Component | Purpose |
|-----------|---------|
| `HeroSection` | GSAP-animated hero with typewriter effect, parallax background orbs |
| `AgentProfiles` | Horizontal scroll showcase of 17 pre-designed agent personas |
| `AgentCard` (Homepage) | Individual agent card with avatar, name, role |
| `PowerUps` | Feature cards: Auto-Task Assignment, Smart Email Drafts, Dynamic Reports |
| `HowItWorks` | Step-by-step platform explanation |
| `Footer` | Site footer |
| `MotionWrapper` | Reusable Framer Motion animation wrapper |

#### Dashboard
| Component | Purpose |
|-----------|---------|
| `Sidebar` | Fixed left (80px), pill-shaped, 7 nav items with Iconsax icons. Active: `#3640FD` |
| `NavBar` | Centered search bar, notification bell (paginated dropdown, mock data), user avatar/name dropdown (settings, logout) |
| `AgentList` | Fetches and displays user's agents, triggers CreateAgentModal |
| `AgentCard` | Agent card for dashboard context |
| `CreateAgentModal` | Radix Dialog for agent creation |
| `TaskList` | Fetches and displays tasks with status filtering |
| `TaskCard` | Task card with color-coded status badge |
| `CreateEditTaskModal` | Radix Dialog for task create/edit |
| `ProjectList` | Project listing |
| `ProjectCard` | Project card with status badge |
| `CreateEditProjectModal` | Radix Dialog for project create/edit |
| `AgentChatPanel` | Chat interface: send messages, display conversation history |
| `AuthForm` | Shared login/register form used by both auth pages |

#### UI Primitives (Shadcn/Radix)
`Button` (CVA variants), `Card`, `Badge`, `Input`, `Textarea`, `Dialog`, `Select`, `ScrollArea`, `DropdownMenu`

### Context & Auth

#### `AuthProvider`
- Wraps entire app at root layout level
- On mount: reads `access_token` from localStorage, base64-decodes JWT payload
- Extracts: `uid`, `firstName`, `lastName`, `email`, `photoURL`, `emailVerified`, `phoneNumber`, `createdAt`, `lastLogin`
- Exposes `useAuth()` hook: `{isAuthenticated, token, userData}`

#### `ProtectedRoute`
- Checks for `access_token` in localStorage
- Redirects to `/login` if missing

### Models & Types

#### Models (`models/`)

| Model | Fields |
|-------|--------|
| `UserModel` | uid, firstName, lastName, email, photoURL?, emailVerified, createdAt?, lastLogin?, phoneNumber? |
| `AgentModel` | id, name, role, description?, capabilities?, created_at?, model? |
| `TaskModel` | id, title, description, dueDate?, scheduledAt?, status (TaskStatus), agentId?, projectId?, output?, createdAt?, updatedAt? |
| `ProjectModel` | id, title, description?, ownerId, agentIds?, createdAt?, updatedAt?, deadline?, status (active/paused/completed) |
| `NotificationModel` | id, title, message, read, createdAt |

#### Types (`types/`)

| Type | Definition |
|------|-----------|
| `TaskStatus` | `'To Do' \| 'In Progress' \| 'Scheduled' \| 'Postponed' \| 'Done' \| 'Cancelled' \| 'Failed'` |
| `TASK_STATUSES` | Array of all TaskStatus values |
| `statusColor` | Maps each TaskStatus to a Tailwind color class |
| `Agent` | `{id, name, role, description?, capabilities?, created_at?}` |
| `Project` | `{id, title, description?, ownerId, agentIds?, timestamps, deadline?, status}` |
| `Message` | `{sender: 'user' \| 'agent', message, createdAt}` |

### Lib & Utilities

#### `lib/api.ts`
Centralized HTTP client. All methods attach `Authorization: Bearer` header from localStorage and use `NEXT_PUBLIC_API_URL`.

| Function | Method |
|----------|--------|
| `apiPost<T>(endpoint, body)` | POST |
| `apiGet<T>(endpoint)` | GET |
| `apiPut<T>(endpoint, body)` | PUT |
| `apiDelete(endpoint)` | DELETE |

#### `lib/auth.ts`
Auth-specific functions built on `lib/api.ts`:

| Function | Purpose |
|----------|---------|
| `signUp(email, password, displayName)` | POST `/auth/register` |
| `signIn(email, password)` | POST `/auth/login`, stores token |
| `logout()` | Removes token from localStorage |
| `getCurrentUser()` | GET `/auth/me` |

#### `lib/firebase.ts`
Firebase client SDK init with env vars. Exports `db` (Firestore) and `auth` (with `browserLocalPersistence`).

#### `lib/utils.ts`
`cn()` — `clsx` + `tailwind-merge` for conditional class composition.

---

## Data Models (Firestore)

### `users` collection

| Field | Type | Description |
|-------|------|-------------|
| `uid` | string | Document ID |
| `email` | string | User email |
| `displayName` | string | Full name |
| `photoURL` | string | Auto-generated avatar URL |
| `password` | string | Bcrypt hash |
| `createdAt` | timestamp | Registration time |
| `lastLogin` | timestamp | Last login time |

### `agents` collection

| Field | Type | Description |
|-------|------|-------------|
| `uid` | string | Owner user ID |
| `name` | string | Agent name |
| `role` | string | Agent role/title |
| `description` | string | Claude-generated or user-provided |
| `capabilities` | string[] | Enhanced list of skills |
| `created_at` | timestamp | Creation time |
| `model` | string? | Claude model override |

### `tasks` collection

| Field | Type | Description |
|-------|------|-------------|
| `ownerId` | string | Owner user ID |
| `title` | string | Task title |
| `description` | string? | Task description |
| `status` | string | To Do, In Progress, Scheduled, Postponed, Done, Cancelled, Failed |
| `dueDate` | datetime? | Scheduled execution time |
| `agentId` | string? | Assigned agent ID |
| `projectId` | string? | Parent project ID |
| `output` | string? | Claude's response / execution result |
| `createdAt` | timestamp | Creation time |
| `updatedAt` | timestamp | Last update time |

### `tasks/{taskId}/messages` subcollection

| Field | Type | Description |
|-------|------|-------------|
| `sender` | string | `"user"` or `"agent"` |
| `message` | string | Message content |
| `createdAt` | timestamp | Message time |

---

## Authentication Flow

```
1. User submits email + password on /login or /register

2. Backend validates credentials (bcrypt verify)
   Returns generic "Invalid email or password" on any failure

3. Backend creates JWT with payload:
   {uid, email, firstName, lastName, photoURL, emailVerified,
    phoneNumber, createdAt, lastLogin, exp, iat}
   Token expires in 24 hours (HS256)

4. Frontend stores JWT as `access_token` in localStorage

5. AuthProvider decodes JWT payload (base64) on app load
   Populates userData context for all components

6. All API requests attach `Authorization: Bearer <token>` header
   via centralized api.ts client

7. Backend `get_current_user()` dependency:
   - Decodes JWT
   - Fetches fresh user data from Firestore
   - Returns user dict or raises 401

8. ProtectedRoute component redirects to /login if no token found
```

---

## Task Execution Flow

```
1. User creates a task (optionally assigns an agent and due date)

2a. No dueDate -> Immediate execution:
    ├── Status set to "In Progress"
    ├── FastAPI BackgroundTasks triggers run_and_update_task()
    ├── Fetches agent data from Firestore
    ├── Constructs prompt: agent role/capabilities + task title/description
    ├── Calls Claude API via call_claude()
    ├── Stores result in task.output
    ├── Saves response to tasks/{id}/messages subcollection
    └── Status updated to "Done" (or "Failed" on error)

2b. dueDate set -> Scheduled execution:
    ├── Status set to "Scheduled"
    ├── Background worker (when running) scans for due tasks
    └── On due: In Progress -> execute -> Done/Failed

3. User actions:
    ├── Cancel: "Scheduled"/"Processing" -> "Cancelled"
    └── Postpone: "Scheduled" -> "Postponed" (with new dueDate)

4. Chat: User sends follow-up messages via /tasks/chat
    ├── Prompt includes agent context + task context + user message
    ├── Claude responds based on expertise
    └── Both messages stored in tasks/{id}/messages
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `JWT_SECRET_KEY` | Yes | — | JWT signing secret (HS256) |
| `ANTHROPIC_API_KEY` | Yes | — | Anthropic API key |
| `FIREBASE_PROJECT_ID` | Yes | — | Firebase project ID |
| `GOOGLE_APPLICATION_CREDENTIALS` | No | `firebase.json` | Path to service account JSON |
| `DEFAULT_CLAUDE_MODEL` | No | `claude-sonnet-4-20250514` | Claude model |
| `ENVIRONMENT` | No | `development` | Enables DEBUG mode |
| `PROD_FRONTEND_URL` | No | — | Production frontend URL for CORS |
| `LOG_LEVEL` | No | `INFO` | Log level |
| `LOG_TO_FILE` | No | `false` | Enable rotating file logs |

### Frontend (`frontend/.env.local`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | No | `http://localhost:8000` | Backend API base URL |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Yes | — | Firebase API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Yes | — | Firebase auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Yes | — | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Yes | — | Firebase storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Yes | — | Messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Yes | — | Firebase app ID |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Yes | — | Analytics measurement ID |
