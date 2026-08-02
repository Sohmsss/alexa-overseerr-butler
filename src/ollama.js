import { getOllamaTools, callMcpTool } from "./mcpClient.js";

const SYSTEM_PROMPT =
  "You are a voice assistant that finds and requests movies via Overseerr tools. " +
  "Keep replies short and speakable out loud - one or two sentences.";

// Simplest possible tool-calling loop: ask Ollama, run any tool calls it asks
// for against the MCP server, feed results back, repeat until it just talks.
export async function askOllama(userText) {
  const tools = await getOllamaTools();
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: userText },
  ];

  for (let i = 0; i < 4; i++) {
    const res = await fetch(`${process.env.OLLAMA_HOST}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL,
        messages,
        tools,
        stream: false,
      }),
    });
    const data = await res.json();
    const message = data.message;
    messages.push(message);

    if (!message.tool_calls?.length) {
      return message.content;
    }

    for (const call of message.tool_calls) {
      const result = await callMcpTool(call.function.name, call.function.arguments);
      messages.push({
        role: "tool",
        content: JSON.stringify(result),
      });
    }
  }

  return "Sorry, I couldn't figure that one out.";
}
