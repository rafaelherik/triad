import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createTriadServer } from "./server.js";

const host = "127.0.0.1";
const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error("PORT must be an integer between 0 and 65535");
}

const app = createMcpExpressApp({ host });
app.post("/mcp", async (req, res) => {
  const server = createTriadServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  res.once("close", () => { void server.close(); });
  await transport.handleRequest(req, res, req.body);
});
app.all("/mcp", (_req, res) => {
  res.set("Allow", "POST").status(405).end();
});

const listener = app.listen(port, host, (error) => {
  if (error) throw error;
  const address = listener.address();
  if (address && typeof address === "object") {
    console.log(`Triad listening at http://${host}:${address.port}/mcp`);
  }
});
