# RailMate Backend

RailMate is a railway booking backend built with Spring Boot. It covers train search, seat availability, a two-step booking and cancellation flow, JWT authentication, a Vaadin/Hilla web frontend, and an AI assistant that answers railway questions and uses live train data through the Model Context Protocol (MCP).

> **Status:** Learning project and demo. Not production-ready. Payments, seat locking, and live railway data integrations are not implemented yet.

---

## Features

### Booking platform
- **Accounts:** Registration, login, profile view and update, and role changes (`/api/auth`, `/api/users`).
- **Stations, trains, and stops:** Manage stations, trains, ordered train stops, and coaches with classes and seat counts.
- **Seat inventory:** Available seats and fare per train, coach, origin, destination, and journey date.
- **Train search:** Find trains between two stations (`/api/trains`, `/api/seats`).
- **Two-step booking:** Prepare a booking to get a summary and confirmation token, then confirm it. The booking is only created after confirmation (`/api/bookings`).
- **Two-step cancellation:** Request a cancellation to see a preview, then confirm it (`/api/bookings/{id}/cancellation-request`, `/cancel`, `/confirm`).
- **Passengers and tickets:** Passenger details per booking, and tickets with PNR numbers and status.
- **Booking history:** A user's bookings, plus lookup by user for admins.

### Validation and errors
- Bean validation on request bodies.
- A global exception handler returns 400 for invalid input, 404 for missing records, and 409 for database conflicts.
- Booking rules reject past journey dates and bookings made for another user.

### Security
- JWT authentication with a configurable token lifetime.
- Passwords hashed with BCrypt.
- Users can only create and view their own bookings.

### AI railway assistant
- Chat endpoint (`/api/ai/chat`) backed by a LangChain4j assistant running on a local Ollama model.
- Keeps the last 20 messages of each conversation in memory.
- Calls tools to search trains, check seat availability and fare, list a user's bookings, and prepare bookings or cancellations for the user to confirm.
- The assistant never books directly. A booking is created only after the user confirms the prepared summary.
- **Policy knowledge base:** Policy documents are stored as embeddings in ChromaDB and retrieved by semantic search (`/api/knowledge`), so the assistant can answer policy questions such as cancellation rules.

### MCP integration
- The backend connects to the separate `railmate-mcp-server` project as an MCP client, so the AI assistant uses the same train search and seat tools exposed there.

---

## Technologies

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Java | 21 | Language |
| Spring Boot | 4.1.2 | Application framework |
| Spring Web MVC | via Boot | REST API |
| Spring Data JPA / Hibernate | via Boot | Database access |
| Spring Validation | via Boot | Request validation |
| Spring Security | via Boot | Authentication and password hashing |
| JJWT | 0.12.6 | JWT creation and verification |
| Spring Docker Compose | via Boot | Starts local services during development |

### Data
| Technology | Purpose |
|---|---|
| PostgreSQL 17 | Main relational database |
| ChromaDB 1.5.3 | Vector store for policy embeddings |

### AI
| Technology | Version | Purpose |
|---|---|---|
| LangChain4j | 1.22.0 | AI services, tool calling, chat memory |
| LangChain4j Ollama | 1.22.0 | Local chat model integration |
| LangChain4j Chroma | 1.22.0-beta32 | Vector store integration |
| LangChain4j MCP | 1.22.0-beta32 | MCP client |
| Ollama | - | Local models: `qwen2.5:3b` (chat) and `nomic-embed-text` (embeddings) |

### Frontend
| Technology | Purpose |
|---|---|
| Vaadin | Web UI framework with Spring integration |
| Hilla | Type-safe Java-to-TypeScript endpoints |
| TypeScript | Frontend types and components |
| React | Vaadin's frontend runtime |

### Tooling
- Maven with the Maven wrapper (`mvnw`)
- Vaadin Maven plugin
- Docker Compose for PostgreSQL and ChromaDB

---

## Project structure

```
railmate-backend/
├── docker-compose.yml        # PostgreSQL and ChromaDB
├── pom.xml
├── src/main/java/com/railmate/
│   ├── ai/                   # AI assistant, knowledge base, chat endpoints
│   ├── config/               # Password encoder and other beans
│   ├── controller/           # REST controllers
│   ├── dto/                  # Request and response objects
│   ├── entity/               # JPA entities
│   ├── exception/            # Custom exceptions and global handler
│   ├── repository/           # Spring Data repositories
│   ├── security/             # JWT service and authentication filter
│   ├── service/              # Business logic
│   └── tool/                 # AI tools (train search, bookings, seats)
└── src/main/
    ├── frontend/             # Vaadin/Hilla views, components, and types
    └── resources/
        └── application.properties
```

---

## Getting started

### Prerequisites
- Java 21
- Docker Desktop
- [Ollama](https://ollama.com), with these models pulled:
  ```bash
  ollama pull qwen2.5:3b
  ollama pull nomic-embed-text
  ```
- The MCP server (`railmate-mcp-server`) running on port 8081, if you want the AI assistant to search trains and seats

### 1. Start PostgreSQL and ChromaDB
```bash
docker compose up -d
```

### 2. Set environment variables

| Variable | Required | Description |
|---|---|---|
| `JWT_SECRET` | Yes | Base64-encoded secret. Generate with `openssl rand -base64 32` |
| `JWT_EXPIRATION` | No | Token lifetime in milliseconds (default `3600000`) |
| `DB_URL` | No | JDBC URL (default `jdbc:postgresql://localhost:5432/railmate_db`) |
| `DB_USERNAME` | No | Database user (default `railmate_user`) |
| `DB_PASSWORD` | No | Database password (default `railmate_dev`) |

Never commit real secrets. Keep them in environment variables or a `.env` file, which `.gitignore` excludes.

### 3. Run the backend
```bash
./mvnw spring-boot:run
```
The app runs at `http://localhost:8080`.

---

## API overview

| Area | Base path | Main operations |
|---|---|---|
| Auth | `/api/auth` | Register, login |
| Users | `/api/users` | List, get, update, change role, `/me` |
| Stations | `/api/stations` | CRUD |
| Trains | `/api/trains` | CRUD, search |
| Train stops | `/api/train-stops` | CRUD |
| Coaches | `/api/coachs` | CRUD |
| Seat inventory | `/api/seat-inventory` | CRUD, availability |
| Seats | `/api/seats` | Search and availability |
| Bookings | `/api/bookings` | Prepare, confirm, cancel, user bookings |
| Passengers | `/api/passengers` | CRUD |
| Tickets | `/api/tickets` | CRUD |
| AI assistant | `/api/ai/chat` | Chat with the railway assistant |
| Knowledge base | `/api/knowledge` | Store and search policy documents |

Most endpoints require `Authorization: Bearer <token>`.

---

## Example requests

Register a user:
```json
{ "name": "Tandrita", "email": "tandrita@example.com", "password": "use-a-strong-password" }
```

Create a station:
```json
{ "code": "HWH", "name": "Howrah Junction", "city": "Howrah", "state": "West Bengal" }
```

Create a train:
```json
{ "trainNumber": "12301", "name": "Howrah Rajdhani", "active": true }
```

---

## Limitations
- No real payment processing.
- No seat locking, so two users can compete for the last seat.
- No waitlist (RAC) or partial cancellation.
- `ddl-auto=update` is for development only. Use Flyway migrations in production.
- Sample train data only, not live railway data.
- AI response quality and speed depend on your local Ollama model and hardware.

## Roadmap
- Optimistic locking on seat inventory
- Waitlist and RAC handling
- Payment gateway integration
- Flyway migrations
- Live railway data integration
- Broader automated tests

---

## Author
[Your name] · [GitHub profile]

## License
[Choose a license, for example MIT]
