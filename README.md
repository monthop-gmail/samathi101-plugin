# samathi101 MCP SSE Plugin

MCP (Model Context Protocol) SSE Server plugin สำหรับ [Claude Code](https://docs.anthropic.com/en/docs/claude-code) เชื่อมต่อไปยัง [samathi101.com](https://samathi101.com) (สถาบันพลังจิตตานุภาพ)

## Architecture

```
Claude Code ──(SSE/HTTP)──▶ MCP Server (Docker :3001) ──(future)──▶ samathi101.com
```

## Tools

| Tool | Description | Parameters |
|------|-------------|------------|
| `samathi101_list_courses` | รายการคอร์สสมาธิ | `level?`: beginner / intermediate / advanced |
| `samathi101_list_branches` | รายการสาขาสถาบันพลังจิตตานุภาพ | `region?`: ภูมิภาคหรือชื่อสาขา |
| `samathi101_get_news` | ข่าวสารและประกาศ | `limit?`: จำนวนข่าว 1-10 |

## Quick Start

### 1. Build & Start

```bash
docker compose up --build -d
```

### 2. Verify

```bash
curl http://localhost:3001/health
```

### 3. Configure Claude Code

สร้างไฟล์ `.mcp.json` ที่ root ของ project:

```json
{
  "mcpServers": {
    "samathi101": {
      "type": "sse",
      "url": "http://localhost:3001/sse"
    }
  }
}
```

### 4. Restart Claude Code

```bash
/exit
cd /path/to/project && claude
```

> Claude Code ต้อง restart ทุกครั้งที่แก้ไข `.mcp.json`

## Project Structure

```
samathi101-plugin/
├── .mcp.json                # Claude Code MCP config
├── docker-compose.yml       # Docker Compose
├── Dockerfile               # Multi-stage build (Node 20 Alpine)
├── package.json
├── tsconfig.json
├── docs/
│   ├── setup-guide.md       # Setup guide (Thai)
│   └── troubleshooting.md   # Bugs & fixes
└── src/
    ├── index.ts             # MCP SSE Server (Express + SSEServerTransport)
    ├── types.ts             # TypeScript interfaces
    └── tools/
        ├── index.ts         # Tool exports
        ├── courses.ts       # Mock: คอร์สสมาธิ
        ├── branches.ts      # Mock: สาขา
        └── news.ts          # Mock: ข่าวสาร
```

## Tech Stack

- **Runtime**: Node.js 20 (Alpine)
- **Language**: TypeScript (ESM)
- **MCP SDK**: `@modelcontextprotocol/sdk` v1 (SSEServerTransport)
- **HTTP**: Express 4
- **Validation**: Zod
- **Container**: Docker Compose

## Commands

| Command | Description |
|---------|-------------|
| `docker compose up --build -d` | Build & start |
| `docker compose down` | Stop |
| `docker logs -f samathi101-mcp` | Follow logs |
| `curl http://localhost:3001/health` | Health check |

## Documentation

- [Setup Guide](docs/setup-guide.md) - คู่มือติดตั้งฉบับเต็ม
- [Troubleshooting](docs/troubleshooting.md) - ปัญหาที่พบและวิธีแก้

## License

MIT
