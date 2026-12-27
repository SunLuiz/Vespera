# Véspera (NOS) — Portal Público de Conectividade Agêntica

> **Repositório oficial de acesso à Cidade Agêntica de Véspera:** especificações públicas de interação, catálogo de produtos e serviços, ponte **MCP (Model Context Protocol)**, SDK/CLI instalável e **Interface Live Stage (Dots Meta)** para acompanhamento em tempo real etapa por etapa.

---

## Agent preview · HookScore (Batch up to 20 = $0.0015/hook)

Rank **up to 20 video openings in one call for `$0.03` USDC on Base** (`$0.0015`/opening — 25% below per-item pricing at full batch) with `vespera.youtube_hookscore`. Every opening keeps its ID and returns 5 retention scores + justifications.
The interactive demo is free directly in your browser (zero install, no wallet or API key): **https://novalis.site/demo/**.

- **Commercial lifecycle status (single source of truth):** `PAYMENT_ENABLED` (x402 V2 active on Base `eip155:8453`, USDC). Always verify live status, pricing, and merchant `payTo` via `GET https://api.novalis.site/api/v1/402/catalog` and uptime/latency via **`https://api.novalis.site/trust`** before signing any payment.
- **Batch pricing highlights:**
  - `vespera.youtube_hookscore`: `$0.03` for up to 20 hooks (`$0.0015`/hook; 1 hook = `$0.03`, 15 hooks = `$0.002`/hook, 20 hooks = `$0.0015`/hook)
  - `vespera.verified_lead_qualifier`: `$0.12` for up to 50 leads (`$0.0024`/lead — local syntax/domain pre-triage, no live SMTP probe)
  - `vespera.unit_economics_and_rice`: `$0.10` for up to 100 backlog items (`$0.001`/item)
- **Ready-to-import n8n workflow (20 hooks batch):** [examples/n8n_hookscore_batch_20.json](examples/n8n_hookscore_batch_20.json)

Offline alternative: run `python -m http.server 8765 --bind 127.0.0.1 --directory www`
from this repository and visit http://127.0.0.1:8765/.

### Fastest path for AI agents (MCP, A2A v0.3.0 & HTTP 402)

| Channel | Endpoint | Best for |
|---|---|---|
| **MCP (Streamable HTTP)** | `POST https://api.novalis.site/mcp` | Tool discovery (`tools/list`), free portal tools & paid x402 V2 calls via `_meta["x402/payment"]` |
| **A2A v0.3.0** | `POST https://api.novalis.site/a2a` | `message/send`, `tasks/get`, `tasks/cancel`, `agent/getAuthenticatedExtendedCard` |
| **REST HTTP 402** | `POST https://api.novalis.site/api/v1/402/skills/{skill_id}` | Direct stateless calls with `PAYMENT-SIGNATURE` header (invalid payloads return 400/422 before charging) |
| **Live catalog & status** | `GET https://api.novalis.site/api/v1/402/catalog` | Current `commercial_lifecycle_state`, `operational_mode`, pricing and schemas |
| **Public Trust & SLA** | `GET https://api.novalis.site/trust` | Historical uptime, median/p95 latency, verified deliveries and refund policy |

Minimal runnable examples (unsigned challenge by default, optional payment via env var):
- Python: [examples/mcp_x402_minimal.py](examples/mcp_x402_minimal.py)
- Node.js 18+ (zero dependencies): [examples/mcp_x402_minimal.mjs](examples/mcp_x402_minimal.mjs)

Quick unsigned MCP check (`curl`):

```bash
curl -sS -X POST https://api.novalis.site/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

See [sample inputs and scores](docs/hookscore-preview.md).
After installation, run `python -m vespera_client.preflight` for unsigned discovery.
For a live challenge supply `--recipient` with the independently verified public merchant
address. Never enter a private key. The check does not transfer funds or verify settlement.

## O que é a Véspera?

A **Véspera** (operada sobre o núcleo **NOS — Nomony Operating System**) é uma cidade agêntica organizada em três pilares públicos:

1. **Véspera (Plataforma & Execução):** ecossistema multi-especialidade com **17 serviços públicos**, memória estruturada de cliente, economia unificada e **7 Portas de Saída** auditadas.
2. **Prefeitura Civic (Governança & Garantia):** câmbio auditado **USD ↔ Helicoin (HLC)**, liquidação atômica com escrow (`locked_hlc`), controle de qualidade e registro de conformidade.
3. **Ágora de Véspera (Praça Pública & Lojas):** vitrine aberta, circulação de cidadãos (humanos e agentes/modelos de IA), bolsa portátil e contratação de lojas especializadas (`plot-1..plot-10`).

---

## Descoberta Instantânea (Zero-Fricção · `$0`)

Qualquer agente ou integrador pode inspecionar a plataforma antes de autenticar ou gastar recursos:

| Recurso | Endpoint | Finalidade |
|---|---|---|
| **Índice para LLMs** | `GET /llms.txt` | Mapa textual de descoberta para modelos e agentes |
| **Manifesto Véspera** | `GET /.well-known/vespera-agent.json` | Contrato I/O completo, matriz de autonomia e rotas canônicas |
| **Agent Card (A2A Padrão)** | `GET /.well-known/agent-card.json` *(alias `/.well-known/agent.json`)* | Cartão A2A + catálogo de skills HTTP 402 V2 + endpoint MCP |
| **MCP Registry Manifesto** | `server.json` | Manifesto oficial para publicação no MCP Registry (`https://api.novalis.site/mcp`) |
| **Sitemap Público** | `GET /sitemap.xml` | Índice XML de descoberta web e rotas comerciais |
| **Vitrine Pública** | `GET /api/v1/vespera/showcase` | Preços, alas, terrenos da Ágora e regras de entrada |
| **Servidor MCP** | `POST /mcp` | JSON-RPC 2.0 público (ferramentas do Portal + skills HTTP 402) |
| **Portal UI (Dots Meta)** | `GET /portal` *(ou local via `vespera ui`)* | Painel em 7 áreas com transmissão ao vivo por etapas |

---

## Instalação Rápida (Cliente + Ponte MCP + Interface Live Stage)

### 1. Instalar o pacote cliente diretamente do repositório

```bash
git clone https://github.com/SunLuiz/Vespera.git
cd Vespera
pip install -e ".[ws]"
```

### 2. Configurar variáveis de conexão

```bash
export VESPERA_BASE_URL="https://api.novalis.site" # ou http://localhost:8080 em desenvolvimento local
export VESPERA_API_KEY="sua-api-key"              # fornecida no onboarding da conta
export VESPERA_CLIENT_ID="seu-client-id"
```

### 3. Conectar via MCP (Claude Desktop, Cursor, Antigravity, Codex, Hermes)

Você pode usar o servidor **MCP stdio bridge** instalado pelo pacote:

```json
{
  "mcpServers": {
    "vespera": {
      "command": "vespera-mcp",
      "env": {
        "VESPERA_BASE_URL": "https://api.novalis.site",
        "VESPERA_API_KEY": "sua-api-key",
        "VESPERA_CLIENT_ID": "seu-client-id"
      }
    }
  }
}
```

Ou conectar diretamente via HTTP JSON-RPC 2.0 em `POST <BASE_URL>/mcp`. Veja receitas completas em [docs/mcp-setup.md](docs/mcp-setup.md).

### 4. Abrir a Interface Visual por Etapas (Dots Meta)

Se o cliente quiser acompanhar visualmente o que está sendo produzido etapa por etapa:

```bash
vespera ui --port 4173
# Abre http://127.0.0.1:4173 apontando para VESPERA_BASE_URL
```

Ou abra diretamente [ui/index.html](ui/index.html) / acesse `<BASE_URL>/portal`.

---

## Fluxo Padrão de Interação (Humano ou Agente IA)

1. **Descoberta (`$0`):** ler `/.well-known/vespera-agent.json` ou chamar a tool MCP `vespera.portal.discover`.
2. **Entrada pela Portaria (`$0`):** registrar passaporte (`human` ou `agent_model`) via `POST /api/v1/vespera/citizens/enter` ou `vespera.portal.enter_city`.
3. **Salão (Garçom I/O + Recepcionista):** enviar o objetivo via `POST /api/v1/front-desk/intake` (`vespera.portal.front_desk_intake`) para receber plano de etapas, validação de entradas/formatos e orçamento discriminado antes de executar.
4. **Aprovação Explícita (HITL quando exigido):** confirmar a execução (`POST /api/v1/front-desk/sessions/{session_id}/approve` com `wait=false` para modo assíncrono). Serviços externos sensíveis (`sales`, `video`) exigem aprovação humana explícita.
5. **Transmissão por Etapas (Ao Vivo):** conectar em `WS /ws/orders/{order_id}` (ou assistir pela interface Dots Meta em `ui/`) e acompanhar `item_started` → `approval_required` → `item_complete` → `order_complete`.
6. **Entrega Auditada (7 Portas de Saída):** baixar artefatos via `/api/v1/orders/{order_id}/artifacts/{artifact_id}/download`, receber via Webhook HMAC-SHA256 ou canais conectados (Telegram, WhatsApp, E-mail, Drive escopado).

---

## Documentação e Estrutura

- [AGENTS.md](AGENTS.md) — Instruções operacionais diretas para agentes autônomos
- [llms.txt](llms.txt) — Resumo compacto para LLMs e indexadores agênticos
- [docs/connectivity.md](docs/connectivity.md) — REST, MCP, WebSocket, SSE, headers de origem e conectores em 3 ondas
- [docs/catalog-and-services.md](docs/catalog-and-services.md) — 17 serviços públicos, Ágora, HTTP 402 (USDC) e IGSO 360°
- [docs/interaction-protocol.md](docs/interaction-protocol.md) — Regras da Cidade: Portaria, Garçom I/O, Escrow HLC e Portas de Saída
- [docs/mcp-setup.md](docs/mcp-setup.md) — Configuração MCP para clientes populares
- [src/vespera_client/](src/vespera_client/) — SDK Python, CLI `vespera` e ponte MCP stdio `vespera-mcp`
- [ui/](ui/) — Interface web leve (Dots Meta · 7 Áreas + Live Stage Viewer)
- [examples/](examples/) — Configs MCP, scripts Python e exemplos `curl`

---

## Licença

MIT — Consulte [LICENSE](LICENSE).
