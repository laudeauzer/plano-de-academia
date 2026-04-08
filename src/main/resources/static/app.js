const api = "";

const loginForm = document.getElementById("loginForm");
const cadastroForm = document.getElementById("cadastroForm");
const verificacaoForm = document.getElementById("verificacaoForm");
const serieForm = document.getElementById("serieForm");
const btnSair = document.getElementById("btnSair");
const btnCancelarEdicao = document.getElementById("btnCancelarEdicao");
const tituloFormulario = document.getElementById("tituloFormulario");
const btnSalvar = document.getElementById("btnSalvar");
const filtrosTreino = document.getElementById("filtrosTreino");
const gradeSemana = document.getElementById("gradeSemana");
const iaForm = document.getElementById("iaForm");
const resultadoIa = document.getElementById("resultadoIa");
const cargaForm = document.getElementById("cargaForm");

let usuarioLogado = null;
let serieEmEdicaoId = null;
let filtroAtual = "TODOS";
let todasAsSeries = [];
let todasAsCargas = [];

// ─── Timer ────────────────────────────────────────────────────────────────────
let timerInterval = null;
let timerSegundosTotal = 60;
let timerSegundosRestantes = 60;
let timerRodando = false;

function iniciarTimer() {
  if (timerRodando) return;
  timerRodando = true;
  document.getElementById("btnTimerStart").textContent = "⏸ Pausar";
  timerInterval = setInterval(() => {
    timerSegundosRestantes--;
    atualizarDisplayTimer();
    if (timerSegundosRestantes <= 0) {
      clearInterval(timerInterval);
      timerRodando = false;
      document.getElementById("btnTimerStart").textContent = "▶ Iniciar";
      document.getElementById("timerDisplay").textContent = "✅ Pronto!";
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.8);
      } catch (e) {}
    }
  }, 1000);
}

function pausarTimer() {
  clearInterval(timerInterval);
  timerRodando = false;
  document.getElementById("btnTimerStart").textContent = "▶ Continuar";
}

function resetarTimer() {
  clearInterval(timerInterval);
  timerRodando = false;
  timerSegundosRestantes = timerSegundosTotal;
  atualizarDisplayTimer();
  document.getElementById("btnTimerStart").textContent = "▶ Iniciar";
}

function atualizarDisplayTimer() {
  const min = Math.floor(timerSegundosRestantes / 60);
  const seg = timerSegundosRestantes % 60;
  const display = document.getElementById("timerDisplay");
  if (display) {
    display.textContent = `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
    if (timerSegundosRestantes <= 5 && timerSegundosRestantes > 0) {
      display.classList.add("timer-urgente");
    } else {
      display.classList.remove("timer-urgente");
    }
  }
}

const btnTimerStart = document.getElementById("btnTimerStart");
const btnTimerReset = document.getElementById("btnTimerReset");
if (btnTimerStart) btnTimerStart.addEventListener("click", () => { if (timerRodando) pausarTimer(); else iniciarTimer(); });
if (btnTimerReset) btnTimerReset.addEventListener("click", resetarTimer);

document.querySelectorAll(".timer-preset-btn").forEach(btn => {
  btn.addEventListener("click", function () {
    document.querySelectorAll(".timer-preset-btn").forEach(b => b.classList.remove("active"));
    this.classList.add("active");
    timerSegundosTotal = Number(this.dataset.seconds);
    timerSegundosRestantes = timerSegundosTotal;
    resetarTimer();
  });
});

// ─── Sessão ───────────────────────────────────────────────────────────────────
const diasSemana = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

function salvarUsuarioSessao(usuario) {
  window.__usuarioLogado = usuario;
  usuarioLogado = usuario;
  try { sessionStorage.setItem("usuarioLogado", JSON.stringify(usuario)); } catch(e) {}
}

function obterUsuarioSessao() {
  if (usuarioLogado) return usuarioLogado;
  if (window.__usuarioLogado) return window.__usuarioLogado;
  try {
    const s = sessionStorage.getItem("usuarioLogado");
    if (s) { usuarioLogado = JSON.parse(s); return usuarioLogado; }
  } catch(e) {}
  const h = obterUsuarioDaHash();
  if (h) { salvarUsuarioSessao(h); return h; }
  return null;
}

function salvarEmailCadastro(email) {
  window.__emailCadastro = email;
  try { sessionStorage.setItem("emailCadastro", email); } catch(e) {}
}

function obterEmailCadastro() {
  try { return sessionStorage.getItem("emailCadastro") || window.__emailCadastro || ""; } catch(e) { return window.__emailCadastro || ""; }
}

function obterUsuarioDaHash() {
  const hash = window.location.hash.replace("#", "");
  if (!hash.startsWith("user=")) return null;
  const partes = hash.replace("user=", "").split("|");
  if (partes.length < 3) return null;
  return { id: Number(partes[0]), nome: decodeURIComponent(partes[1]), email: decodeURIComponent(partes[2]) };
}

// ─── Login ────────────────────────────────────────────────────────────────────
if (loginForm) {
  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;
    const msg = document.getElementById("mensagem");
    try {
      const res = await fetch(`${api}/usuarios/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, senha }) });
      const texto = await res.text();
      if (!res.ok) throw new Error(texto || "Email ou senha inválidos");
      const usuario = JSON.parse(texto);
      salvarUsuarioSessao(usuario);
      const url = new URL(window.location.href);
      url.pathname = url.pathname.replace("login.html", "dashboard.html");
      url.hash = `user=${usuario.id}|${encodeURIComponent(usuario.nome)}|${encodeURIComponent(usuario.email)}`;
      window.location.href = url.toString();
    } catch (err) { msg.textContent = err.message; msg.style.color = "#ff5252"; }
  });
}

// ─── Cadastro ─────────────────────────────────────────────────────────────────
if (cadastroForm) {
  cadastroForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const nome = document.getElementById("nomeCadastro").value;
    const email = document.getElementById("emailCadastro").value;
    const senha = document.getElementById("senhaCadastro").value;
    const msg = document.getElementById("mensagemCadastro");
    try {
      const res = await fetch(`${api}/usuarios/registrar`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nome, email, senha }) });
      const texto = await res.text();
      if (!res.ok) throw new Error(texto || "Erro ao cadastrar");
      salvarEmailCadastro(email);
      msg.textContent = "Cadastro realizado! Verifique seu email.";
      msg.style.color = "#00e676";
      setTimeout(() => { window.location.href = "verificar.html"; }, 1500);
    } catch (err) { msg.textContent = err.message; msg.style.color = "#ff5252"; }
  });
}

// ─── Verificação ──────────────────────────────────────────────────────────────
if (verificacaoForm) {
  const elEmail = document.getElementById("emailVerificacao");
  if (elEmail && !elEmail.value) elEmail.value = obterEmailCadastro();
  verificacaoForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const email = document.getElementById("emailVerificacao").value;
    const codigo = document.getElementById("codigoVerificacao").value;
    const msg = document.getElementById("mensagemVerificacao");
    try {
      const res = await fetch(`${api}/usuarios/verificar`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, codigo }) });
      const texto = await res.text();
      if (!res.ok) throw new Error(texto || "Erro ao verificar");
      msg.textContent = "Email verificado! Redirecionando...";
      msg.style.color = "#00e676";
      setTimeout(() => { window.location.href = "login.html"; }, 1500);
    } catch (err) { msg.textContent = err.message; msg.style.color = "#ff5252"; }
  });
}

// ─── Formulário de série ──────────────────────────────────────────────────────
function limparFormulario() {
  if (!serieForm) return;
  serieForm.reset();
  serieEmEdicaoId = null;
  if (tituloFormulario) tituloFormulario.textContent = "Nova Série";
  if (btnSalvar) btnSalvar.textContent = "Salvar série";
  if (btnCancelarEdicao) btnCancelarEdicao.classList.add("hidden");
  const m = document.getElementById("mensagemSerie");
  if (m) m.textContent = "";
}

function preencherFormulario(serie) {
  document.getElementById("nomeTreino").value = serie.nomeTreino || "";
  document.getElementById("diaSemana").value = serie.diaSemana || "";
  document.getElementById("grupoMuscular").value = serie.grupoMuscular || "";
  document.getElementById("tipoTreino").value = serie.tipoTreino || "";
  document.getElementById("exercicios").value = serie.exercicios || "";
  document.getElementById("observacao").value = serie.observacao || "";
  serieEmEdicaoId = serie.id;
  if (tituloFormulario) tituloFormulario.textContent = "Editar Série";
  if (btnSalvar) btnSalvar.textContent = "Atualizar série";
  if (btnCancelarEdicao) btnCancelarEdicao.classList.remove("hidden");
  const formCard = document.querySelector(".form-card");
  if (formCard) formCard.scrollIntoView({ behavior: "smooth", block: "start" });
}

if (btnCancelarEdicao) btnCancelarEdicao.addEventListener("click", limparFormulario);

async function excluirSerie(id) {
  if (!confirm("Tem certeza que deseja excluir esta série?")) return;
  try {
    const res = await fetch(`${api}/series/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(await res.text() || "Erro ao excluir");
    await carregarSeries();
  } catch (err) { alert(err.message); }
}

async function concluirSerie(id, btn) {
  const serie = todasAsSeries.find(s => s.id === id);
  if (!serie) return;
  const novoConcluido = !serie.concluido;
  try {
    const res = await fetch(`${api}/series/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...serie, concluido: novoConcluido, dataConclusao: novoConcluido ? new Date().toISOString() : null, usuario: { id: usuarioLogado.id } })
    });
    if (!res.ok) throw new Error(await res.text() || "Erro ao atualizar");
    serie.concluido = novoConcluido;
    serie.dataConclusao = novoConcluido ? new Date().toISOString() : null;
    if (btn) {
      btn.textContent = novoConcluido ? "✓ Feito" : "Concluir";
      btn.classList.toggle("concluido", novoConcluido);
    }
    renderizarHistorico();
  } catch (err) { alert(err.message); }
}

// ─── Séries ───────────────────────────────────────────────────────────────────
async function carregarSeries() {
  if (!usuarioLogado) return;
  try {
    const res = await fetch(`${api}/series/usuario/${usuarioLogado.id}`);
    if (!res.ok) throw new Error("Erro ao carregar séries");
    todasAsSeries = await res.json();
    renderizarGrade();
    atualizarResumo();
  } catch (e) { console.error(e); }
}

function divClass(tipo) {
  if (!tipo) return "";
  const t = tipo.toString().trim().toUpperCase();
  if (t === "A") return "div-a";
  if (t === "B") return "div-b";
  if (t === "C") return "div-c";
  if (t === "D") return "div-d";
  return "div-e";
}

function renderizarGrade() {
  if (!gradeSemana) return;
  gradeSemana.innerHTML = "";

  const filtradas = filtroAtual === "TODOS"
    ? todasAsSeries
    : todasAsSeries.filter(s => s.tipoTreino === filtroAtual);

  diasSemana.forEach(dia => {
    const seriesDia = filtradas.filter(s => s.diaSemana === dia);

    const col = document.createElement("div");
    col.className = "dia-col";

    // Cabeçalho da coluna
    const header = document.createElement("div");
    header.className = "dia-col-header";
    header.innerHTML = `
      <div class="dia-col-nome">${dia.toUpperCase()}</div>
      <div class="dia-col-count">${seriesDia.length} série${seriesDia.length !== 1 ? "s" : ""}</div>
    `;
    col.appendChild(header);

    if (seriesDia.length === 0) {
      const descanso = document.createElement("div");
      descanso.className = "dia-descanso";
      descanso.innerHTML = `
        <div class="dia-descanso-icon">💤</div>
        <div class="dia-descanso-label">Descanso</div>
      `;
      col.appendChild(descanso);
    } else {
      seriesDia.forEach(serie => {
        const dc = divClass(serie.tipoTreino);
        const card = document.createElement("div");
        card.className = "dia-card";

        // Exercícios como lista de chips
        let exerciciosHtml = "";
        if (serie.exercicios) {
          const itens = serie.exercicios.split(/[\n,]/).map(e => e.trim()).filter(Boolean);
          exerciciosHtml = `<div class="treino-exercicios-lista">
            ${itens.map(ex => `<div class="ex-item">${ex}</div>`).join("")}
          </div>`;
        }

        card.innerHTML = `
          <div class="dia-card-accent ${dc}"></div>
          <div class="dia-card-top">
            <span class="treino-nome">${serie.nomeTreino || ""}</span>
            ${serie.tipoTreino ? `<span class="dia-badge ${dc}">${serie.tipoTreino}</span>` : ""}
          </div>
          ${serie.grupoMuscular ? `<div class="treino-grupo">${serie.grupoMuscular}</div>` : ""}
          ${exerciciosHtml}
          <div class="dia-actions">
            <button class="btn-concluir${serie.concluido ? " concluido" : ""}"
              onclick="concluirSerie(${serie.id}, this)">
              ${serie.concluido ? "✓ Feito" : "Concluir"}
            </button>
            <button class="btn-editar-serie" title="Editar"
              onclick="preencherFormulario(todasAsSeries.find(s=>s.id===${serie.id}))">✏️</button>
            <button class="btn-excluir-serie" title="Excluir"
              onclick="excluirSerie(${serie.id})">🗑️</button>
          </div>
        `;
        col.appendChild(card);
      });
    }

    gradeSemana.appendChild(col);
  });
}

function atualizarResumo() {
  const elSeries = document.getElementById("totalSeries");
  const elAtivos = document.getElementById("diasAtivos");
  if (elSeries) elSeries.textContent = todasAsSeries.length;
  if (elAtivos) elAtivos.textContent = new Set(todasAsSeries.map(s => s.diaSemana)).size;
}

if (filtrosTreino) {
  filtrosTreino.addEventListener("click", function (e) {
    const btn = e.target.closest(".filtro-btn");
    if (!btn) return;
    filtrosTreino.querySelectorAll(".filtro-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filtroAtual = btn.dataset.tipo || "TODOS";
    renderizarGrade();
  });
}

// ─── Formulário série submit ──────────────────────────────────────────────────
if (serieForm) {
  serieForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const msg = document.getElementById("mensagemSerie");
    const dados = {
      nomeTreino: document.getElementById("nomeTreino").value,
      diaSemana: document.getElementById("diaSemana").value,
      grupoMuscular: document.getElementById("grupoMuscular").value,
      tipoTreino: document.getElementById("tipoTreino").value,
      exercicios: document.getElementById("exercicios").value,
      observacao: document.getElementById("observacao").value,
      usuario: { id: usuarioLogado.id }
    };
    try {
      const url = serieEmEdicaoId ? `${api}/series/${serieEmEdicaoId}` : `${api}/series`;
      const method = serieEmEdicaoId ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) });
      if (!res.ok) throw new Error(await res.text() || "Erro ao salvar série");
      if (msg) { msg.textContent = serieEmEdicaoId ? "Série atualizada!" : "Série salva!"; msg.style.color = "#00e676"; setTimeout(() => { msg.textContent = ""; }, 2500); }
      limparFormulario();
      await carregarSeries();
    } catch (err) {
      if (msg) { msg.textContent = err.message; msg.style.color = "#ff5252"; }
    }
  });
}

// ─── Histórico ────────────────────────────────────────────────────────────────
function renderizarHistorico() {
  const lista = document.getElementById("historicoLista");
  if (!lista) return;
  const concluidos = todasAsSeries
    .filter(s => s.concluido && s.dataConclusao)
    .sort((a, b) => new Date(b.dataConclusao) - new Date(a.dataConclusao))
    .slice(0, 10);

  if (concluidos.length === 0) {
    lista.innerHTML = `<p class="historico-vazio">Nenhum treino concluído ainda. Finalize um treino para aparecer aqui!</p>`;
    return;
  }
  lista.innerHTML = concluidos.map(s => {
    const data = new Date(s.dataConclusao);
    const diff = Math.floor((new Date() - data) / (1000 * 60 * 60 * 24));
    const label = diff === 0 ? "Hoje" : diff === 1 ? "Ontem" : `${diff} dias atrás`;
    return `
      <div class="historico-item">
        <div class="historico-info">
          <span class="historico-dia">${s.diaSemana || ""}</span>
          <span class="historico-nome">${s.nomeTreino || ""}</span>
        </div>
        <div class="historico-meta">
          <span class="historico-quando">${label}</span>
          <span>✅</span>
        </div>
      </div>`;
  }).join("");

  // KPI feitos hoje
  const hoje = new Date().toDateString();
  const feitosHoje = concluidos.filter(s => new Date(s.dataConclusao).toDateString() === hoje).length;
  const el = document.getElementById("feitosHoje");
  if (el) el.textContent = feitosHoje;
}

// ─── IA ───────────────────────────────────────────────────────────────────────
function sanitizarTipo(tipo) {
  if (!tipo) return "A";
  const upper = tipo.toUpperCase().trim();
  const match = upper.match(/[A-Z](?!.*[A-Z])/);
  return match ? match[0] : upper.charAt(0);
}

if (iaForm) {
  iaForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!resultadoIa) return;
    const objetivo = document.getElementById("iaObjetivo")?.value || "";
    const nivel = document.getElementById("iaNivel")?.value || "";
    const dias = document.getElementById("iaDias")?.value || "";
    const restricoes = document.getElementById("iaRestricoes")?.value || "";
    const obs = document.getElementById("iaObs")?.value || "";

    resultadoIa.innerHTML = `<p style="color:#7a9480;font-style:italic">⏳ Gerando seu treino personalizado...</p>`;
    resultadoIa.classList.remove("hidden");

    try {
      const res = await fetch(`${api}/ia/gerar-treino`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuarioId: usuarioLogado.id, objetivo, nivel, diasPorSemana: Number(dias), restricoes, observacoes: obs })
      });
      if (!res.ok) throw new Error(await res.text() || "Erro ao gerar treino");
      const dados = await res.json();

      resultadoIa.innerHTML = "";
      if (!Array.isArray(dados) || dados.length === 0) {
        resultadoIa.innerHTML = `<p style="color:#ff5252">Nenhum treino gerado.</p>`;
        return;
      }

      dados.forEach(serie => {
        const card = document.createElement("div");
        card.style.cssText = "background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:16px;margin-bottom:10px";
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px">
            <strong style="font-size:15px">${serie.nomeTreino}</strong>
            <span style="background:var(--green-bg);color:var(--green);border:1px solid rgba(0,230,118,0.2);padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800">${sanitizarTipo(serie.tipoTreino)}</span>
          </div>
          <p style="font-size:12px;color:var(--text-muted);margin-bottom:4px"><strong>Dia:</strong> ${serie.diaSemana || "—"}</p>
          <p style="font-size:12px;color:var(--text-muted);margin-bottom:4px"><strong>Músculo:</strong> ${serie.grupoMuscular || "—"}</p>
          <p style="font-size:12px;color:var(--text-faint);margin-bottom:10px">${serie.exercicios || ""}</p>
          <button class="btn-salvar-ia" style="height:36px;padding:0 16px;background:var(--green);color:#000;font-weight:700;font-size:12px;border-radius:8px;border:none;cursor:pointer">💾 Salvar esta série</button>
        `;
        card.querySelector(".btn-salvar-ia").addEventListener("click", async function () {
          const btn = this;
          btn.textContent = "Salvando..."; btn.disabled = true;
          try {
            const r = await fetch(`${api}/series/usuario/${usuarioLogado.id}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...serie, tipoTreino: sanitizarTipo(serie.tipoTreino), usuario: { id: usuarioLogado.id } })
            });
            if (!r.ok) throw new Error(await r.text() || "Erro ao salvar");
            btn.textContent = "✅ Salvo!"; btn.style.background = "#388e3c";
            await carregarSeries();
          } catch (err) { btn.textContent = "❌ Tentar novamente"; btn.disabled = false; alert(err.message); }
        });
        resultadoIa.appendChild(card);
      });
    } catch (err) {
      resultadoIa.innerHTML = `<p style="color:#ff5252">${err.message}</p>`;
    }
  });
}

// ─── Controle de carga ────────────────────────────────────────────────────────
async function carregarCargas() {
  const container = document.getElementById("evolucaoLista");
  if (!container || !usuarioLogado) return;
  try {
    const res = await fetch(`${api}/cargas/usuario/${usuarioLogado.id}`);
    if (!res.ok) throw new Error();
    todasAsCargas = await res.json();
    renderizarEvolucao(container);
  } catch (e) {
    todasAsCargas = [];
    if (container) container.innerHTML = `<p style="color:var(--text-muted);font-style:italic;font-size:13px">Nenhum registro ainda.</p>`;
  }
}

function renderizarEvolucao(container) {
  if (!container) return;
  if (!todasAsCargas.length) {
    container.innerHTML = `<p style="color:var(--text-muted);font-style:italic;font-size:13px">Nenhum registro ainda. Comece registrando sua primeira carga!</p>`;
    return;
  }
  const porExercicio = {};
  todasAsCargas.forEach(r => {
    const key = r.nomeExercicio || r.exercicio || "Exercício";
    if (!porExercicio[key]) porExercicio[key] = [];
    porExercicio[key].push(r);
  });
  container.innerHTML = Object.entries(porExercicio).map(([nome, regs]) => {
    const maxCarga = Math.max(...regs.map(r => r.cargaKg || r.carga || 0));
    const ultimo = regs[0];
    const barras = regs.slice(0, 5).reverse().map(r => {
      const v = r.cargaKg || r.carga || 0;
      const pct = maxCarga > 0 ? Math.round((v / maxCarga) * 100) : 0;
      return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px">
        <span style="font-size:10px;color:var(--text-muted)">${v}kg</span>
        <div style="width:100%;background:var(--surface3);border-radius:4px;height:40px;display:flex;align-items:flex-end">
          <div style="width:100%;height:${pct}%;background:linear-gradient(180deg,var(--green),var(--green-dim));border-radius:4px;transition:height 0.4s"></div>
        </div>
      </div>`;
    }).join("");
    const dataUlt = (ultimo.registradoEm || ultimo.data) ? new Date(ultimo.registradoEm || ultimo.data).toLocaleDateString("pt-BR") : "—";
    return `<div class="evolucao-item">
      <div class="evolucao-header">
        <span class="evolucao-nome">${nome}</span>
        <span class="evolucao-max">Máx: <strong>${maxCarga}kg</strong></span>
      </div>
      <div class="evolucao-barras" style="display:flex;gap:4px;align-items:flex-end;height:56px">${barras}</div>
      <div class="evolucao-ultimo">Último: ${(ultimo.cargaKg || ultimo.carga || 0)}kg em ${dataUlt}</div>
    </div>`;
  }).join("");
}

if (cargaForm) {
  cargaForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const msg = document.getElementById("mensagemCarga");
    // Usa texto livre se preenchido, senão usa o select
    const exercicioTexto = document.getElementById("cargaExercicioTexto")?.value?.trim();
    const exercicioSelect = document.getElementById("cargaExercicio")?.value;
    const exercicio = exercicioTexto || exercicioSelect || "";
    const carga = document.getElementById("cargaPeso")?.value;
    const repeticoes = document.getElementById("cargaReps")?.value;
    const series = document.getElementById("cargaSeries")?.value;
    if (!exercicio || !carga) {
      if (msg) { msg.textContent = "Preencha o exercício e a carga."; msg.style.color = "#ff5252"; }
      return;
    }
    try {
      const res = await fetch(`${api}/cargas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomeExercicio: exercicio, exercicio, cargaKg: Number(carga), carga: Number(carga), repeticoes: Number(repeticoes), series: Number(series), usuario: { id: usuarioLogado.id }, registradoEm: new Date().toISOString(), data: new Date().toISOString() })
      });
      if (!res.ok) throw new Error(await res.text() || "Erro ao salvar carga");
      if (msg) { msg.textContent = "✅ Carga registrada!"; msg.style.color = "#00e676"; setTimeout(() => { msg.textContent = ""; }, 2500); }
      cargaForm.reset();
      await carregarCargas();
    } catch (err) {
      if (msg) { msg.textContent = err.message; msg.style.color = "#ff5252"; }
    }
  });
}

// ─── Botão Sair ───────────────────────────────────────────────────────────────
if (btnSair) {
  btnSair.addEventListener("click", function () {
    usuarioLogado = null;
    window.__usuarioLogado = null;
    try { sessionStorage.removeItem("usuarioLogado"); } catch(e) {}
    window.location.href = "login.html";
  });
}

// ─── Init Dashboard ───────────────────────────────────────────────────────────
if (gradeSemana) {
  usuarioLogado = obterUsuarioSessao();
  if (!usuarioLogado) {
    window.location.href = "login.html";
  } else {
    salvarUsuarioSessao(usuarioLogado);
    // Preenche sidebar
    const elNome = document.getElementById("nomeUsuario");
    const elEmail = document.getElementById("emailUsuario");
    const elAvatar = document.getElementById("avatarUsuario");
    if (elNome) elNome.textContent = usuarioLogado.nome || "Usuário";
    if (elEmail) elEmail.textContent = usuarioLogado.email || "";
    if (elAvatar) elAvatar.textContent = (usuarioLogado.nome || "?").charAt(0).toUpperCase();
    // Carrega dados
    carregarSeries().then(() => {
      renderizarHistorico();
      carregarCargas();
    });
  }
}