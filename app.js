(function () {
  "use strict";

  const STORAGE_KEY = "movimento_em_casa_v1";
  const { EXERCISES, WEEK_PLANS, LEVELS, BADGES, APPROVED_TUTORIALS, REJECTED_TUTORIALS } = window.MOVIMENTO_DATA;

  const state = {
    parqPassed: false,
    parqBlocked: false,
    currentRoutine: null,
    activeIndex: 0,
    timerSeconds: 0,
    timerRunning: false,
    timerInterval: null,
    sessions: []
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.sessions)) state.sessions = parsed.sessions;
        if (typeof parsed.parqPassed === "boolean") state.parqPassed = parsed.parqPassed;
      }
    } catch (e) {
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          parqPassed: state.parqPassed,
          sessions: state.sessions
        })
      );
    } catch (e) {
    }
  }

  function computeGamification() {
    const basePts = state.sessions.length * 50;
    let bonusPts = 0;
    const weekCounts = {};
    WEEK_PLANS.forEach((wp) => {
      const count = state.sessions.filter((s) => s.week === wp.week).length;
      weekCounts[wp.week] = count;
      if (count >= wp.metaSessoes) bonusPts += 100;
    });

    const totalPts = basePts + bonusPts;
    let currentLevel = LEVELS[0];
    let nextLevel = null;
    for (let i = 0; i < LEVELS.length; i++) {
      if (totalPts >= LEVELS[i].minPts) {
        currentLevel = LEVELS[i];
        nextLevel = LEVELS[i + 1] || null;
      }
    }

    const unlocked = new Set();
    if (state.sessions.length >= 1) unlocked.add("primeiro_passo");
    if (state.sessions.some((s) => s.espaco === "quitinete")) unlocked.add("espaco_esperto");
    if (state.sessions.length >= 3) unlocked.add("sem_desculpa");
    if ((weekCounts[1] || 0) >= 2) unlocked.add("semana_1_ok");
    if ((weekCounts[2] || 0) >= 2) unlocked.add("semana_2_ok");
    if ((weekCounts[4] || 0) >= 3) unlocked.add("jornada_completa");

    return { totalPts, currentLevel, nextLevel, unlocked, weekCounts };
  }

  function updateHeaderPill() {
    const g = computeGamification();
    const pill = document.getElementById("header-xp-pill");
    if (pill) {
      pill.textContent = `Nível ${g.currentLevel.level} · ${g.totalPts} pts`;
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add("hidden"), 3000);
  }

  function switchTab(tabName) {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    ["gerador", "tutoriais", "progresso"].forEach((name) => {
      document.getElementById("tab-" + name).classList.toggle("hidden", name !== tabName);
    });
    if (tabName === "tutoriais") renderTutorials();
    if (tabName === "progresso") renderProgress();
  }

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  function updateParqUI() {
    const parqCard = document.getElementById("parq-card");
    const genArea = document.getElementById("generator-area");
    const blockedBox = document.getElementById("parq-blocked");

    if (state.parqPassed && !state.parqBlocked) {
      parqCard.classList.add("hidden");
      genArea.classList.remove("hidden");
    } else {
      parqCard.classList.remove("hidden");
      genArea.classList.add("hidden");
      blockedBox.classList.toggle("hidden", !state.parqBlocked);
    }
  }

  document.getElementById("parq-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const answers = ["q1", "q2", "q3", "q4"].map((q) => form.elements[q].value);
    if (answers.includes("sim")) {
      state.parqPassed = false;
      state.parqBlocked = true;
      saveState();
      updateParqUI();
      return;
    }
    state.parqPassed = true;
    state.parqBlocked = false;
    saveState();
    updateParqUI();
    showToast("Triagem aprovada! Configure sua rotina.");
  });

  document.getElementById("parq-reset-btn").addEventListener("click", () => {
    state.parqBlocked = false;
    state.parqPassed = false;
    document.getElementById("parq-form").reset();
    saveState();
    updateParqUI();
  });

  document.getElementById("reopen-parq-btn").addEventListener("click", () => {
    state.parqPassed = false;
    state.parqBlocked = false;
    updateParqUI();
  });

  function matchesSpace(exSpace, userSpace) {
    if (userSpace === "sala") return true;
    return exSpace === "quitinete";
  }

  function matchesResources(exResources, userResources) {
    return exResources.some((r) => userResources.includes(r));
  }

  function matchesRestrictions(ex, restricoes) {
    if (restricoes.includes("semImpacto") && ex.temImpacto) return false;
    if (restricoes.includes("semChao") && ex.deitaNoChao) return false;
    if (restricoes.includes("semPunho") && ex.apoioPunho) return false;
    return true;
  }

  function scaleExercise(ex, weekPlan) {
    const series = Math.max(1, Math.round(ex.seriesBase * weekPlan.seriesMult));
    const valor =
      ex.tipoMedida === "reps"
        ? ex.valorBase + weekPlan.repsBonus
        : ex.valorBase + weekPlan.tempoBonusSeg;
    return {
      ...ex,
      seriesCalculadas: series,
      valorCalculado: valor,
      textoMeta: `${series}x ${valor} ${ex.unidade}`
    };
  }

  function buildRoutine({ semana, tempo, espaco, recursos, restricoes }) {
    const weekPlan = WEEK_PLANS.find((w) => w.week === semana) || WEEK_PLANS[0];
    const eligible = EXERCISES.filter(
      (ex) =>
        matchesSpace(ex.espacoMinimo, espaco) &&
        matchesResources(ex.recursosNecessarios, recursos) &&
        matchesRestrictions(ex, restricoes)
    );

    const warmups = eligible.filter((e) => e.fase === "aquecimento");
    const mains = eligible.filter((e) => e.fase === "principal");
    const cooldowns = eligible.filter((e) => e.fase === "volta_calma");

    const maxMain = tempo === 10 ? 3 : tempo === 15 ? 4 : 5;
    const maxWarm = tempo === 20 ? 2 : 1;
    const maxCool = tempo === 20 ? 2 : 1;

    const selected = [
      ...warmups.slice(0, maxWarm),
      ...mains.slice(0, maxMain),
      ...cooldowns.slice(0, maxCool)
    ].map((ex) => scaleExercise(ex, weekPlan));

    return {
      semana,
      weekPlan,
      tempo,
      espaco,
      recursos,
      restricoes,
      items: selected
    };
  }

  function formatSeconds(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function stopTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    state.timerRunning = false;
  }

  function loadStageItem(index) {
    stopTimer();
    const routine = state.currentRoutine;
    if (!routine || routine.items.length === 0) return;

    state.activeIndex = Math.max(0, Math.min(index, routine.items.length - 1));
    const item = routine.items[state.activeIndex];

    const phaseLabel =
      item.fase === "aquecimento"
        ? "Aquecimento"
        : item.fase === "principal"
        ? "Bloco Principal"
        : "Volta à Calma";

    document.getElementById("stage-phase").textContent = `${phaseLabel} · Passo ${state.activeIndex + 1} de ${routine.items.length}`;
    document.getElementById("stage-title").textContent = item.nome;
    document.getElementById("stage-target").textContent = item.textoMeta;
    document.getElementById("stage-instr").textContent = item.instrucoesCurtas;
    document.getElementById("stage-sub").innerHTML = `<strong>Substituto gratuito / adaptação:</strong> ${item.substitutoGratuito}`;

    state.timerSeconds = item.tipoMedida === "tempo" ? item.valorCalculado : 40;
    document.getElementById("stage-timer").textContent = formatSeconds(state.timerSeconds);
  }

  document.getElementById("timer-toggle-btn").addEventListener("click", () => {
    if (!state.currentRoutine) return;
    if (state.timerRunning) {
      stopTimer();
      return;
    }
    state.timerRunning = true;
    state.timerInterval = setInterval(() => {
      if (state.timerSeconds > 0) {
        state.timerSeconds -= 1;
        document.getElementById("stage-timer").textContent = formatSeconds(state.timerSeconds);
      } else {
        stopTimer();
        showToast("Tempo concluído! Avance para o próximo.");
      }
    }, 1000);
  });

  document.getElementById("next-ex-btn").addEventListener("click", () => {
    if (!state.currentRoutine) return;
    const next = state.activeIndex + 1;
    if (next < state.currentRoutine.items.length) {
      loadStageItem(next);
    } else {
      stopTimer();
      showToast("Sequência finalizada! Registre seu esforço abaixo.");
    }
  });

  function renderRoutine(routine) {
    const out = document.getElementById("routine-output");
    out.classList.remove("hidden");

    document.getElementById("routine-title").textContent = `${routine.weekPlan.titulo} (${routine.tempo} min)`;
    document.getElementById("routine-meta").textContent = `Espaço: ${routine.espaco === "quitinete" ? "Quitinete" : "Sala"} · RPE alvo: ${routine.weekPlan.rpeAlvo}`;

    const listEl = document.getElementById("routine-list");
    listEl.innerHTML = "";

    routine.items.forEach((ex, idx) => {
      const card = document.createElement("div");
      card.className = "exercise-card";
      const faseNome =
        ex.fase === "aquecimento" ? "Aquecimento" : ex.fase === "principal" ? "Principal" : "Volta à calma";
      const valBadge =
        ex.statusValidacao === "validado"
          ? `<span class="badge badge-validado">Validado</span>`
          : `<span class="badge badge-pendente">Aguardando validação Ed. Física</span>`;

      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
          <span class="badge badge-fase">${faseNome}</span>
          ${valBadge}
        </div>
        <h3>${idx + 1}. ${ex.nome} — <span style="color:var(--primary)">${ex.textoMeta}</span></h3>
        <p style="margin:6px 0;">${ex.instrucoesCurtas}</p>
        <p class="helper-text"><strong>Segurança:</strong> ${ex.alertaSeguranca}</p>
        <div class="substitute-box">
          <strong>Substituto gratuito / adaptação:</strong> ${ex.substitutoGratuito}
        </div>
        <button type="button" class="btn btn-outline btn-sm focus-step-btn" data-idx="${idx}" style="margin-top:10px;">Focar este passo na tela de 1m</button>
      `;
      listEl.appendChild(card);
    });

    listEl.querySelectorAll(".focus-step-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        loadStageItem(Number(btn.dataset.idx));
        document.getElementById("execution-stage").scrollIntoView({ behavior: "smooth" });
      });
    });

    loadStageItem(0);
    out.scrollIntoView({ behavior: "smooth" });
  }

  document.getElementById("generator-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const semana = Number(form.elements["semana"].value);
    const tempo = Number(form.elements["tempo"].value);
    const espaco = form.elements["espaco"].value;
    const recursos = Array.from(form.querySelectorAll('input[name="recurso"]:checked')).map((i) => i.value);
    if (recursos.length === 0) recursos.push("nada");
    const restricoes = Array.from(form.querySelectorAll('input[name="restricao"]:checked')).map((i) => i.value);

    const routine = buildRoutine({ semana, tempo, espaco, recursos, restricoes });
    state.currentRoutine = routine;
    renderRoutine(routine);
  });

  const rpeInput = document.getElementById("rpe-input");
  rpeInput.addEventListener("input", () => {
    document.getElementById("rpe-display").textContent = rpeInput.value;
  });

  document.getElementById("complete-session-btn").addEventListener("click", () => {
    if (!state.currentRoutine) return;
    const before = computeGamification();
    state.sessions.push({
      id: Date.now(),
      date: new Date().toISOString().slice(0, 10),
      week: state.currentRoutine.semana,
      tempo: state.currentRoutine.tempo,
      espaco: state.currentRoutine.espaco,
      rpe: Number(rpeInput.value)
    });
    saveState();
    const after = computeGamification();
    updateHeaderPill();

    if (after.currentLevel.level > before.currentLevel.level) {
      showToast(`Parabéns! Subiu para Nível ${after.currentLevel.level}: ${after.currentLevel.nome}!`);
    } else if (after.unlocked.size > before.unlocked.size) {
      showToast(`+50 pts! Nova conquista desbloqueada (${after.totalPts} pts).`);
    } else {
      showToast(`Sessão concluída! +50 pts (Total: ${after.totalPts} pts).`);
    }
  });

  function renderTutorials() {
    const equip = document.getElementById("tut-equip-filter").value;
    const noImpact = document.getElementById("tut-no-impact").checked;
    const clearAudio = document.getElementById("tut-clear-audio").checked;

    const filtered = APPROVED_TUTORIALS.filter((t) => {
      if (equip !== "todos" && t.equipamento !== equip) return false;
      if (noImpact && t.impacto) return false;
      if (clearAudio && !t.legendaOuAudioClaro) return false;
      return true;
    });

    const list = document.getElementById("tutorials-list");
    list.innerHTML = "";
    if (filtered.length === 0) {
      list.innerHTML = `<div class="card"><p>Nenhum tutorial corresponde a esses filtros.</p></div>`;
    } else {
      filtered.forEach((t) => {
        const card = document.createElement("div");
        card.className = "card";
        const valBadge =
          t.statusValidacao === "validado"
            ? `<span class="badge badge-validado">Validado</span>`
            : `<span class="badge badge-pendente">Pendente Ed. Física</span>`;
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
            <span class="badge badge-fase">${t.equipamento} · ${t.tempoSegundos}s</span>
            ${valBadge}
          </div>
          <h3>${t.titulo}</h3>
          <p class="helper-text">Canal: ${t.canal} · Impacto: ${t.impacto ? "Sim" : "Sem impacto"} · Áudio/Legenda clara: ${t.legendaOuAudioClaro ? "Sim" : "Não"}</p>
          <p style="margin:8px 0;"><strong>Por que foi aprovado:</strong> ${t.criteriosAprovacao}</p>
          <p style="margin:8px 0;"><strong>Substituto gratuito:</strong> ${t.substitutoGratuito}</p>
          <a href="${t.fonte}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Abrir vídeo no YouTube (sob demanda)</a>
        `;
        list.appendChild(card);
      });
    }

    const rejList = document.getElementById("rejected-list");
    rejList.innerHTML = "";
    REJECTED_TUTORIALS.forEach((r) => {
      const div = document.createElement("div");
      div.className = "parq-item";
      div.innerHTML = `
        <p style="margin:0 0 4px;"><strong>${r.titulo}</strong></p>
        <p class="helper-text" style="margin:0 0 4px;">Origem: ${r.fonte}</p>
        <p style="margin:0; color:var(--danger-text);"><strong>Motivo do descarte:</strong> ${r.motivoDescarte}</p>
      `;
      rejList.appendChild(div);
    });
  }

  ["tut-equip-filter", "tut-no-impact", "tut-clear-audio"].forEach((id) => {
    document.getElementById(id).addEventListener("change", renderTutorials);
  });

  function renderProgress() {
    const g = computeGamification();
    const hero = document.getElementById("gamification-hero");
    const nextPct = g.nextLevel
      ? Math.min(100, Math.round(((g.totalPts - g.currentLevel.minPts) / (g.nextLevel.minPts - g.currentLevel.minPts)) * 100))
      : 100;
    const nextText = g.nextLevel
      ? `Faltam ${g.nextLevel.minPts - g.totalPts} pts para o Nível ${g.nextLevel.level} (${g.nextLevel.nome})`
      : "Nível máximo alcançado! Mantenha sua consistência.";

    hero.innerHTML = `
      <div class="level-row">
        <strong style="font-size:1.2rem;">Nível ${g.currentLevel.level}: ${g.currentLevel.nome}</strong>
        <span style="font-weight:700;">${g.totalPts} pontos · ${state.sessions.length} sessões</span>
      </div>
      <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${nextPct}%"></div></div>
      <p style="margin:0; font-size:0.95rem;">${nextText}</p>
    `;

    const badgesEl = document.getElementById("badges-container");
    badgesEl.innerHTML = "";
    BADGES.forEach((b) => {
      const isUnlocked = g.unlocked.has(b.id);
      const div = document.createElement("div");
      div.className = `achievement-card${isUnlocked ? " unlocked" : ""}`;
      div.innerHTML = `
        <div style="font-weight:700; margin-bottom:4px;">${isUnlocked ? "★ " : ""}${b.titulo}</div>
        <div style="font-size:0.9rem;">${b.desc}</div>
        <div style="font-size:0.8rem; margin-top:6px; font-weight:700;">${isUnlocked ? "Desbloqueada" : "Bloqueada"}</div>
      `;
      badgesEl.appendChild(div);
    });

    const container = document.getElementById("weeks-container");
    container.innerHTML = "";

    WEEK_PLANS.forEach((wp) => {
      const done = state.sessions.filter((s) => s.week === wp.week);
      const pct = Math.min(100, Math.round((done.length / wp.metaSessoes) * 100));
      const avgRpe =
        done.length > 0
          ? (done.reduce((acc, s) => acc + s.rpe, 0) / done.length).toFixed(1)
          : "—";

      const div = document.createElement("div");
      div.className = `week-card${done.length >= wp.metaSessoes ? " is-complete" : ""}`;
      div.innerHTML = `
        <h3>${wp.titulo}</h3>
        <p class="helper-text">${wp.foco}</p>
        <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
        <p style="margin:6px 0;"><strong>${done.length} de ${wp.metaSessoes}</strong> sessões concluídas · RPE médio: <strong>${avgRpe}</strong></p>
        <p class="helper-text">Meta de esforço: ${wp.rpeAlvo}</p>
      `;
      container.appendChild(div);
    });
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  document.getElementById("export-json-btn").addEventListener("click", () => {
    const g = computeGamification();
    const payload = {
      projeto: "Movimento em Casa - ODS 3",
      exportadoEm: new Date().toISOString(),
      nivel: g.currentLevel.level,
      pontos: g.totalPts,
      conquistasDesbloqueadas: Array.from(g.unlocked),
      totalSessoes: state.sessions.length,
      sessoes: state.sessions
    };
    downloadFile("resumo-movimento-em-casa.json", JSON.stringify(payload, null, 2), "application/json");
    showToast("Resumo JSON exportado!");
  });

  document.getElementById("export-csv-btn").addEventListener("click", () => {
    const header = "data,semana,tempo_min,espaco,rpe\n";
    const rows = state.sessions
      .map((s) => `${s.date},${s.week},${s.tempo},${s.espaco},${s.rpe}`)
      .join("\n");
    downloadFile("resumo-movimento-em-casa.csv", header + rows, "text/csv;charset=utf-8;");
    showToast("Resumo CSV exportado!");
  });

  document.getElementById("clear-data-btn").addEventListener("click", () => {
    state.sessions = [];
    saveState();
    updateHeaderPill();
    renderProgress();
    showToast("Histórico local limpo.");
  });

  loadState();
  updateParqUI();
  updateHeaderPill();
})();
