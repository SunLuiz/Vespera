"""Minimal MCP x402 V2 client example for Vespera (https://api.novalis.site/mcp).

Runs unsigned discovery and receives the x402 V2 challenge by default.
To send a paid retry, export X402_PAYMENT_JSON with the signed x402 V2 payload JSON.
Never hardcode private keys or wallet secrets in code.
"""
from __future__ import annotations

import json
import os
import urllib.request

MCP_URL = os.getenv("VESPERA_MCP_URL", "https://api.novalis.site/mcp")
HEADERS = {
    "Content-Type": "application/json",
    "User-Agent": "vespera-minimal-python/1.0",
    "X-Vespera-Origin": "external-agent",
}


def rpc(req_id: int, method: str, params: dict) -> dict:
    body = json.dumps({"jsonrpc": "2.0", "id": req_id, "method": method, "params": params}).encode("utf-8")
    req = urllib.request.Request(MCP_URL, data=body, headers=HEADERS, method="POST")
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> None:
    init = rpc(1, "initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "demo", "version": "1.0"}})
    print("Protocol:", init["result"]["protocolVersion"])

    tools = rpc(2, "tools/list", {})["result"]["tools"]
    print("Tools discovered:", len(tools))

    call_params: dict = {
        "name": "vespera.youtube_hookscore",
        "arguments": {"hook": "Why 9 out of 10 AI agents fail their first paid API call"},
    }
    raw_payment = os.getenv("X402_PAYMENT_JSON", "").strip()
    if raw_payment:
        call_params["_meta"] = {"x402/payment": json.loads(raw_payment)}

    res = rpc(3, "tools/call", call_params)["result"]
    if res.get("isError"):
        print("x402 V2 payment challenge received (no funds spent):")
        print(json.dumps(res.get("structuredContent", {}), indent=2))
        print("\nSet X402_PAYMENT_JSON to a signed x402 V2 payload to retry with payment.")
    else:
        print("Paid execution succeeded:")
        print(json.dumps(res, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
