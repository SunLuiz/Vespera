const state = {
  rules: null,
  catalog: null,
  currentScenario: null,
  timers: [],
};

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
    }, idx * 450);
    state.timers.push(t);
  });
}

async function runScenario(scenarioId) {
  clearTimers();
  document.querySelectorAll("button[data-scenario]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.scenario === scenarioId);
  });

  document.getElementById("timeline").innerHTML = "";
  document.getElementById("hitl-action").classList.add("hidden");
  document.getElementById("result-box").classList.add("hidden");

  const scenario = await fetchJson(`fixtures/scenarios/${scenarioId}.json`);
  state.currentScenario = scenario;

  if (scenario.requires_hitl) {
    playEvents(scenario.events_before_approval, () => {
      document.getElementById("hitl-action").classList.remove("hidden");
    });
  } else {
    playEvents(scenario.events, () => showResult(scenario.result));
  }
}

document.getElementById("approve-btn").addEventListener("click", () => {
  const s = state.currentScenario;
  if (!s || !s.requires_hitl) return;
  document.getElementById("hitl-action").classList.add("hidden");
  playEvents(s.events_after_approval, () => showResult(s.result));
});

document.querySelectorAll("button[data-scenario]").forEach((btn) => {
  btn.addEventListener("click", () => runScenario(btn.dataset.scenario));
});

(async function init() {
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
    await runScenario("01-basic-order");
  } catch (err) {
    document.getElementById("mode-badge").textContent = "Erro ao carregar fixtures";
    console.error(err);
  }
})();
