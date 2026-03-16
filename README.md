# Aikoa

**Your sleepless team of digital agents.**

Aikoa is an AI-powered task management platform where you design intelligent agents — each with a name, role, and capabilities — then assign them tasks and let them work autonomously using Claude (Anthropic). Chat with your agents in real time, track task progress through a full lifecycle, and scale your workflow with a team that never sleeps.

> Built with Next.js 15, FastAPI, Claude Sonnet 4, and Google Cloud Firestore.

<!-- Add screenshots here after deploying -->
<!-- ![Aikoa Dashboard](docs/screenshots/dashboard.png) -->

---

## Features

**Agent System**
- Create custom AI agents with specific roles and capabilities
- Descriptions and capabilities auto-refined by Claude
- 17 pre-designed agent personas (Val, Coddy, Dreea, Safi, and more)

**Task Management**
- Full lifecycle: To Do, In Progress, Scheduled, Postponed, Done, Cancelled, Failed
- Immediate execution (no due date) or scheduled for later
- Background task processing with automatic status updates

**Agent Chat**
- Real-time conversation with agents within each task
- Full message history stored per task
- Context-aware responses based on agent role and task details

**Dashboard**
- Animated landing page with GSAP and Framer Motion
- Pill-shaped sidebar navigation with Iconsax icons
- Search bar, notification dropdown, user profile menu

---

## Tech Stack

| Layer | Stack |
|-------|-------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS 4, Radix UI, Framer Motion, GSAP |
| Backend | FastAPI, Python 3.12+, Pydantic 2, Uvicorn |
| Database | Google Cloud Firestore |
| AI | Anthropic SDK (Claude Sonnet 4) |
| Auth | JWT (HS256), bcrypt, OAuth2 Bearer |

---

## Quick Start

### Prerequisites

- Python 3.12+
- Node.js 18+
- A Firebase project with Firestore enabled
- An [Anthropic API key](https://console.anthropic.com/)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Copy the example env and fill in your values:

```bash
cp .env.example .env
```

Place your Firebase service account JSON at `backend/core/firebase/firebase_credentials.json`.

```bash
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
```

```bash
cp .env.local.example .env.local
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## API Overview

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Login, returns JWT |
| GET | `/auth/me` | Get current user |

### Agents
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/agents` | Create agent |
| GET | `/agents` | List your agents |
| DELETE | `/agents/{id}` | Delete agent |
| POST | `/agents/{id}/perform/{task_id}` | Execute task with agent |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/tasks` | Create task |
| GET | `/tasks` | List your tasks |
| GET | `/tasks/{id}` | Get task details |
| PUT | `/tasks/{id}` | Update task |
| DELETE | `/tasks/{id}` | Delete task |
| POST | `/tasks/{id}/cancel` | Cancel task |
| POST | `/tasks/{id}/postpone` | Postpone task |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/tasks/chat` | Send message to agent |
| POST | `/tasks/chat/save` | Save message batch |
| GET | `/tasks/{id}/chat` | Get chat history |

Full endpoint documentation with request/response schemas: [ARCHITECTURE.md](ARCHITECTURE.md)

---

## Project Structure

```
Aikoa/
├── backend/
│   ├── main.py                    # FastAPI app entry point
│   ├── core/                      # Config, auth, Firebase, Claude service
│   ├── interfaces/api/
│   │   ├── routes/                # auth, agents, tasks, chat endpoints
│   │   ├── schemas/               # Pydantic request/response models
│   │   └── service/               # Agent + task business logic
│   ├── background/                # Scheduled task workers
│   └── utils/                     # Time helpers, logging
│
├── frontend/
│   ├── src/app/                   # Next.js pages (landing, auth, dashboard)
│   ├── src/components/            # UI components (Agent, Tasks, Chat, Sidebar, NavBar)
│   ├── src/context/               # AuthProvider, ProtectedRoute
│   ├── src/lib/                   # API client, Firebase init, auth helpers
│   ├── src/models/                # TypeScript interfaces
│   └── src/types/                 # Shared type definitions
│
├── .gitignore
├── ARCHITECTURE.md                # Detailed technical documentation
└── README.md
```

---

## Environment Variables

See [`backend/.env.example`](backend/.env.example) and [`frontend/.env.local.example`](frontend/.env.local.example) for all required variables.

| Variable | Where | Required |
|----------|-------|----------|
| `JWT_SECRET_KEY` | Backend | Yes |
| `ANTHROPIC_API_KEY` | Backend | Yes |
| `FIREBASE_PROJECT_ID` | Backend | Yes |
| `NEXT_PUBLIC_API_URL` | Frontend | No (defaults to `localhost:8000`) |
| `NEXT_PUBLIC_FIREBASE_*` | Frontend | Yes (6 Firebase config values) |

---

## Roadmap

- [x] Agent CRUD with Claude-enhanced capabilities
- [x] Task lifecycle management (7 statuses)
- [x] Task execution via Claude
- [x] Agent chat within task context
- [x] JWT authentication with protected routes
- [x] Animated landing page
- [ ] Projects — group tasks and agents
- [ ] Background task scheduler integration
- [ ] Notifications system
- [ ] Activity feed
- [ ] User settings
- [ ] Search functionality
- [ ] Analytics dashboard

---

## Architecture

For detailed technical documentation including module breakdowns, data models, authentication flow, task execution flow, and Firestore schema, see [ARCHITECTURE.md](ARCHITECTURE.md).

---

## License

All rights reserved. @macitch &copy; 2026.

**Author:** [@macitch](https://www.github.com/macitch)
