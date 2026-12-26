// Request an unsigned HookScore quote. No wallet, credentials or payment.
const headers = {
  "Content-Type": "application/json",
  Accept: "application/json, text/event-stream",
  "User-Agent": "VesperaAudit/1.0",
};

async function rpc(method, params, id) {
  const response = await fetch("https://api.novalis.site/mcp", {
    method: "POST", headers, redirect: "error", signal: AbortSignal.timeout(20000),
    body: JSON.stringify({ jsonrpc: "2.0", method, params, id }),
  });
  if (id === undefined) {
    if (response.status !== 202 || await response.text()) throw Error("Unexpected notification response");
    return;
  }
  if (!response.ok) throw Error("HTTP " + response.status);
  const data = await response.json();
  if (data.id !== id || !data.result) throw Error("Unexpected MCP response");
  return data.result;
}

const protocolVersion = "2025-11-25";
const init = await rpc("initialize", {
  protocolVersion, capabilities: {}, clientInfo: { name: "vespera-quote", version: "1.0" },
}, 1);
if (init.protocolVersion !== protocolVersion) throw Error("Unexpected MCP version");
headers["MCP-Protocol-Version"] = protocolVersion;
await rpc("notifications/initialized", {});
const name = "vespera.youtube_hookscore";
const result = await rpc("tools/call", { name, arguments: { hook: "Three tips for better video" } }, 2);
const quote = result.structuredContent;
if (!result.isError || quote.x402Version !== 2 || quote.resource.url !== "mcp://tool/" + name ||
    quote.accepts.length !== 1) throw Error("Expected an x402 quote");
const { network, asset, amount, scheme } = quote.accepts[0];
console.log(JSON.stringify({ network, asset, amount, scheme }));
