#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${VESPERA_BASE_URL:-http://localhost:8080}"
API_KEY="${VESPERA_API_KEY:-}"
CLIENT_ID="${VESPERA_CLIENT_ID:-demo-agent-01}"

AUTH_HDR=()
if [[ -n "$API_KEY" ]]; then
  AUTH_HDR=(-H "X-API-Key: $API_KEY")
fi

echo "1. Descoberta pública ($0)"
curl -sS "$BASE_URL/.well-known/vespera-agent.json" | head -c 400
echo ""

echo "2. Entrada na Portaria como agente"
curl -sS -X POST "$BASE_URL/api/v1/vespera/citizens/enter" \
  -H "Content-Type: application/json" \
  -H "X-Vespera-Origin: curl-quickstart" \
  -H "X-Vespera-Source-Repo: SunLuiz/Vespera" \
  "${AUTH_HDR[@]}" \
  -d "{\"client_id\":\"$CLIENT_ID\",\"actor_type\":\"agent_model\",\"model_identifier\":\"external-agent\"}"
echo ""

echo "3. MCP tools/list"
curl -sS -X POST "$BASE_URL/mcp" \
  -H "Content-Type: application/json" \
  -H "X-Vespera-Origin: curl-mcp" \
  "${AUTH_HDR[@]}" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | head -c 500
echo ""
