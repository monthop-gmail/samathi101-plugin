# CLAUDE.md - samathi101 MCP SSE Plugin

## Project
MCP SSE Server plugin for Claude Code → samathi101.com
Node.js/TypeScript, Docker Compose, MCP SDK v1

## Build & Run
```bash
docker compose up --build -d
curl http://localhost:3001/health
```

## Key Patterns
- **No `express.json()` globally** - SSEServerTransport reads raw stream
- **New McpServer per SSE connection** - factory pattern via `createServer()`
- **Docker health check** uses `node -e "fetch(...)"` not `wget`
- Tools registered via `server.tool(name, desc, zodSchema, handler)`

## MCP Endpoints
- `GET /sse` - SSE connection
- `POST /messages?sessionId=<id>` - JSON-RPC messages
- `GET /health` - Health check
