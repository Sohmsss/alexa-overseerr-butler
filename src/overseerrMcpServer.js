import "dotenv/config";
import express from "express";
import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { searchMovies, requestMovie } from "./overseerr.js";

// Stateless Streamable HTTP: a fresh server+transport per request, matching the
// SDK's own stateless example (reusing one transport across requests breaks after
// the first exchange, since it's built as a single request/response lifecycle).
function createServer() {
  const server = new McpServer({ name: "overseerr-mcp", version: "0.1.0" });

  server.registerTool(
    "search_movie",
    {
      description:
        "Search for movies by title via Overseerr. Returns each match's tmdbId, title, year, and request status.",
      inputSchema: { query: z.string().describe("Movie title to search for") },
    },
    async ({ query }) => ({
      content: [{ type: "text", text: JSON.stringify(await searchMovies(query)) }],
    }),
  );

  server.registerTool(
    "request_movie",
    {
      description: "Request a movie be downloaded, by the tmdbId returned from search_movie.",
      inputSchema: { tmdbId: z.number().describe("TMDB id of the movie to request") },
    },
    async ({ tmdbId }) => ({
      content: [{ type: "text", text: JSON.stringify(await requestMovie(tmdbId)) }],
    }),
  );

  return server;
}

const app = express();
app.use(express.json());

app.post("/mcp", async (req, res) => {
  const server = createServer();
  try {
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
    res.on("close", () => {
      transport.close();
      server.close();
    });
  } catch (error) {
    console.error("Error handling MCP request:", error);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: { code: -32603, message: "Internal server error" },
        id: null,
      });
    }
  }
});

// Streamable HTTP also defines GET (server-push stream) and DELETE (session teardown);
// this server is stateless and has nothing to push or tear down.
app.get("/mcp", (req, res) => {
  res.writeHead(405).end(JSON.stringify({
    jsonrpc: "2.0",
    error: { code: -32000, message: "Method not allowed." },
    id: null,
  }));
});
app.delete("/mcp", (req, res) => {
  res.writeHead(405).end(JSON.stringify({
    jsonrpc: "2.0",
    error: { code: -32000, message: "Method not allowed." },
    id: null,
  }));
});

const port = process.env.MCP_SERVER_PORT || 8931;
app.listen(port, () => console.log(`Overseerr MCP server listening on ${port}`));
