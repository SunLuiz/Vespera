"""Request an unsigned HookScore quote. No wallet, credentials or payment."""
import json
from urllib.request import HTTPRedirectHandler, Request, build_opener


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def main():
    headers = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream",
               "User-Agent": "VesperaAudit/1.0"}
    client = build_opener(NoRedirect)

    def rpc(method, params, seq=None):
        body = {"jsonrpc": "2.0", "method": method, "params": params}
        if seq is not None:
            body["id"] = seq
        req = Request("https://api.novalis.site/mcp", json.dumps(body).encode(), headers)
        with client.open(req, timeout=20) as response:
            if seq is None:
                if response.status != 202 or response.read(1):
                    raise ValueError("Unexpected notification response")
                return
            data = json.load(response)
            if data.get("id") != seq or "result" not in data:
                raise ValueError("Unexpected MCP response")
            return data["result"]

    version = "2025-11-25"
    init = rpc("initialize", {"protocolVersion": version, "capabilities": {},
                              "clientInfo": {"name": "vespera-quote", "version": "1.0"}}, 1)
    if init["protocolVersion"] != version:
        raise ValueError("Unexpected MCP version")
    headers["MCP-Protocol-Version"] = version
    rpc("notifications/initialized", {})
    tool = "vespera.youtube_hookscore"
    result = rpc("tools/call", {"name": tool, "arguments": {"hook": "Three tips for better video"}}, 2)
    quote = result["structuredContent"]
    if not result["isError"] or quote["x402Version"] != 2 or quote["resource"]["url"] != "mcp://tool/" + tool:
        raise ValueError("Expected an x402 quote")
    offer, = quote["accepts"]
    print(json.dumps({k: offer[k] for k in ("network", "asset", "amount", "scheme")}))


if __name__ == "__main__":
    main()
