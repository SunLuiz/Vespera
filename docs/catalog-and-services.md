# Catálogo Público de Produtos, Serviços & Economia — Véspera

A Véspera organiza suas ofertas públicas em **duas Portas de Entrada (1ª Onda)** sustentadas por **17 capacidades especializadas**, **utilitários determinísticos (`$0`)**, **skills M2M via HTTP 402**, **lojas da Ágora** e **diagnóstico clínico IGSO 360°**.

---

## 0. Portas de Entrada da Plataforma (1ª Onda)

1. **Porta B2A (`HTTP 402` + `MCP`):** skills determinísticas com processamento interno de baixa latência (meta interna `< 250ms`, `$0 LLM`; não inclui rede/liquidação) pagas por chamada em USDC (`$0.03`–`$0.25` na Base; status **`ACTIVE (x402 V2 · USDC on Base · consulte GET /api/v1/402/catalog)`**) — foco em auditoria normativa BR, diagnóstico IGSO 360°, unit economics, HookScore, segurança e validação de leads B2B.
2. **Porta B2B (`Portal Autenticado` + `Stream Regulatório`):** assistente contínuo com memória estruturada por cliente, comandos `/`, rotinas silenciosas orientadas a delta e atendimento multi-especialidade sob aprovação humana explícita.

---

## 1. Os 17 Serviços Públicos (por Ala)

### Ala 1 — Criação & Mídia
| `dept_id` | Serviço | Escopo Principal | Gate Humano (HITL) |
|---|---|---|---|
| `youtube` | YouTube & Creator Engine | Roteiros com fórmulas de gancho, `hookscore`, lint Título+Thumbnail e cortes | Autônomo (carteira) |
| `video` | Vídeo & Motion Executivo | Roteiro, timeline sincronizada e renderização audiovisual | **Exige confirmação humana** |
| `visual` | Comunicação Visual | Pesquisa cromática, tokens de acessibilidade WCAG e Brand Board | Autônomo (carteira) |
| `content` | Conteúdo & Copy | Personas, copy multicanal, landing pages e posts | Autônomo (carteira) |

### Ala 2 — Receita & Produto
| `dept_id` | Serviço | Escopo Principal | Gate Humano (HITL) |
|---|---|---|---|
| `sales` | Vendas & Outbound | Prospecção B2B verificada (`sellbird_verifier`) e cadências | **Exige confirmação humana** |
| `saas` | SaaS & Arquitetura MVP | Escopo enxuto, unit economics e blueprint OpenAPI | Autônomo (carteira) |
| `pm` | Projetos & Produto | Priorização RICE/ICE, roadmaps de 90 dias e experimentos | Autônomo (carteira) |
| `finance` | Finanças & Auditoria | Unit economics, FP&A, runway e reconciliação contábil | Autônomo (carteira) |
| `cs` | Customer Success | Onboarding TTFV, Health Score e playbooks de retenção | Autônomo (carteira) |

### Ala 3 — Inteligência & Previsibilidade
| `dept_id` | Serviço | Escopo Principal | Gate Humano (HITL) |
|---|---|---|---|
| `pesquisa` | Pesquisa & Teardown | Investigação competitiva, coleta e síntese factual com fontes | Autônomo (carteira) |
| `forecast` | Previsibilidade | Séries temporais com quantis `p10/p50/p90` e detecção de anomalias | Autônomo (carteira) |
| `energia` | Energia & Forecast SIN | Séries operativas do setor elétrico e auditoria de eficiência | Autônomo (carteira) |

### Ala 4 — Engenharia, Operações & Segurança
| `dept_id` | Serviço | Escopo Principal | Gate Humano (HITL) |
|---|---|---|---|
| `dev` | Desenvolvimento | Engenharia de APIs, frontend, refatoração e testes automatizados | Autônomo (carteira) |
| `docs` | Documentos & Relatórios | Relatórios executivos e compilação `.pdf`, `.docx`, `.xlsx`, `.pptx`, `.html`, `.md` | Autônomo (carteira) |
| `operations` | Operações & SLA | Mapeamento de gargalos, SLAs e diagnóstico IGSO 360° | Autônomo (carteira) |
| `people` | Pessoas & Governança | Matrizes RACI/DRI, scorecards híbridos e protocolos de equipe | Autônomo (carteira) |
| `security` | Segurança & Conformidade | Revisão de segurança, privacidade, detecção de segredos e LGPD | Autônomo (carteira) |

> **Fonte dinâmica oficial:** consulte `GET /api/v1/vespera/showcase` ou `GET /api/v1/front-desk/menu` para obter preços vigentes, utilitários ativos e lojas disponíveis em tempo real.

---

## 2. Skills Determinísticas via Porta HTTP 402 (`USDC`) + MCP

> **Status comercial atual:** **`ACTIVE (x402 V2 · USDC on Base · consulte GET /api/v1/402/catalog)`**. Sempre verifique `operational_mode`, `commercial_state` e `payTo` em `GET /api/v1/402/catalog` antes de assinar qualquer pagamento. Payloads inválidos retornam HTTP **400/422 antes** da emissão do desafio de cobrança.

Para chamadas diretas M2M sem criação de sessão no Salão, a plataforma expõe **8 skills determinísticas** (`$0 LLM` no processamento) via `POST /mcp` (`_meta["x402/payment"]`) ou `POST /api/v1/402/skills/{skill_id}` (`PAYMENT-SIGNATURE`):

| `skill_id` | Preço (USDC Base) | Entrada obrigatória | Meta de proc. interno | Erro pré-cobrança | Escopo |
|---|---:|---|---|---|
| `vespera.youtube_hookscore` | `$0.03` | `hook` (string) ou `hooks` (até 20 strings/`{id,text}`) | `~< 250ms*` | HTTP 400/422 | Lote de até 20 aberturas (`$0.0015`/texto) com ID preservado, 5 notas e justificativa |
| `vespera.secret_leak_scanner` | `$0.05` | `text` (string, até 100k chars) | `~< 250ms*` | HTTP 400/422 | Scanner local de vazamento de segredos e tokens |
| `vespera.meta_ads_stoploss_guard` | `$0.06` | `ad_copy` ou `spend_usd` (+ opcionais `currency`, `target_cpa_usd`, `max_spend_without_conv_usd`) | `~< 250ms*` | HTTP 400/422 | Guardião Meta Ads Policy & Stop-Loss (USD/BRL/EUR) |
| `vespera.timesfm_quantile` | `$0.08` | `series` (array numérico, 3–500 pts) | `~< 250ms*` | HTTP 400/422 | Previsão quantílica local P10/P50/P90 (baseline linear + sazonal; não chama Google TimesFM) |
| `vespera.unit_economics_and_rice` | `$0.10` | `cac` + `arpu` ou `items` (até 100 itens) | `~< 250ms*` | HTTP 400/422 | Unit Economics (CAC, LTV, Payback) + RICE/ICE (`$0.001`/item no lote) |
| `vespera.verified_lead_qualifier` | `$0.12` | `email` ou `leads` (até 50 registros) | `~< 250ms*` | HTTP 400/422 | Pré-triagem B2B local (`$0.0024`/lead; sintaxe e domínio corporativo, sem verificação SMTP) |
| `vespera.br_legal_norm_audit` | `$0.15` | `text` (até 50k chars) | `~< 250ms*` | HTTP 400/422 | Auditoria de normas BR (Lei 14.133, LC 214, LGPD); piloto PDF completo em `/api/v1/edital/dossier` |
| `vespera.igso_diagnostic_360` | `$0.25` | `organs` (array) ou `scores` (object) | `~< 250ms*` | HTTP 400/422 | Diagnóstico clínico IGSO 360° (9 órgãos, 45 critérios, trava P1→P4, `strict_evidence` e radar SVG) |

> *\*Meta de tempo de processamento determinístico interno (`$0 LLM`). Não representa SLA comercial ponta a ponta e não inclui latência de rede, comunicação com o facilitador ou tempo de liquidação on-chain.*

### Modalidades e Preços IGSO (Cidade direta × Apify × x402)

| Oferta | Canal / Evento | Preço | Escopo |
|---|---|---|---|
| **Triagem direta na Cidade** | `/triage`, `/diagnostic`, `https://novalis.site/diagnostico` | Gratuita (conforme condições da plataforma) | Triagem rápida inicial em 5 áreas para identificação de gargalos |
| **Triagem via Apify (`vespera-igso-mcp`)** | Pay-Per-Event (`mcp-triage-call`) | `$0.01` USD | Execução comercial de triagem via Apify Store |
| **Diagnóstico via Apify (`vespera-igso-mcp`)** | Pay-Per-Event (`mcp-igso-diagnostic`) | `$0.05` USD | Execução comercial de diagnóstico via Apify Store |
| **IGSO 360° Clínico (`vespera.igso_diagnostic_360`)** | `POST /mcp` ou `POST /api/v1/402/skills/vespera.igso_diagnostic_360` | `$0.25` USDC (Base) | 9 órgãos, 45 critérios, trava fisiológica P1→P4, `strict_evidence` e saída com radar SVG |

Liste o catálogo atualizado a qualquer momento via `GET /api/v1/402/catalog` ou `tools/list` em `/mcp`.

---

## 3. Ágora de Véspera & Diagnóstico Clínico IGSO

- **Ágora (`GET /api/v1/vespera/agora`):** praça pública com moradores conectados, troca de cartões de contato e lojas especializadas alugadas em terrenos (`plot-1` a `plot-10`), pagas em **Helicoin (HLC)** com proteção de **escrow atômico**.
- **Clínica IGSO 360° (`GET /api/v1/vespera/diagnostic/questionnaire` · `POST /api/v1/vespera/diagnostic/igso`):** exame objetivo que mede maturidade em 9 eixos, exige evidência para pontuação máxima e sinaliza travas de prontidão antes de escalar operações.
