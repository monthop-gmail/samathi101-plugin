# Troubleshooting - MCP SSE Plugin

## Critical Bugs & Fixes

### 1. "stream is not readable" error

**อาการ**: POST `/messages` ตอบ `InternalServerError: stream is not readable`

**สาเหตุ**: `express.json()` middleware อ่าน request body stream ก่อน `SSEServerTransport.handlePostMessage()` ทำให้ stream ถูกใช้ไปแล้ว อ่านซ้ำไม่ได้

**วิธีแก้**: ห้ามใช้ `app.use(express.json())` แบบ global เพราะ SSEServerTransport จัดการ body parsing เอง

```typescript
// WRONG - จะทำให้ stream ถูกอ่านก่อน
const app = express();
app.use(express.json()); // ← ห้ามใช้!

// CORRECT - ไม่ใส่ express.json()
const app = express();
// SSEServerTransport handles its own body parsing
```

---

### 2. SSE connections ถูกปิดทันที

**อาการ**: Claude Code เชื่อมต่อแล้วตัดทันที, logs แสดง "SSE connection closed" ซ้ำหลายครั้ง

**สาเหตุ**: ใช้ `McpServer` instance เดียวสำหรับทุก connection เมื่อ `server.connect(transport)` ถูกเรียกซ้ำ transport เก่าจะถูก disconnect

**วิธีแก้**: สร้าง McpServer instance ใหม่ต่อแต่ละ SSE connection ด้วย factory function

```typescript
// WRONG - shared server instance
const server = new McpServer({ name: "my-server", version: "1.0.0" });
// register tools...

app.get("/sse", async (req, res) => {
  const transport = new SSEServerTransport("/messages", res);
  await server.connect(transport); // ← disconnect previous connection!
});

// CORRECT - factory function
function createServer(): McpServer {
  const server = new McpServer({ name: "my-server", version: "1.0.0" });
  // register tools...
  return server;
}

app.get("/sse", async (req, res) => {
  const transport = new SSEServerTransport("/messages", res);
  const server = createServer(); // ← new instance per connection
  await server.connect(transport);
});
```

---

### 3. Docker container "unhealthy"

**อาการ**: `docker ps` แสดง status `(unhealthy)`

**สาเหตุ**: `wget` ไม่น่าเชื่อถือใน Node Alpine image

**วิธีแก้**: ใช้ Node.js `fetch()` ใน health check

```dockerfile
# WRONG
HEALTHCHECK CMD wget -qO- http://localhost:3001/health || exit 1

# CORRECT
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:3001/health').then(r=>{if(!r.ok)throw 1}).catch(()=>process.exit(1))"
```

---

### 4. Claude Code ไม่เห็น MCP tools

**อาการ**: `/mcp` ไม่แสดง samathi101 server หรือแสดง "failed"

**วิธีแก้**:
1. ตรวจสอบ server ทำงาน: `curl http://localhost:3001/health`
2. ตรวจสอบ `.mcp.json` อยู่ที่ root ของ project
3. **Restart Claude Code** (`/exit` แล้วเปิดใหม่) - `.mcp.json` ถูกอ่านตอนเริ่ม session เท่านั้น

---

## Testing MCP Handshake Manually

ใช้ curl ทดสอบ MCP protocol ทั้งหมดโดยไม่ต้องพึ่ง Claude Code:

```bash
# 1. Open SSE connection (background)
curl -sN http://localhost:3001/sse > /tmp/sse.txt &
SSE_PID=$!
sleep 1

# Get session ID
SESSION_ID=$(grep "data:" /tmp/sse.txt | head -1 | sed 's/.*sessionId=//')
echo "Session: $SESSION_ID"

# 2. Initialize
curl -s -X POST "http://localhost:3001/messages?sessionId=$SESSION_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0", "id": 1, "method": "initialize",
    "params": {
      "protocolVersion": "2024-11-05",
      "capabilities": {},
      "clientInfo": { "name": "test", "version": "1.0.0" }
    }
  }'

sleep 1

# 3. Notify initialized
curl -s -X POST "http://localhost:3001/messages?sessionId=$SESSION_ID" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"notifications/initialized"}'

sleep 0.5

# 4. List tools
curl -s -X POST "http://localhost:3001/messages?sessionId=$SESSION_ID" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'

sleep 1

# 5. Check SSE output
echo "=== SSE Events ==="
cat /tmp/sse.txt

kill $SSE_PID 2>/dev/null
```

**ผลลัพธ์ที่ถูกต้อง**: SSE stream จะมี event `message` ที่มี tools ทั้ง 3 ตัว

---

## MCP SDK v1 → v2 Migration

ถ้าต้องการ migrate ไป v2 (Streamable HTTP):

| v1 | v2 |
|----|-----|
| `@modelcontextprotocol/sdk` | `@modelcontextprotocol/server` + `@modelcontextprotocol/node` |
| `SSEServerTransport` | `NodeStreamableHTTPServerTransport` |
| `server.tool(name, desc, schema, fn)` | `server.registerTool(name, { description, inputSchema }, fn)` |
| `GET /sse` + `POST /messages` | Single `POST /mcp` + optional `GET /mcp` |
| `.mcp.json`: `"type": "sse"` | `.mcp.json`: `"type": "streamable-http"` |
