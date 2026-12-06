"""client.py — Cliente HTTP/MCP oficial para conectar humanos e agentes à plataforma Véspera."""
from __future__ import annotations

import os
from typing import Any

import httpx


class VesperaAPIError(RuntimeError):
    """Erro retornado pela API ou servidor MCP da Véspera."""

    def __init__(self, status_code: int, message: str, payload: Any = None):
        self.status_code = status_code
        self.payload = payload
        super().__init__(f"[HTTP {status_code}] {message}")


class VesperaClient:
    """Cliente de conectividade para o Portal Público, Salão, Ordens e MCP de Véspera."""

    def __init__(
        self,
        base_url: str | None = None,
        *,
        api_key: str | None = None,
        client_id: str | None = None,
        origin_channel: str = "vespera-python-sdk",
        source_repo: str | None = None,
        client_agent: str = "vespera-python-sdk/0.1.0",
        timeout: float = 30.0,
        transport: httpx.BaseTransport | None = None,
    ) -> None:
        raw_url = (base_url or os.getenv("VESPERA_BASE_URL") or "http://localhost:8080").strip().rstrip("/")
        self.base_url = raw_url
        self.api_key = (api_key if api_key is not None else os.getenv("VESPERA_API_KEY", "")).strip()
        self.client_id = (client_id if client_id is not None else os.getenv("VESPERA_CLIENT_ID", "")).strip()
        self.origin_channel = origin_channel
        self.source_repo = (source_repo if source_repo is not None else os.getenv("VESPERA_SOURCE_REPO", "SunLuiz/Vespera")).strip()
        self.client_agent = client_agent
        self._http = httpx.Client(base_url=self.base_url, timeout=timeout, transport=transport)

    def close(self) -> None:
        self._http.close()

    def __enter__(self) -> "VesperaClient":
        return self

    def __exit__(self, *_args: Any) -> None:
        self.close()

    def _headers(self, extra: dict[str, str] | None = None) -> dict[str, str]:
        hdrs: dict[str, str] = {
            "X-Vespera-Origin": self.origin_channel,
            "X-Vespera-Source-Repo": self.source_repo,
            "X-Vespera-Client-Agent": self.client_agent,
        }
        if self.api_key:
            hdrs["X-API-Key"] = self.api_key
        if self.client_id:
            hdrs["X-Vespera-Client-Id"] = self.client_id
        if extra:
            hdrs.update(extra)
        return hdrs

    def _request(
        self,
        method: str,
        path: str,
        *,
        json_body: Any = None,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
    ) -> Any:
        resp = self._http.request(
            method,
            path,
            json=json_body,
            params=params,
            headers=self._headers(headers),
        )
        try:
            data = resp.json()
        except Exception:
            data = resp.text
        if resp.status_code >= 400:
            msg = data.get("detail") if isinstance(data, dict) else str(data)
            raise VesperaAPIError(resp.status_code, str(msg or "Request failed"), data)
        return data

    # ── Descoberta & Passaporte ───────────────────────────────────────────────

    def discover(self) -> dict[str, Any]:
        return {
            "manifest": self._request("GET", "/.well-known/vespera-agent.json"),
            "agent_card": self._request("GET", "/.well-known/agent.json"),
            "showcase": self._request("GET", "/api/v1/vespera/showcase"),
            "catalog_402": self._request("GET", "/api/v1/402/catalog"),
        }

    def enter_city(
        self,
        client_id: str | None = None,
        *,
        actor_type: str = "agent_model",
        model_identifier: str = "",
        display_name: str = "",
        company_name: str = "",
        niche: str = "",
        zone: str = "portaria",
    ) -> dict[str, Any]:
        cid = (client_id or self.client_id).strip()
        if not cid:
            raise ValueError("client_id é obrigatório para entrar na cidade.")
        return self._request(
            "POST",
            "/api/v1/vespera/citizens/enter",
            json_body={
                "client_id": cid,
                "actor_type": actor_type,
                "model_identifier": model_identifier,
                "display_name": display_name or cid,
                "company_name": company_name,
                "niche": niche,
                "zone": zone,
            },
        )

    def get_passport(self, client_id: str | None = None) -> dict[str, Any]:
        cid = (client_id or self.client_id).strip()
        if not cid:
            raise ValueError("client_id é obrigatório.")
        return self._request("GET", f"/api/v1/vespera/citizens/{cid}/passport")

    # ── Salão, Ordens & Acompanhamento ────────────────────────────────────────

    def get_menu(self, client_id: str | None = None) -> dict[str, Any]:
        params = {"client_id": client_id or self.client_id} if (client_id or self.client_id) else None
        return self._request("GET", "/api/v1/front-desk/menu", params=params)

    def front_desk_intake(
        self,
        intent: str,
        *,
        client_id: str | None = None,
        title: str = "",
        message: str = "",
        input_data: dict[str, Any] | None = None,
        response_format: str = "auto",
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            "/api/v1/front-desk/intake",
            json_body={
                "client_id": (client_id or self.client_id or "anonymous"),
                "title": title,
                "intent": intent,
                "message": message,
                "input_data": input_data or {},
                "response_format": response_format,
            },
        )

    def front_desk_reply(
        self,
        session_id: str,
        *,
        message: str = "",
        input_data: dict[str, Any] | None = None,
        accept_complements: list[str] | None = None,
        decline_complements: bool = False,
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/api/v1/front-desk/sessions/{session_id}/reply",
            json_body={
                "client_id": self.client_id or None,
                "message": message,
                "input_data": input_data or {},
                "accept_complements": accept_complements or [],
                "decline_complements": decline_complements,
            },
        )

    def front_desk_approve(
        self,
        session_id: str,
        *,
        approved: bool = True,
        notes: str = "",
        wait: bool = False,
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/api/v1/front-desk/sessions/{session_id}/approve",
            json_body={
                "client_id": self.client_id or None,
                "approved": approved,
                "notes": notes,
                "wait": wait,
            },
        )

    def get_order(self, order_id: str) -> dict[str, Any]:
        return self._request("GET", f"/api/v1/orders/{order_id}")

    def list_orders(self, client_id: str | None = None, limit: int = 20) -> dict[str, Any]:
        params: dict[str, Any] = {"limit": limit}
        cid = client_id or self.client_id
        if cid:
            params["client_id"] = cid
        return self._request("GET", "/api/v1/orders", params=params)

    def get_portal_usage(self, client_id: str | None = None, lookback_hours: int = 24) -> dict[str, Any]:
        params: dict[str, Any] = {"lookback_hours": lookback_hours}
        cid = client_id or self.client_id
        if cid:
            params["client_id"] = cid
        return self._request("GET", "/api/v1/vespera/portal/usage", params=params)

    # ── MCP JSON-RPC 2.0 ──────────────────────────────────────────────────────

    def mcp_rpc(
        self,
        method: str,
        params: dict[str, Any] | None = None,
        *,
        rpc_id: Any = 1,
        x402_payment: str | None = None,
    ) -> dict[str, Any]:
        extra = {"X-402-Payment": x402_payment} if x402_payment else None
        resp = self._http.post(
            "/mcp",
            json={"jsonrpc": "2.0", "id": rpc_id, "method": method, "params": params or {}},
            headers=self._headers(extra),
        )
        try:
            return resp.json()
        except Exception as exc:
            raise VesperaAPIError(resp.status_code, f"Invalid MCP JSON response: {exc}") from exc
