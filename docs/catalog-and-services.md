# Catálogo Público de Produtos, Serviços & Economia — Véspera

A Véspera organiza suas ofertas públicas em **duas Portas de Entrada (1ª Onda)** sustentadas por **17 capacidades especializadas**, **utilitários determinísticos (`$0`)**, **skills M2M via HTTP 402**, **lojas da Ágora** e **diagnóstico clínico IGSO 360°**.

---

## 0. Portas de Entrada da Plataforma (1ª Onda)

1. **Porta B2A (HTTP e MCP)** oferece oito ferramentas pagas por chamada em USDC na Base. Consulte os termos atuais antes de assinar.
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

<a id="x402"></a>
## 2. Ferramentas x402 V2 via HTTP e MCP

A cobrança está habilitada. A primeira confirmação de pagamento real com entrega e conciliação continua pendente.

| Ferramenta | USDC por chamada | Entrada mínima |
|---|---:|---|
| `vespera.meta_ads_stoploss_guard` | 0.06 | `ad_copy` ou `spend_usd` |
| `vespera.verified_lead_qualifier` | 0.12 | `email` ou `leads` |
| `vespera.br_legal_norm_audit` | 0.15 | `text` |
| `vespera.secret_leak_scanner` | 0.05 | `text` |
| `vespera.unit_economics_and_rice` | 0.10 | `cac` e `arpu` ou `items` |
| `vespera.igso_diagnostic_360` | 0.25 | `organs` ou `scores` |
| `vespera.timesfm_quantile` | 0.08 | `series` |
| `vespera.youtube_hookscore` | 0.03 | `hook` ou `hooks` |

Consulte `tools/list` para tipos e limites e [o catálogo](https://api.novalis.site/api/v1/402/catalog) para preços atuais.
A meta de processamento interno é inferior a 250 ms. Rede, facilitador e liquidação ficam fora dessa meta. Não há garantia de latência ponta a ponta.

Uma consulta REST sem pagamento pode devolver HTTP 402 até com um objeto vazio para descoberta.
Uma entrada inválida não vazia pode gerar 400 ou 422 antes da cobrança. Pelo MCP, procure
`result.isError` e `result.structuredContent.accepts` para identificar uma cotação.
Confira o recurso, destinatário, rede, ativo e valor de forma independente antes de autorizar qualquer pagamento.

### Modalidades IGSO

A [triagem direta de cinco áreas](https://novalis.site/diagnostico) é gratuita conforme as condições da Cidade.
O [Actor da Apify](https://apify.com/luiz.antonio/vespera-igso-mcp) cobra US$ 0,01 por `mcp-triage-call` e US$ 0,05 por `mcp-igso-diagnostic`.
O IGSO 360 via x402 custa 0,25 USDC e cobre 9 órgãos e 45 critérios, com opção `strict_evidence` e radar SVG.

---

## 3. Ágora de Véspera & Diagnóstico Clínico IGSO

- **Ágora (`GET /api/v1/vespera/agora`):** praça pública com moradores conectados, troca de cartões de contato e lojas especializadas alugadas em terrenos (`plot-1` a `plot-10`), pagas em **Helicoin (HLC)** com proteção de **escrow atômico**.
- **Clínica IGSO 360° (`GET /api/v1/vespera/diagnostic/questionnaire` · `POST /api/v1/vespera/diagnostic/igso`):** exame objetivo que mede maturidade em 9 eixos, exige evidência para pontuação máxima e sinaliza travas de prontidão antes de escalar operações.
