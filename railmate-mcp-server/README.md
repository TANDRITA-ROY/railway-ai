# RailMate MCP Server

A Spring Boot service that exposes RailMate's railway tools over the Model Context Protocol (MCP). It lets AI clients search trains, check seat availability, and manage bookings by calling the RailMate backend API.

It runs as a separate project from the main backend. The backend's AI assistant connects to it as an MCP client.

---

## Features
- **Train search:** Find trains between two stations for a journey date.
- **Seat availability:** Check available seats and fare for a train, coach class, and journey.
- **Booking preparation:** Prepare a booking summary and confirmation token. The tool does not create the booking.
- **Booking details and history:** View a booking by ID, or list the authenticated user's bookings.
- **Cancellation:** Prepare a cancellation for a booking, then confirm it.

Tools are described with parameter descriptions and examples (for example, station codes like `HWH` and dates in `yyyy-MM-dd` format), so AI clients can call them correctly.

---

## Technologies
| Technology | Version | Purpose |
|---|---|---|
| Java | 21 | Language |
| Spring Boot | 4.x | Application framework |
| Spring Web MVC | via Boot | HTTP service |
| Spring RestClient | via Boot | Calls the RailMate backend |
| Spring Boot Jackson | via Boot | JSON handling |
| MCP Java SDK (`mcp`) | via Spring AI | Exposes tools to MCP clients |
| Maven | wrapper included | Build tool |

---

## Project structure
```
railmate-mcp-server/
├── pom.xml
└── src/main/java/com/railmate/railmate_mcp_server/
    ├── client/        # RailMate backend API client
    ├── config/        # MCP server configuration
    ├── tool/          # MCP tools (train search, seats, bookings)
    └── RailmateMcpServerApplication.java
```

---

## Configuration

`src/main/resources/application.properties`:

| Property | Default | Description |
|---|---|---|
| `server.port` | `8081` | Port for the MCP server |
| `railmate.backend.base-url` | `http://localhost:8080` | URL of the RailMate backend |

The backend must be running for the tools to return data.

---

## Getting started

### Prerequisites
- Java 21
- The RailMate backend running on port 8080

### Run
```bash
./mvnw spring-boot:run
```
The server starts at `http://localhost:8081`.

### Test
```bash
./mvnw test
```

---

## Limitations
- Depends on the backend being available. It does not cache results.
- Booking and cancellation tools that act on a user's account depend on the backend's authentication. Pass the user's token through the MCP client.
- No authentication on the MCP endpoint itself. Do not expose it publicly without adding it.

## Roadmap
- Authentication on the MCP endpoint
- More automated tests for each tool
- Response caching for train search

---

## Author
[Your name] · [GitHub profile]

## License
[Choose a license, for example MIT]
