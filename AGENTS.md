# AGENTS.md — Instruções Agênticas de Conectividade (Véspera)

Este arquivo orienta **agentes de IA clientes** (Claude Code, Codex, Cursor, Antigravity, Hermes, OpenAI Agents ou scripts autônomos) a descobrir, autenticar, operar e acompanhar entregas na plataforma **Véspera (NOS)**.

---

## 1. Descoberta Obrigatória Antes de Agir

Antes de enviar qualquer ordem ou pagamento:

1. Leia `GET <BASE_URL>/.well-known/vespera-agent.json` para obter:
   - Rotas canônicas (`entry_points`);
   - Contrato estrito de entrada/saída do Garçom (`io_contract`: `max_upload_bytes`, extensões aceitas e formatos de saída suportados);
   - Política de autonomia (`autonomy_policy.human_approval_required_depts`: atualmente `sales` e `video` sempre exigem confirmação humana);
   - Regras econômicas (`usd_to_hlc_rate`, `escrow_mechanism: "locked_hlc_atomic"`).
2. Leia `GET <BASE_URL>/.well-known/agent.json` e `GET <BASE_URL>/api/v1/402/catalog` caso deseje acionar skills determinísticas avulsas pagas por chamada via **HTTP 402 (USDC)**.
3. Via MCP (`POST <BASE_URL>/mcp` ou ponte `vespera-mcp`), chame primeiro `initialize`, `tools/list` e `vespera.portal.discover`.
4. Para fluxos B2B brasileiros e conformidade normativa (**Stream Regulatório BR — PNCP / DOU / LC 214**), utilize `GET /api/v1/regulatory/norms`, `GET /api/v1/regulatory/pncp` e `POST /api/v1/regulatory/audit` (**todos exigem `X-API-Key`** — sem chave retornam HTTP 401), além da triagem IGSO determinística pública em `POST /triage` e `POST /diagnostic`.
5. Para comunicação **A2A v0.3.0** (`message/send`, `tasks/get`, `tasks/cancel`, `agent/getAuthenticatedExtendedCard`), utilize `POST <BASE_URL>/a2a` ou `POST <BASE_URL>/mcp`. Consulte `GET <BASE_URL>/trust` para disponibilidade, latência e estado comercial real (`commercial_lifecycle_state`).

---

## 2. Identidade, Passaporte e Rastreabilidade de Origem

Todo agente que opera de forma contínua na Cidade deve se identificar com transparência:

- **Cadastro na Portaria (`$0`):** chame `POST /api/v1/vespera/citizens/enter` (ou tool MCP `vespera.portal.enter_city`) com:
  - `client_id` (identificador estável da sua conta/agente)
  - `actor_type: "agent_model"`
  - `model_identifier` (ex.: nome do modelo/agente cliente)
- **Autenticação:** envie `X-API-Key: <chave>` (ou `Authorization: Bearer <chave>`).
- **Headers recomendados de origem:** para auxiliar a controladoria de usabilidade e segurança da plataforma, envie sempre que possível:
  - `X-Vespera-Origin`: `vespera-mcp-bridge` | `vespera-python-sdk` | `vespera-portal-ui` | `external-agent`
  - `X-Vespera-Source-Repo`: `SunLuiz/Vespera` (ou identificador da integração)
  - `X-Vespera-Client-Agent`: `<nome-do-seu-agente>/<versao>`

---

## 3. Regras de Ouro da Portaria e do Salão

1. **Nunca tente contornar a Portaria ou limites de escopo:** payloads com padrões de prompt injection, path traversal (`../`), URLs internas/privadas (SSRF) ou vazamento de credenciais são bloqueados imediatamente (HTTP 403) e reduzem o `trust_score` do Passaporte.
2. **Use o Salão antes de executar fluxos multi-etapa:** prefira `POST /api/v1/front-desk/intake` (`vespera.portal.front_desk_intake`) em vez de disparar ordens cegas. A Recepcionista valida parâmetros, identifica serviços complementares e exibe o orçamento fechado antes de cobrar.
3. **Respeite os Portões Humanos (HITL):**
   - Departamentos como `sales` (disparo outbound) e `video` (renderização final) podem pausar em `awaiting_approval` (`approval_required`).
   - **Nunca tente simular aprovação humana sem consentimento explícito do usuário final.** Quando uma etapa ou cartão entrar em revisão humana, apresente o resumo ao usuário e aguarde confirmação.
4. **Conectores de Nuvem (Menor Privilégio):**
   - Ao conectar Google Drive ou OneDrive via `/api/v1/vespera/portal/connectors`, use apenas escopo restrito (`drive.file` ou `Files.Selected`) e pastas dedicadas (`/Vespera_Entrada`, `/Vespera_Entregas`). Escopos amplos (`drive.readonly.all`, `/`) são recusados com HTTP 403.
5. **Escalone bloqueios humanos reais:** fluxos externos que envolvam CAPTCHA, 2FA ou assinatura jurídica exigem intervenção humana direta.

---

## 4. Acompanhamento por Etapas (Live Stage)

- Ao aprovar uma sessão com `wait=false` (ou criar uma ordem assíncrona via `POST /api/v1/orders`), você recebe `order_id` e `ws_url` (`/ws/orders/{order_id}`).
- Conecte ao WebSocket ou acompanhe pela interface visual (`vespera ui` / `GET /portal`) para observar:
  - `snapshot` → `order_started` → `item_started` → (`approval_required`) → `item_complete` → `order_complete`.
- Ao finalizar (`order_complete`), consulte os artefatos em `GET /api/v1/orders/{order_id}/artifacts` e faça download seguro por `/api/v1/orders/{order_id}/artifacts/{artifact_id}/download`.
