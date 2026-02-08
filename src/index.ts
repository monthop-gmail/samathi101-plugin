import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { z } from "zod";
import { listCourses, listBranches, getNews } from "./tools/index.js";

const PORT = parseInt(process.env.PORT || "3001", 10);
const HOST = process.env.HOST || "0.0.0.0";

function createServer(): McpServer {
  const server = new McpServer({
    name: "samathi101",
    version: "1.0.0",
  });

  server.tool(
    "samathi101_list_courses",
    "รายการคอร์สสมาธิจาก samathi101.com - สามารถกรองตามระดับได้",
    {
      level: z
        .enum(["beginner", "intermediate", "advanced"])
        .optional()
        .describe("ระดับคอร์ส: beginner, intermediate, advanced"),
    },
    async ({ level }) => {
      const courses = listCourses(level);
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(courses, null, 2),
          },
        ],
      };
    }
  );

  server.tool(
    "samathi101_list_branches",
    "รายการสาขาสถาบันพลังจิตตานุภาพ - สามารถค้นหาตามภูมิภาคได้",
    {
      region: z
        .string()
        .optional()
        .describe("ภูมิภาคหรือชื่อสาขาที่ต้องการค้นหา เช่น กรุงเทพฯ, ภาคเหนือ"),
    },
    async ({ region }) => {
      const branches = listBranches(region);
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(branches, null, 2),
          },
        ],
      };
    }
  );

  server.tool(
    "samathi101_get_news",
    "ข่าวสารและประกาศจาก samathi101.com",
    {
      limit: z
        .number()
        .min(1)
        .max(10)
        .optional()
        .describe("จำนวนข่าวที่ต้องการ (1-10)"),
    },
    async ({ limit }) => {
      const news = getNews(limit);
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(news, null, 2),
          },
        ],
      };
    }
  );

  return server;
}

// Express app
const app = express();
// NOTE: Do NOT use express.json() globally - SSEServerTransport.handlePostMessage
// reads the raw request stream. If express.json() parses it first, the stream
// becomes unreadable and causes "stream is not readable" error.

// Store active transports & servers per session
const sessions = new Map<
  string,
  { transport: SSEServerTransport; server: McpServer }
>();

// Health check
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    server: "samathi101-mcp-plugin",
    version: "1.0.0",
    activeSessions: sessions.size,
  });
});

// SSE endpoint - client connects here
app.get("/sse", async (req, res) => {
  console.log("New SSE connection from", req.ip);

  const transport = new SSEServerTransport("/messages", res);
  const server = createServer();

  sessions.set(transport.sessionId, { transport, server });
  console.log("Session created:", transport.sessionId);

  res.on("close", () => {
    console.log("SSE connection closed:", transport.sessionId);
    sessions.delete(transport.sessionId);
  });

  await server.connect(transport);
});

// Message endpoint - client sends JSON-RPC messages here
app.post("/messages", async (req, res) => {
  const sessionId = req.query.sessionId as string;
  const session = sessions.get(sessionId);

  if (!session) {
    console.error("Unknown session:", sessionId);
    res.status(400).json({ error: "Unknown session ID" });
    return;
  }

  await session.transport.handlePostMessage(req, res);
});

// Start server
app.listen(PORT, HOST, () => {
  console.log(`samathi101 MCP SSE Server running at http://${HOST}:${PORT}`);
  console.log(`  SSE endpoint:     GET  http://${HOST}:${PORT}/sse`);
  console.log(`  Message endpoint: POST http://${HOST}:${PORT}/messages`);
  console.log(`  Health check:     GET  http://${HOST}:${PORT}/health`);
});
