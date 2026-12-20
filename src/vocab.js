/* ==========================================================================
   AZURIA — MODULE VOCABULAIRE & IMAGIER (v1.0.18)
   - Fiches thématiques (Imagier illustré + Lexique & définitions)
   - 4 activités : Cartes mémoire, Quiz Définitions, Relier, Défi du thème
   - Rattrapage obligatoire dès >= 1 erreur (même à >= 80 %)
   - Créateur & suppression de thèmes personnalisés
   ========================================================================== */

let activeVocabThemeId = null;
let vocabActiveFilter = "all";
let vocabIsGlobalReview = false;
let vocabModuleInitialized = false;

let vpSession = {
  mode: null,
  themeId: null,
  items: [],
  pool: [],
  idx: 0,
  flipped: false,
  knownCount: 0,
  reviewCount: 0,
  score: 0,
  combo: 0,
  maxCombo: 0,
  recap: [],
  questions: [],
  qIdx: 0,
  answered: false,
  challengeMode: false,
  reviewOnly: false
};

let vpCatchUp = {
  active: false,
  queue: [],
  totalInitial: 0,
  completedCount: 0,
  firstPassScore: 0,
  firstPassTotal: 0,
  firstPassMaxCombo: 0,
  firstPassRecap: []
};

let vpMatchState = {
  remainingPool: [],
  totalItems: 0,
  matchedCount: 0,
  roundItems: [],
  roundMatched: {},
  missedIds: {},
  recap: [],
  selectedLeftId: null,
  selectedRightId: null,
  rightOrder: [],
  busy: false
};

let vpLastWrongItems = [];
let vpLastMode = "quiz";
let vpMatchTimer = null;

function _vpClearMatchTimer() {
  if (vpMatchTimer) {
    clearTimeout(vpMatchTimer);
    vpMatchTimer = null;
  }
}

function _vocabEnsureStateContainers() {
  if (typeof state === "undefined" || !state) return;
  if (!state.vocabMastered || typeof state.vocabMastered !== "object") state.vocabMastered = {};
  if (!state.vocabSeen || typeof state.vocabSeen !== "object") state.vocabSeen = {};
  if (!state.vocabReviewQueue || typeof state.vocabReviewQueue !== "object") state.vocabReviewQueue = {};
  if (!state.vocabThemeProgress || typeof state.vocabThemeProgress !== "object") state.vocabThemeProgress = {};
  if (!Array.isArray(state.customVocabThemes)) state.customVocabThemes = [];
}

function getAllVocabThemes() {
  const base = (typeof VOCAB_DATA !== "undefined" && VOCAB_DATA && Array.isArray(VOCAB_DATA.themes))
    ? VOCAB_DATA.themes
    : [];
  const custom = (typeof state !== "undefined" && state && Array.isArray(state.customVocabThemes))
    ? state.customVocabThemes
    : [];
  return base.concat(custom.filter((t) => t && t.id && Array.isArray(t.items)));
}

function getVocabThemeById(id) {
  if (!id) return null;
  return getAllVocabThemes().find((t) => t.id === id) || null;
}

function getVocabItemById(id) {
  if (!id) return null;
  const themes = getAllVocabThemes();
  for (let i = 0; i < themes.length; i++) {
    const items = Array.isArray(themes[i].items) ? themes[i].items : [];
    for (let j = 0; j < items.length; j++) {
      if (items[j] && items[j].id === id) return items[j];
    }
  }
  return null;
}

function getVocabMistakeItems(themeId = null) {
  _vocabEnsureStateContainers();
  const rev = (typeof state !== "undefined" && state && state.vocabReviewQueue) ? state.vocabReviewQueue : {};
  const out = [];
  const seenIds = {};
  const themes = themeId ? [getVocabThemeById(themeId)].filter(Boolean) : getAllVocabThemes();
  themes.forEach((th) => {
    (th.items || []).forEach((it) => {
      if (it && it.id && rev[it.id] && !seenIds[it.id]) {
        seenIds[it.id] = true;
        out.push(it);
      }
    });
  });
  return out;
}

function _vocabEnsureThemeProgress(themeId) {
  _vocabEnsureStateContainers();
  if (!themeId) return { flashcardsDone: false, quizBestPct: 0, matchDone: false, challengePassed: false, challengeBestPct: 0 };
  if (!state.vocabThemeProgress[themeId] || typeof state.vocabThemeProgress[themeId] !== "object") {
    state.vocabThemeProgress[themeId] = {
      flashcardsDone: false,
      quizBestPct: 0,
      matchDone: false,
      challengePassed: false,
      challengeBestPct: 0
    };
  }
  const p = state.vocabThemeProgress[themeId];
  if (p.flashcardsDone === undefined) p.flashcardsDone = false;
  if (p.quizBestPct === undefined) p.quizBestPct = 0;
  if (p.matchDone === undefined) p.matchDone = false;
  if (p.challengePassed === undefined) p.challengePassed = false;
  if (p.challengeBestPct === undefined) p.challengeBestPct = 0;
  return p;
}

function computeVocabThemeProgress(theme) {
  _vocabEnsureStateContainers();
  if (!theme || !Array.isArray(theme.items)) {
    return {
      total: 0,
      imagierCount: 0,
      lexiqueCount: 0,
      mastered: 0,
      seen: 0,
      reviewCount: 0,
      pct: 0,
      started: false,
      done: false,
      flashcardsDone: false,
      quizBestPct: 0,
      matchDone: false,
      challengePassed: false,
      challengeBestPct: 0
    };
  }
  const items = theme.items;
  const total = items.length;
  let imagierCount = 0;
  let lexiqueCount = 0;
  let mastered = 0;
  let seen = 0;
  let reviewCount = 0;
  items.forEach((it) => {
    if (!it || !it.id) return;
    if (it.kind === "imagier") imagierCount++;
    else lexiqueCount++;
    if (state.vocabMastered[it.id]) mastered++;
    if (state.vocabSeen[it.id]) seen++;
    if (state.vocabReviewQueue[it.id]) reviewCount++;
  });
  const tp = state.vocabThemeProgress[theme.id] || {};
  const pct = total > 0 ? Math.min(100, Math.round((mastered / total) * 100)) : 0;
  const challengePassed = Boolean(tp.challengePassed);
  const started = Boolean(
    seen > 0 || mastered > 0 || reviewCount > 0 ||
    tp.flashcardsDone || tp.matchDone || (tp.quizBestPct || 0) > 0 ||
    (tp.challengeBestPct || 0) > 0 || challengePassed
  );
  const done = total > 0 && mastered >= total && reviewCount === 0 && (challengePassed || total < 2);
  return {
    total,
    imagierCount,
    lexiqueCount,
    mastered,
    seen,
    reviewCount,
    pct,
    started,
    done,
    flashcardsDone: Boolean(tp.flashcardsDone),
    quizBestPct: Math.max(0, Number(tp.quizBestPct || 0) || 0),
    matchDone: Boolean(tp.matchDone),
    challengePassed,
    challengeBestPct: Math.max(0, Number(tp.challengeBestPct || 0) || 0)
  };
}

function _vocabImgSrc(item) {
  if (!item || !item.id) return "";
  if (typeof VOCAB_ARTWORKS_DATA !== "undefined" && VOCAB_ARTWORKS_DATA && VOCAB_ARTWORKS_DATA[item.id]) {
    return VOCAB_ARTWORKS_DATA[item.id];
  }
  return "";
}

function _vocabSpeak(item, includeDef = true) {
  if (!item) return;
  if (typeof speakVocabItem === "function") {
    speakVocabItem(item, Boolean(includeDef));
    return;
  }
  if (typeof speakText === "function") {
    const phrase = includeDef && item.definition
      ? `${item.term}. ${item.definition}`
      : String(item.term || "");
    speakText(phrase, false);
  }
}

function _vocabNormCmp(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^(un |une |des |le |la |les |l'|du |de la |d')/i, "")
    .replace(/[^a-z0-9]/g, "");
}

function _vocabAreSynonymsOrSame(a, b) {
  if (!a || !b) return false;
  if (a.id && b.id && a.id === b.id) return true;
  const na = _vocabNormCmp(a.word || a.term);
  const nb = _vocabNormCmp(b.word || b.term);
  if (na && nb && na === nb) return true;
  const aSyns = (Array.isArray(a.synonyms) ? a.synonyms : []).map(_vocabNormCmp).filter(Boolean);
  const bSyns = (Array.isArray(b.synonyms) ? b.synonyms : []).map(_vocabNormCmp).filter(Boolean);
  if (nb && aSyns.includes(nb)) return true;
  if (na && bSyns.includes(na)) return true;
  return false;
}

function _vocabMarkSeen(itemId) {
  if (!itemId) return;
  _vocabEnsureStateContainers();
  state.vocabSeen[itemId] = true;
}

function _vocabMarkMastered(itemId) {
  if (!itemId) return;
  _vocabEnsureStateContainers();
  state.vocabSeen[itemId] = true;
  state.vocabMastered[itemId] = true;
  delete state.vocabReviewQueue[itemId];
}

function _vocabMarkReview(itemId) {
  if (!itemId) return;
  _vocabEnsureStateContainers();
  state.vocabSeen[itemId] = true;
  state.vocabReviewQueue[itemId] = true;
}

function _vocabItemsForFilter(theme, filter) {
  if (!theme || !Array.isArray(theme.items)) return [];
  if (filter === "imagier") return theme.items.filter((it) => it && it.kind === "imagier");
  if (filter === "lexique") return theme.items.filter((it) => it && it.kind !== "imagier");
  if (filter === "review") return getVocabMistakeItems(theme.id);
  return theme.items.slice();
}

function _vocabTruncateDef(def, maxLen = 88) {
  const txt = String(def || "").trim();
  if (txt.length <= maxLen) return txt;
  const cut = txt.slice(0, maxLen).replace(/\s+\S*$/, "");
  return (cut || txt.slice(0, maxLen)) + "…";
}

function _vpResetCatchUp() {
  vpCatchUp = {
    active: false,
    queue: [],
    totalInitial: 0,
    completedCount: 0,
    firstPassScore: 0,
    firstPassTotal: 0,
    firstPassMaxCombo: 0,
    firstPassRecap: []
  };
  const banner = document.getElementById("vp-catchup-banner");
  if (banner) {
    banner.classList.add("hidden");
    banner.innerHTML = "";
  }
}

function _vpShowPane(paneName) {
  const map = {
    flashcards: "vp-flashcards-pane",
    quiz: "vp-quiz-pane",
    match: "vp-match-pane",
    results: "vp-results-pane"
  };
  Object.keys(map).forEach((k) => {
    const el = document.getElementById(map[k]);
    if (el) el.classList.toggle("hidden", k !== paneName);
  });
}

function _vpSetHeader(counterText, pct, comboVal = null) {
  const cEl = document.getElementById("vp-counter");
  const pEl = document.getElementById("vp-progress");
  const comboEl = document.getElementById("vp-combo");
  if (cEl) cEl.textContent = counterText;
  if (pEl) pEl.style.width = `${Math.max(0, Math.min(100, Math.round(pct || 0)))}%`;
  if (comboEl) {
    if (comboVal === null) {
      comboEl.classList.add("hidden");
    } else {
      comboEl.classList.remove("hidden");
      comboEl.textContent = `🔥 ${comboVal}`;
    }
  }
}

/* ==========================================================================
   NAVIGATION : ACCUEIL & VUE THÈME
   ========================================================================== */

function openVocabScreen(themeId = null) {
  _vocabEnsureStateContainers();
  if (themeId && getVocabThemeById(themeId)) {
    activeVocabThemeId = themeId;
    vocabIsGlobalReview = false;
    const homePane = document.getElementById("vocab-home-pane");
    const themePane = document.getElementById("vocab-theme-pane");
    if (homePane) homePane.classList.add("hidden");
    if (themePane) themePane.classList.remove("hidden");
    renderVocabTheme(themeId);
  } else {
    activeVocabThemeId = null;
    vocabIsGlobalReview = false;
    const homePane = document.getElementById("vocab-home-pane");
    const themePane = document.getElementById("vocab-theme-pane");
    if (themePane) themePane.classList.add("hidden");
    if (homePane) homePane.classList.remove("hidden");
    renderVocabHome();
  }
  showScreen("screen-vocab");
}

function renderVocabHome() {
  _vocabEnsureStateContainers();
  const themes = getAllVocabThemes();
  let totalWords = 0;
  let totalMastered = 0;
  themes.forEach((th) => {
    const p = computeVocabThemeProgress(th);
    totalWords += p.total;
    totalMastered += p.mastered;
  });
  const globalPct = totalWords > 0 ? Math.min(100, Math.round((totalMastered / totalWords) * 100)) : 0;
  const gText = document.getElementById("vocab-global-progress-text");
  const gFill = document.getElementById("vocab-global-progress-fill");
  if (gText) gText.textContent = `${totalMastered} / ${totalWords} mots maîtrisés (${globalPct} %)`;
  if (gFill) gFill.style.width = `${globalPct}%`;

  const banner = document.getElementById("vocab-review-banner");
  const mistakes = getVocabMistakeItems();
  if (banner) {
    if (mistakes.length > 0) {
      banner.classList.remove("hidden");
      banner.innerHTML = `
        <div>
          <strong>🔁 Tu as ${mistakes.length} mot${mistakes.length > 1 ? "s" : ""} à revoir !</strong>
          <div class="subtle-note">Révise tes mots difficiles de tous les thèmes pour les maîtriser.</div>
        </div>
        <div class="chips-row">
          <button type="button" class="btn btn-soft btn-sm js-vocab-global-fc">🃏 Cartes erreurs</button>
          <button type="button" class="btn btn-warn btn-sm js-vocab-global-quiz">🎯 Quiz erreurs</button>
        </div>
      `;
      const fcBtn = banner.querySelector(".js-vocab-global-fc");
      const qzBtn = banner.querySelector(".js-vocab-global-quiz");
      if (fcBtn) fcBtn.addEventListener("click", () => { sfx.tap(); _vocabStartGlobalReview("flashcards"); });
      if (qzBtn) qzBtn.addEventListener("click", () => { sfx.tap(); _vocabStartGlobalReview("quiz"); });
    } else {
      banner.classList.add("hidden");
      banner.innerHTML = "";
    }
  }

  const grid = document.getElementById("vocab-themes-grid");
  if (!grid) return;
  grid.innerHTML = "";

  if (!themes.length) {
    grid.innerHTML = `<div class="card subtle-note">Aucun thème disponible pour le moment. Clique sur « Créer une fiche » pour commencer !</div>`;
    return;
  }

  themes.forEach((th) => {
    const p = computeVocabThemeProgress(th);
    const titleLabel = th.num ? `${th.num}. ${th.title}` : th.title;
    const countLabel = p.imagierCount > 0 && p.lexiqueCount > 0
      ? `${p.total} mots : ${p.imagierCount} imagier · ${p.lexiqueCount} lexique`
      : p.imagierCount > 0
        ? `${p.total} mots illustrés`
        : `${p.total} mots`;
    const statusBadge = p.done
      ? `<span class="state-pill is-done">🏆 Terminé</span>`
      : p.challengePassed
        ? `<span class="state-pill is-ready">🏆 Défi réussi</span>`
        : p.reviewCount > 0
          ? `<span class="state-pill is-progress">🔁 ${p.reviewCount} à revoir</span>`
          : p.started
            ? `<span class="state-pill is-progress">⏳ ${p.pct} %</span>`
            : `<span class="state-pill is-new">🆕 Nouveau</span>`;
    const delBtnHtml = th.custom
      ? `<button type="button" class="btn btn-soft btn-sm js-vocab-del-theme" title="Supprimer cette fiche" aria-label="Supprimer cette fiche">🗑️</button>`
      : "";

    const card = document.createElement("div");
    card.className = `vocab-theme-card ${p.done ? "is-done" : p.started ? "is-started" : ""}`.trim();
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.innerHTML = `
      <div class="vocab-theme-card-head">
        <span class="vocab-theme-emoji" aria-hidden="true">${escHtml(th.emoji || "📘")}</span>
        <div style="flex:1; min-width:0;">
          <strong style="display:block; font-size:1.05rem; line-height:1.25;">${escHtml(titleLabel)}</strong>
          <div class="subtle-note">${escHtml(countLabel)}</div>
        </div>
        ${delBtnHtml}
      </div>
      ${th.subtitle ? `<div class="subtle-note">${escHtml(th.subtitle)}</div>` : ""}
      <div class="chips-row" style="justify-content:space-between;">
        ${statusBadge}
        <span class="subtle-note">${p.mastered} / ${p.total} maîtrisés</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${p.pct}%"></div></div>
      <div class="chips-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-primary btn-sm js-vocab-open-theme">${p.started ? "Continuer →" : "Découvrir →"}</button>
      </div>
    `;

    card.addEventListener("click", () => {
      sfx.tap();
      openVocabScreen(th.id);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        sfx.tap();
        openVocabScreen(th.id);
      }
    });
    const openBtn = card.querySelector(".js-vocab-open-theme");
    if (openBtn) {
      openBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        sfx.tap();
        openVocabScreen(th.id);
      });
    }
    const delBtn = card.querySelector(".js-vocab-del-theme");
    if (delBtn) {
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        sfx.tap();
        _vocabDeleteCustomTheme(th.id);
      });
    }
    grid.appendChild(card);
  });
}

function renderVocabTheme(themeId) {
  _vocabEnsureStateContainers();
  const theme = getVocabThemeById(themeId);
  if (!theme) {
    openVocabScreen(null);
    return;
  }
  activeVocabThemeId = theme.id;
  vocabIsGlobalReview = false;
  const p = computeVocabThemeProgress(theme);

  if (vocabActiveFilter === "review" && p.reviewCount === 0) vocabActiveFilter = "all";
  if (vocabActiveFilter === "imagier" && p.imagierCount === 0) vocabActiveFilter = "all";
  if (vocabActiveFilter === "lexique" && p.lexiqueCount === 0) vocabActiveFilter = "all";

  const titleEl = document.getElementById("vocab-theme-title");
  const subEl = document.getElementById("vocab-theme-sub");
  const progTxt = document.getElementById("vocab-theme-progress-text");
  const progFill = document.getElementById("vocab-theme-progress-fill");
  const titleLabel = theme.num ? `${theme.num}. ${theme.title}` : theme.title;
  if (titleEl) titleEl.textContent = `${theme.emoji || "📘"} ${titleLabel}`;
  if (subEl) {
    subEl.textContent = theme.subtitle || `${p.total} mots à explorer et mémoriser`;
  }
  if (progTxt) progTxt.textContent = `${p.mastered} / ${p.total} mots maîtrisés (${p.pct} %)`;
  if (progFill) progFill.style.width = `${p.pct}%`;

  // Filter chips
  const chipsWrap = document.getElementById("vocab-filter-chips");
  if (chipsWrap) {
    const filters = [{ key: "all", label: `Tous (${p.total})` }];
    if (p.imagierCount > 0) filters.push({ key: "imagier", label: `🖼️ Imagier (${p.imagierCount})` });
    if (p.lexiqueCount > 0) filters.push({ key: "lexique", label: `📖 Lexique (${p.lexiqueCount})` });
    if (p.reviewCount > 0) filters.push({ key: "review", label: `🔁 À revoir (${p.reviewCount})` });
    chipsWrap.innerHTML = "";
    filters.forEach((f) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip-btn ${vocabActiveFilter === f.key ? "active" : ""}`.trim();
      btn.textContent = f.label;
      btn.addEventListener("click", () => {
        sfx.tap();
        vocabActiveFilter = f.key;
        renderVocabTheme(theme.id);
      });
      chipsWrap.appendChild(btn);
    });
  }

  // 4 Activities
  const filteredItems = _vocabItemsForFilter(theme, vocabActiveFilter);
  const actGrid = document.getElementById("vocab-activities-grid");
  if (actGrid) {
    const quizCount = Math.min(filteredItems.length, 10);
    const chalCount = Math.min(filteredItems.length, 12);
    const activities = [
      {
        mode: "flashcards",
        ico: "🃏",
        title: "Cartes mémoire",
        sub: `Retourne les ${filteredItems.length} cartes pour apprendre mot, image et définition.`,
        done: p.flashcardsDone,
        badge: p.flashcardsDone ? "✅ Fait" : `${filteredItems.length} cartes`,
        challenge: false
      },
      {
        mode: "quiz",
        ico: "🎯",
        title: "Quiz Définitions",
        sub: `${quizCount} questions variées (image, définition, synonyme) + rattrapage.`,
        done: p.quizBestPct >= 80,
        badge: p.quizBestPct > 0 ? `⭐ Record ${p.quizBestPct} %` : `${quizCount} Q.`,
        challenge: false
      },
      {
        mode: "match",
        ico: "🔗",
        title: "Relier les mots",
        sub: "Associe chaque mot à sa définition ou son image (séries de 5 paires).",
        done: p.matchDone,
        badge: p.matchDone ? "✅ Fait" : "Paires ×5",
        challenge: false
      },
      {
        mode: "challenge",
        ico: "🏆",
        title: "Défi du thème",
        sub: `${chalCount} questions · ≥ 80 % : +35 🪙, +${p.challengePassed ? "1" : "2"} 💎, +40 XP !`,
        done: p.challengePassed,
        badge: p.challengePassed ? `🏆 Réussi (${p.challengeBestPct} %)` : (p.challengeBestPct > 0 ? `Record ${p.challengeBestPct} %` : "Bonus 💎"),
        challenge: true
      }
    ];
    actGrid.innerHTML = "";
    activities.forEach((act) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `vocab-act-card ${act.done ? "is-done" : ""} ${act.challenge ? "is-challenge" : ""}`.trim();
      btn.innerHTML = `
        <span class="vocab-act-ico" aria-hidden="true">${act.ico}</span>
        <strong class="vocab-act-title">${escHtml(act.title)}</strong>
        <span class="vocab-act-sub">${escHtml(act.sub)}</span>
        <span class="vocab-act-badge">${escHtml(act.badge)}</span>
      `;
      btn.addEventListener("click", () => {
        sfx.tap();
        startVocabActivity(theme.id, act.mode);
      });
      actGrid.appendChild(btn);
    });
  }

  // Gallery: Imagier
  const imagierItems = filteredItems.filter((it) => it && it.kind === "imagier");
  const lexiqueItems = filteredItems.filter((it) => it && it.kind !== "imagier");
  const imWrap = document.getElementById("vocab-gallery-imagier");
  if (imWrap) {
    imWrap.innerHTML = "";
    const heading = imWrap.previousElementSibling;
    const hideIm = imagierItems.length === 0;
    imWrap.classList.toggle("hidden", hideIm);
    if (heading && heading.classList.contains("vocab-section-title")) heading.classList.toggle("hidden", hideIm);
    imagierItems.forEach((it) => {
      const isMast = Boolean(state.vocabMastered[it.id]);
      const isRev = Boolean(state.vocabReviewQueue[it.id]);
      const src = _vocabImgSrc(it);
      const card = document.createElement("div");
      card.className = `vocab-imagier-card ${isMast ? "is-mastered" : isRev ? "is-review" : ""}`.trim();
      const mediaHtml = src
        ? `<img class="vocab-imagier-img" src="${src}" alt="${escHtml(it.term)}" loading="lazy">`
        : `<div class="vocab-imagier-img" style="display:flex;align-items:center;justify-content:center;font-size:2.4rem;background:#E0F2FE;">${escHtml(it.emoji || "🖼️")}</div>`;
      const pill = isRev
        ? `<span class="state-pill is-progress">🔁 À revoir</span>`
        : isMast
          ? `<span class="state-pill is-done">✅ Su</span>`
          : "";
      card.innerHTML = `
        ${mediaHtml}
        <div class="vocab-imagier-body">
          <div class="vocab-imagier-term">${escHtml(it.term)}</div>
          <div class="vocab-imagier-def">${escHtml(_vocabTruncateDef(it.definition, 95))}</div>
          <div class="vocab-card-actions">
            <button type="button" class="btn btn-soft vocab-speak-btn js-vocab-speak" aria-label="Écouter ${escHtml(it.term)}">🔊</button>
            ${pill}
          </div>
        </div>
      `;
      const spk = card.querySelector(".js-vocab-speak");
      if (spk) spk.addEventListener("click", (e) => { e.stopPropagation(); _vocabSpeak(it, true); });
      card.addEventListener("click", () => _vocabSpeak(it, true));
      imWrap.appendChild(card);
    });
  }

  // Gallery: Lexique
  const lexWrap = document.getElementById("vocab-gallery-lexique");
  if (lexWrap) {
    lexWrap.innerHTML = "";
    const heading = lexWrap.previousElementSibling;
    const hideLex = lexiqueItems.length === 0;
    lexWrap.classList.toggle("hidden", hideLex);
    if (heading && heading.classList.contains("vocab-section-title")) heading.classList.toggle("hidden", hideLex);
    lexiqueItems.forEach((it) => {
      const isMast = Boolean(state.vocabMastered[it.id]);
      const isRev = Boolean(state.vocabReviewQueue[it.id]);
      const syns = Array.isArray(it.synonyms) ? it.synonyms : [];
      const ants = Array.isArray(it.antonyms) ? it.antonyms : [];
      const exs = Array.isArray(it.examples) ? it.examples : [];
      const pill = isRev
        ? `<span class="state-pill is-progress">🔁 À revoir</span>`
        : isMast
          ? `<span class="state-pill is-done">✅ Su</span>`
          : "";
      const relHtml = (syns.length || ants.length)
        ? `<div class="vocab-rel-row">
            ${syns.map((s) => `<span class="vocab-syn-pill">Syn. : ${escHtml(s)}</span>`).join("")}
            ${ants.map((a) => `<span class="vocab-ant-pill">Contr. : ${escHtml(a)}</span>`).join("")}
          </div>`
        : "";
      const exListHtml = exs.length
        ? `<div class="subtle-note"><strong>Ex. :</strong> ${escHtml(exs.join(", "))}</div>`
        : "";
      const sentHtml = it.exampleSentence
        ? `<div class="vocab-ex-line">« ${escHtml(it.exampleSentence)} »</div>`
        : "";

      const card = document.createElement("div");
      card.className = `vocab-lexique-card ${isMast ? "is-mastered" : isRev ? "is-review" : ""}`.trim();
      card.innerHTML = `
        <div class="vocab-lexique-head">
          <div style="display:flex; align-items:center; gap:8px; min-width:0; flex:1;">
            <span aria-hidden="true" style="font-size:1.35rem;">${escHtml(it.emoji || "📖")}</span>
            <strong class="vocab-lexique-term">${escHtml(it.term)}</strong>
            ${it.cat ? `<span class="tier-pill">${escHtml(it.cat)}</span>` : ""}
          </div>
          <div class="chips-row">
            ${pill}
            <button type="button" class="btn btn-soft vocab-speak-btn js-vocab-speak" aria-label="Écouter ${escHtml(it.term)}">🔊</button>
          </div>
        </div>
        <div class="vocab-lexique-def">${escHtml(it.definition || "")}</div>
        ${exListHtml}
        ${relHtml}
        ${sentHtml}
      `;
      const spk = card.querySelector(".js-vocab-speak");
      if (spk) spk.addEventListener("click", (e) => { e.stopPropagation(); _vocabSpeak(it, true); });
      lexWrap.appendChild(card);
    });
  }
}

/* ==========================================================================
   ACTIVITÉS : LANCEUR
   ========================================================================== */

function _vocabStartGlobalReview(mode) {
  const mistakes = getVocabMistakeItems();
  if (!mistakes.length) return;
  vocabIsGlobalReview = true;
  activeVocabThemeId = null;
  _vocabStartActivityWithItems(null, mistakes, mode, true);
}

function startVocabActivity(themeId, mode) {
  const theme = getVocabThemeById(themeId);
  if (!theme) return;
  activeVocabThemeId = theme.id;
  vocabIsGlobalReview = false;
  let pool = _vocabItemsForFilter(theme, vocabActiveFilter);
  if (!pool.length) pool = (theme.items || []).slice();
  if (!pool.length) return;
  _vocabStartActivityWithItems(theme.id, pool, mode, vocabActiveFilter === "review");
}

function _vocabStartActivityWithItems(themeId, pool, mode, reviewOnly) {
  _vpClearMatchTimer();
  _vpResetCatchUp();
  vpLastWrongItems = [];
  vpLastMode = mode;

  vpSession = {
    mode,
    themeId,
    items: pool.slice(),
    pool: shuffleArr(pool),
    idx: 0,
    flipped: false,
    knownCount: 0,
    reviewCount: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    recap: [],
    questions: [],
    qIdx: 0,
    answered: false,
    challengeMode: mode === "challenge",
    reviewOnly: Boolean(reviewOnly)
  };

  showScreen("screen-vocab-play");

  if (mode === "flashcards") {
    _vpStartFlashcards();
  } else if (mode === "match") {
    _vpStartMatch();
  } else {
    _vpStartQuiz(mode === "challenge");
  }
}

/* ==========================================================================
   1. CARTES MÉMOIRE (FLASHCARDS)
   ========================================================================== */

function _vpStartFlashcards() {
  vpSession.idx = 0;
  vpSession.flipped = false;
  vpSession.knownCount = 0;
  vpSession.reviewCount = 0;
  vpSession.recap = [];
  _vpShowPane("flashcards");
  _vpRenderFlashcard();
}

function _vpRenderFlashcard() {
  const pane = document.getElementById("vp-flashcards-pane");
  if (!pane) return;
  const items = vpSession.pool;
  const total = items.length;
  const it = items[vpSession.idx];
  if (!it) {
    _vpFinishFlashcards();
    return;
  }
  _vocabMarkSeen(it.id);
  const pct = total > 0 ? Math.round(((vpSession.idx + 1) / total) * 100) : 0;
  _vpSetHeader(`Carte ${vpSession.idx + 1} / ${total}`, pct, null);

  const src = _vocabImgSrc(it);
  const syns = Array.isArray(it.synonyms) ? it.synonyms : [];
  const ants = Array.isArray(it.antonyms) ? it.antonyms : [];
  const exs = Array.isArray(it.examples) ? it.examples : [];
  const isMast = Boolean(state.vocabMastered[it.id]);
  const isRev = Boolean(state.vocabReviewQueue[it.id]);

  const frontMedia = src
    ? `<img class="vocab-fc-img" src="${src}" alt="${escHtml(it.term)}">`
    : `<div class="vocab-fc-emoji" aria-hidden="true">${escHtml(it.emoji || "📘")}</div>`;

  const relHtml = (syns.length || ants.length)
    ? `<div class="vocab-rel-row" style="justify-content:center;">
        ${syns.map((s) => `<span class="vocab-syn-pill">Syn. : ${escHtml(s)}</span>`).join("")}
        ${ants.map((a) => `<span class="vocab-ant-pill">Contr. : ${escHtml(a)}</span>`).join("")}
      </div>`
    : "";

  const isLast = vpSession.idx >= total - 1;
  pane.innerHTML = `
    <div class="vocab-fc-wrap">
      <div class="vocab-fc-card ${vpSession.flipped ? "is-flipped" : ""}" role="button" tabindex="0" aria-label="Retourner la carte">
        <div class="vocab-fc-face vocab-fc-front">
          ${frontMedia}
          <div class="vocab-fc-term">${escHtml(it.term)}</div>
          <div class="chips-row" style="justify-content:center;">
            <button type="button" class="btn btn-soft vocab-speak-btn js-fc-speak-front">🔊 Écouter</button>
            ${isMast ? `<span class="state-pill is-done">✅ Su</span>` : isRev ? `<span class="state-pill is-progress">🔁 À revoir</span>` : ""}
          </div>
          <div class="subtle-note">👆 Touche la carte pour voir la définition</div>
        </div>
        <div class="vocab-fc-face vocab-fc-back">
          <div class="chips-row" style="justify-content:center; width:100%;">
            <strong style="font-size:1.1rem;">${escHtml(it.term)}</strong>
            <button type="button" class="btn btn-soft vocab-speak-btn js-fc-speak-back">🔊</button>
          </div>
          <div class="vocab-fc-def">${escHtml(it.definition || "")}</div>
          ${exs.length ? `<div class="subtle-note"><strong>Ex. :</strong> ${escHtml(exs.join(", "))}</div>` : ""}
          ${relHtml}
          ${it.exampleSentence ? `<div class="vocab-ex-line">« ${escHtml(it.exampleSentence)} »</div>` : ""}
        </div>
      </div>
    </div>
    <div class="vocab-fc-actions">
      <button type="button" class="btn btn-warn js-fc-review">🔁 À revoir</button>
      <button type="button" class="btn btn-good js-fc-know">✅ Je sais !</button>
    </div>
    <div class="vocab-fc-nav">
      <button type="button" class="btn btn-soft btn-sm js-fc-prev" ${vpSession.idx === 0 ? "disabled" : ""}>← Précédent</button>
      <button type="button" class="btn btn-soft btn-sm js-fc-flip">🔄 Retourner</button>
      <button type="button" class="btn btn-primary btn-sm js-fc-next">${isLast ? "Terminer ✓" : "Suivant →"}</button>
    </div>
  `;

  const cardEl = pane.querySelector(".vocab-fc-card");
  const toggleFlip = () => {
    sfx.tap();
    vpSession.flipped = !vpSession.flipped;
    if (cardEl) cardEl.classList.toggle("is-flipped", vpSession.flipped);
  };
  if (cardEl) {
    cardEl.addEventListener("click", toggleFlip);
    cardEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      }
    });
  }
  const spkF = pane.querySelector(".js-fc-speak-front");
  if (spkF) spkF.addEventListener("click", (e) => { e.stopPropagation(); _vocabSpeak(it, false); });
  const spkB = pane.querySelector(".js-fc-speak-back");
  if (spkB) spkB.addEventListener("click", (e) => { e.stopPropagation(); _vocabSpeak(it, true); });
  const flipBtn = pane.querySelector(".js-fc-flip");
  if (flipBtn) flipBtn.addEventListener("click", toggleFlip);

  const recCard = (ok) => {
    const existing = vpSession.recap.find((r) => r.item && r.item.id === it.id);
    if (existing) {
      existing.ok = ok;
    } else {
      vpSession.recap.push({ item: it, ok, note: ok ? "Je sais !" : "À revoir" });
    }
  };
  const revBtn = pane.querySelector(".js-fc-review");
  if (revBtn) {
    revBtn.addEventListener("click", () => {
      sfx.ko();
      _vocabMarkReview(it.id);
      recCard(false);
      saveState();
      _vpNextFlashcard();
    });
  }
  const knowBtn = pane.querySelector(".js-fc-know");
  if (knowBtn) {
    knowBtn.addEventListener("click", () => {
      sfx.ok();
      _vocabMarkMastered(it.id);
      recCard(true);
      saveState();
      _vpNextFlashcard();
    });
  }
  const prevBtn = pane.querySelector(".js-fc-prev");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (vpSession.idx > 0) {
        sfx.tap();
        vpSession.idx--;
        vpSession.flipped = false;
        _vpRenderFlashcard();
      }
    });
  }
  const nextBtn = pane.querySelector(".js-fc-next");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      sfx.tap();
      _vpNextFlashcard();
    });
  }
}

function _vpNextFlashcard() {
  if (vpSession.idx < vpSession.pool.length - 1) {
    vpSession.idx++;
    vpSession.flipped = false;
    _vpRenderFlashcard();
  } else {
    _vpFinishFlashcards();
  }
}

function _vpFinishFlashcards() {
  const total = vpSession.pool.length;
  const known = vpSession.recap.filter((r) => r.ok).length;
  const missed = vpSession.recap.filter((r) => !r.ok).map((r) => r.item);
  vpLastWrongItems = missed.slice();

  let coins = 5;
  let xp = 10;
  if (!vocabIsGlobalReview && vpSession.themeId) {
    const tp = _vocabEnsureThemeProgress(vpSession.themeId);
    if (!tp.flashcardsDone) {
      coins = 10;
      xp = 15;
    }
    tp.flashcardsDone = true;
  }
  awardCoinsGems(coins, 0);
  addXp(xp);
  if (known > 0) addQuestProgress(Math.min(known, 5));
  addWeeklySessionProgress(1);
  recordDailyActivity();
  saveState();
  sfx.win();
  if (missed.length === 0) launchConfetti();

  _vpShowResults({
    stars: missed.length === 0 ? "⭐⭐⭐" : (known >= Math.ceil(total * 0.6) ? "⭐⭐" : "⭐"),
    title: missed.length === 0 ? "Toutes les cartes vues !" : "Belle session de cartes !",
    summary: `${total} cartes explorées · ${known} sue(s) · ${missed.length} à revoir`,
    xpLabel: `+${coins} 🪙 · +${xp} XP`,
    catchupText: "",
    recap: vpSession.recap,
    retryItems: missed,
    retryLabel: `🔁 Revoir mes ${missed.length} carte(s)`
  });
}

/* ==========================================================================
   2 & 4. QUIZ DÉFINITIONS & DÉFI DU THÈME (+ RATTRAPAGE OBLIGATOIRE)
   ========================================================================== */

function _vocabPickDistractors(targetItem, themeItems, count = 3) {
  const chosen = [];
  const chosenIds = { [targetItem.id]: true };
  const tryPush = (cand) => {
    if (!cand || !cand.id || chosenIds[cand.id]) return;
    if (_vocabAreSynonymsOrSame(targetItem, cand)) return;
    chosenIds[cand.id] = true;
    chosen.push(cand);
  };

  // 1. Explicit distractors from vocab.json
  if (Array.isArray(targetItem.distractors)) {
    shuffleArr(targetItem.distractors).forEach((did) => {
      if (chosen.length >= count) return;
      tryPush(getVocabItemById(did));
    });
  }
  // 2. Fallback: same category in same theme
  if (chosen.length < count) {
    shuffleArr(themeItems).forEach((cand) => {
      if (chosen.length >= count) return;
      if (cand && (!targetItem.cat || !cand.cat || cand.cat === targetItem.cat)) {
        tryPush(cand);
      }
    });
  }
  // 3. Fallback: any other item in same theme
  if (chosen.length < count) {
    shuffleArr(themeItems).forEach((cand) => {
      if (chosen.length >= count) return;
      tryPush(cand);
    });
  }
  // 4. Fallback: other themes (same cat first, then any)
  if (chosen.length < count) {
    const allPool = [];
    getAllVocabThemes().forEach((th) => {
      (th.items || []).forEach((it) => allPool.push(it));
    });
    shuffleArr(allPool).forEach((cand) => {
      if (chosen.length >= count) return;
      if (cand && targetItem.cat && cand.cat === targetItem.cat) tryPush(cand);
    });
    if (chosen.length < count) {
      shuffleArr(allPool).forEach((cand) => {
        if (chosen.length >= count) return;
        tryPush(cand);
      });
    }
  }
  return chosen.slice(0, count);
}

function _vocabBuildQuestion(it, themeItems, prevKind = null) {
  const hasImg = it.kind === "imagier" && Boolean(_vocabImgSrc(it));
  const syns = Array.isArray(it.synonyms) ? it.synonyms.filter(Boolean) : [];
  const ants = Array.isArray(it.antonyms) ? it.antonyms.filter(Boolean) : [];
  const kinds = ["def-to-term", "term-to-def"];
  if (hasImg) kinds.push("img-to-term");
  if (syns.length || ants.length) kinds.push("syn-or-ant");

  const filteredKinds = kinds.length > 1 ? kinds.filter((k) => k !== prevKind) : kinds;
  const kind = filteredKinds[Math.floor(Math.random() * filteredKinds.length)];
  const distractors = _vocabPickDistractors(it, themeItems, 3);

  if (kind === "img-to-term") {
    const options = shuffleArr(
      [{ label: it.term, ok: true }].concat(distractors.map((d) => ({ label: d.term, ok: false })))
    );
    return {
      item: it,
      kind,
      kindLabel: "🖼️ Image → Mot",
      imageSrc: _vocabImgSrc(it),
      prompt: "Quel mot correspond à cette image ?",
      sub: "",
      speakDef: false,
      options
    };
  }

  if (kind === "term-to-def") {
    const options = shuffleArr(
      [{ label: it.definition, ok: true }].concat(distractors.map((d) => ({ label: d.definition, ok: false })))
    );
    return {
      item: it,
      kind,
      kindLabel: "📖 Mot → Définition",
      imageSrc: "",
      prompt: `${it.emoji ? it.emoji + " " : ""}${it.term}`,
      sub: "Choisis la bonne définition :",
      speakDef: false,
      options
    };
  }

  if (kind === "syn-or-ant") {
    const useAnt = ants.length > 0 && (syns.length === 0 || Math.random() < 0.5);
    const relWord = useAnt
      ? ants[Math.floor(Math.random() * ants.length)]
      : syns[Math.floor(Math.random() * syns.length)];
    const relNorm = _vocabNormCmp(relWord);
    const safeDistractors = distractors.filter((d) => {
      const dn = _vocabNormCmp(d.word || d.term);
      return dn && dn !== relNorm;
    });
    const options = shuffleArr(
      [{ label: relWord, ok: true }].concat(safeDistractors.slice(0, 3).map((d) => ({ label: d.term, ok: false })))
    );
    if (options.length >= 2) {
      return {
        item: it,
        kind,
        kindLabel: useAnt ? "↔️ Contraire" : "🔗 Synonyme",
        imageSrc: "",
        prompt: useAnt
          ? `Quel est le contraire de « ${it.term} » ?`
          : `Quel est un synonyme de « ${it.term} » ?`,
        sub: "",
        speakDef: false,
        options
      };
    }
  }

  // Default: def-to-term
  const options = shuffleArr(
    [{ label: it.term, ok: true }].concat(distractors.map((d) => ({ label: d.term, ok: false })))
  );
  return {
    item: it,
    kind: "def-to-term",
    kindLabel: "🎯 Définition → Mot",
    imageSrc: "",
    prompt: it.definition || "",
    sub: "Quel est ce mot ?",
    speakDef: true,
    options
  };
}

function _vpStartQuiz(isChallenge) {
  const theme = vpSession.themeId ? getVocabThemeById(vpSession.themeId) : null;
  const themeItems = (theme && Array.isArray(theme.items)) ? theme.items : vpSession.items;
  const targetCount = isChallenge ? Math.min(vpSession.pool.length, 12) : Math.min(vpSession.pool.length, 10);
  const picked = vpSession.pool.slice(0, targetCount);

  const questions = [];
  let prevKind = null;
  picked.forEach((it) => {
    const q = _vocabBuildQuestion(it, themeItems, prevKind);
    prevKind = q.kind;
    questions.push(q);
  });

  vpSession.questions = questions;
  vpSession.qIdx = 0;
  vpSession.score = 0;
  vpSession.combo = 0;
  vpSession.maxCombo = 0;
  vpSession.recap = [];
  vpSession.answered = false;
  vpSession.challengeMode = Boolean(isChallenge);

  _vpShowPane("quiz");
  _vpRenderCurrentQuestion();
}

function _vpUpdateCatchUpBanner() {
  const banner = document.getElementById("vp-catchup-banner");
  if (!banner) return;
  if (!vpCatchUp.active) {
    banner.classList.add("hidden");
    banner.innerHTML = "";
    return;
  }
  const firstPct = vpCatchUp.firstPassTotal > 0
    ? Math.round((vpCatchUp.firstPassScore / vpCatchUp.firstPassTotal) * 100)
    : 0;
  const left = vpCatchUp.queue.length;
  const msg = firstPct >= 80
    ? `Bravo, ${firstPct} % ! Maintenant, refais ${left > 1 ? `tes ${left} mots ratés` : "ton mot raté"} sans faute pour ${left > 1 ? "les" : "le"} graver définitivement !`
    : `Refais ${left > 1 ? `tes ${left} mots ratés` : "ton mot raté"} sans faute. En cas d'erreur, le mot revient en fin de file.`;
  banner.classList.remove("hidden");
  banner.innerHTML = `<strong>🩹 Rattrapage (${vpCatchUp.completedCount + 1} / ${vpCatchUp.totalInitial})</strong><div>${escHtml(msg)}</div>`;
}

function _vpRenderCurrentQuestion() {
  const pane = document.getElementById("vp-quiz-pane");
  if (!pane) return;
  const q = vpSession.questions[vpSession.qIdx];
  if (!q) {
    _vpFinishQuizSession();
    return;
  }
  vpSession.answered = false;
  _vocabMarkSeen(q.item.id);
  _vpUpdateCatchUpBanner();

  if (vpCatchUp.active) {
    const pct = vpCatchUp.totalInitial > 0
      ? Math.round((vpCatchUp.completedCount / vpCatchUp.totalInitial) * 100)
      : 0;
    _vpSetHeader(`🩹 Rattrapage (${vpCatchUp.completedCount + 1} / ${vpCatchUp.totalInitial})`, pct, vpSession.combo);
  } else {
    const total = vpSession.questions.length;
    const prefix = vpSession.challengeMode ? "🏆 Défi" : "Question";
    _vpSetHeader(`${prefix} ${vpSession.qIdx + 1} / ${total}`, total > 0 ? Math.round(((vpSession.qIdx + 1) / total) * 100) : 0, vpSession.combo);
  }

  const imgHtml = q.imageSrc
    ? `<img class="vocab-quiz-img" src="${q.imageSrc}" alt="Illustration à deviner">`
    : "";
  const showSpeakBtn = q.kind === "term-to-def" || q.kind === "syn-or-ant";
  const optsHtml = q.options.map((opt, idx) =>
    `<button type="button" class="vocab-quiz-opt" data-qopt="${idx}">${escHtml(opt.label)}</button>`
  ).join("");

  pane.innerHTML = `
    <div class="vocab-quiz-card">
      <div class="chips-row" style="justify-content:space-between; width:100%;">
        <span class="vocab-quiz-kind-pill">${escHtml(q.kindLabel)}</span>
        ${showSpeakBtn ? `<button type="button" class="btn btn-soft vocab-speak-btn js-vq-speak">🔊</button>` : ""}
      </div>
      ${imgHtml}
      ${q.sub ? `<div class="subtle-note">${escHtml(q.sub)}</div>` : ""}
      <div class="vocab-quiz-prompt">${escHtml(q.prompt)}</div>
      <div class="vocab-quiz-options">${optsHtml}</div>
      <div class="vocab-quiz-feedback hidden js-vq-fb"></div>
      <div class="vocab-quiz-next hidden js-vq-next-wrap">
        <button type="button" class="btn btn-primary js-vq-next">Continuer →</button>
      </div>
    </div>
  `;

  const spk = pane.querySelector(".js-vq-speak");
  if (spk) spk.addEventListener("click", () => _vocabSpeak(q.item, false));

  pane.querySelectorAll(".vocab-quiz-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.qopt);
      _vpHandleQuizAnswer(idx);
    });
  });
  const nextBtn = pane.querySelector(".js-vq-next");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      sfx.tap();
      _vpAdvanceQuiz();
    });
  }
}

function _vpHandleQuizAnswer(chosenIdx) {
  if (vpSession.answered) return;
  const q = vpSession.questions[vpSession.qIdx];
  if (!q) return;
  vpSession.answered = true;
  const opt = q.options[chosenIdx];
  const isOk = Boolean(opt && opt.ok);

  const pane = document.getElementById("vp-quiz-pane");
  if (pane) {
    pane.querySelectorAll(".vocab-quiz-opt").forEach((btn, idx) => {
      btn.classList.add("is-disabled");
      btn.disabled = true;
      const o = q.options[idx];
      if (o && o.ok) btn.classList.add("is-correct");
      else if (idx === chosenIdx && !isOk) btn.classList.add("is-wrong");
    });
  }

  const fb = pane ? pane.querySelector(".js-vq-fb") : null;
  const nextWrap = pane ? pane.querySelector(".js-vq-next-wrap") : null;

  if (vpCatchUp.active) {
    if (isOk) {
      sfx.ok();
      _vocabMarkMastered(q.item.id);
      vpSession.combo++;
      vpSession.maxCombo = Math.max(vpSession.maxCombo, vpSession.combo);
      vpCatchUp.queue.shift();
      vpCatchUp.completedCount++;
      awardCoinsGems(3, 0);
      addXp(5);
      saveState();
      if (fb) {
        fb.className = "vocab-quiz-feedback is-ok js-vq-fb";
        fb.innerHTML = `<strong>✅ Bravo, erreur corrigée ! (+3 🪙, +5 XP)</strong><div>${escHtml(q.item.term)} : ${escHtml(q.item.definition || "")}</div><button type="button" class="btn btn-soft vocab-speak-btn js-vq-fb-speak" style="margin-top:6px;">🔊 Écouter</button>`;
      }
    } else {
      sfx.ko();
      _vocabMarkReview(q.item.id);
      vpSession.combo = 0;
      const missedItem = vpCatchUp.queue.shift();
      if (missedItem) vpCatchUp.queue.push(missedItem);
      saveState();
      if (fb) {
        fb.className = "vocab-quiz-feedback is-ko js-vq-fb";
        fb.innerHTML = `<strong>🔁 Pas encore — ce mot revient en fin de file !</strong><div><strong>${escHtml(q.item.term)}</strong> : ${escHtml(q.item.definition || "")}</div><button type="button" class="btn btn-soft vocab-speak-btn js-vq-fb-speak" style="margin-top:6px;">🔊 Écouter</button>`;
      }
    }
  } else {
    if (isOk) {
      sfx.ok();
      vpSession.score++;
      vpSession.combo++;
      vpSession.maxCombo = Math.max(vpSession.maxCombo, vpSession.combo);
      _vocabMarkMastered(q.item.id);
      vpSession.recap.push({ item: q.item, ok: true, note: q.kindLabel });
      saveState();
      if (fb) {
        fb.className = "vocab-quiz-feedback is-ok js-vq-fb";
        fb.innerHTML = `<strong>✅ Exact !</strong><div>${escHtml(q.item.term)} : ${escHtml(q.item.definition || "")}</div><button type="button" class="btn btn-soft vocab-speak-btn js-vq-fb-speak" style="margin-top:6px;">🔊 Écouter</button>`;
      }
    } else {
      sfx.ko();
      vpSession.combo = 0;
      _vocabMarkReview(q.item.id);
      vpSession.recap.push({ item: q.item, ok: false, note: q.kindLabel });
      saveState();
      if (fb) {
        fb.className = "vocab-quiz-feedback is-ko js-vq-fb";
        fb.innerHTML = `<strong>💡 Bonne réponse : ${escHtml(q.item.term)}</strong><div>${escHtml(q.item.definition || "")}</div><button type="button" class="btn btn-soft vocab-speak-btn js-vq-fb-speak" style="margin-top:6px;">🔊 Écouter</button>`;
      }
    }
  }

  if (fb) {
    fb.classList.remove("hidden");
    const fbSpk = fb.querySelector(".js-vq-fb-speak");
    if (fbSpk) fbSpk.addEventListener("click", () => _vocabSpeak(q.item, true));
  }
  if (nextWrap) nextWrap.classList.remove("hidden");
}

function _vpAdvanceQuiz() {
  if (vpCatchUp.active) {
    if (vpCatchUp.queue.length === 0) {
      _vpFinishQuizSession();
      return;
    }
    const theme = vpSession.themeId ? getVocabThemeById(vpSession.themeId) : null;
    const themeItems = (theme && Array.isArray(theme.items)) ? theme.items : vpSession.items;
    const nextItem = vpCatchUp.queue[0];
    vpSession.questions = [_vocabBuildQuestion(nextItem, themeItems, null)];
    vpSession.qIdx = 0;
    _vpRenderCurrentQuestion();
    return;
  }

  if (vpSession.qIdx < vpSession.questions.length - 1) {
    vpSession.qIdx++;
    _vpRenderCurrentQuestion();
    return;
  }

  // End of 1st pass: check for mandatory catch-up
  const seenMiss = {};
  const missedItems = [];
  vpSession.recap.forEach((r) => {
    if (!r.ok && r.item && r.item.id && !seenMiss[r.item.id]) {
      seenMiss[r.item.id] = true;
      missedItems.push(r.item);
    }
  });

  if (missedItems.length >= 1) {
    vpCatchUp = {
      active: true,
      queue: missedItems.slice(),
      totalInitial: missedItems.length,
      completedCount: 0,
      firstPassScore: vpSession.score,
      firstPassTotal: vpSession.questions.length,
      firstPassMaxCombo: vpSession.maxCombo,
      firstPassRecap: vpSession.recap.slice()
    };
    const theme = vpSession.themeId ? getVocabThemeById(vpSession.themeId) : null;
    const themeItems = (theme && Array.isArray(theme.items)) ? theme.items : vpSession.items;
    vpSession.questions = [_vocabBuildQuestion(vpCatchUp.queue[0], themeItems, null)];
    vpSession.qIdx = 0;
    _vpRenderCurrentQuestion();
    return;
  }

  _vpFinishQuizSession();
}

function _vpFinishQuizSession() {
  const hadCatchUp = vpCatchUp.totalInitial > 0;
  const score = hadCatchUp ? vpCatchUp.firstPassScore : vpSession.score;
  const total = hadCatchUp ? vpCatchUp.firstPassTotal : vpSession.questions.length;
  const recap = hadCatchUp ? vpCatchUp.firstPassRecap : vpSession.recap;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const catchupText = hadCatchUp
    ? `✅ Rattrapage réussi : ${vpCatchUp.totalInitial} / ${vpCatchUp.totalInitial} erreur(s) corrigée(s) sans faute !`
    : "";

  _vpResetCatchUp();

  let coins = 0;
  let gems = 0;
  let xp = 0;
  let title = "Bien joué !";
  let stars = pct >= 90 ? "⭐⭐⭐" : (pct >= 70 ? "⭐⭐" : "⭐");

  if (vpSession.challengeMode && !vocabIsGlobalReview && vpSession.themeId) {
    const tp = _vocabEnsureThemeProgress(vpSession.themeId);
    tp.challengeBestPct = Math.max(tp.challengeBestPct || 0, pct);
    if (pct >= 80) {
      const alreadyPassed = Boolean(tp.challengePassed);
      tp.challengePassed = true;
      coins = 35;
      gems = alreadyPassed ? 1 : 2;
      xp = 40;
      title = "🏆 Défi du thème réussi !";
      stars = "⭐⭐⭐";
      sfx.win();
      launchConfetti();
    } else {
      coins = 10;
      gems = 0;
      xp = 15;
      title = "Encore un petit essai !";
      sfx.ok();
    }
  } else {
    if (!vocabIsGlobalReview && vpSession.themeId) {
      const tp = _vocabEnsureThemeProgress(vpSession.themeId);
      tp.quizBestPct = Math.max(tp.quizBestPct || 0, pct);
    }
    coins = Math.max(5, score * 2);
    gems = pct === 100 ? 1 : 0;
    xp = Math.max(10, score * 3);
    title = pct === 100 ? "Sans faute !" : (pct >= 80 ? "Super score !" : "Continue comme ça !");
    if (pct >= 80) {
      sfx.win();
      launchConfetti();
    } else {
      sfx.ok();
    }
  }

  awardCoinsGems(coins, gems);
  addXp(xp);
  if (score > 0) addQuestProgress(score);
  addWeeklySessionProgress(1);
  recordDailyActivity();
  saveState();

  const xpLabel = `+${coins} 🪙${gems > 0 ? ` · +${gems} 💎` : ""} · +${xp} XP`;
  _vpShowResults({
    stars,
    title,
    summary: `Score 1er passage : ${score} / ${total} (${pct} %)`,
    xpLabel,
    catchupText,
    recap,
    retryItems: [],
    retryLabel: ""
  });
}

/* ==========================================================================
   3. RELIER LES MOTS (MATCH)
   ========================================================================== */

function _vpStartMatch() {
  const pool = shuffleArr(vpSession.pool).slice(0, Math.min(vpSession.pool.length, 15));
  vpMatchState = {
    remainingPool: pool,
    totalItems: pool.length,
    matchedCount: 0,
    roundItems: [],
    roundMatched: {},
    missedIds: {},
    recap: [],
    selectedLeftId: null,
    selectedRightId: null,
    rightOrder: [],
    busy: false
  };
  _vpShowPane("match");
  _vpNextMatchRound();
}

function _vpNextMatchRound() {
  if (!vpMatchState.remainingPool.length) {
    _vpFinishMatch();
    return;
  }
  const chunk = vpMatchState.remainingPool.splice(0, 5);
  vpMatchState.roundItems = chunk;
  vpMatchState.roundMatched = {};
  vpMatchState.selectedLeftId = null;
  vpMatchState.selectedRightId = null;
  vpMatchState.rightOrder = shuffleArr(chunk);
  vpMatchState.busy = false;
  _vpRenderMatchRound();
}

function _vpRenderMatchRound() {
  const pane = document.getElementById("vp-match-pane");
  if (!pane) return;
  const total = vpMatchState.totalItems;
  const done = vpMatchState.matchedCount;
  _vpSetHeader(`Paires : ${done} / ${total}`, total > 0 ? Math.round((done / total) * 100) : 0, null);

  const leftTiles = vpMatchState.roundItems.map((it) => {
    const matched = Boolean(vpMatchState.roundMatched[it.id]);
    const selected = vpMatchState.selectedLeftId === it.id;
    return `<button type="button" class="vocab-match-tile is-term ${matched ? "is-matched" : ""} ${selected ? "is-selected" : ""}" data-mleft="${escHtml(it.id)}" ${matched ? "disabled" : ""}>${escHtml(it.emoji || "📘")} ${escHtml(it.term)}</button>`;
  }).join("");

  const rightTiles = vpMatchState.rightOrder.map((it) => {
    const matched = Boolean(vpMatchState.roundMatched[it.id]);
    const selected = vpMatchState.selectedRightId === it.id;
    const src = it.kind === "imagier" ? _vocabImgSrc(it) : "";
    const inner = src
      ? `<img class="vocab-match-thumb" src="${src}" alt="Image à relier"><span>${escHtml(_vocabTruncateDef(it.definition, 55))}</span>`
      : `<span>${escHtml(_vocabTruncateDef(it.definition, 76))}</span>`;
    return `<button type="button" class="vocab-match-tile is-def ${matched ? "is-matched" : ""} ${selected ? "is-selected" : ""}" data-mright="${escHtml(it.id)}" ${matched ? "disabled" : ""}>${inner}</button>`;
  }).join("");

  pane.innerHTML = `
    <div class="subtle-note" style="text-align:center;">Clique un mot à gauche, puis sa définition ou son image à droite !</div>
    <div class="vocab-match-grid">
      <div class="vocab-match-col">
        <div class="vocab-match-col-title">Mots</div>
        ${leftTiles}
      </div>
      <div class="vocab-match-col">
        <div class="vocab-match-col-title">Déf. / Images</div>
        ${rightTiles}
      </div>
    </div>
  `;

  pane.querySelectorAll("[data-mleft]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (vpMatchState.busy) return;
      const id = btn.dataset.mleft;
      if (vpMatchState.roundMatched[id]) return;
      sfx.tap();
      const it = getVocabItemById(id);
      if (it) _vocabSpeak(it, false);
      vpMatchState.selectedLeftId = vpMatchState.selectedLeftId === id ? null : id;
      _vpCheckMatchSelection();
    });
  });

  pane.querySelectorAll("[data-mright]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (vpMatchState.busy) return;
      const id = btn.dataset.mright;
      if (vpMatchState.roundMatched[id]) return;
      sfx.tap();
      vpMatchState.selectedRightId = vpMatchState.selectedRightId === id ? null : id;
      _vpCheckMatchSelection();
    });
  });
}

function _vpCheckMatchSelection() {
  const lid = vpMatchState.selectedLeftId;
  const rid = vpMatchState.selectedRightId;
  const pane = document.getElementById("vp-match-pane");
  if (!pane) return;

  pane.querySelectorAll("[data-mleft]").forEach((b) => b.classList.toggle("is-selected", b.dataset.mleft === lid));
  pane.querySelectorAll("[data-mright]").forEach((b) => b.classList.toggle("is-selected", b.dataset.mright === rid));

  if (!lid || !rid) return;

  if (lid === rid) {
    sfx.ok();
    vpMatchState.roundMatched[lid] = true;
    vpMatchState.matchedCount++;
    const it = getVocabItemById(lid);
    if (it) {
      const hadMistake = Boolean(vpMatchState.missedIds[lid]);
      if (!hadMistake) _vocabMarkMastered(lid);
      else _vocabMarkSeen(lid);
      vpMatchState.recap.push({ item: it, ok: !hadMistake, note: hadMistake ? "Relié (après erreur)" : "Relié du 1er coup" });
    }
    vpMatchState.selectedLeftId = null;
    vpMatchState.selectedRightId = null;
    saveState();

    const allDone = vpMatchState.roundItems.every((x) => vpMatchState.roundMatched[x.id]);
    _vpRenderMatchRound();
    if (allDone) {
      vpMatchState.busy = true;
      _vpClearMatchTimer();
      vpMatchTimer = setTimeout(() => {
        vpMatchTimer = null;
        if (currentScreen !== "screen-vocab-play" || vpSession.mode !== "match") return;
        _vpNextMatchRound();
      }, 520);
    }
  } else {
    sfx.ko();
    vpMatchState.busy = true;
    vpMatchState.missedIds[lid] = true;
    vpMatchState.missedIds[rid] = true;
    _vocabMarkReview(lid);
    _vocabMarkReview(rid);
    saveState();

    const lEl = Array.from(pane.querySelectorAll("[data-mleft]")).find((b) => b.dataset.mleft === lid);
    const rEl = Array.from(pane.querySelectorAll("[data-mright]")).find((b) => b.dataset.mright === rid);
    if (lEl) lEl.classList.add("is-wrong");
    if (rEl) rEl.classList.add("is-wrong");
    _vpClearMatchTimer();
    vpMatchTimer = setTimeout(() => {
      vpMatchTimer = null;
      if (currentScreen !== "screen-vocab-play" || vpSession.mode !== "match") return;
      vpMatchState.selectedLeftId = null;
      vpMatchState.selectedRightId = null;
      vpMatchState.busy = false;
      _vpRenderMatchRound();
    }, 520);
  }
}

function _vpFinishMatch() {
  const total = vpMatchState.totalItems;
  const cleanCount = vpMatchState.recap.filter((r) => r.ok).length;
  const missed = vpMatchState.recap.filter((r) => !r.ok).map((r) => r.item);
  vpLastWrongItems = missed.slice();

  let coins = 15;
  let xp = 20;
  if (!vocabIsGlobalReview && vpSession.themeId) {
    const tp = _vocabEnsureThemeProgress(vpSession.themeId);
    tp.matchDone = true;
  }
  awardCoinsGems(coins, 0);
  addXp(xp);
  if (cleanCount > 0) addQuestProgress(Math.min(cleanCount, 8));
  addWeeklySessionProgress(1);
  recordDailyActivity();
  saveState();
  sfx.win();
  launchConfetti();

  const pct = total > 0 ? Math.round((cleanCount / total) * 100) : 100;
  _vpShowResults({
    stars: missed.length === 0 ? "⭐⭐⭐" : (pct >= 70 ? "⭐⭐" : "⭐"),
    title: missed.length === 0 ? "Toutes les paires reliées !" : "Série terminée !",
    summary: `${cleanCount} / ${total} paire(s) réussies du 1er coup (${pct} %)`,
    xpLabel: `+${coins} 🪙 · +${xp} XP`,
    catchupText: "",
    recap: vpMatchState.recap,
    retryItems: missed,
    retryLabel: `🔁 Revoir mes ${missed.length} erreur(s)`
  });
}

/* ==========================================================================
   RÉSULTATS
   ========================================================================== */

function _vpShowResults(opts) {
  _vpShowPane("results");
  _vpSetHeader("Terminé !", 100, null);
  const starsEl = document.getElementById("vp-res-stars");
  const titleEl = document.getElementById("vp-res-title");
  const sumEl = document.getElementById("vp-res-summary");
  const badgeEl = document.getElementById("vp-catchup-badge");
  const xpEl = document.getElementById("vp-res-xp");
  const recapEl = document.getElementById("vp-res-recap");
  const retryErrBtn = document.getElementById("vp-res-retry-errors");

  if (starsEl) starsEl.textContent = opts.stars || "⭐⭐⭐";
  if (titleEl) titleEl.textContent = opts.title || "Bravo !";
  if (sumEl) sumEl.textContent = opts.summary || "";
  if (xpEl) xpEl.textContent = opts.xpLabel || "+0 🪙";
  if (badgeEl) {
    if (opts.catchupText) {
      badgeEl.textContent = opts.catchupText;
      badgeEl.classList.remove("hidden");
    } else {
      badgeEl.textContent = "";
      badgeEl.classList.add("hidden");
    }
  }
  if (recapEl) {
    recapEl.innerHTML = "";
    (opts.recap || []).forEach((r) => {
      if (!r || !r.item) return;
      const row = document.createElement("div");
      row.className = `recap-row ${r.ok ? "ok" : "ko"}`;
      row.innerHTML = `
        <div style="min-width:0; flex:1;">
          <strong>${r.ok ? "✅" : "🔁"} ${escHtml(r.item.term)}</strong>
          <div class="subtle-note">${escHtml(_vocabTruncateDef(r.item.definition, 90))}</div>
        </div>
        <button type="button" class="btn btn-soft vocab-speak-btn js-vr-speak" aria-label="Écouter ${escHtml(r.item.term)}">🔊</button>
      `;
      const spk = row.querySelector(".js-vr-speak");
      if (spk) spk.addEventListener("click", () => _vocabSpeak(r.item, true));
      recapEl.appendChild(row);
    });
  }
  vpLastWrongItems = Array.isArray(opts.retryItems) ? opts.retryItems.slice() : [];
  if (retryErrBtn) {
    if (vpLastWrongItems.length > 0) {
      retryErrBtn.textContent = opts.retryLabel || `🔁 Revoir (${vpLastWrongItems.length})`;
      retryErrBtn.classList.remove("hidden");
    } else {
      retryErrBtn.classList.add("hidden");
    }
  }
}

/* ==========================================================================
   CRÉATEUR / SUPPRESSION DE THÈME PERSONNALISÉ
   ========================================================================== */

function _vocabOpenCustomModal() {
  const titleEl = document.getElementById("vc-theme-title");
  const emojiEl = document.getElementById("vc-theme-emoji");
  const textEl = document.getElementById("vc-items-text");
  const msgEl = document.getElementById("vc-msg");
  if (titleEl) titleEl.value = "";
  if (emojiEl) emojiEl.value = "📝";
  if (textEl) textEl.value = "";
  if (msgEl) {
    msgEl.textContent = "";
    msgEl.classList.add("hidden");
  }
  openModal("modal-vocab-custom");
}

function _vocabSaveCustomTheme() {
  _vocabEnsureStateContainers();
  const titleEl = document.getElementById("vc-theme-title");
  const emojiEl = document.getElementById("vc-theme-emoji");
  const textEl = document.getElementById("vc-items-text");
  const msgEl = document.getElementById("vc-msg");

  const showErr = (txt) => {
    if (msgEl) {
      msgEl.textContent = txt;
      msgEl.classList.remove("hidden");
    }
  };

  const title = normalizeSpaces(titleEl ? titleEl.value : "");
  const emoji = normalizeSpaces(emojiEl ? emojiEl.value : "") || "📝";
  const rawLines = String(textEl ? textEl.value : "").split(/\r?\n/);

  if (!title) {
    showErr("Écris un titre pour ta fiche de vocabulaire.");
    return;
  }

  const stamp = Date.now().toString(36);
  const items = [];
  rawLines.forEach((rawLine, idx) => {
    const cleaned = rawLine.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, "").trim();
    if (!cleaned) return;
    const parts = cleaned.split("|").map((p) => p.trim()).filter(Boolean);
    if (!parts.length) return;
    const head = parts[0];
    let sepIdx = head.indexOf(":");
    if (sepIdx === -1) sepIdx = head.indexOf("=");
    if (sepIdx <= 0) return;
    const term = normalizeSpaces(head.slice(0, sepIdx));
    const definition = normalizeSpaces(head.slice(sepIdx + 1));
    if (!term || !definition) return;

    const synonyms = [];
    const antonyms = [];
    for (let i = 1; i < parts.length; i++) {
      const seg = parts[i];
      if (/^syn\s*:/i.test(seg)) {
        seg.replace(/^syn\s*:/i, "").split(",").forEach((s) => {
          const v = normalizeSpaces(s);
          if (v) synonyms.push(v);
        });
      } else if (/^ant\s*:/i.test(seg) || /^contr\s*:/i.test(seg)) {
        seg.replace(/^(?:ant|contr)\s*:/i, "").split(",").forEach((a) => {
          const v = normalizeSpaces(a);
          if (v) antonyms.push(v);
        });
      }
    }

    const bareWord = term.replace(/^(un |une |des |le |la |les |l')/i, "").trim() || term;
    items.push({
      id: `vc-${stamp}-${idx}`,
      kind: "lexique",
      hasImage: false,
      term,
      word: bareWord,
      cat: "nom",
      emoji,
      definition,
      examples: [],
      exampleSentence: "",
      synonyms,
      antonyms,
      distractors: []
    });
  });

  if (items.length < 2) {
    showErr("Ajoute au moins 2 lignes au format « mot : définition » (une ligne par mot).");
    return;
  }

  const theme = {
    id: `custom-vocab-${stamp}`,
    num: null,
    title,
    subtitle: `Fiche personnalisée (${items.length} mots)`,
    emoji,
    color: "#0284C7",
    custom: true,
    items
  };
  state.customVocabThemes.push(theme);
  saveState();
  closeModal("modal-vocab-custom");
  sfx.win();
  vocabActiveFilter = "all";
  openVocabScreen(theme.id);
}

function _vocabDeleteCustomTheme(themeId) {
  _vocabEnsureStateContainers();
  const th = getVocabThemeById(themeId);
  if (!th || !th.custom) return;
  if (!confirm(`Supprimer définitivement la fiche « ${th.title} » ?`)) return;
  const ids = (th.items || []).map((it) => it.id);
  ids.forEach((id) => {
    delete state.vocabMastered[id];
    delete state.vocabSeen[id];
    delete state.vocabReviewQueue[id];
  });
  delete state.vocabThemeProgress[themeId];
  state.customVocabThemes = state.customVocabThemes.filter((t) => t.id !== themeId);
  saveState();
  if (activeVocabThemeId === themeId) {
    openVocabScreen(null);
  } else {
    renderVocabHome();
  }
}

/* ==========================================================================
   INITIALISATION
   ========================================================================== */

function initVocabModule() {
  if (vocabModuleInitialized) return;
  vocabModuleInitialized = true;
  _vocabEnsureStateContainers();

  const newBtn = document.getElementById("vocab-btn-new-theme");
  if (newBtn) {
    newBtn.addEventListener("click", () => {
      sfx.tap();
      _vocabOpenCustomModal();
    });
  }
  const backBtn = document.getElementById("vocab-theme-back");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      sfx.tap();
      openVocabScreen(null);
    });
  }
  const saveBtn = document.getElementById("vc-save-btn");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      sfx.tap();
      _vocabSaveCustomTheme();
    });
  }
  const cancelBtn = document.getElementById("vc-cancel-btn");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      sfx.tap();
      closeModal("modal-vocab-custom");
    });
  }
  const retryErrBtn = document.getElementById("vp-res-retry-errors");
  if (retryErrBtn) {
    retryErrBtn.addEventListener("click", () => {
      sfx.tap();
      if (vpLastWrongItems.length > 0) {
        _vocabStartActivityWithItems(vpSession.themeId, vpLastWrongItems.slice(), vpLastMode === "match" ? "match" : "flashcards", true);
      }
    });
  }
  const replayBtn = document.getElementById("vp-res-replay");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      sfx.tap();
      if (vocabIsGlobalReview) {
        _vocabStartGlobalReview(vpLastMode === "challenge" ? "quiz" : vpLastMode);
      } else if (vpSession.themeId) {
        startVocabActivity(vpSession.themeId, vpLastMode);
      }
    });
  }
  const backThemeBtn = document.getElementById("vp-res-back-theme");
  if (backThemeBtn) {
    backThemeBtn.addEventListener("click", () => {
      sfx.tap();
      if (vocabIsGlobalReview || !vpSession.themeId) {
        openVocabScreen(null);
      } else {
        openVocabScreen(vpSession.themeId);
      }
    });
  }
}
