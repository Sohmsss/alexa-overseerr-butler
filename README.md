# alexa-overseerr-butler

Skeleton only - ask Alexa to find/download a movie, Ollama + a local Overseerr MCP server do the work.

Flow: Alexa -> this Express server (`/alexa`) -> Ollama (`OLLAMA_MODEL`, tool-calling) -> `src/overseerrMcpServer.js` (MCP over Streamable HTTP) -> your Overseerr instance.

## Setup

1. `npm install`
2. `cp .env.example .env` and fill in:
   - `OLLAMA_HOST`, `OLLAMA_MODEL`
   - `OVERSEERR_URL` - your Overseerr instance on your NAS, e.g. `http://192.168.1.x:5055`
   - `OVERSEERR_API_KEY` - from Overseerr's Settings -> General -> API Key
   - `MCP_SERVER_URL` / `MCP_SERVER_PORT` - only change these if you move the MCP server off `localhost:8931`
3. `npm run mcp` (starts the Overseerr MCP server, listens on `MCP_SERVER_PORT`) - leave this running.
4. `npm start` in another terminal (Alexa-facing server, listens on `PORT`, default 3000).
5. Expose the Alexa-facing server: `tailscale funnel 3000` and note the `https://<name>.<tailnet>.ts.net` URL it gives you. (The MCP server on port 8931 stays local - only `/alexa` needs to be internet-reachable.)
6. In the [Alexa developer console](https://developer.amazon.com/alexa/console/ask), create a new custom skill and:
   - Paste `skill-package/interactionModels/custom/en-US.json` into the JSON editor for the interaction model, replacing the invocation name if you want something other than "movie butler".
   - Set the endpoint to your funnel URL + `/alexa` (also update `skill-package/skill.json` to match, for reference).
   - Build the model, then enable testing on your Alexa account/device.

Say: "Alexa, ask movie butler to find [movie]."

Say: "Alexa, ask movie butler a question, [your question]." for general questions - these skip the Overseerr tool-calling loop and go straight to Ollama.

## Overseerr MCP server

`src/overseerrMcpServer.js` exposes two tools backed by the Overseerr REST API (`src/overseerr.js`):

- `search_movie(query)` - searches Overseerr/TMDB, returns tmdbId/title/year/status for up to 5 matches.
- `request_movie(tmdbId)` - requests that movie be downloaded.

## Notes

- No signature verification, retries, or error handling yet - happy path only, on purpose.
- TV shows aren't wired up, only movies - extend `src/overseerr.js` + `overseerrMcpServer.js` if you want that.
