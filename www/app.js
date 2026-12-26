const state = {
  rules: null,
  catalog: null,
  currentScenario: null,
  timers: [],
};

function resolveDemoApiEndpoint() {
  const host = (window.location.hostname || "").toLowerCase();
  if (host === "novalis.site" || host === "www.novalis.site") {
    return "https://api.novalis.site/api/v1/public/demo/hookscore";
  }
  if (window.location.protocol === "http:" || window.location.protocol === "https:") {
    return `${window.location.origin}/api/v1/public/demo/hookscore`;
  }
  return "https://api.novalis.site/api/v1/public/demo/hookscore";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderHookComparison(ranked, noteText) {
  const box = document.getElementById("hook-bars");
  if (!box) return;
  box.innerHTML = ranked
    .map((item, idx) => {
      const score = Number(item.verdict_score || 0);
      const pct = Math.max(2, Math.min(100, Math.round(score)));
      const label = idx === 0 ? "Vencedora" : `Alternativa ${idx + 1}`;
      const barColor = idx === 0 ? "#22c55e" : "#64748b";
      const d = item.dimensions || item.scores || {};
      const dimsHtml = [
        ["Especificidade", d.specificity ?? item.specificity],
        ["Endereçamento", d.address ?? item.address],
        ["Stakes", d.stakes ?? item.stakes],
        ["Curiosidade", d.curiosity ?? item.curiosity],
        ["Concisão", d.conciseness ?? item.conciseness],
      ]
        .filter(([, v]) => v !== undefined && v !== null)
        .map(([k, v]) => `<span class="badge" style="font-size:0.78rem;">${k}: ${Number(v).toFixed(0)}</span>`)
        .join(" ");

      const hookText = item.hook || item.text || "";
      const tip = Array.isArray(item.recommendations) && item.recommendations.length
        ? `<div style="margin-top:6px; font-size:0.84rem; color:#93c5fd;">Dica: ${escapeHtml(item.recommendations[0])}</div>`
        : "";

      return `
        <div style="padding:12px; border-radius:10px; background:#0f1520; border:1px solid ${idx === 0 ? "#1f6f43" : "#263244"};">
          <div style="display:flex; justify-content:space-between; gap:10px; align-items:center; flex-wrap:wrap;">
            <strong>${label} · ${score.toFixed(1)}/100 ${item.grade ? `(${escapeHtml(item.grade)})` : ""}</strong>
          </div>
          <div style="margin:6px 0 8px; color:#e6edf7;">"${escapeHtml(hookText)}"</div>
          <div style="width:100%; height:10px; border-radius:999px; background:#1e293b; overflow:hidden;">
            <div style="width:${pct}%; height:100%; background:${barColor};"></div>
          </div>
          ${dimsHtml ? `<div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;">${dimsHtml}</div>` : ""}
          ${tip}
        </div>
      `;
    })
    .join("");

  const note = document.getElementById("hook-note");
  if (note && noteText) note.textContent = noteText;
}

async function analyzeHooksLive() {
  const errBox = document.getElementById("hook-error");
  const btn = document.getElementById("analyze-btn");
  const quotaHint = document.getElementById("quota-hint");
  errBox.classList.add("hidden");

  const hookA = (document.getElementById("hook-a").value || "").trim();
  const hookB = (document.getElementById("hook-b").value || "").trim();
  if (!hookA || !hookB) {
    errBox.textContent = "Preencha as duas aberturas (A e B) para comparar.";
    errBox.classList.remove("hidden");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Analisando...";
  try {
    const res = await fetch(resolveDemoApiEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hook_a: hookA, hook_b: hookB }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || `Erro HTTP ${res.status}`);
    }
    renderHookComparison(
      data.ranked || [],
      "Análise concluída ao vivo pelo motor determinístico ($0 LLM). A pontuação avalia estrutura textual, sem prever retenção real."
    );
    if (data.quota && quotaHint) {
      quotaHint.textContent = `Cota restante nesta hora: ${data.quota.remaining} de ${data.quota.limit} análises gratuitas`;
    }
  } catch (err) {
    errBox.textContent = String(err.message || "Falha ao analisar aberturas.");
    errBox.classList.remove("hidden");
  } finally {
    btn.disabled = false;
    btn.textContent = "Analisar Gratuitamente";
  }
}

function clearTimers() {
  for (const t of state.timers) clearTimeout(t);
  state.timers = [];
}

async function fetchJson(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Falha ao carregar ${path}`);
  return res.json();
}

function renderPassport(data) {
  const c = data.resident_citizen;
  document.getElementById("mode-badge").textContent = data.mode;
  document.getElementById("passport-box").innerHTML = `
    <div class="kv"><span>client_id</span><code>${c.client_id}</code></div>
    <div class="kv"><span>actor_type</span><code>${c.actor_type}</code></div>
    <div class="kv"><span>trust_score</span><strong>${c.trust_score}/100</strong></div>
    <div class="kv"><span>Carteira</span><strong>${c.wallet_hlc.toFixed(1)} HLC</strong></div>
    <div class="kv"><span>Câmbio</span><span>1 USD = ${c.usd_to_hlc_rate} HLC</span></div>
  `;
}

function renderRules(data) {
  document.getElementById("rules-box").innerHTML = data.active_rules
    .map(
      (r) => `
      <div class="rule-item">
        <div class="rule-title">${r.id} · ${r.title}</div>
        <div class="rule-desc">${r.description}</div>
      </div>`
    )
    .join("");
}

function renderCatalog(data) {
  document.getElementById("catalog-box").innerHTML = data.services
    .map(
      (s) => `
      <div class="card" style="background:#0f1520;">
        <div class="rule-title">${s.name}</div>
        <div class="rule-desc" style="margin:4px 0 8px;">
          Departamento: <code>${s.department}</code> · HITL: <strong>${s.requires_hitl ? "Sim" : "Não"}</strong>
        </div>
        <div class="kv"><span>Preço</span><strong>${s.price_hlc.toFixed(1)} HLC</strong></div>
        <div class="kv"><span>Saída</span><code>${s.output_format}</code></div>
      </div>`
    )
    .join("");
}

function appendEvent(ev) {
  const li = document.createElement("li");
  if (ev.type === "approval_required") li.classList.add("hitl");
  if (ev.type === "order_complete") li.classList.add("done");
  li.innerHTML = `
    <div class="stage-tag">${ev.stage} · <code>${ev.type}</code></div>
    <div>${ev.detail}</div>
  `;
  document.getElementById("timeline").appendChild(li);
}

function showResult(result) {
  const box = document.getElementById("result-box");
  document.getElementById("result-json").textContent = JSON.stringify(result, null, 2);
  box.classList.remove("hidden");
}

function playEvents(events, onDone) {
  events.forEach((ev, idx) => {
    const t = setTimeout(() => {
      appendEvent(ev);
      if (idx === events.length - 1 && onDone) onDone();
    }, (idx + 1) * 320);
    state.timers.push(t);
  });
}

async function runScenario(scenarioId) {
  clearTimers();
  document.getElementById("timeline").innerHTML = "";
  document.getElementById("result-box").classList.add("hidden");
  document.getElementById("hitl-action").classList.add("hidden");

  const sc = await fetchJson(`fixtures/scenarios/${scenarioId}.json`);
  state.currentScenario = sc;

  if (sc.requires_human_approval) {
    playEvents(sc.events_before_approval, () => {
      document.getElementById("hitl-action").classList.remove("hidden");
    });
  } else {
    playEvents(sc.events, () => showResult(sc.result));
  }
}

async function init() {
  renderHookComparison([
    {
      hook: "Por que você perde 3 clientes depois de enviar a proposta?",
      verdict_score: 46.5,
      grade: "C",
      dimensions: { specificity: 56, address: 72, stakes: 22, curiosity: 69, conciseness: 95 },
    },
    {
      hook: "Hoje vamos falar de vendas.",
      verdict_score: 26.7,
      grade: "D",
      dimensions: { specificity: 28, address: 24, stakes: 22, curiosity: 25, conciseness: 50 },
    },
  ]);

  document.getElementById("analyze-btn").addEventListener("click", analyzeHooksLive);
  document.getElementById("reset-btn").addEventListener("click", () => {
    document.getElementById("hook-a").value = "";
    document.getElementById("hook-b").value = "";
    document.getElementById("hook-error").classList.add("hidden");
    document.getElementById("hook-a").focus();
  });

  try {
    const [rules, catalog] = await Promise.all([
      fetchJson("fixtures/city-rules.json"),
      fetchJson("fixtures/catalog.json"),
    ]);
    state.rules = rules;
    state.catalog = catalog;
    renderPassport(rules);
    renderRules(rules);
    renderCatalog(catalog);
  } catch {
    const b = document.getElementById("mode-badge");
    if (b) b.textContent = "Demo Interativa Online";
  }

  document.querySelectorAll("[data-scenario]").forEach((btn) => {
    btn.addEventListener("click", () => runScenario(btn.dataset.scenario));
  });
  document.getElementById("approve-btn").addEventListener("click", () => {
    const sc = state.currentScenario;
    if (!sc) return;
    document.getElementById("hitl-action").classList.add("hidden");
    playEvents(sc.events_after_approval, () => showResult(sc.result));
  });
}

init();
