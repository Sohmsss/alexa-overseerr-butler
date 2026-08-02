# alexa-overseerr-butler

Skeleton only - ask Alexa to find/download a movie, Ollama + your Overseerr MCP tools do the work.

Flow: Alexa -> this Express server (`/alexa`) -> Ollama (`OLLAMA_MODEL`, tool-calling) -> your Overseerr MCP server -> Overseerr.

## Setup

1. `npm install`
2. `cp .env.example .env` and fill in `OLLAMA_HOST`, `OLLAMA_MODEL`, `MCP_SERVER_URL`.
3. `npm start` (listens on `PORT`, default 3000).
4. Expose it: `tailscale funnel 3000` and note the `https://<name>.<tailnet>.ts.net` URL it gives you.
5. In the [Alexa developer console](https://developer.amazon.com/alexa/console/ask), create a new custom skill and:
   - Paste `skill-package/interactionModels/custom/en-US.json` into the JSON editor for the interaction model, replacing the invocation name if you want something other than "movie butler".
   - Set the endpoint to your funnel URL + `/alexa` (also update `skill-package/skill.json` to match, for reference).
   - Build the model, then enable testing on your Alexa account/device.

Say: "Alexa, ask movie butler to find [movie]."

## Notes

- No signature verification, retries, or error handling yet - happy path only, on purpose.
- If your MCP server uses the newer Streamable HTTP transport instead of SSE, see the comment at the top of `src/mcpClient.js`.
