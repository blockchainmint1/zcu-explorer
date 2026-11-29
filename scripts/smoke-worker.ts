// Bun-only release tooling, never imported by application code.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const explicitConfig = process.argv[2];
let config = explicitConfig;
if (!config && existsSync(".wrangler/deploy/config.json")) {
  const redirect = JSON.parse(readFileSync(".wrangler/deploy/config.json", "utf8")) as {
    configPath?: string;
  };
  if (redirect.configPath) config = resolve(".wrangler/deploy", redirect.configPath);
}
config ??= [".output/server/wrangler.json", "dist/server/wrangler.json"].find(existsSync);
if (!config || !existsSync(config)) {
  throw new Error("No generated Worker configuration. Run bun run build before smoke:worker.");
}

const port = 8797;
const base = `http://127.0.0.1:${port}`;
const child = Bun.spawn(
  [
    "bun",
    "x",
    "--no-install",
    "wrangler",
    "dev",
    "--config",
    resolve(config),
    "--local",
    "--ip",
    "127.0.0.1",
    "--port",
    String(port),
    "--inspector-port",
    "0",
    "--show-interactive-dev-session=false",
  ],
  {
    env: { ...process.env, WRANGLER_SEND_METRICS: "false", BROWSER: "none" },
    stdout: "inherit",
    stderr: "inherit",
  },
);

async function checkedRead(path: string): Promise<Response> {
  const response = await fetch(`${base}${path}`, {
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
  });
  if (response.status !== 200) throw new Error(`${path} returned HTTP ${response.status}`);
  return response;
}

try {
  let ready = false;
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error("Worker exited before readiness.");
    try {
      // A real HTTP response, even 404, proves the runtime is listening.
      await fetch(`${base}/__smoke_readiness`, { signal: AbortSignal.timeout(1000) });
      ready = true;
      break;
    } catch {
      await Bun.sleep(250);
    }
  }
  if (!ready) throw new Error("Worker did not start within 60 seconds.");

  const blocks = await (await checkedRead("/api/v1/blocks")).json();
  if (!Array.isArray(blocks) || !blocks.length || !Number.isSafeInteger(blocks[0]?.number)) {
    throw new Error("Worker returned an invalid or empty block feed.");
  }
  const mempool = await (await checkedRead("/api/v1/mempool")).json();
  if (!Number.isSafeInteger(mempool.pending) || !Array.isArray(mempool.buckets)) {
    throw new Error("Worker returned an invalid mempool feed.");
  }
  const count = await (await checkedRead("/api/getblockcount")).text();
  if (!/^\d+$/.test(count)) throw new Error("Legacy block count is not numeric.");
  const summary = await (await checkedRead("/ext/getsummary")).json();
  if (!Number.isSafeInteger(summary.blockcount)) throw new Error("Legacy summary is invalid.");
  const html = await (await checkedRead("/")).text();
  if (!html.includes("Current height") || html.includes("ZCU data temporarily unavailable")) {
    throw new Error("Worker homepage did not render live data.");
  }
  console.log("Worker smoke check passed: homepage, blocks, mempool, count and summary.");
} finally {
  child.kill("SIGTERM");
  await child.exited;
}
