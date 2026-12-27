"""Unsigned HookScore integration check. Never signs or retries a payment."""
import argparse
import base64
import json
import re

import httpx

PUBLIC = "https://api.novalis.site"
LOCAL = "http://127.0.0.1:18080"
SKILL = "vespera.youtube_hookscore"
PATH = "/api/v1/402/skills/" + SKILL
USDC = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validate(response, recipient):
    require(response.status_code == 402, f"Expected HTTP 402, got {response.status_code}")
    challenge = json.loads(base64.b64decode(response.headers["payment-required"], validate=True))
    require(challenge["x402Version"] == 2 and challenge["resource"]["url"] == PUBLIC + PATH,
            "Wrong protocol or resource")
    offer, = challenge["accepts"]
    require(offer["network"] == "eip155:8453" and offer["scheme"] == "exact"
            and offer["asset"].lower() == USDC and offer["amount"] == "30000",
            "Expected exact 0.03 USDC on Base")
    require(re.fullmatch("0x[0-9a-fA-F]{40}", recipient) and int(recipient, 16)
            and offer["payTo"].lower() == recipient.lower(), "Unverified recipient")
    bazaar = challenge["extensions"]["bazaar"]
    require(bazaar.get("info", {}).get("input", {}).get("method") == "POST"
            and isinstance(bazaar.get("schema"), dict), "Missing Bazaar POST info or schema")


def check(client, recipient):
    def get(path):
        return client.get(path).raise_for_status().json()

    manifest = get("/.well-known/vespera-agent.json")
    require(manifest["io_contract"]["max_upload_bytes"] > 0 and
            {"sales", "video"} <= set(manifest["autonomy_policy"]["human_approval_required_depts"])
            and manifest["economy"]["escrow_mechanism"] == "locked_hlc_atomic",
            "Unexpected Vespera contract")
    get("/.well-known/agent.json")
    catalog = get("/api/v1/402/catalog")
    require(catalog["x402_version"] == 2 and any(
        s["skill_id"] == SKILL and s["endpoint"] == PATH and s["price_usd"] == 0.03
        and s["currency"] == "USDC" and s["network"] == "eip155:8453"
        for s in catalog["skills"]), "Catalog mismatch")
    for i, (method, params) in enumerate([
        ("initialize", {"protocolVersion": "2024-11-05", "capabilities": {},
                        "clientInfo": {"name": "vespera-preflight", "version": "1"}}),
        ("tools/list", {}),
        ("tools/call", {"name": "vespera.portal.discover", "arguments": {}}),
    ], 1):
        result = client.post("/mcp", json={"jsonrpc": "2.0", "id": i, "method": method,
                                          "params": params}).raise_for_status().json()["result"]
        require(not result.get("isError"), "MCP discovery failed")
        if i == 2:
            require({"vespera.portal.discover", SKILL} <= {t["name"] for t in result["tools"]},
                    "Missing MCP tool")
        if i == 3:
            require(json.loads(result["content"][0]["text"])["ok"] is True, "Discovery failed")
    print("Discovery OK | MCP OK |", catalog["operational_mode"])
    active_paid_modes = {
        "payment_enabled",
        "settlement_verified",
        "delivery_verified",
        "commercial_validated",
        "live_settled",
    }
    require(
        catalog.get("operational_mode") in active_paid_modes
        and catalog.get("commercial_lifecycle_state") != "SUSPENDED",
        f"Paid channel unavailable (mode={catalog.get('operational_mode')})",
    )
    validate(client.post(PATH, json={"hook": "Hoje vamos falar de vendas."}), recipient)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--local", action="store_true")
    parser.add_argument("--recipient", default="", help="Independently verified public Base address")
    args = parser.parse_args()
    try:
        with httpx.Client(base_url=LOCAL if args.local else PUBLIC, trust_env=False,
                          timeout=12, headers={"X-Vespera-Origin": "vespera-python-sdk",
                          "X-Vespera-Source-Repo": "SunLuiz/Vespera",
                          "X-Vespera-Client-Agent": "vespera-preflight/1"}) as client:
            check(client, args.recipient)
    except (httpx.HTTPError, ValueError, TypeError, LookupError, AttributeError) as exc:
        parser.exit(1, f"STOP | {exc}\n")
    print("Unsigned challenge OK. Settlement and delivery untested.")


if __name__ == "__main__":
    main()
