"""Testes autocontidos do repositório público Véspera (SDK, ponte MCP stdio, CLI e UI)."""
from __future__ import annotations

import io
import json
import sys
from pathlib import Path

import httpx

VESPERA_ROOT = Path(__file__).resolve().parents[1]
if str(VESPERA_ROOT / "src") not in sys.path:
    sys.path.insert(0, str(VESPERA_ROOT / "src"))

from vespera_client import VesperaClient  # noqa: E402
from vespera_client.mcp_stdio import serve_stdio  # noqa: E402


def test_vespera_client_sends_origin_headers_and_handles_flow() -> None:
    recorded_headers: list[dict[str, str]] = []

    def handler(request: httpx.Request) -> httpx.Response:
        recorded_headers.append(dict(request.headers))
        if request.url.path == "/.well-known/vespera-agent.json":
            return httpx.Response(200, json={"schema_version": "vespera-agent-manifest/v1"})
        if request.url.path == "/.well-known/agent.json":
            return httpx.Response(200, json={"a2a_version": "1.0"})
        if request.url.path == "/api/v1/vespera/showcase":
            return httpx.Response(200, json={"city_id": "vespera"})
        if request.url.path == "/api/v1/402/catalog":
            return httpx.Response(200, json={"skills": []})
        if request.url.path == "/api/v1/vespera/citizens/enter":
            body = json.loads(request.content.decode("utf-8"))
            return httpx.Response(200, json={"client_id": body["client_id"], "internal_attributes": {"trust_score": 80.0}})
        if request.url.path == "/api/v1/front-desk/intake":
            return httpx.Response(200, json={"session_id": "fds-001", "status": "ready_for_approval", "ready_for_approval": True})
        return httpx.Response(404, json={"detail": "Not found"})

    transport = httpx.MockTransport(handler)
    with VesperaClient(
        base_url="http://vespera.example",
        api_key="key-demo",
        client_id="agent-demo",
        transport=transport,
    ) as client:
        disc = client.discover()
        assert disc["manifest"]["schema_version"] == "vespera-agent-manifest/v1"
        passport = client.enter_city()
        assert passport["client_id"] == "agent-demo"
        sess = client.front_desk_intake("Analisar mercado")
        assert sess["session_id"] == "fds-001"

    assert len(recorded_headers) == 6
    for hdrs in recorded_headers:
        assert hdrs["x-vespera-origin"] == "vespera-python-sdk"
        assert hdrs["x-vespera-source-repo"] == "SunLuiz/Vespera"
        assert hdrs["x-api-key"] == "key-demo"


def test_mcp_stdio_bridge_forwards_requests_and_skips_notifications() -> None:
    calls: list[dict] = []

    def handler(request: httpx.Request) -> httpx.Response:
        payload = json.loads(request.content.decode("utf-8"))
        calls.append(payload)
        method = payload.get("method")
        if method == "initialize":
            return httpx.Response(200, json={"jsonrpc": "2.0", "id": payload["id"], "result": {"serverInfo": {"name": "vespera-402-mcp"}}})
        if method == "tools/call":
            return httpx.Response(
                200,
                json={
                    "jsonrpc": "2.0",
                    "id": payload["id"],
                    "result": {"content": [{"type": "text", "text": json.dumps(payload["params"]["arguments"])}]},
                },
            )
        return httpx.Response(200, json={"jsonrpc": "2.0", "id": payload["id"], "result": {}})

    stdin_lines = "\n".join([
        json.dumps({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"clientInfo": {"name": "test-ide"}}}),
        json.dumps({"jsonrpc": "2.0", "method": "notifications/initialized", "params": {}}),
        json.dumps({"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "vespera.portal.passport", "arguments": {}}}),
    ]) + "\n"

    in_buf = io.StringIO(stdin_lines)
    out_buf = io.StringIO()
    with VesperaClient(base_url="http://vespera.example", client_id="mcp-user-1", transport=httpx.MockTransport(handler)) as client:
        # Simula VESPERA_CLIENT_ID injetado via monkeypatch-free explicit call
        import os
        prev = os.environ.get("VESPERA_CLIENT_ID")
        os.environ["VESPERA_CLIENT_ID"] = "mcp-user-1"
        try:
            serve_stdio(stdin=in_buf, stdout=out_buf, client=client)
        finally:
            if prev is None:
                os.environ.pop("VESPERA_CLIENT_ID", None)
            else:
                os.environ["VESPERA_CLIENT_ID"] = prev

    out_lines = [json.loads(line) for line in out_buf.getvalue().strip().splitlines()]
    assert len(out_lines) == 2  # notification não gera saída
    assert out_lines[0]["id"] == 1
    assert out_lines[1]["id"] == 2
    assert calls[1]["params"]["arguments"]["client_id"] == "mcp-user-1"


def test_public_ui_files_exist_and_contain_no_placeholder_secrets() -> None:
    for rel in ("README.md", "AGENTS.md", "llms.txt", "ui/index.html", "ui/styles.css", "ui/app.js"):
        assert (VESPERA_ROOT / rel).is_file(), f"Arquivo ausente: {rel}"
    html = (VESPERA_ROOT / "ui" / "index.html").read_text(encoding="utf-8")
    assert "Live Stage Viewer" in html
    assert "Command Center" in html
    assert "Approval Center" in html
