import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";

// If your MCP server actually speaks the newer "Streamable HTTP" transport
// instead of plain SSE, swap the import above for:
//   import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
// and swap `new SSEClientTransport(...)` below for `new StreamableHTTPClientTransport(...)`.

let client;

export async function getMcpClient() {
  if (client) return client;

  client = new Client({ name: "alexa-overseerr-butler", version: "0.1.0" });
  const transport = new SSEClientTransport(new URL(process.env.MCP_SERVER_URL));
  await client.connect(transport);
  return client;
}

// Fetch the MCP server's tool list and convert it to Ollama's tool-calling format.
export async function getOllamaTools() {
  const mcp = await getMcpClient();
  const { tools } = await mcp.listTools();

  return tools.map((tool) => ({
    type: "function",
    function: {
      name: tool.name,
      description: tool.description ?? "",
      parameters: tool.inputSchema ?? { type: "object", properties: {} },
    },
  }));
}

export async function callMcpTool(name, args) {
  const mcp = await getMcpClient();
  const result = await mcp.callTool({ name, arguments: args });
  return result;
}
