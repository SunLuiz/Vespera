"""Exemplo completo de fluxo agêntico na plataforma Véspera via VesperaClient."""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "src") not in sys.path:
    sys.path.insert(0, str(ROOT / "src"))

from vespera_client import VesperaClient  # noqa: E402


def main() -> None:
    base_url = os.getenv("VESPERA_BASE_URL", "http://localhost:8080")
    api_key = os.getenv("VESPERA_API_KEY", "")
    client_id = os.getenv("VESPERA_CLIENT_ID", "agent-quickstart-01")

    with VesperaClient(base_url=base_url, api_key=api_key, client_id=client_id) as client:
        info = client.discover()
        print("Manifesto:", info["manifest"]["schema_version"], "| Serviços:", info["showcase"]["catalog_synthesis"]["internal_services_count"])

        passport = client.enter_city(
            client_id=client_id,
            actor_type="agent_model",
            model_identifier="quickstart-agent",
            display_name="Agente Quickstart",
        )
        print("Passaporte emitido. Trust Score:", passport["internal_attributes"]["trust_score"])

        session = client.front_desk_intake(
            "Analisar concorrentes de energia distribuída e gerar resumo executivo",
            client_id=client_id,
        )
        print("Sessão Salão:", session["session_id"], "| Status:", session["status"])
        print(json.dumps(session.get("quote_summary") or {}, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
