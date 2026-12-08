/* =========================================================================
   CHARIVARI BELTS QUEST ENGINE (HOMOPHONES, CONJUGAISON, GRAMMAIRE)
   ========================================================================= */
let activeDiscipline = "homophones";
let activeBeltObj = null;
let activeBeltMode = "train"; // "train" | "practice" | "pass"
let bpQuestions = [];
let bpIdx = 0;
let bpScore = 0;
let bpCurrentBeltScore = 0;
let bpCurrentBeltTotal = 0;
let bpCombo = 0;
let bpMaxCombo = 0;
let bpAnswered = false;
let bpRecap = [];
let bpSelectedChunks = new Set();

function getDisciplinePack(disc) {
  if (disc === "homophones") return HOMOPHONES_DATA;
  if (disc === "conjugaison") return CONJUGAISON_DATA;
  return GRAMMAIRE_DATA;
}

function getBeltPassRuleText(disc) {
  if (disc === "homophones") return "8 / 10 minimum (dont révisions des ceintures précédentes)";
  if (disc === "conjugaison") return "10 / 12 minimum (QCM + conjugaison écrite)";
  return "8 / 10 minimum (natures & fonctions mélangées)";
}

function countEarnedBelts(disc) {
  const pack = getDisciplinePack(disc);
  return (pack?.belts || []).filter((b) => state.beltsProgress?.[b.id]?.passed).length;
}

function getExerciseSourceType(ex) {
  if (!ex) return "generated";
  if (ex.origin === "charivari" || ex.source === "charivari") return "charivari";
  return "generated";
}

function pickPrioritizedCharivari(pool, count) {
  const charivari = shuffleArr((pool || []).filter((e) => getExerciseSourceType(e) === "charivari"));
  const generated = shuffleArr((pool || []).filter((e) => getExerciseSourceType(e) !== "charivari"));
  return charivari.concat(generated).slice(0, count);
}

function openBeltMap(disc) {
  activeDiscipline = disc;
  const pack = getDisciplinePack(disc);
  if (!pack) return;
  const earnedCount = countEarnedBelts(disc);
  const total = pack.belts.length;

  document.getElementById("bm-badge").textContent = disc === "homophones" ? "🎯" : disc === "conjugaison" ? "⚡" : "🔍";
  document.getElementById("bm-title").textContent = pack.title;
  document.getElementById("bm-subtitle").textContent = pack.subtitle;
  document.getElementById("bm-count").textContent = `${earnedCount} / ${total} ceintures obtenues`;
  document.getElementById("bm-progress-fill").style.width = `${Math.round((earnedCount / total) * 100)}%`;

  const trail = document.getElementById("bm-trail-wrap");
  trail.innerHTML = "";

  // Determine first non-passed belt for Hero Avatar pin
  const firstPendingIdx = pack.belts.findIndex((b) => !state.beltsProgress?.[b.id]?.passed);
  const targetIdx = firstPendingIdx === -1 ? pack.belts.length - 1 : firstPendingIdx;

  // Sinuous decorative SVG path behind nodes
  const svgBg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svgBg.setAttribute("class", "trail-svg-bg");
  svgBg.setAttribute("viewBox", "0 0 600 1100");
  svgBg.setAttribute("preserveAspectRatio", "none");
  const pathEl = document.createElementNS("http://www.w3.org/2000/svg", "path");
  pathEl.setAttribute("d", "M 180 45 C 460 120, 460 220, 300 265 C 140 310, 140 420, 300 470 C 460 520, 460 630, 300 680 C 140 730, 140 840, 300 895 C 460 950, 420 1030, 300 1065");
  pathEl.setAttribute("fill", "none");
  pathEl.setAttribute("stroke", "#A5B4FC");
  pathEl.setAttribute("stroke-width", "10");
  pathEl.setAttribute("stroke-dasharray", "16 14");
  pathEl.setAttribute("stroke-linecap", "round");
  svgBg.appendChild(pathEl);
  trail.appendChild(svgBg);

  const positions = ["pos-left", "pos-center", "pos-right", "pos-center"];
  pack.belts.forEach((b, idx) => {
    const bp = state.beltsProgress?.[b.id] || {};
    const isTarget = idx === targetIdx;
    const row = document.createElement("div");
    row.className = `trail-node-row ${positions[idx % positions.length]}`;

    const node = document.createElement("div");
    node.className = `belt-node-card ${bp.passed ? "earned" : ""} ${isTarget ? "current-target" : ""}`;
    const pip1 = bp.trainedPassed ? "✅" : bp.trained ? "⚔️" : "☆";
    const pip2 = bp.practiced ? "⭐" : "☆";
    const pip3 = bp.passed ? "🥋" : bp.trainedPassed ? "🔓" : "🔒";
    const hasChest = b.milestone || b.belt === "noire";

    node.innerHTML = `
      <div class="belt-svg-wrap">${renderBeltSvg(b.belt, Boolean(bp.passed))}</div>
      <div style="min-width:0; flex:1;">
        ${b.milestone ? `<span class="milestone-tag">🎯 ${escHtml(b.milestone)}</span>` : ""}
        <div style="font-weight:900; font-size:1.02rem; color:var(--ink);">${escHtml(b.label)}</div>
        <div class="subtle-note" style="margin-bottom:4px;">${escHtml(b.shortTitle)}</div>
        <div style="font-size:0.84rem; font-weight:850;">${pip1} ${pip2} ${pip3} ${bp.bestPct ? `<span class="subtle-note">(${bp.bestPct}%)</span>` : ""}</div>
      </div>
      ${isTarget ? `<div class="node-avatar-pin">${renderAvatarSvg(state.avatar, 36, null)}</div>` : ""}
      ${hasChest && !bp.passed ? `<div class="chest-badge-pin" title="Coffre bonus">🎁</div>` : ""}
    `;
    node.addEventListener("click", () => {
      sfx.tap();
      openBeltMissionModal(disc, b);
    });
    row.appendChild(node);
    trail.appendChild(row);
  });

  showScreen("screen-belt-map");
}

function openBeltMissionModal(disc, beltObj) {
  activeDiscipline = disc;
  activeBeltObj = beltObj;
  const bp = state.beltsProgress?.[beltObj.id] || {};
  const pack = getDisciplinePack(disc);
  const rankIdx = Math.max(0, (pack?.belts || []).findIndex((b) => b.id === beltObj.id));
  const chestCoins = 60 + rankIdx * 8;

  document.getElementById("mbm-belt-svg").innerHTML = renderBeltSvg(beltObj.belt, Boolean(bp.passed));
  document.getElementById("mbm-title").textContent = beltObj.label;
  document.getElementById("mbm-short").textContent = beltObj.shortTitle;

  const exList = beltObj.exercises || [];
  const charivariCount = exList.filter((ex) => getExerciseSourceType(ex) === "charivari").length;
  const generatedCount = exList.length - charivariCount;
  document.getElementById("mbm-source-summary").textContent =
    `📘 ${charivariCount} question${charivariCount > 1 ? "s" : ""} du support Charivari • ✨ ${generatedCount} exercice${generatedCount > 1 ? "s" : ""} créé${generatedCount > 1 ? "s" : ""}`;

  document.getElementById("mbm-rule").textContent = beltObj.rule;

  const exListEl = document.getElementById("mbm-examples");
  exListEl.innerHTML = "";
  (beltObj.examples || []).forEach((ex) => {
    const li = document.createElement("li");
    li.textContent = ex;
    exListEl.appendChild(li);
  });

  const isTrainUnlocked = Boolean(bp.trainedPassed || bp.passed);
  const trainStatusEl = document.getElementById("mbm-train-status");
  if (bp.passed) {
    trainStatusEl.className = "train-status-pill unlocked";
    trainStatusEl.textContent = `🥋 Ceinture déjà obtenue (meilleur score : ${bp.bestPct || 100} %)`;
  } else if (bp.trainedPassed) {
    trainStatusEl.className = "train-status-pill unlocked";
    trainStatusEl.textContent = `✅ Entraînement réussi (${bp.trainBestPct || 75} %) — Examen de ceinture débloqué !`;
  } else if (bp.trained) {
    trainStatusEl.className = "train-status-pill progress";
    trainStatusEl.textContent = `⚔️ Entraînement en cours (meilleur : ${bp.trainBestPct || 0} %) — Obtiens 6 / 8 pour débloquer l'examen.`;
  } else {
    trainStatusEl.className = "train-status-pill locked";
    trainStatusEl.textContent = "🔒 Étape 1 requise : réussis la Quête d'Entraînement (6 / 8 minimum).";
  }

  const pracLabel = disc === "conjugaison"
    ? "✍️ Défi Pratique (écrire le verbe — mode Dys)"
    : disc === "grammaire"
      ? "🔍 Défi Chasse & Analyse (mixte)"
      : "⚡ Défi Rapide (sans faute)";
  document.getElementById("mbm-btn-practice").textContent = pracLabel;

  const passBtn = document.getElementById("mbm-btn-pass");
  const lockNoteEl = document.getElementById("mbm-pass-lock-note");
  passBtn.disabled = !isTrainUnlocked;
  passBtn.classList.toggle("is-locked", !isTrainUnlocked);
  passBtn.textContent = isTrainUnlocked
    ? "🥋 Passage de Ceinture (Défi du Maître)"
    : "🔒 Passage de Ceinture (finis d'abord l'entraînement !)";

  lockNoteEl.className = `pass-lock-note ${isTrainUnlocked ? "unlocked" : "locked"}`;
  lockNoteEl.textContent = isTrainUnlocked
    ? "✅ Entraînement validé ! Tu peux passer le Défi du Maître."
    : "Réussis d'abord la Quête d'Entraînement (6 / 8 minimum) pour débloquer l'examen de ceinture !";

  const trophyObj = typeof getBeltMilestoneTrophy === "function" ? getBeltMilestoneTrophy(disc, beltObj.belt) : null;
  document.getElementById("mbm-pass-info").textContent =
    `Objectif : ${getBeltPassRuleText(disc)} • Récompense : Ceinture + Coffre du Maître (${chestCoins} 🪙 + 2 💎${trophyObj ? " + Trophée " + trophyObj.emoji : ""})`;

  openModal("modal-belt-mission");
}

function buildBeltQuestions(disc, beltObj, mode) {
  const pack = getDisciplinePack(disc);
  const beltIdx = pack.belts.findIndex((b) => b.id === beltObj.id);
  const earlierBelts = pack.belts.slice(0, beltIdx);
  const tagEx = (ex, isCurr) => Object.assign({}, ex, { _isCurrentBelt: isCurr });

  if (mode === "train") {
    return shuffleArr(beltObj.exercises).slice(0, 8).map((ex) => tagEx(ex, true));
  }

  if (mode === "practice") {
    return shuffleArr(beltObj.exercises).slice(0, 10).map((ex) => tagEx(ex, true));
  }

  // mode === "pass" (Charivari Belt Exam - prioritize Charivari questions first)
  if (disc === "homophones") {
    const curr = pickPrioritizedCharivari(beltObj.exercises, earlierBelts.length ? 5 : 10).map((e) => tagEx(e, true));
    if (!earlierBelts.length) return curr;
    const prevPool = earlierBelts.flatMap((b) => b.exercises);
    const prev = pickPrioritizedCharivari(prevPool, 5).map((e) => tagEx(e, false));
    return prev.concat(curr);
  }

  if (disc === "conjugaison") {
    // 12 questions (4 QCM + 8 Dys-style write) mixing earlier belts + current
    const prevPool = earlierBelts.flatMap((b) => b.exercises);
    const prev = pickPrioritizedCharivari(prevPool, earlierBelts.length ? 4 : 0).map((e) => tagEx(e, false));
    const curr = pickPrioritizedCharivari(beltObj.exercises, 12 - prev.length).map((e) => tagEx(e, true));
    return shuffleArr(prev.concat(curr)).map((ex, i) => Object.assign({}, ex, { _forceFormat: i < 4 ? "qcm" : "write" }));
  }

  // grammaire: 10 questions mixing earlier + current
  const prevPool = earlierBelts.flatMap((b) => b.exercises);
  const prev = pickPrioritizedCharivari(prevPool, earlierBelts.length ? 4 : 0).map((e) => tagEx(e, false));
  const curr = pickPrioritizedCharivari(beltObj.exercises, 10 - prev.length).map((e) => tagEx(e, true));
  return shuffleArr(prev.concat(curr));
}

function startBeltSession(mode) {
  if (mode === "pass") {
    const bp = state.beltsProgress?.[activeBeltObj?.id] || {};
    if (!bp.trainedPassed && !bp.passed) {
      sfx.ko();
      return;
    }
  }
  closeModal("modal-belt-mission");
  activeBeltMode = mode;
  bpQuestions = buildBeltQuestions(activeDiscipline, activeBeltObj, mode);
  bpIdx = 0;
  bpScore = 0;
  bpCurrentBeltScore = 0;
  bpCurrentBeltTotal = bpQuestions.filter((q) => q._isCurrentBelt).length;
  bpCombo = 0;
  bpMaxCombo = 0;
  bpRecap = [];

  document.getElementById("bp-play-card").classList.remove("hidden");
  document.getElementById("bp-results-card").classList.add("hidden");
  document.getElementById("bp-res-unlock-banner").classList.add("hidden");
  document.getElementById("bp-res-pass-now").classList.add("hidden");
  document.getElementById("bp-res-wishlist").innerHTML = "";
  document.getElementById("bp-title").textContent = `${activeBeltObj.label} — ${mode === "pass" ? "Passage de ceinture 🥋" : mode === "practice" ? "Défi Pratique ⚡" : "Entraînement ⚔️"}`;
  document.getElementById("bp-rule-toggle").classList.toggle("hidden", mode === "pass");
  document.getElementById("bp-rule-drawer").classList.add("hidden");
  document.getElementById("bp-rule-drawer").innerHTML = `📜 <strong>Rappel :</strong> ${escHtml(activeBeltObj.rule)}`;

  renderBeltQuestion();
  showScreen("screen-belt-play");
}

function renderBeltQuestion() {
  bpAnswered = false;
  bpSelectedChunks = new Set();
  const q = bpQuestions[bpIdx];
  const srcType = getExerciseSourceType(q);

  document.getElementById("bp-counter").textContent = `Question ${bpIdx + 1} / ${bpQuestions.length}`;
  document.getElementById("bp-combo").textContent = `🔥 ${bpCombo}`;
  document.getElementById("bp-progress").style.width = `${Math.round((bpIdx / bpQuestions.length) * 100)}%`;
  document.getElementById("bp-belt-pill").textContent = q._isCurrentBelt ? activeBeltObj.label : "Révision ceintures précédentes";

  const srcBadge = document.getElementById("bp-source-badge");
  srcBadge.className = `source-pill ${srcType === "charivari" ? "charivari" : "generated"}`;
  srcBadge.textContent = srcType === "charivari" ? "📘 Support Charivari" : "✨ Exercice créé";

  const fb = document.getElementById("bp-feedback");
  fb.classList.add("hidden");
  document.getElementById("bp-next").classList.add("hidden");

  const srcEl = document.getElementById("bp-source");
  const stage = document.getElementById("bp-stage");
  stage.innerHTML = "";

  if (activeDiscipline === "homophones") {
    srcEl.classList.add("hidden");
    document.getElementById("bp-prompt").textContent = "Choisis le bon homophone pour compléter la phrase :";

    const sent = document.createElement("div");
    sent.className = "inline-sentence";
    sent.innerHTML = `${escHtml(q.before)}<span id="bp-blank-slot" class="inline-blank">___</span>${escHtml(q.after)}`;
    stage.appendChild(sent);

    const grid = document.createElement("div");
    grid.className = "options-grid";
    q.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.textContent = opt;
      btn.addEventListener("click", () => {
        if (bpAnswered) return;
        const ok = opt === q.answer;
        document.getElementById("bp-blank-slot").textContent = q.answer;
        Array.from(grid.children).forEach((b) => {
          b.disabled = true;
          if (b.textContent === q.answer) b.classList.add("correct");
        });
        if (!ok) btn.classList.add("wrong");
        resolveBeltQuestion(ok, q.before + q.answer + q.after, opt, q.tip, q._isCurrentBelt);
      });
      grid.appendChild(btn);
    });
    stage.appendChild(grid);
  } else if (activeDiscipline === "conjugaison") {
    const useWrite = q._forceFormat === "write" || activeBeltMode === "practice" || (activeBeltMode === "train" && bpIdx % 2 === 1);
    document.getElementById("bp-prompt").textContent = `${q.prompt} (${q.infinitive} • ${q.tense})`;
    const baseSentence = q.baseSentence || q.sourceSentence || (q.source && q.source !== "charivari" && q.source !== "generated" ? q.source : "");
    if (baseSentence) {
      srcEl.textContent = `Phrase de départ : « ${baseSentence} »`;
      srcEl.classList.remove("hidden");
    } else {
      srcEl.classList.add("hidden");
    }

    if (!useWrite) {
      const sent = document.createElement("div");
      sent.className = "inline-sentence";
      sent.innerHTML = `${escHtml(q.before)}<span id="bp-blank-slot" class="inline-blank">___</span>${escHtml(q.after)}`;
      stage.appendChild(sent);

      const grid = document.createElement("div");
      grid.className = "options-grid";
      const allOpts = shuffleArr([q.answer].concat((q.distractors || []).slice(0, 3)));
      allOpts.forEach((opt) => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.textContent = opt;
        btn.addEventListener("click", () => {
          if (bpAnswered) return;
          const ok = opt === q.answer;
          document.getElementById("bp-blank-slot").textContent = q.answer;
          Array.from(grid.children).forEach((b) => {
            b.disabled = true;
            if (b.textContent === q.answer) b.classList.add("correct");
          });
          if (!ok) btn.classList.add("wrong");
          resolveBeltQuestion(ok, q.before + q.answer + q.after, opt, q.tip, q._isCurrentBelt);
        });
        grid.appendChild(btn);
      });
      stage.appendChild(grid);
    } else {
      const form = document.createElement("form");
      form.className = "dictation-form";
      form.setAttribute("autocomplete", "off");

      const sent = document.createElement("div");
      sent.className = "inline-sentence";
      sent.innerHTML = `${escHtml(q.before)}<span id="bp-blank-slot" class="inline-blank">___</span>${escHtml(q.after)}`;
      form.appendChild(sent);

      const input = document.createElement("input");
      input.id = "bp-conj-input";
      input.className = "dict-input";
      input.type = "text";
      input.setAttribute("autocomplete", "off");
      input.setAttribute("autocorrect", "off");
      input.setAttribute("autocapitalize", "none");
      input.setAttribute("spellcheck", "false");
      input.setAttribute("data-gramm", "false");
      input.placeholder = "Écris le verbe conjugué ici...";
      form.appendChild(input);

      const bar = document.createElement("div");
      bar.className = "accent-bar";
      ACCENTS.forEach((ch) => {
        const k = document.createElement("button");
        k.type = "button";
        k.className = "accent-key";
        k.textContent = ch;
        k.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          if (input.disabled) return;
          const st = input.selectionStart ?? input.value.length;
          const en = input.selectionEnd ?? input.value.length;
          input.value = input.value.slice(0, st) + ch + input.value.slice(en);
          input.focus();
          input.setSelectionRange(st + ch.length, st + ch.length);
        });
        k.addEventListener("click", (e) => e.preventDefault());
        bar.appendChild(k);
      });
      form.appendChild(bar);

      const submitBtn = document.createElement("button");
      submitBtn.type = "submit";
      submitBtn.className = "btn btn-primary";
      submitBtn.textContent = "✅ Vérifier le verbe";
      form.appendChild(submitBtn);

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (bpAnswered) return;
        const val = normalizeSpaces(input.value).replace(/[.!?,;]+$/, "");
        if (!val) return;
        const expectedList = [q.answer].concat(q.alt || []);
        const isSentenceStart = q.before === "";
        const ok = expectedList.some((exp) => val === exp || (isSentenceStart && val.toLowerCase() === exp.toLowerCase()));

        input.disabled = true;
        submitBtn.disabled = true;
        input.classList.add(ok ? "state-good" : "state-bad");
        document.getElementById("bp-blank-slot").textContent = q.answer;

        let diffHtml = "";
        if (!ok) {
          const d = renderLcsDiff(q.answer, val);
          diffHtml = `<div class="diff-panel">
            <div class="diff-line"><span class="diff-label">Écrit :</span><span>${d.actHtml}</span></div>
            <div class="diff-line"><span class="diff-label">Attendu :</span><span>${d.expHtml}</span></div>
          </div>`;
        }
        resolveBeltQuestion(ok, q.before + q.answer + q.after, val, q.tip, q._isCurrentBelt, diffHtml);
      });
      stage.appendChild(form);
      setTimeout(() => input.focus(), 50);
    }
  } else {
    // Grammaire
    srcEl.classList.add("hidden");
    document.getElementById("bp-prompt").textContent = q.question;

    if (q.kind === "pick") {
      const wrap = document.createElement("div");
      wrap.className = "tokens-wrap";
      const btns = [];
      q.tokens.forEach((tok, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chunk-btn";
        b.textContent = tok;
        b.addEventListener("click", () => {
          if (bpAnswered) return;
          sfx.tap();
          if (q.answerIndices.length === 1) {
            bpSelectedChunks.clear();
            bpSelectedChunks.add(idx);
            checkPick();
          } else {
            if (bpSelectedChunks.has(idx)) bpSelectedChunks.delete(idx);
            else bpSelectedChunks.add(idx);
            b.classList.toggle("selected", bpSelectedChunks.has(idx));
            valBtn.disabled = bpSelectedChunks.size === 0;
          }
        });
        btns.push(b);
        wrap.appendChild(b);
      });
      stage.appendChild(wrap);

      const valBtn = document.createElement("button");
      valBtn.type = "button";
      valBtn.className = "btn btn-primary";
      valBtn.textContent = `✅ Valider (${q.answerIndices.length} à trouver)`;
      valBtn.disabled = true;
      if (q.answerIndices.length === 1) valBtn.classList.add("hidden");

      const checkPick = () => {
        if (bpAnswered) return;
        const chosen = Array.from(bpSelectedChunks).sort((a, b) => a - b);
        const expected = q.answerIndices.slice().sort((a, b) => a - b);
        const ok = chosen.length === expected.length && chosen.every((v, i) => v === expected[i]);
        valBtn.disabled = true;
        btns.forEach((b, idx) => {
          b.disabled = true;
          if (expected.includes(idx)) b.classList.add("ok");
          else if (chosen.includes(idx)) b.classList.add("ko");
        });
        const expText = expected.map((i) => q.tokens[i]).join(" + ");
        const chText = chosen.map((i) => q.tokens[i]).join(" + ");
        resolveBeltQuestion(ok, expText, chText, q.tip, q._isCurrentBelt);
      };
      valBtn.addEventListener("click", checkPick);
      stage.appendChild(valBtn);
    } else {
      // classify
      const sent = document.createElement("div");
      sent.className = "inline-sentence";
      sent.innerHTML = `${escHtml(q.sentenceBefore)}<span class="inline-highlight">${escHtml(q.highlight)}</span>${escHtml(q.sentenceAfter)}`;
      stage.appendChild(sent);

      const grid = document.createElement("div");
      grid.className = "options-grid";
      shuffleArr(q.options).forEach((opt) => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.textContent = opt;
        btn.addEventListener("click", () => {
          if (bpAnswered) return;
          const ok = opt === q.answer;
          Array.from(grid.children).forEach((b) => {
            b.disabled = true;
            if (b.textContent === q.answer) b.classList.add("correct");
          });
          if (!ok) btn.classList.add("wrong");
          resolveBeltQuestion(ok, `${q.highlight} → ${q.answer}`, opt, q.tip, q._isCurrentBelt);
        });
        grid.appendChild(btn);
      });
      stage.appendChild(grid);
    }
  }
}

function resolveBeltQuestion(ok, expectedText, userText, tip, isCurrentBelt, extraHtml = "") {
  bpAnswered = true;
  const q = bpQuestions[bpIdx];
  const srcType = getExerciseSourceType(q);

  if (ok) {
    bpScore++;
    if (isCurrentBelt) bpCurrentBeltScore++;
    bpCombo++;
    bpMaxCombo = Math.max(bpMaxCombo, bpCombo);
    state.bestStreak = Math.max(state.bestStreak, bpCombo);
    if (activeBeltMode === "pass") {
      awardCoinsGems(3, 0);
      if (typeof addXp === "function") addXp(4);
    } else {
      awardCoinsGems(2, 0);
      if (typeof addXp === "function") addXp(2);
    }
    addQuestProgress(1);
    sfx.ok();
  } else {
    bpCombo = 0;
    sfx.ko();
  }
  document.getElementById("bp-combo").textContent = `🔥 ${bpCombo}`;

  let expObj = null;
  let explainHtml = "";
  if (!ok) {
    if (activeDiscipline === "homophones" && typeof explainHomophoneError === "function") {
      expObj = explainHomophoneError(q, userText);
    } else if (activeDiscipline === "conjugaison" && typeof explainConjugationError === "function") {
      expObj = explainConjugationError(q, userText);
    } else if (activeDiscipline === "grammaire" && typeof explainGrammarError === "function") {
      expObj = explainGrammarError(q, userText);
    }
    const headline = expObj?.headline || "Regardons pourquoi :";
    const reason = expObj?.reason || tip;
    explainHtml = `
      <div class="error-explain-box">
        <div class="error-explain-head">👩‍🏫 <strong>${escHtml(headline)}</strong></div>
        <div class="error-explain-reason">${escHtml(reason)}</div>
        <div>
          <button type="button" class="btn btn-soft btn-sm js-bp-speak-explain">🔊 Écouter l'explication</button>
        </div>
      </div>
    `;
  }

  const fb = document.getElementById("bp-feedback");
  fb.className = `feedback-box ${ok ? "good" : "bad"}`;
  fb.classList.remove("hidden");
  fb.innerHTML = `
    <strong>${ok ? "✅ Bravo !" : "❌ Pas tout à fait : " + escHtml(expectedText)}</strong>
    ${extraHtml}
    ${explainHtml}
    <div>💡 ${escHtml(tip)}</div>
  `;

  if (!ok) {
    const speakBtn = fb.querySelector(".js-bp-speak-explain");
    if (speakBtn) {
      speakBtn.addEventListener("click", () => {
        if (typeof speakTipText === "function") {
          speakTipText(expObj?.speakable || tip, false);
        }
      });
    }
  }

  bpRecap.push({ ok, expected: expectedText, user: userText, tip, source: srcType });
  checkBadges();
  updateTopbar();
  saveState();

  const nxt = document.getElementById("bp-next");
  nxt.classList.remove("hidden");
  nxt.textContent = bpIdx === bpQuestions.length - 1 ? "Voir le résultat de la ceinture 🏆" : "Question suivante →";
}

function finishBeltSession() {
  document.getElementById("bp-play-card").classList.add("hidden");
  const resCard = document.getElementById("bp-results-card");
  resCard.classList.remove("hidden");

  const total = bpQuestions.length;
  const pct = total ? Math.round((bpScore / total) * 100) : 0;

  let passedExam = false;
  if (activeBeltMode === "pass") {
    if (activeDiscipline === "homophones") {
      passedExam = bpScore >= 8 && (bpCurrentBeltTotal >= 10 || bpCurrentBeltScore >= 4);
    } else if (activeDiscipline === "conjugaison") {
      passedExam = bpScore >= 10;
    } else {
      passedExam = bpScore >= 8;
    }
  }

  state.beltsProgress[activeBeltObj.id] = state.beltsProgress[activeBeltObj.id] || {};
  const bp = state.beltsProgress[activeBeltObj.id];
  const wasPassed = Boolean(bp.passed);

  if (activeBeltMode === "train") {
    bp.trained = true;
    bp.trainBestPct = Math.max(bp.trainBestPct || 0, pct);
    if (bpScore >= 6) bp.trainedPassed = true;
  }
  if (activeBeltMode === "practice") {
    bp.practiced = true;
  }
  bp.bestPct = Math.max(bp.bestPct || 0, pct);

  let bonusCoins = 0;
  let earnedBeltNow = false;
  let unlockedTrophyObj = null;
  let chestCoins = 0;

  if (activeBeltMode === "pass") {
    if (passedExam) {
      bp.passed = true;
      bp.trained = true;
      bp.trainedPassed = true;
      bp.practiced = true;
      if (!wasPassed) {
        earnedBeltNow = true;
        if (typeof addXp === "function") addXp(60);
        const pack = getDisciplinePack(activeDiscipline);
        const rankIdx = Math.max(0, (pack?.belts || []).findIndex((b) => b.id === activeBeltObj.id));
        chestCoins = 60 + rankIdx * 8;
        const mTrophy = typeof getBeltMilestoneTrophy === "function"
          ? getBeltMilestoneTrophy(activeDiscipline, activeBeltObj.belt)
          : null;
        if (mTrophy && typeof unlockTrophy === "function") {
          unlockedTrophyObj = unlockTrophy(mTrophy.id) || mTrophy;
        }
      } else {
        bonusCoins = 12;
        awardCoinsGems(bonusCoins, 0);
        if (typeof addXp === "function") addXp(20);
      }
    } else {
      bonusCoins = 6;
      awardCoinsGems(bonusCoins, 0);
      if (typeof addXp === "function") addXp(10);
    }
  } else {
    bonusCoins = 12;
    awardCoinsGems(bonusCoins, 0);
    if (typeof addXp === "function") addXp(15);
  }

  if (typeof addWeeklySessionProgress === "function") addWeeklySessionProgress(1);
  else if (typeof recordDailyActivity === "function") recordDailyActivity();

  checkBadges();
  saveState();
  updateTopbar();

  const trainUnlockedNow = activeBeltMode === "train" && bpScore >= 6 && !bp.passed;
  const unlockBanner = document.getElementById("bp-res-unlock-banner");
  unlockBanner.classList.toggle("hidden", !trainUnlockedNow);
  if (trainUnlockedNow) {
    unlockBanner.textContent = "🎉 Entraînement réussi ! Tu as débloqué le Passage de Ceinture !";
  }

  const passNowBtn = document.getElementById("bp-res-pass-now");
  const showPassNow = Boolean((bp.trainedPassed && !bp.passed) && activeBeltMode !== "pass");
  passNowBtn.classList.toggle("hidden", !showPassNow);

  document.getElementById("bp-res-belt-svg").innerHTML = renderBeltSvg(activeBeltObj.belt, Boolean(bp.passed));
  document.getElementById("bp-res-title").textContent = earnedBeltNow
    ? `🥋 Félicitations ! ${activeBeltObj.label} obtenue !`
    : passedExam
      ? "🏆 Ceinture confirmée avec brio !"
      : activeBeltMode === "pass"
        ? "Presque ! Continue l'entraînement 💪"
        : trainUnlockedNow
          ? "⚔️ Entraînement réussi !"
          : "Super entraînement ! 🌟";

  document.getElementById("bp-res-summary").textContent = earnedBeltNow
    ? `Score : ${bpScore} / ${total} (${pct}%) • Série max : 🔥 ${bpMaxCombo} • 🎁 Coffre du Maître (${chestCoins} 🪙 + 2 💎)`
    : `Score : ${bpScore} / ${total} (${pct}%) • Série max : 🔥 ${bpMaxCombo} • +${bonusCoins} 🪙`;

  if (typeof renderWishlistBanner === "function") {
    renderWishlistBanner("bp-res-wishlist");
  }

  const recapEl = document.getElementById("bp-res-recap");
  recapEl.innerHTML = "";
  bpRecap.forEach((r) => {
    const d = document.createElement("div");
    d.className = `recap-item ${r.ok ? "ok" : "ko"}`;
    const isChar = r.source === "charivari";
    d.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <strong>${r.ok ? "✅" : "❌"} ${escHtml(r.expected)}</strong>
        <span class="source-pill ${isChar ? "charivari" : "generated"}">${isChar ? "📘 Charivari" : "✨ Créé"}</span>
      </div>
      <div class="subtle-note">💡 ${escHtml(r.tip)}</div>
    `;
    recapEl.appendChild(d);
  });

  if (earnedBeltNow) {
    sfx.win();
    launchConfetti();
    setTimeout(() => {
      openTreasureChest(
        `Coffre du Maître — ${activeBeltObj.label} !`,
        "Tu as réussi le Passage de Ceinture ! Ouvre ton coffre au trésor :",
        chestCoins,
        2,
        unlockedTrophyObj
      );
    }, 500);
  } else if (pct >= 70) {
    sfx.win();
    launchConfetti();
  }
}

function initBeltsModule() {
  document.getElementById("mbm-btn-train").addEventListener("click", () => startBeltSession("train"));
  document.getElementById("mbm-btn-practice").addEventListener("click", () => startBeltSession("practice"));
  document.getElementById("mbm-btn-pass").addEventListener("click", () => startBeltSession("pass"));
  document.getElementById("bp-rule-toggle").addEventListener("click", () => {
    sfx.tap();
    document.getElementById("bp-rule-drawer").classList.toggle("hidden");
  });
  document.getElementById("bp-next").addEventListener("click", () => {
    if (bpIdx < bpQuestions.length - 1) {
      bpIdx++;
      renderBeltQuestion();
    } else {
      finishBeltSession();
    }
  });
  document.getElementById("bp-res-pass-now").addEventListener("click", () => startBeltSession("pass"));
  document.getElementById("bp-res-retry").addEventListener("click", () => startBeltSession(activeBeltMode));
  document.getElementById("bp-res-back").addEventListener("click", () => openBeltMap(activeDiscipline));
}
