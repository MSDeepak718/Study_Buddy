# Study Buddy — Implementation Roadmap & Architecture

## Architecture Overview

Rather than rewriting the existing application, Study Buddy evolves incrementally on its current stack (**FastAPI, React + TypeScript, PostgreSQL, Gemini, ChromaDB**) by organizing into well-defined logical services before introducing microservices or complex multi-agent orchestration.

```
┌─────────────────────────────────────────────────────────────────┐
│                    React + TypeScript                           │
│     Student App · Interview Workspace · College Dashboard       │
└───────────────────────────────┬─────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────┐
│                       FastAPI Backend                           │
│    Authentication · API · Tenant Isolation · Session Mgmt       │
├─────────────────┬─────────────────┬─────────────────────────────┤
│ Interview Engine│Evaluation Engine│         RAG Engine          │
│ Adaptive Qs     │ Technical Score │ Resume · Docs · Project     │
│ Follow-ups      │ Communication   │ Knowledge                   │
│ Interview Stages│ Rubrics         │                             │
├─────────────────┴─────────────────┴─────────────────────────────┤
│                       Readiness Engine                          │
│        Weakness Detection · Practice Plans · Progress           │
└───────────────────────────────┬─────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────┐
│                   Data & Infrastructure                         │
│ PostgreSQL · ChromaDB · Redis · Workers · Isolated Code Exec    │
└─────────────────────────────────────────────────────────────────┘
```

### Architectural Principles
- **Incremental evolution:** Keep FastAPI, React, PostgreSQL, Gemini, and ChromaDB; separate logical services cleanly before considering microservices.
- **Structured LLM calls first:** Avoid premature multi-agent complexity; introduce agents only when they solve a concrete orchestration problem.
- **Transparent scoring:** Use a documented, validated rubric rather than opaque AI-generated numbers.

---

## Progress Tracker

### Completed So Far
- [x] **Core Stack & Infrastructure:** FastAPI backend, React + TypeScript frontend, PostgreSQL (Docker), Gemini, and ChromaDB
- [x] **Open-Access Authentication:** JWT-based register/login with open access for all users (removed admin/student role restrictions)
- [x] **UI Redesign (Browser-AI Style):** Light/Dark theme toggle, collapsible polished sidebar, Interview Studio dashboard, and Sessions/Analytics views
- [x] **Interview Modes:** Standalone (DSA Coding, System Design, 1-on-1 Chat, 1-on-1 Voice) and Full-Flow multi-stage interviews
- [x] **RAG Document Ingestion:** PDF, DOCX, and TXT upload with ChromaDB vector indexing
- [x] **Product & Roadmap Docs:** `PRODUCT_OVERVIEW.md` and `ROADMAP.md`

### Remaining / Up Next

| Phase | Work | Priority | Status |
| :--- | :--- | :--- | :--- |
| **1** | Session ownership enforcement, isolated code-execution sandbox & hidden-test fixes | **Critical** | `[ ]` |
| **2** | Adaptive interview engine and improved transparent evaluation rubric | **Very High** | `[ ]` |
| **3** | Communication coach and speech analytics | **Very High** | `[ ]` |
| **4** | Resume and project deep-dive intelligence | **Very High** | `[ ]` |
| **5** | Confidence Journey and readiness dashboard | **Very High** | `[ ]` |
| **6** | JD matching and personalised practice plans | **High** | `[ ]` |
| **7** | Peer mock interviews | **Medium** | `[ ]` |
| **8** | College placement dashboard and multi-tenancy | **High (Product Launch)** | `[ ]` |
| **9** | Payments, usage limits, subscriptions, and production deployment | **Launch** | `[ ]` |

---

## Pilot & Validation Strategy

Before scaling the full product, run a pilot with **30–50 students** using comparable interview difficulty and a consistent rubric to gather evidence of measurable improvement:

- **Self-reported confidence** before and after the programme
- **Technical answer accuracy** improvement
- **Answer structure and clarity** improvement
- **Completion rate** of practice sessions
- **Score progression** between first and subsequent mock interviews
