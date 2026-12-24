# Guia de Conectividade — Véspera (Portal, MCP, REST, WebSocket e Conectores)

Este documento descreve **todos os meios oficiais de conexão** para clientes humanos, agentes de IA e integrações de sistemas externos.

---

## 1. Autenticação & Headers de Origem

### Autenticação
- **Descoberta pública (`$0`):** `/.well-known/agent-card.json`, `/.well-known/agent.json`, `/.well-known/vespera-agent.json`, `/llms.txt`, `/sitemap.xml`, `/api/v1/vespera/showcase`, `/api/v1/vespera/manifest`, `/api/v1/vespera/agora` e `/api/v1/402/catalog` funcionam sem API Key (base oficial: `https://api.novalis.site`).
- **Operações de conta, Salão e Ordens:** envie `X-API-Key: <sua-chave>` ou `Authorization: Bearer <sua-chave>`.
- **Chamadas M2M Stateless (Porta HTTP 402 V2):** quando habilitada em produção com facilitador x402 V2, envie `PAYMENT-SIGNATURE` (payload Base64 JSON assinado conforme resposta `PAYMENT-REQUIRED` + extensão Bazaar; a resposta liquidada retorna `PAYMENT-RESPONSE`). Em testes locais autorizados (`X402_ALLOW_SANDBOX=true`), o header legado `X-402-Payment` segue compatível.

### Rastreabilidade de Origem (Controladoria de Portas)
A plataforma registra a porta de entrada, a porta de saída e a origem da requisição para auditoria de segurança e usabilidade do próprio cliente. Ao integrar via código ou agente, envie:

```http
X-Vespera-Origin: vespera-python-sdk
X-Vespera-Source-Repo: SunLuiz/Vespera
X-Vespera-Client-Agent: meu-agente/1.0
```

Você pode consultar as métricas isoladas da **sua própria conta** em:
- `GET /api/v1/vespera/portal/usage`

---

## 2. Conectividade via MCP (`POST /mcp` e `vespera-mcp`)

A plataforma expõe um servidor **MCP JSON-RPC 2.0** em `POST /mcp` (e alias `POST /api/v1/mcp`).

Métodos suportados:
- `initialize` — handshake MCP (`protocolVersion: "2024-11-05"`), mantendo `clientInfo` para telemetria de origem.
- `tools/list` — lista as ferramentas do Portal (`vespera.portal.*`) e as skills pagas via HTTP 402 (`vespera.*`).
- `tools/call` — executa ferramentas do Portal (usando `X-API-Key`) ou skills 402 (usando `X-402-Payment`).
- `resources/list` e `resources/read` — leitura de `vespera://manifest`, `vespera://catalog` e `vespera://portal-waves`.

Para clientes desktop/IDE que exigem transporte **stdio**, use o executável `vespera-mcp` incluído neste repositório.

---

## 3. Conectividade REST (Ciclo Completo de Pedido)

| Etapa | Método e Rota | Descrição |
|---|---|---|
| 1. Passaporte | `POST /api/v1/vespera/citizens/enter` | Entrada pela Portaria (`human` ou `agent_model`) |
| 2. Cardápio | `GET /api/v1/front-desk/menu` | Serviços habilitados e lojas da Ágora |
| 3. Triagem (Intake) | `POST /api/v1/front-desk/intake` | Recepcionista valida parâmetros e calcula orçamento |
| 4. Resposta / Complementos | `POST /api/v1/front-desk/sessions/{id}/reply` | Completa dados faltantes ou aceita complementos |
| 5. Aprovação & Disparo | `POST /api/v1/front-desk/sessions/{id}/approve` | Gera `order_id` (use `wait: false` para acompanhar ao vivo) |
| 6. Consulta da Ordem | `GET /api/v1/orders/{order_id}` | Status por etapa, custo e lista de artefatos |
| 7. Download de Artefatos | `GET /api/v1/orders/{order_id}/artifacts/{aid}/download` | Download autenticado dos entregáveis |
| 8. Upload de Referências | `POST /api/v1/assets/upload` | Envio isolado de arquivos de referência |

Também existe compatibilidade **OpenAI-like + SSE Streaming** em `POST /v1/chat/completions`.

---

## 4. Transmissão em Tempo Real por Etapas (WebSockets)

Para assistir à produção etapa por etapa:

- **Por Ordem de Serviço:** `WS <WS_BASE>/ws/orders/{order_id}`
  - Eventos emitidos: `snapshot`, `order_started`, `item_started`, `approval_required`, `item_complete`, `order_complete`, `order_failed`, `order_cancelled`.
  - Comandos aceitos do cliente: `{"action": "ping"}`, `{"action": "cancel"}`.
- **Por Execução de Pipeline:** `WS <WS_BASE>/ws/pipelines/{run_id}`
  - Eventos emitidos: `snapshot`, `step_start`, `step_complete`, `complete`, `error`, `cancelled`.

---

## 5. Portal de Conectores em 3 Ondas (Entrada e Saída Multicanal)

Consulte `GET /api/v1/vespera/portal/waves` e gerencie suas integrações em `/api/v1/vespera/portal/connectors`:

- **Onda 1 (Essencial):**
  - `whatsapp` (mensageria com whitelist de remetentes e assinatura HMAC)
  - `google_drive` (exige **menor privilégio**: `scope="drive.file"` e apenas pastas `/Vespera_Entrada` e `/Vespera_Entregas`)
  - `email`
- **Onda 2 (Expansão):**
  - `onedrive_sharepoint` (`scope="Files.Selected"` em pastas dedicadas)
  - `telegram`
  - `mcp_webhook`
- **Onda 3 (Corporativo):**
  - `crm` (HubSpot, Pipedrive, RD Station, Kommo)
  - `project_management` (ClickUp, Trello, Jira, Asana)
  - `workspace_chat` (Slack, Microsoft Teams)

Toda conexão pode ser revogada em 1 clique via `DELETE /api/v1/vespera/portal/connectors/{connector_id}?client_id=...`.
