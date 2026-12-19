# Study Buddy — Architecture, Database Design & API Reference

This document summarizes what has been built so far in `Interview/`, including the database schema, backend API structure, and frontend workspace.

---

## 1. What We Have Built So Far

- **Open-Access Authentication:** JWT-based registration and login (`/api/v1/auth/*`) with no admin/student role restrictions—any registered user can create templates, upload study documents, and take interviews.
- **UI Redesign (Browser-AI Style):**
  - Light mode default (`#fafafa`, `#ffffff`, `#5b45e0`) + Dark mode toggle (`#0a0a0b`, `#141416`, `#7c5cff`) persisted in `localStorage`.
  - Collapsible sidebar (`240px` expanded / `68px` icon-only rail).
  - **Interview Readiness Hub** (`DashboardPage.tsx`) with readiness score, completed interview stats, recent sessions, RAG knowledge base, and practice template configurator.
- **Interview Modes:**
  - **DSA Coding** (`DSATestWorkspacePage.tsx`) with **Monaco Editor** (`Python 3`, `JavaScript`, `Java` dropdown), local test-case runner (`DSAExecutor`), and AI problem generator.
  - **1-on-1 Chat**, **1-on-1 Voice** (WebSocket), **System Design**, and **Full Flow** multi-stage interviews.
- **RAG Document Ingestion:** Upload PDF, DOCX, or TXT files, chunk and index them in **ChromaDB** for context-aware interview questions.
- **Analytics & Scorecard:** Per-session evaluation breakdown (`AnalyticsDashboard.tsx`).

---

## 2. Database Design (PostgreSQL)

| Table | Model | Purpose |
| :--- | :--- | :--- |
| `users` | `User` | Registered user accounts (`id`, `name`, `email`, `hashed_password`, `role`, `created_at`) |
| `uploaded_documents` | `UploadedDocument` | Uploaded PDF/DOCX/TXT metadata, `content_hash`, `status` (`PROCESSING`, `READY`, `FAILED`), `uploaded_by` |
| `interview_configurations` | `InterviewConfiguration` | Practice templates (`title`, `topics`, `difficulty`, `duration_minutes`, `num_questions`, `interview_mode`, `dsa_problems`, `invite_code`, `created_by`) |
| `interview_sessions` | `InterviewSession` | Active/completed sessions (`config_id`, `user_id`, `status`, `overall_score`, `attempt_count`, `is_disqualified`, `started_at`, `completed_at`) |
| `questions` | `Question` | Generated or configured questions per session |
| `answers` | `Answer` | Candidate responses linked to `session_id` and `question_id` |
| `evaluations` | `Evaluation` | Rubric scores (`technical_accuracy`, `clarity`, `relevance`, `completeness`, feedback) per answer/session |

### Key Relationships
- `User` 1 → N `UploadedDocument`
- `User` 1 → N `InterviewConfiguration`
- `InterviewConfiguration` 1 → N `InterviewSession`
- `InterviewSession` 1 → N `Question` → 1 `Answer` → 1 `Evaluation`

---

## 3. Backend API Structure (`/api/v1`)

### Authentication (`/auth`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new user and return JWT |
| `POST` | `/auth/login` | Authenticate user and return JWT |
| `GET` | `/auth/me` | Get current authenticated user |

### Knowledge Base / Documents (`/documents`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/documents/upload` | Upload & index PDF, DOCX, or TXT into ChromaDB |
| `GET` | `/documents` | List uploaded documents |
| `DELETE` | `/documents/{document_id}` | Delete document and its vector embeddings |

### Interviews & Sessions (`/interviews`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/interviews/configure` | Create a new interview template |
| `GET` | `/interviews/configurations` | List all interview templates |
| `PUT` | `/interviews/configurations/{config_id}` | Update an interview template |
| `DELETE` | `/interviews/configurations/{config_id}` | Delete an interview template |
| `GET` | `/interviews/invite/{invite_code}` | Get template details by invite code |
| `POST` | `/interviews/start-by-invite/{invite_code}` | Start a session from an invite link |
| `POST` | `/interviews/start` | Start a new interview session |
| `GET` | `/interviews/sessions/list` | List interview sessions |
| `GET` | `/interviews/{session_id}` | Get session details |
| `POST` | `/interviews/{session_id}/increment-attempt` | Track tab-exit / proctoring attempts |
| `POST` | `/interviews/{session_id}/question` | Generate next adaptive question |
| `POST` | `/interviews/{session_id}/answer` | Submit answer and evaluate |
| `POST` | `/interviews/{session_id}/complete` | Complete interview & compute final score |

### DSA Coding (`/dsa`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/dsa/generate-problem` | Generate a DSA problem with test cases via Gemini |
| `POST` | `/dsa/run-code` | Execute Python, JavaScript, or Java against sample test cases |
| `POST` | `/dsa/submit-solution` | Run all test cases + evaluate complexity/quality with Gemini |

### Voice & Dashboard
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `WS` | `/interviews/{session_id}/voice` | Real-time voice interview WebSocket |
| `POST` | `/interviews/{session_id}/voice/complete` | Complete voice interview & save transcript |
| `GET` | `/dashboard/{session_id}` | Get session analytics & evaluation summary |

---

## 4. Frontend Structure (`frontend/src`)

- `pages/LoginPage.tsx` — Sign in & registration
- `pages/DashboardPage.tsx` — Interview Readiness Hub, RAG upload, template builder
- `pages/SessionsPage.tsx` — Session history & scorecards
- `pages/AnalyticsDashboard.tsx` — Detailed per-session evaluation report
- `pages/DSATestWorkspacePage.tsx` — Monaco Editor + test case runner (`Python 3`, `JavaScript`, `Java`)
- `pages/InterviewPage.tsx` — Chat / Voice / System Design / Full-Flow interview workspace
- `pages/TestInvitePage.tsx` — Invite link landing page
- `components/Layout.tsx` & `components/Sidebar.tsx` — Collapsible sidebar + Light/Dark theme toggle
