# Triad

Triad is an MCP server for shared software architecture knowledge. The first release serves its high-level design, including Mermaid diagrams, as a discoverable Markdown resource.

## Run locally

From the checkout with Node.js 24 or newer and npm installed, run:

```sh
npm ci
npm run build
npm start
```

In an MCP client that supports resources, add a Streamable HTTP server with the URL `http://127.0.0.1:3000/mcp`. List resources and read `triad://overview`. Stop the server with Ctrl+C. Set `PORT` to choose another local port. The overview runs without a database or model credentials.

## Verify

```sh
npm test
```

The test builds the server, launches it from a temporary working directory, and uses an MCP client to discover and read the overview.

## Project guide

- [High-level design and diagrams](docs/architecture.md)
- [Domain language dictionary](CONTEXT.md)
- [Architecture decisions](docs/adr/)
- [Planned agent skills](skills/README.md)

The TypeScript entry point and resource registration live in `src/`. The next milestone designs project records, revision history, skills, and retrieval in a shared PostgreSQL database with pgvector.
