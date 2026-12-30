# RailMate – Railway Booking Platform

RailMate is a full-stack railway booking system. Passengers search trains, book seats, manage their bookings, and ask an AI assistant questions. Administrators manage trains, stations, coaches, seat inventory, and users from a separate admin area.

It is built with **Spring Boot 4.1 (Java 21)**, **Vaadin/Hilla** for the web UI, **PostgreSQL** for data, **ChromaDB** for policy search, and **LangChain4j with Ollama** for the AI assistant. A companion **MCP server** exposes railway tools to AI clients.

> **Status:** Learning and demo project. It is not production-ready. Payments and live railway data are not included.

---

## Screenshots

### Login
![Login page](docs/screenshots/01-login.png)

### Dashboard with the Admin link (admin account)
The admin account sees an **Admin** button in the navigation bar, next to the normal passenger links.

![Dashboard for admin account](docs/screenshots/02-dashboard-admin-account.png)

### Admin dashboard
Admins manage railway master data from one place. Each tab has a create form and an editable table with Edit and Delete actions.

![Admin dashboard](docs/screenshots/03-admin-dashboard.png)

### User dashboard (normal passenger)
Passengers do not see the Admin link. They get a railway overview, the AI assistant, and booking navigation.

![User dashboard](docs/screenshots/04-user-dashboard.png)

### My Bookings
Passengers see every booking with its PNR, route, journey date, passenger count, fare, and status (Confirmed or Cancelled). Confirmed bookings can be cancelled from the card.

![My bookings](docs/screenshots/05-my-bookings.png)

---

## Two dashboards, two roles

| | Normal user (passenger) | Admin |
|---|---|---|
| Sign in | Email and password | Email and password |
| Navigation | Dashboard, Book Now, My Bookings, Logout | Dashboard, Book Now, My Bookings, **Admin**, Logout |
| Dashboard | Railway overview, train list, booking information, AI assistant | Same overview, plus the Admin area |
| Search and book trains | Yes | Yes |
| View and cancel own bookings | Yes | Yes |
| Manage trains, stations, stops, coaches, seat inventory | No | Yes |
| Manage users and change roles | No | Yes |


---

## Features

**For passengers**
- Register, log in, and manage your profile
- Search trains between two stations by journey date
- Check seat availability and fare by coach class
- Book tickets for one or more passengers, with a confirmation step before the booking is created
- View all bookings with PNR, route, status, and fare
- Request cancellation of a confirmed booking, with a confirmation step
- Chat with the **RailMate AI Assistant** about trains, seats, and bookings

**For administrators**
- Manage trains (number, name, active status)
- Manage stations (code, name, city, state)
- Manage train stops (the ordered stations on each route)
- Manage coaches (class, number, seat count)
- Manage seat inventory (seats and fare per train, coach, and journey)
- Manage users and change roles

**AI and integration**
- The assistant calls railway tools to search trains, check seats, list bookings, and prepare bookings or cancellations for the user to confirm. It never books without confirmation.
- Railway policy documents are stored as embeddings in ChromaDB and retrieved by semantic search, so the assistant can answer policy questions.
- The **MCP server** exposes the same railway tools to any MCP-compatible client.

---

## Architecture

```
          Browser (Vaadin/Hilla UI)
                    │
                    ▼
 ┌──────────────────────────────────────┐        ┌────────────────────┐
 │  railmate-backend-starter (8080)     │ MCP    │ railmate-mcp-server│
 │  REST API · JWT auth · Vaadin UI     │◄──────►│ (8081)             │
 │  Booking · Admin · AI assistant      │        │ Train & seat tools │
 └──────────┬──────────────┬────────────┘        └──────────┬─────────┘
            │              │                                │
            ▼              ▼                                ▼
     PostgreSQL 17    ChromaDB (policy)           RailMate backend API
                           │
                           ▼
                  Ollama (qwen2.5:3b, nomic-embed-text)
```

---

## Technology stack

| Layer | Technologies |
|---|---|
| Language | Java 21, TypeScript |
| Backend | Spring Boot 4.1.2, Spring Web MVC, Spring Data JPA, Spring Security, Spring Validation, JJWT 0.12.6 |
| Frontend | Vaadin, Hilla, React (Vaadin runtime) |
| Database | PostgreSQL 17 |
| Vector store | ChromaDB 1.5.3 |
| AI | LangChain4j 1.22.0 (Ollama, Chroma, MCP integrations), Ollama with `qwen2.5:3b` and `nomic-embed-text` |
| MCP server | Spring Boot 4.x, MCP Java SDK |
| Build and local services | Maven wrapper, Docker Compose |

---

## Repository structure

```
railway-ai/
├── README.md                     ← this file
├── docs/screenshots/             ← screenshots used in this README
├── railmate-backend-starter/     ← main Spring Boot app (API, UI, AI assistant)
│   └── README.md                 ← backend details, endpoints, configuration
└── railmate-mcp-server/          ← MCP server for railway tools
    └── README.md                 ← MCP server details and configuration
```

---

## Getting started

### Prerequisites
- Java 21
- Docker Desktop
- [Ollama](https://ollama.com) with the models below (only needed for the AI assistant)
  ```bash
  ollama pull qwen2.5:3b
  ollama pull nomic-embed-text
  ```

### 1. Start PostgreSQL and ChromaDB
```bash
cd railmate-backend-starter
docker compose up -d
```

### 2. Set the JWT secret
The backend requires a Base64-encoded secret:
```bash
export JWT_SECRET=$(openssl rand -base64 32)
```

### 3. Run the backend
```bash
./mvnw spring-boot:run
```
Open **http://localhost:8080/RailMateView** in your browser.

### 4. Run the MCP server (optional, needed for AI train and seat tools)
```bash
cd ../railmate-mcp-server
./mvnw spring-boot:run
```
The MCP server runs on port 8081 and calls the backend on port 8080.

For environment variables, API endpoints, and project details, see the README in each subfolder.

---

## Limitations
- No real payment processing.
- No seat locking, so two users can compete for the last seat at the same moment.
- No waitlist (RAC) or partial cancellation.
- Sample train data, not live railway data.
- The AI assistant depends on a local Ollama model, so speed and answer quality depend on your hardware.

## Roadmap
- Seat locking with optimistic concurrency control
- Waitlist and RAC handling
- Payment gateway integration
- Flyway database migrations
- Live railway data integration

---

## Author
[Tandrita Roy] · https://github.com/TANDRITA-ROY

