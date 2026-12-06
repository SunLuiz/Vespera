"""mcp_stdio.py — Ponte MCP stdio JSON-RPC 2.0 conectando clientes locais (Claude/Cursor/Antigravity/Codex/Hermes) à Véspera."""
from __future__ import annotations

import json
import os
import sys
from typing import Any, TextIO

from vespera_client.client import VesperaClient


def process_mcp_message(
    msg: dict[str, Any],
    client: VesperaClient,
    *,
    default_client_id: str = "",
) -> dict[str, Any] | None:
    """Processa uma mensagem JSON-RPC 2.0 do transporte stdio e encaminha para POST /mcp."""
    method = str(msg.get("method") or "")
    has_id = "id" in msg and msg["id"] is not None
    req_id = msg.get("id")
    params = dict(msg.get("params") or {}) if isinstance(msg.get("params"), dict) else {}

    if method.startswith("notifications/") and not has_id:
        # Notificações JSON-RPC não retornam payload no transporte stdio
        return None

    if method == "tools/call":
        tool_name = str(params.get("name") or "")
        args = dict(params.get("arguments") or {}) if isinstance(params.get("arguments"), dict) else {}
        if default_client_id and tool_name.startswith("vespera.portal.") and "client_id" not in args:
            args["client_id"] = default_client_id
        params["arguments"] = args

    x402_hdr = os.getenv("VESPERA_X402_PAYMENT") or None
    try:
        rpc_resp = client.mcp_rpc(method, params, rpc_id=req_id, x402_payment=x402_hdr)
    except Exception as exc:
        if not has_id:
            return None
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "error": {"code": -32000, "message": f"Vespera MCP bridge error: {exc}"},
        }

    if not has_id:
        return None
    if "id" not in rpc_resp:
        rpc_resp["id"] = req_id
    return rpc_resp


def serve_stdio(
    *,
    stdin: TextIO | None = None,
    stdout: TextIO | None = None,
    client: VesperaClient | None = None,
) -> None:
    in_stream = stdin or sys.stdin
    out_stream = stdout or sys.stdout
    default_cid = os.getenv("VESPERA_CLIENT_ID", "").strip()

    owned_client = client is None
    active_client = client or VesperaClient(
        origin_channel="vespera-mcp-bridge",
        client_agent="vespera-mcp-stdio/0.1.0",
    )
    try:
        for raw_line in in_stream:
            line = raw_line.strip()
            if not line:
                continue
            try:
                msg = json.loads(line)
            except json.JSONDecodeError as exc:
                err = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": f"Parse error: {exc}"}}
                out_stream.write(json.dumps(err, ensure_ascii=False) + "\n")
                out_stream.flush()
                continue
            if not isinstance(msg, dict):
                continue
            reply = process_mcp_message(msg, active_client, default_client_id=default_cid)
            if reply is not None:
                out_stream.write(json.dumps(reply, ensure_ascii=False) + "\n")
                out_stream.flush()
    finally:
        if owned_client:
            active_client.close()


def main() -> None:
    serve_stdio()


if __name__ == "__main__":
    main()
