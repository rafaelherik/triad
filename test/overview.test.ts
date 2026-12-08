import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { createInterface } from "node:readline";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { McpError } from "@modelcontextprotocol/sdk/types.js";

test("discover and read the overview from outside the checkout", { timeout: 15000 }, async (t) => {
  const entry = fileURLToPath(new URL("../dist/index.js", import.meta.url));
  const child = spawn(process.execPath, [entry], {
    cwd: tmpdir(),
    env: { ...process.env, PORT: "0" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  const exited = once(child, "exit");
  t.after(async () => { child.kill(); await exited; });

  const lines = createInterface({ input: child.stdout });
  const [message] = await Promise.race([
    once(lines, "line"),
    exited.then(([code]) => { throw new Error(`Server exited during startup (${code})`); }),
  ]);
  const endpoint = /^Triad listening at (http:\/\/127\.0\.0\.1:\d+\/mcp)$/.exec(message);
  assert.ok(endpoint, message);

  const client = new Client({ name: "triad-test", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(endpoint[1])));
  try {
    const uri = "triad://overview";
    const { resources } = await client.listResources();
    assert.ok(resources.some((item) => item.uri === uri && item.mimeType === "text/markdown"));
    const expected = await readFile(new URL("../docs/architecture.md", import.meta.url), "utf8");
    const result = await client.readResource({ uri });
    assert.deepEqual(result.contents, [{ uri, mimeType: "text/markdown", text: expected }]);
    await assert.rejects(client.readResource({ uri: "triad://missing" }), McpError);
  } finally {
    await client.close();
  }
});
