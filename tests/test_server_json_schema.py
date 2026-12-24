"""Valida Vespera/server.json contra as restrições do schema oficial MCP Registry 2025-12-11."""

from __future__ import annotations

import json
from pathlib import Path


SERVER_JSON_PATH = Path(__file__).resolve().parents[1] / "server.json"


def test_server_json_matches_official_registry_constraints() -> None:
    data = json.loads(SERVER_JSON_PATH.read_text(encoding="utf-8"))

    assert data.get("$schema", "").endswith("server.schema.json")
    assert data.get("name") == "io.github.SunLuiz/vespera"

    desc = data.get("description")
    assert isinstance(desc, str)
    assert 1 <= len(desc) <= 100, f"description exceeds 100 chars ({len(desc)})"

    repo = data.get("repository") or {}
    assert repo.get("url") == "https://github.com/SunLuiz/Vespera"
    assert repo.get("source") == "github"

    remotes = data.get("remotes") or []
    assert isinstance(remotes, list) and len(remotes) >= 1
    remote = remotes[0]
    assert remote.get("type") == "streamable-http"
    assert remote.get("url") == "https://api.novalis.site/mcp"

    headers = remote.get("headers") or []
    assert len(headers) >= 1
    for hdr in headers:
        assert isinstance(hdr.get("name"), str) and hdr["name"].strip()
        assert isinstance(hdr.get("description"), str) and hdr["description"].strip()
        assert isinstance(hdr.get("isRequired"), bool)
        assert isinstance(hdr.get("isSecret"), bool)
