import { readFile } from "node:fs/promises";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

const overviewFile = new URL("../docs/architecture.md", import.meta.url);

export function createTriadServer() {
  const server = new McpServer({ name: "triad", version: "0.1.0" });
  server.registerResource(
    "overview",
    "triad://overview",
    { title: "Triad architecture", description: "Current architecture and planned project workflow", mimeType: "text/markdown" },
    async (uri) => ({
      contents: [{
        uri: uri.href,
        mimeType: "text/markdown",
        text: await readFile(overviewFile, "utf8"),
      }],
    }),
  );
  return server;
}
