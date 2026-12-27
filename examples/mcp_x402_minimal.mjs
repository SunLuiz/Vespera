// Minimal MCP x402 V2 client example for Vespera (Node.js 18+, zero dependencies).
// Runs unsigned discovery and inspects the x402 V2 challenge by default.
// To send a paid retry, export X402_PAYMENT_JSON with the signed x402 V2 payload JSON.

const MCP_URL = process.env.VESPERA_MCP_URL || "https://api.novalis.site/mcp";
const HEADERS = {
  "Content-Type": "application/json",
  "User-Agent": "vespera-minimal-node/1.0",
  "X-Vespera-Origin": "external-agent",
};

async function rpc(id, method, params) {
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function main() {
  const init = await rpc(1, "initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "demo-node", version: "1.0" },
  });
  console.log("Protocol:", init.result.protocolVersion);

  const listed = await rpc(2, "tools/list", {});
  console.log("Tools discovered:", listed.result.tools.length);

  const callParams = {
    name: "vespera.youtube_hookscore",
    arguments: { hook: "Why 9 out of 10 AI agents fail their first paid API call" },
  };
  if (process.env.X402_PAYMENT_JSON) {
    callParams._meta = { "x402/payment": JSON.parse(process.env.X402_PAYMENT_JSON) };
  }

  const called = await rpc(3, "tools/call", callParams);
  if (called.result.isError) {
    console.log("x402 V2 payment challenge received (no funds spent):");
    console.log(JSON.stringify(called.result.structuredContent, null, 2));
    console.log("\nSet X402_PAYMENT_JSON to a signed x402 V2 payload to retry with payment.");
  } else {
    console.log("Paid execution succeeded:");
    console.log(JSON.stringify(called.result, null, 2));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
