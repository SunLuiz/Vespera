"""cli.py — CLI oficial de conectividade, acompanhamento por etapas e interface Live Stage (Dots Meta)."""
from __future__ import annotations

import argparse
import functools
import http.server
import json
import os
import socketserver
import time
import urllib.parse
import webbrowser
from pathlib import Path
from typing import Any

from vespera_client.client import VesperaClient
from vespera_client.mcp_stdio import serve_stdio


def _ui_root() -> Path:
    return Path(__file__).resolve().parents[2] / "ui"


def _watch_order(client: VesperaClient, order_id: str, poll_interval: float = 1.5) -> dict[str, Any]:
    seen_states: dict[str, str] = {}
    while True:
        order = client.get_order(order_id)
        for item in order.get("items") or []:
            iid = str(item.get("id") or "")
            st = str(item.get("status") or "")
            if seen_states.get(iid) != st:
                seen_states[iid] = st
                print(
                    f"  [etapa {int(item.get('step_index', 0)) + 1}] "
                    f"{item.get('dept_id')} -> {st} "
                    f"(qa={item.get('manager_verified')}, cost=${float(item.get('cost_usd') or 0.0):.4f})"
                )
        status = str(order.get("status") or "")
        if status in ("complete", "failed", "cancelled", "awaiting_approval"):
            print(f"[ordem {order_id}] status={status} total=${float(order.get('total_cost_usd') or 0.0):.4f}")
            for art in order.get("artifacts") or []:
                print(f"  + artefato: {art.get('name')} -> {client.base_url}{art.get('download_url')}")
            return order
        time.sleep(poll_interval)


def _serve_ui(base_url: str, host: str, port: int, open_browser: bool) -> None:
    ui_dir = _ui_root()
    if not (ui_dir / "index.html").is_file():
        raise SystemExit(f"Interface UI não encontrada em {ui_dir}")

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ui_dir))
    with socketserver.TCPServer((host, port), handler) as httpd:
        q = urllib.parse.urlencode({"api": base_url})
        url = f"http://{host}:{port}/?{q}"
        print(f"Véspera Dots Meta UI rodando em {url} (conectada a {base_url})")
        if open_browser:
            webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nEncerrando interface local.")


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="vespera", description="CLI oficial de conectividade da Cidade Agêntica Véspera")
    p.add_argument("--base-url", default=os.getenv("VESPERA_BASE_URL", "http://localhost:8080"))
    p.add_argument("--api-key", default=os.getenv("VESPERA_API_KEY", ""))
    p.add_argument("--client-id", default=os.getenv("VESPERA_CLIENT_ID", ""))

    sub = p.add_subparsers(dest="command", required=True)

    sub.add_parser("discover", help="Lista manifesto público, serviços e catálogo HTTP 402 ($0)")

    p_enter = sub.add_parser("enter", help="Registra passaporte na Portaria de Véspera ($0)")
    p_enter.add_argument("--actor-type", default="agent_model", choices=["human", "agent_model"])
    p_enter.add_argument("--model", default="")
    p_enter.add_argument("--name", default="")

    p_ord = sub.add_parser("order", help="Envia pedido ao Salão (intake) e opcionalmente aprova/acompanha")
    p_ord.add_argument("intent", help="Descrição do objetivo ou pedido")
    p_ord.add_argument("--approve", action="store_true", help="Aprova automaticamente se pronto (não usar sem consentimento em HITL)")
    p_ord.add_argument("--watch", action="store_true", help="Acompanha etapas ao vivo até concluir")

    p_watch = sub.add_parser("watch", help="Acompanha uma ordem existente etapa por etapa")
    p_watch.add_argument("order_id")

    sub.add_parser("mcp", help="Inicia ponte MCP stdio JSON-RPC 2.0")

    p_ui = sub.add_parser("ui", help="Abre a interface web Dots Meta (Live Stage Viewer) localmente")
    p_ui.add_argument("--host", default="127.0.0.1")
    p_ui.add_argument("--port", type=int, default=4173)
    p_ui.add_argument("--no-browser", action="store_true")
    return p


def main(argv: list[str] | None = None) -> None:
    args = build_parser().parse_args(argv)
    if args.command == "mcp":
        with VesperaClient(
            base_url=args.base_url,
            api_key=args.api_key,
            client_id=args.client_id,
            origin_channel="vespera-mcp-bridge",
            client_agent="vespera-mcp-stdio/0.1.0",
        ) as client:
            serve_stdio(client=client)
        return

    if args.command == "ui":
        _serve_ui(args.base_url, args.host, args.port, not args.no_browser)
        return

    with VesperaClient(
        base_url=args.base_url,
        api_key=args.api_key,
        client_id=args.client_id,
        origin_channel="vespera-cli",
        client_agent="vespera-cli/0.1.0",
    ) as client:
        if args.command == "discover":
            print(json.dumps(client.discover(), indent=2, ensure_ascii=False))
        elif args.command == "enter":
            res = client.enter_city(
                actor_type=args.actor_type,
                model_identifier=args.model,
                display_name=args.name,
            )
            print(json.dumps(res, indent=2, ensure_ascii=False))
        elif args.command == "order":
            session = client.front_desk_intake(args.intent)
            print(json.dumps(session, indent=2, ensure_ascii=False))
            if args.approve and session.get("ready_for_approval"):
                approved = client.front_desk_approve(session["session_id"], approved=True, wait=not args.watch)
                print(json.dumps(approved, indent=2, ensure_ascii=False))
                if args.watch and approved.get("order_id"):
                    _watch_order(client, approved["order_id"])
        elif args.command == "watch":
            _watch_order(client, args.order_id)


if __name__ == "__main__":
    main()
