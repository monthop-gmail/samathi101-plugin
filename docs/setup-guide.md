# samathi101 MCP SSE Plugin - Setup Guide

## Overview

MCP (Model Context Protocol) SSE Server plugin สำหรับ Claude Code เชื่อมต่อไปยัง samathi101.com (สถาบันพลังจิตตานุภาพ)

**Stack**: Node.js / TypeScript / Docker Compose / MCP SDK v1

## Architecture

```
Claude Code ---(SSE/HTTP)---> MCP Server (Docker :3001) ---(future)---> samathi101.com
```

### Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/sse` | GET | SSE connection - Claude Code เชื่อมต่อที่นี่ |
| `/messages` | POST | JSON-RPC messages (ส่งคำสั่งจาก client) |
| `/health` | GET | Health check |

### Tools ที่มี

| Tool | Description | Parameters |
|------|-------------|------------|
| `samathi101_list_courses` | รายการคอร์สสมาธิ | `level?`: beginner / intermediate / advanced |
| `samathi101_list_branches` | รายการสาขาสถาบัน | `region?`: ภูมิภาคหรือชื่อสาขา |
| `samathi101_get_news` | ข่าวสารและประกาศ | `limit?`: จำนวนข่าว 1-10 |

## Quick Start

### 1. Build & Start

```bash
docker compose up --build -d
```

### 2. Verify

```bash
# Health check
curl http://localhost:3001/health

# Test SSE connection
curl -N http://localhost:3001/sse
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
# ออกจาก Claude Code
/exit

# เปิดใหม่ในโฟลเดอร์ project
cd /mnt/c/opt/docker-test/samathi101-plugin && claude
```

> **สำคัญ**: Claude Code ต้อง restart ทุกครั้งที่แก้ไข `.mcp.json`

### 5. ตรวจสอบ MCP connection

ใน Claude Code พิมพ์ `/mcp` เพื่อดูสถานะ

## Commands Reference

```bash
# Start
docker compose up --build -d

# Stop
docker compose down

# Logs (follow)
docker logs -f samathi101-mcp

# Rebuild after code changes
docker compose up --build -d

# Check container status
docker ps --filter name=samathi101-mcp
```

## Project Structure

```
samathi101-plugin/
├── .mcp.json                # Claude Code MCP config
├── docker-compose.yml       # Docker Compose config
├── Dockerfile               # Multi-stage build (Node 20 Alpine)
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript config
├── .dockerignore
├── .env.example
├── docs/
│   ├── setup-guide.md       # This file
│   └── troubleshooting.md   # Bugs & fixes
└── src/
    ├── index.ts             # MCP SSE Server (Express + SSEServerTransport)
    ├── types.ts             # TypeScript interfaces
    └── tools/
        ├── index.ts         # Tool exports
        ├── courses.ts       # samathi101_list_courses (mock data)
        ├── branches.ts      # samathi101_list_branches (mock data)
        └── news.ts          # samathi101_get_news (mock data)
```

## Adding Real API Integration

แก้ไขไฟล์ใน `src/tools/` เพื่อเปลี่ยนจาก mock data เป็น real API:

```typescript
// ตัวอย่าง: src/tools/courses.ts
export async function listCourses(level?: string): Promise<Course[]> {
  const response = await fetch("https://samathi101.com/api/courses");
  const courses = await response.json();
  if (level) return courses.filter((c: Course) => c.level === level);
  return courses;
}
```

## MCP SDK Version Note

- ใช้ **v1** (`@modelcontextprotocol/sdk@^1.12.0`) ที่ยังมี `SSEServerTransport`
- **v2** ได้ลบ SSEServerTransport ไปแล้ว ต้องใช้ `NodeStreamableHTTPServerTransport` แทน
- ถ้าจะ migrate ไป v2 ดูรายละเอียดใน [troubleshooting.md](troubleshooting.md)
