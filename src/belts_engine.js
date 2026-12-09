/* =========================================================================
   CHARIVARI BELTS QUEST ENGINE (HOMOPHONES, CONJUGAISON, GRAMMAIRE)
   3-Stage Progression:
   1) 3 complete Training Cards with 0 mistakes (10/10 each -> perfectCards >= 3)
   2) Practice Challenge (10 mixed exercises, >= 80% -> practicePassed)
   3) Official Charivari Belt Exam (8/10 or 10/12 -> Master's Chest + 3D Trophy)
   ========================================================================= */
let activeDiscipline = "homophones";
let activeBeltObj = null;
let activeBeltMode = "train"; // "train" | "practice" | "pass"
let activeModalStep = "lesson"; // "lesson" | "train" | "practice" | "pass"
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
let bpCardNum = 1;
let bpTrainRetryShift = 0;

const BELT_THEME_COLORS = {
  "blanche": { bg: "#FFFFFF", border: "#CBD5E1", ink: "#1E293B", sub: "#475569", accent: "#1CB0F6" },
  "jaune": { bg: "#FFC800", border: "#D9A400", ink: "#3B2700", sub: "#593B00", accent: "#E5A900" },
  "orange": { bg: "#FF9600", border: "#CC7700", ink: "#FFFFFF", sub: "#FFF7ED", accent: "#FF9600" },
  "rose": { bg: "#EC4899", border: "#BE185D", ink: "#FFFFFF", sub: "#FCE7F3", accent: "#EC4899" },
  "vert-clair": { bg: "#58CC02", border: "#46A302", ink: "#FFFFFF", sub: "#F0FDF4", accent: "#58CC02" },
  "vert-fonce": { bg: "#0D9488", border: "#0F766E", ink: "#FFFFFF", sub: "#CCFBF1", accent: "#0D9488" },
  "bleu-clair": { bg: "#1CB0F6", border: "#1899D6", ink: "#FFFFFF", sub: "#F0F9FF", accent: "#1CB0F6" },
  "bleu-fonce": { bg: "#2563EB", border: "#1D4ED8", ink: "#FFFFFF", sub: "#DBEAFE", accent: "#2563EB" },
  "violette": { bg: "#8B5CF6", border: "#6D28D9", ink: "#FFFFFF", sub: "#F5F3FF", accent: "#8B5CF6" },
  "marron": { bg: "#92400E", border: "#78350F", ink: "#FFFFFF", sub: "#FEF3C7", accent: "#B45309" },
  "noire": { bg: "#1E293B", border: "#0F172A", ink: "#FFFFFF", sub: "#CBD5E1", accent: "#475569" }
};

const BELT_OBJECTIVES = {
  "homo-blanche": "Choisir sans hésiter entre et (et puis) et est (verbe être).",
  "homo-jaune": "Distinguer son (déterminant) de sont (verbe être au pluriel).",
  "homo-orange": "Différencier a (verbe avoir) de à (mot invariable).",
  "homo-rose": "Distinguer on, on n' (négation) et ont (verbe avoir).",
  "homo-vert-clair": "Choisir entre mes / mais / met et ou / où dans la phrase.",
  "homo-vert-fonce": "Maîtriser ces / ses, ce / se et c'est / s'est.",
  "homo-bleu-clair": "Savoir quand écrire -é (vendu), -er (vendre) ou -ait (imparfait).",
  "homo-bleu-fonce": "Distinguer la / là / l'a et dont / donc / d'on selon le sens.",
  "homo-violette": "Choisir correctement entre si / s'y et sans / s'en.",
  "homo-marron": "Différencier peu / peut / peux et quel / qu'elle en contexte.",
  "homo-noire": "Accorder leur / leurs et tout / tous sans tomber dans les pièges.",
  "conj-blanche": "Conjuguer les verbes en -er, être et avoir au présent.",
  "conj-jaune": "Maîtriser l'imparfait régulier (-ais, -ait, -ions, -iez, -aient).",
  "conj-orange": "Conjuguer au futur les verbes réguliers et les verbes clés.",
  "conj-rose": "Distinguer les terminaisons du présent en -er, -ir et -re.",
  "conj-vert-clair": "Former le passé composé avec avoir et l'impératif.",
  "conj-vert-fonce": "Éviter les pièges (-ger, -cer, -ier) à l'imparfait et au futur.",
  "conj-bleu-clair": "Reconnaître et écrire les verbes du récit au passé simple.",
  "conj-bleu-fonce": "Conjuguer les verbes irréguliers courants au présent.",
  "conj-violette": "Exprimer la condition ou le souhait avec le conditionnel présent.",
  "conj-marron": "Maîtriser deux temps composés : futur antérieur et plus-que-parfait.",
  "conj-noire": "Accorder sans erreur le participe passé avec être et avoir.",
  "gram-blanche": "Repérer le verbe conjugué et trouver son infinitif.",
  "gram-jaune": "Identifier le sujet et le remplacer par un pronom personnel.",
  "gram-orange": "Distinguer noms propres / communs et choisir le bon déterminant.",
  "gram-rose": "Repérer l'adjectif qualificatif et l'accorder avec le nom.",
  "gram-vert-clair": "Identifier les compléments circonstanciels (lieu, temps, manière).",
  "gram-vert-fonce": "Différencier le COD du COI selon la question posée après le verbe.",
  "gram-bleu-clair": "Repérer le complément du nom qui précise un nom.",
  "gram-bleu-fonce": "Reconnaître l'attribut du sujet après un verbe d'état.",
  "gram-violette": "Identifier les adverbes invariables qui précisent le sens.",
  "gram-marron": "Retrouver le COD ou le COI même remplacé par un pronom.",
  "gram-noire": "Distinguer prépositions et conjonctions de coordination invariables."
};

function getBeltObjectiveText(beltObj) {
  if (!beltObj) return "";
  return BELT_OBJECTIVES[beltObj.id] || beltObj.shortTitle || beltObj.label || "";
}

function getBeltThemeColors(beltSlug) {
  return BELT_THEME_COLORS[beltSlug] || BELT_THEME_COLORS.blanche;
}

function splitRuleIntoBullets(ruleText) {
  const raw = String(ruleText || "").trim();
  if (!raw) return [];
  let parts = [];
  if (raw.includes("•")) {
    parts = raw.split("•").map((s) => s.trim()).filter(Boolean);
  } else {
    parts = raw.replace(/([.!?])\s+/g, "$1\n").split(/\n|;\s*/).map((s) => s.trim()).filter((s) => s.length > 4);
  }
  if (!parts.length) return [raw];
  if (parts.length > 3) {
    parts = [parts[0], parts[1], parts.slice(2).join(" ")];
  }
  return parts;
}

function isBeltUnitUnlocked(disc, idx) {
  if (idx <= 0) return true;
  const pack = getDisciplinePack(disc);
  const belts = pack?.belts || [];
  const b = belts[idx];
  if (!b) return false;
  const bp = ensureBeltProgress(b.id);
  if (bp.passed || bp.manualUnlocked || bp.lessonDone || bp.trained || (bp.perfectCards || 0) > 0 || bp.practiced) {
    return true;
  }
  const prev = belts[idx - 1];
  return Boolean(prev && state?.beltsProgress?.[prev.id]?.passed);
}

function getBeltNextStep(beltId) {
  const bp = ensureBeltProgress(beltId);
  const perf = Math.min(3, bp.perfectCards || (bp.trainedPassed ? 3 : 0));
  if (bp.passed) return "pass";
  if (!bp.lessonDone && perf === 0 && !bp.trained && !bp.practiced) return "lesson";
  if (perf < 3 && !bp.trainedPassed) return "train";
  if (!bp.practicePassed) return "practice";
  return "pass";
}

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

function ensureBeltProgress(beltId) {
  if (typeof state === "undefined" || !state) {
    return {
      lessonDone: false,
      manualUnlocked: false,
      perfectCards: 0,
      completedCardNums: [],
      seenKeys: [],
      missedKeys: [],
      trained: false,
      trainedPassed: false,
      trainBestPct: 0,
      practiced: false,
      practicePassed: false,
      practiceBestPct: 0,
      passed: false,
      bestPct: 0
    };
  }
  if (!state.beltsProgress || typeof state.beltsProgress !== "object") {
    state.beltsProgress = {};
  }
  const raw = beltId ? state.beltsProgress[beltId] : null;
  const bp = (raw && typeof raw === "object") ? raw : {};
  if (!Array.isArray(bp.completedCardNums)) bp.completedCardNums = [];
  bp.seenKeys = Array.isArray(bp.seenKeys) ? Array.from(new Set(bp.seenKeys.map(String))) : [];
  bp.missedKeys = Array.isArray(bp.missedKeys) ? Array.from(new Set(bp.missedKeys.map(String))) : [];
  bp.perfectCards = Math.max(0, Number(bp.perfectCards || 0) || 0);
  bp.trained = Boolean(bp.trained);
  bp.trainedPassed = Boolean(bp.trainedPassed);
  bp.trainBestPct = Math.max(0, Number(bp.trainBestPct || 0) || 0);
  bp.practiced = Boolean(bp.practiced);
  bp.practicePassed = Boolean(bp.practicePassed);
  bp.practiceBestPct = Math.max(0, Number(bp.practiceBestPct || 0) || 0);
  bp.passed = Boolean(bp.passed);
  bp.bestPct = Math.max(0, Number(bp.bestPct || 0) || 0);
  bp.lessonDone = Boolean(bp.lessonDone || bp.passed || bp.trained || bp.perfectCards > 0 || bp.practiced);
  bp.manualUnlocked = Boolean(bp.manualUnlocked);

  if (bp.passed) {
    bp.lessonDone = true;
    bp.trained = true;
    bp.trainedPassed = true;
    bp.practiced = true;
    bp.practicePassed = true;
    if (bp.perfectCards < 3) bp.perfectCards = 3;
  }
  if (beltId) state.beltsProgress[beltId] = bp;
  return bp;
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

function _beltNormKeyPart(val) {
  return String(val || "").replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
}

function getBeltExerciseKey(disc, beltId, ex) {
  if (!ex) return "";
  const bid = String(beltId || ex._beltId || "");
  if (disc === "homophones") {
    return `${bid}|h|${_beltNormKeyPart(ex.before)}|${_beltNormKeyPart(ex.answer)}|${_beltNormKeyPart(ex.after)}`;
  }
  if (disc === "conjugaison") {
    return `${bid}|c|${_beltNormKeyPart(ex.infinitive)}|${_beltNormKeyPart(ex.tense)}|${_beltNormKeyPart(ex.before)}|${_beltNormKeyPart(ex.answer)}|${_beltNormKeyPart(ex.after)}`;
  }
  if (ex.kind === "pick") {
    const toks = Array.isArray(ex.tokens) ? ex.tokens.map(_beltNormKeyPart).join(" ") : "";
    const idx = Array.isArray(ex.answerIndices) ? ex.answerIndices.join(",") : "";
    return `${bid}|gp|${toks}|${idx}`;
  }
  return `${bid}|gc|${_beltNormKeyPart(ex.sentenceBefore)}|${_beltNormKeyPart(ex.highlight)}|${_beltNormKeyPart(ex.answer)}`;
}

function _prioritizeBeltPool(pool) {
  const charivari = shuffleArr((pool || []).filter((e) => getExerciseSourceType(e) === "charivari"));
  const generated = shuffleArr((pool || []).filter((e) => getExerciseSourceType(e) !== "charivari"));
  return charivari.concat(generated);
}

function pickPrioritizedCharivari(pool, count) {
  return _prioritizeBeltPool(pool).slice(0, count);
}

function pickSmartExamQuestions(disc, beltObj, targetCount, isCurrentBelt, maxReplay = 4) {
  if (!beltObj || targetCount <= 0) return [];
  const bid = beltObj.id;
  const bp = ensureBeltProgress(bid);
  const seenSet = new Set(bp.seenKeys || []);
  const missedSet = new Set(bp.missedKeys || []);

  const trainPool = Array.isArray(beltObj.exercises) ? beltObj.exercises : [];
  const examPool = Array.isArray(beltObj.examExercises) ? beltObj.examExercises : [];

  const tag = (ex, extra = null) => Object.assign({}, ex, {
    _isCurrentBelt: isCurrentBelt,
    _beltId: bid,
    _exKey: getBeltExerciseKey(disc, bid, ex)
  }, extra || {});

  const taggedExam = examPool.map((e) => tag(e));
  const taggedTrain = trainPool.map((e) => tag(e));
  const allByKey = new Map();
  taggedExam.concat(taggedTrain).forEach((item) => {
    if (item._exKey && !allByKey.has(item._exKey)) {
      allByKey.set(item._exKey, item);
    }
  });

  const picked = [];
  const pickedKeys = new Set();

  // 1. Re-inject missed exercises (errors from training / practice / previous exam attempts)
  const missedCandidates = [];
  missedSet.forEach((mk) => {
    if (allByKey.has(mk)) missedCandidates.push(allByKey.get(mk));
  });
  const replayLimit = Math.min(targetCount, maxReplay, missedCandidates.length);
  shuffleArr(missedCandidates).slice(0, replayLimit).forEach((item) => {
    if (!pickedKeys.has(item._exKey)) {
      pickedKeys.add(item._exKey);
      picked.push(Object.assign({}, item, { _isErrorReplay: true }));
    }
  });

  // 2. Fresh unseen exercises from dedicated examExercises pool first
  _prioritizeBeltPool(taggedExam).forEach((item) => {
    if (picked.length >= targetCount) return;
    if (!pickedKeys.has(item._exKey) && !seenSet.has(item._exKey)) {
      pickedKeys.add(item._exKey);
      picked.push(item);
    }
  });

  // 3. Remaining unseen exercises from trainPool
  _prioritizeBeltPool(taggedTrain).forEach((item) => {
    if (picked.length >= targetCount) return;
    if (!pickedKeys.has(item._exKey) && !seenSet.has(item._exKey)) {
      pickedKeys.add(item._exKey);
      picked.push(item);
    }
  });

  // 4. Fallback after many attempts: examPool first, then trainPool
  _prioritizeBeltPool(taggedExam).concat(_prioritizeBeltPool(taggedTrain)).forEach((item) => {
    if (picked.length >= targetCount) return;
    if (!pickedKeys.has(item._exKey)) {
      pickedKeys.add(item._exKey);
      picked.push(item);
    }
  });

  return picked.slice(0, targetCount);
}

function pickSmartEarlierExamQuestions(disc, earlierBelts, targetCount) {
  if (!Array.isArray(earlierBelts) || !earlierBelts.length || targetCount <= 0) return [];
  const missedPool = [];
  const unseenExamPool = [];
  const unseenTrainPool = [];
  const fallbackPool = [];

  earlierBelts.forEach((b) => {
    const bp = ensureBeltProgress(b.id);
    const seenSet = new Set(bp.seenKeys || []);
    const missedSet = new Set(bp.missedKeys || []);
    const tag = (ex) => Object.assign({}, ex, {
      _isCurrentBelt: false,
      _beltId: b.id,
      _exKey: getBeltExerciseKey(disc, b.id, ex)
    });
    const examItems = (b.examExercises || []).map(tag);
    const trainItems = (b.exercises || []).map(tag);

    examItems.concat(trainItems).forEach((it) => {
      if (missedSet.has(it._exKey)) {
        missedPool.push(Object.assign({}, it, { _isErrorReplay: true }));
      }
    });
    examItems.forEach((it) => {
      if (!seenSet.has(it._exKey)) unseenExamPool.push(it);
      else fallbackPool.push(it);
    });
    trainItems.forEach((it) => {
      if (!seenSet.has(it._exKey)) unseenTrainPool.push(it);
      else fallbackPool.push(it);
    });
  });

  const picked = [];
  const pickedKeys = new Set();
  const takeFrom = (arr, limit = targetCount) => {
    arr.forEach((it) => {
      if (picked.length >= limit || picked.length >= targetCount) return;
      if (!pickedKeys.has(it._exKey)) {
        pickedKeys.add(it._exKey);
        picked.push(it);
      }
    });
  };

  takeFrom(shuffleArr(missedPool), Math.min(2, targetCount));
  takeFrom(_prioritizeBeltPool(unseenExamPool));
  takeFrom(_prioritizeBeltPool(unseenTrainPool));
  takeFrom(_prioritizeBeltPool(fallbackPool));
  return picked.slice(0, targetCount);
}

function pickBeltTrainCardSlice(exercises, cardNum, retryShift = 0, disc = null, beltId = null) {
  const pool = Array.isArray(exercises) ? exercises : [];
  const total = pool.length;
  if (!total) return [];
  const count = Math.min(10, total);
  const sliceSize = 10;
  const numSlices = Math.max(1, Math.ceil(total / sliceSize));
  const safeCard = Math.max(1, Number(cardNum) || 1);
  const safeShift = Math.max(0, Number(retryShift) || 0);
  const sliceIndex = (safeCard - 1 + safeShift) % numSlices;
  const start = (sliceIndex * sliceSize) % total;

  const rotatedIndices = [];
  for (let offset = 0; offset < total; offset++) {
    rotatedIndices.push((start + offset) % total);
  }

  const picked = [];
  const usedIdx = new Set();
  const usedKeys = new Set();

  const useSmart = Boolean(disc && beltId);
  const bp = useSmart ? ensureBeltProgress(beltId) : null;
  const seenSet = useSmart ? new Set(bp.seenKeys || []) : null;
  const missedSet = useSmart ? new Set(bp.missedKeys || []) : null;

  const keyFor = (idx) => (useSmart ? getBeltExerciseKey(disc, beltId, pool[idx]) : "");
  const tryPush = (idx, markReplay = false) => {
    if (picked.length >= count || usedIdx.has(idx)) return false;
    const k = keyFor(idx);
    if (k && usedKeys.has(k)) return false;
    usedIdx.add(idx);
    if (k) usedKeys.add(k);
    picked.push(markReplay ? Object.assign({}, pool[idx], { _isErrorReplay: true }) : pool[idx]);
    return true;
  };

  if (useSmart) {
    if (missedSet.size > 0) {
      const missedIndices = rotatedIndices.filter((idx) => {
        const k = keyFor(idx);
        return Boolean(k && missedSet.has(k));
      });
      const maxMissed = Math.min(2, count);
      const shuffledMissed = shuffleArr(missedIndices);
      for (let i = 0; i < shuffledMissed.length && picked.length < maxMissed; i++) {
        tryPush(shuffledMissed[i], true);
      }
    }

    for (let i = 0; i < rotatedIndices.length && picked.length < count; i++) {
      const idx = rotatedIndices[i];
      const k = keyFor(idx);
      if (!k || !seenSet.has(k)) {
        tryPush(idx, false);
      }
    }
  }

  for (let i = 0; i < rotatedIndices.length && picked.length < count; i++) {
    tryPush(rotatedIndices[i], false);
  }

  return shuffleArr(picked);
}

function buildCardsRingSvg(perfectCount, isBeltEarned, accentColor) {
  const perf = Math.max(0, Math.min(3, perfectCount));
  const r = 34;
  const cx = 40;
  const cy = 40;
  const C = 2 * Math.PI * r; // ~213.63
  const segLen = 58;
  const gapLen = C - segLen;
  const activeStroke = isBeltEarned ? "#F59E0B" : (accentColor || "#22C55E");
  const arcs = [0, 1, 2].map((i) => {
    const lit = isBeltEarned || perf > i;
    const rot = -84 + i * 120;
    const stroke = lit ? activeStroke : "rgba(15, 23, 42, 0.14)";
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="${segLen.toFixed(1)} ${gapLen.toFixed(1)}" transform="rotate(${rot} ${cx} ${cy})" />`;
  }).join("");
  return `<svg class="duo-cards-ring" viewBox="0 0 80 80" aria-hidden="true">${arcs}</svg>`;
}

function openBeltMap(disc) {
  const validDiscs = ["homophones", "conjugaison", "grammaire"];
  const cleanDisc = validDiscs.includes(disc) ? disc : "grammaire";
  activeDiscipline = cleanDisc;
  disc = cleanDisc;
  const pack = getDisciplinePack(disc);
  if (!pack) return;
  const DISC_THEME = {
    homophones: { color: "#FF9600", dark: "#CC7700", soft: "#FFF5E5" },
    conjugaison: { color: "#8B5CF6", dark: "#6D28D9", soft: "#F3E8FF" },
    grammaire: { color: "#58CC02", dark: "#46A302", soft: "#ECFAE1" }
  };
  const dTheme = DISC_THEME[disc] || DISC_THEME.grammaire;
  const beltScreenEl = document.getElementById("screen-belt-map");
  if (beltScreenEl) {
    beltScreenEl.dataset.disc = disc;
    beltScreenEl.style.setProperty("--disc-color", dTheme.color);
    beltScreenEl.style.setProperty("--disc-dark", dTheme.dark);
    beltScreenEl.style.setProperty("--disc-soft", dTheme.soft);
  }
  document.querySelectorAll("#bm-disc-tabs [data-bm-disc]").forEach((btn) => {
    const isAct = btn.dataset.bmDisc === disc;
    btn.classList.toggle("active", isAct);
    btn.setAttribute("aria-selected", isAct ? "true" : "false");
  });

  const earnedCount = countEarnedBelts(disc);
  const total = pack.belts.length;

  const bmBadgeEl = document.getElementById("bm-badge");
  bmBadgeEl.textContent = disc === "homophones" ? "🎯" : disc === "conjugaison" ? "⚡" : "🔍";
  bmBadgeEl.style.background = dTheme.soft;
  bmBadgeEl.style.borderColor = dTheme.color;
  document.getElementById("bm-title").textContent = pack.title;
  document.getElementById("bm-subtitle").textContent = pack.subtitle;
  document.getElementById("bm-count").textContent = `${earnedCount} / ${total} ceintures obtenues`;
  document.getElementById("bm-progress-fill").style.width = `${Math.round((earnedCount / total) * 100)}%`;

  const trail = document.getElementById("bm-trail-wrap");
  trail.innerHTML = "";
  trail.classList.add("duo-trail-container");

  const firstPendingIdx = pack.belts.findIndex((b) => !state.beltsProgress?.[b.id]?.passed);
  const targetIdx = firstPendingIdx === -1 ? pack.belts.length - 1 : firstPendingIdx;
  const allPassed = firstPendingIdx === -1;
  const inProgressBelt = (pack.belts || []).find((b) => {
    const bProg = ensureBeltProgress(b.id);
    return !bProg.passed && Boolean(bProg.lessonDone || bProg.trained || (bProg.perfectCards || 0) > 0 || bProg.practiced);
  });
  const targetBelt = inProgressBelt || (allPassed ? null : pack.belts[targetIdx]);
  const targetBeltIdx = targetBelt ? pack.belts.findIndex((b) => b.id === targetBelt.id) : targetIdx;

  // Compact current-belt priority banner
  const bannerEl = document.getElementById("bm-current-banner");
  if (bannerEl) {
    bannerEl.className = "next-action-banner duo-priority-banner";
    if (allPassed || !targetBelt) {
      bannerEl.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px; flex:1; min-width:220px;">
          <strong style="color:var(--primary-dark);">🏆 Bravo ! Les 11 ceintures sont gagnées — rejoue n'importe quel chapitre !</strong>
        </div>
      `;
    } else {
      const tbProg = ensureBeltProgress(targetBelt.id);
      const tbPerfect = Math.min(3, tbProg.perfectCards || (tbProg.trainedPassed ? 3 : 0));
      const nextStep = getBeltNextStep(targetBelt.id);
      let stepPill = "📜 1/4 Leçon";
      let stepSub = getBeltObjectiveText(targetBelt);
      let ctaLabel = "▶ Lire la leçon";
      if (nextStep === "train") {
        stepPill = `🃏 2/4 Cartes (${tbPerfect}/3)`;
        stepSub = `Carte ${tbPerfect + 1} sur 3 sans faute (10/10) • ${getBeltObjectiveText(targetBelt)}`;
        ctaLabel = `▶ Carte N°${tbPerfect + 1}`;
      } else if (nextStep === "practice") {
        stepPill = "⚡ 3/4 Défi Pratique";
        stepSub = `3 cartes OK ! Réussis 8/10 • ${getBeltObjectiveText(targetBelt)}`;
        ctaLabel = "▶ Défi Pratique";
      } else if (nextStep === "pass") {
        stepPill = "🥋 4/4 Examen";
        stepSub = `Prêt pour gagner la ${targetBelt.label} !`;
        ctaLabel = "▶ Examen 🥋";
      }

      bannerEl.innerHTML = `
        <div class="duo-banner-left">
          <div class="belt-svg-wrap" style="width:48px; height:32px; flex-shrink:0;">${renderBeltSvg(targetBelt.belt, false)}</div>
          <div style="min-width:0; flex:1;">
            <div class="duo-banner-top">
              <span class="state-pill is-progress">${stepPill}</span>
              <strong class="duo-banner-name">${escHtml(targetBelt.label)} — ${escHtml(targetBelt.shortTitle)}</strong>
            </div>
            <div class="subtle-note duo-banner-obj">${escHtml(stepSub)}</div>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-sm js-bm-continue-btn">${ctaLabel}</button>
      `;
      const contBtn = bannerEl.querySelector(".js-bm-continue-btn");
      if (contBtn) {
        contBtn.addEventListener("click", () => {
          sfx.tap();
          openBeltMissionModal(disc, targetBelt, nextStep);
        });
      }
    }
  }

  // Duolingo Chapter Units (11 units, 4 round zigzag medallions each)
  const zigOffsets = ["offset-left", "offset-center", "offset-right", "offset-center"];
  let currentUnitEl = null;

  pack.belts.forEach((b, idx) => {
    const bp = ensureBeltProgress(b.id);
    const unlocked = isBeltUnitUnlocked(disc, idx);
    const isPassed = Boolean(bp.passed);
    const isCurrentUnit = Boolean(targetBelt && targetBelt.id === b.id);
    const perf = Math.min(3, bp.perfectCards || (bp.trainedPassed ? 3 : 0));
    const lessonDone = Boolean(bp.lessonDone || bp.trained || perf > 0 || bp.practiced || isPassed);
    const trainDone = Boolean(perf >= 3 || bp.trainedPassed || isPassed);
    const practiceDone = Boolean(bp.practicePassed || isPassed);
    const nextStep = getBeltNextStep(b.id);
    const theme = getBeltThemeColors(b.belt);

    const unitEl = document.createElement("section");
    unitEl.className = `duo-unit ${isPassed ? "is-passed" : ""} ${isCurrentUnit ? "is-current" : ""} ${!unlocked ? "is-locked" : ""}`.replace(/\s+/g, " ").trim();
    unitEl.dataset.beltId = b.id;
    unitEl.style.setProperty("--unit-bg", theme.bg);
    unitEl.style.setProperty("--unit-border", theme.border);
    unitEl.style.setProperty("--unit-ink", theme.ink);
    unitEl.style.setProperty("--unit-sub", theme.sub);
    unitEl.style.setProperty("--unit-accent", theme.accent);

    if (isCurrentUnit) currentUnitEl = unitEl;

    let statusRightHtml = "";
    if (isPassed) {
      statusRightHtml = `<span class="duo-unit-badge done">✅ ${bp.bestPct || 100}%</span>`;
    } else if (!unlocked) {
      statusRightHtml = `<button type="button" class="duo-jump-btn" title="Débloquer ce chapitre tout de suite">🔓 Sauter ici</button>`;
    } else if (isCurrentUnit) {
      statusRightHtml = `<span class="duo-unit-badge active">⭐ En cours</span>`;
    } else {
      statusRightHtml = `<span class="duo-unit-badge open">🔓 Ouvert</span>`;
    }

    const headerEl = document.createElement("div");
    headerEl.className = "duo-unit-header";
    headerEl.innerHTML = `
      <div class="duo-unit-title-row">
        <div class="duo-unit-belt-pill">
          <span class="duo-unit-mini-belt">${renderBeltSvg(b.belt, isPassed)}</span>
          <span class="duo-unit-num">Chapitre ${idx + 1} • ${escHtml(b.label)}</span>
          ${b.milestone ? `<span class="duo-milestone-pill">🎯 ${escHtml(b.milestone)}</span>` : ""}
        </div>
        ${statusRightHtml}
      </div>
      <div class="duo-unit-theme">${escHtml(b.shortTitle)}</div>
      <div class="duo-unit-obj">🎯 ${escHtml(getBeltObjectiveText(b))}</div>
    `;
    const jumpBtn = headerEl.querySelector(".duo-jump-btn");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        sfx.tap();
        bp.manualUnlocked = true;
        saveState();
        openBeltMap(disc);
      });
    }
    unitEl.appendChild(headerEl);

    const stepsDef = [
      {
        key: "lesson",
        icon: "📜",
        label: "Leçon",
        sub: lessonDone ? "Relire" : "15 sec",
        done: lessonDone,
        available: unlocked,
        isCurrent: unlocked && !isPassed && nextStep === "lesson"
      },
      {
        key: "train",
        icon: "🃏",
        label: "Cartes",
        sub: trainDone ? "3 / 3 ✅" : `${perf} / 3`,
        done: trainDone,
        available: unlocked,
        requiresLessonFirst: unlocked && !lessonDone && !trainDone,
        hasRing: true,
        isCurrent: unlocked && !isPassed && nextStep === "train"
      },
      {
        key: "practice",
        icon: "⚡",
        label: "Défi",
        sub: practiceDone ? `${bp.practiceBestPct || 80}%` : "8 / 10",
        done: practiceDone,
        available: unlocked && trainDone,
        isCurrent: unlocked && !isPassed && nextStep === "practice"
      },
      {
        key: "pass",
        icon: "🥋",
        label: "Ceinture",
        sub: isPassed ? "Gagnée !" : "Examen",
        done: isPassed,
        available: unlocked && practiceDone,
        hasChest: true,
        isCurrent: unlocked && !isPassed && nextStep === "pass"
      }
    ];

    const pathEl = document.createElement("div");
    pathEl.className = "duo-nodes-path";

    stepsDef.forEach((step, sIdx) => {
      if (sIdx > 0) {
        const conn = document.createElement("div");
        const prevDone = stepsDef[sIdx - 1].done;
        conn.className = `duo-connector ${prevDone ? "is-lit" : ""}`;
        pathEl.appendChild(conn);
      }

      const slot = document.createElement("div");
      slot.className = `duo-node-slot ${zigOffsets[sIdx]}`;

      const stateCls = step.done
        ? "is-done"
        : step.isCurrent
          ? "is-current"
          : (step.available && !step.requiresLessonFirst)
            ? "is-ready"
            : "is-locked";

      const nodeWrap = document.createElement("div");
      nodeWrap.className = "duo-node-wrap";

      if (isCurrentUnit && step.isCurrent) {
        const pin = document.createElement("div");
        pin.className = "duo-avatar-pin";
        pin.innerHTML = `<span class="duo-here-pill">▶ ICI</span>${renderAvatarSvg(state.avatar, 34, null)}`;
        nodeWrap.appendChild(pin);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `duo-node ${stateCls} ${step.hasRing ? "has-ring" : ""}`.trim();
      btn.setAttribute("aria-label", `${b.label} — ${step.label}`);
      btn.innerHTML = `
        ${step.hasRing ? buildCardsRingSvg(perf, isPassed, isCurrentUnit ? dTheme.color : theme.accent) : ""}
        <span class="duo-node-core">
          <span class="duo-node-icon">${step.done ? (step.key === "pass" ? "🥋" : step.icon) : (!step.available ? "🔒" : step.icon)}</span>
        </span>
        ${step.done ? `<span class="duo-node-check" aria-hidden="true">✓</span>` : ""}
      `;

      btn.addEventListener("click", () => {
        if (!unlocked) {
          sfx.ko();
          btn.classList.remove("is-shake");
          void btn.offsetWidth;
          btn.classList.add("is-shake");
          return;
        }
        if (step.requiresLessonFirst) {
          sfx.tap();
          openBeltMissionModal(disc, b, "lesson");
          return;
        }
        if (!step.available) {
          sfx.ko();
          btn.classList.remove("is-shake");
          void btn.offsetWidth;
          btn.classList.add("is-shake");
          return;
        }
        sfx.tap();
        openBeltMissionModal(disc, b, step.key);
      });

      nodeWrap.appendChild(btn);

      if (step.hasChest) {
        const chestBadge = document.createElement("div");
        chestBadge.className = `duo-chest-badge ${isPassed ? "is-opened" : ""}`;
        chestBadge.title = isPassed ? "Coffre du Maître ouvert !" : "Coffre bonus à gagner";
        chestBadge.textContent = isPassed ? "🏆" : "🎁";
        nodeWrap.appendChild(chestBadge);
      }

      const labelBlock = document.createElement("div");
      labelBlock.className = "duo-node-labels";
      labelBlock.innerHTML = `
        <span class="duo-node-name">${step.label}</span>
        <span class="duo-node-sub">${escHtml(step.sub)}</span>
      `;

      slot.appendChild(nodeWrap);
      slot.appendChild(labelBlock);
      pathEl.appendChild(slot);
    });

    unitEl.appendChild(pathEl);
    trail.appendChild(unitEl);
  });

  showScreen("screen-belt-map");

  if (currentUnitEl && targetBeltIdx > 0) {
    requestAnimationFrame(() => {
      try {
        currentUnitEl.scrollIntoView({ behavior: "auto", block: "center" });
      } catch (err) {
        // ignore in older engines
      }
    });
  }
}

function openBeltMissionModal(disc, beltObj, stepOverride = null) {
  if (!beltObj) return;
  if (activeBeltObj?.id !== beltObj.id) {
    bpTrainRetryShift = 0;
  }
  activeDiscipline = disc;
  activeBeltObj = beltObj;
  const bp = ensureBeltProgress(beltObj.id);
  const pack = getDisciplinePack(disc);
  const rankIdx = Math.max(0, (pack?.belts || []).findIndex((b) => b.id === beltObj.id));
  const chestCoins = 60 + rankIdx * 8;
  const trophyObj = typeof getBeltMilestoneTrophy === "function" ? getBeltMilestoneTrophy(disc, beltObj.belt) : null;

  activeModalStep = stepOverride || getBeltNextStep(beltObj.id);

  const beltSvgEl = document.getElementById("mbm-belt-svg");
  if (beltSvgEl) beltSvgEl.innerHTML = renderBeltSvg(beltObj.belt, Boolean(bp.passed));
  const titleEl = document.getElementById("mbm-title");
  if (titleEl) titleEl.textContent = beltObj.label;
  const shortEl = document.getElementById("mbm-short");
  if (shortEl) shortEl.textContent = beltObj.shortTitle;
  const goalLineEl = document.getElementById("mbm-goal-line");
  if (goalLineEl) goalLineEl.textContent = `🎯 ${getBeltObjectiveText(beltObj)}`;

  const exList = beltObj.exercises || [];
  const charivariCount = exList.filter((ex) => getExerciseSourceType(ex) === "charivari").length;
  const generatedCount = exList.length - charivariCount;
  const sourceSumEl = document.getElementById("mbm-source-summary");
  if (sourceSumEl) {
    sourceSumEl.textContent =
      `📘 ${charivariCount} question${charivariCount > 1 ? "s" : ""} Charivari • ✨ ${generatedCount} exercice${generatedCount > 1 ? "s" : ""}`;
    sourceSumEl.classList.add("hidden");
  }

  const lessonView = document.getElementById("mbm-lesson-view");
  const stepView = document.getElementById("mbm-step-view");
  const perfectCards = Math.min(3, bp.perfectCards || (bp.trainedPassed ? 3 : 0));

  if (activeModalStep === "lesson") {
    if (lessonView) lessonView.classList.remove("hidden");
    if (stepView) stepView.classList.add("hidden");

    const ruleEl = document.getElementById("mbm-rule");
    if (ruleEl) ruleEl.textContent = beltObj.rule;

    const pointsEl = document.getElementById("mbm-rule-points");
    if (pointsEl) {
      pointsEl.innerHTML = "";
      splitRuleIntoBullets(beltObj.rule).forEach((pt) => {
        const li = document.createElement("li");
        li.textContent = pt;
        pointsEl.appendChild(li);
      });
    }

    const exListEl = document.getElementById("mbm-examples");
    if (exListEl) {
      exListEl.innerHTML = "";
      (beltObj.examples || []).slice(0, 4).forEach((ex) => {
        const li = document.createElement("li");
        li.textContent = ex;
        exListEl.appendChild(li);
      });
    }

    const pcAstuceEl = document.getElementById("mbm-pc-astuce");
    if (pcAstuceEl) {
      if (beltObj.id === "gram-blanche") {
        pcAstuceEl.classList.remove("hidden");
        pcAstuceEl.innerHTML = `
          <strong>⭐ Astuce Passé Composé — Le duo inséparable</strong>
          <div>Au passé composé, le verbe conjugué est un <strong>duo en 2 mots</strong> : <strong>auxiliaire (être ou avoir) + participe passé</strong> (même si « ne … pas » ou un adverbe se glisse au milieu).</div>
          <div class="subtle-note" style="margin-top:3px;">✨ Mets la phrase au présent (« Il a pris » → « Il prend ») : tout ce qui fusionne forme le verbe conjugué complet !</div>
        `;
      } else {
        pcAstuceEl.classList.add("hidden");
        pcAstuceEl.innerHTML = "";
      }
    }

    const lessonLinkBtn = document.getElementById("mbm-lesson-link");
    if (lessonLinkBtn) {
      const discLabel = disc === "homophones" ? "Orthographe" : disc === "conjugaison" ? "Conjugaison" : "Grammaire";
      lessonLinkBtn.textContent = `📖 Fiche ${discLabel}`;
      lessonLinkBtn.classList.remove("hidden");
    }

    const lessonDoneBtn = document.getElementById("mbm-btn-lesson-done");
    if (lessonDoneBtn) {
      lessonDoneBtn.textContent = bp.lessonDone
        ? "✅ Compris ! Passer aux cartes →"
        : "✅ J'ai compris ! (+5 XP) →";
    }
  } else {
    if (lessonView) lessonView.classList.add("hidden");
    if (stepView) stepView.classList.remove("hidden");

    const stepBadgeEl = document.getElementById("mbm-step-badge");
    const trackerEl = document.getElementById("mbm-cards-tracker");
    const stepGoalEl = document.getElementById("mbm-step-goal");
    const stepCtaEl = document.getElementById("mbm-step-cta");
    const passInfoEl = document.getElementById("mbm-pass-info");

    if (activeModalStep === "train") {
      if (stepBadgeEl) stepBadgeEl.textContent = "🃏 Étape 2 / 4 • Entraînement";
      if (trackerEl) {
        trackerEl.classList.remove("hidden");
        const cardsHtml = [1, 2, 3].map((num) => {
          const done = perfectCards >= num || Boolean(bp.passed);
          const isCurrent = !done && num === (perfectCards + 1);
          return `<span class="card-step-pill ${done ? "done" : isCurrent ? "current" : ""}">Carte ${num} ${done ? "✅" : isCurrent ? "🎯" : "☆"}</span>`;
        }).join(" ");
        trackerEl.innerHTML = `${cardsHtml} <span class="subtle-note">(${perfectCards}/3)</span>`;
      }
      if (stepGoalEl) {
        stepGoalEl.textContent = perfectCards >= 3
          ? "Tes 3 cartes sans faute sont déjà validées ! Rejoue une carte pour t'entraîner."
          : `Réussis la Carte N°${perfectCards + 1} sans aucune faute (10 / 10) pour allumer le cercle vert !`;
      }
      if (stepCtaEl) {
        stepCtaEl.dataset.mode = "train";
        stepCtaEl.disabled = false;
        stepCtaEl.textContent = perfectCards >= 3
          ? "🔁 Rejouer une carte (10 questions)"
          : `▶ Lancer Carte N°${perfectCards + 1} (10 / 10)`;
      }
      if (passInfoEl) {
        passInfoEl.classList.remove("hidden");
        passInfoEl.textContent = "🎁 Chaque carte sans faute donne +12 🪙 et +15 XP";
      }
    } else if (activeModalStep === "practice") {
      if (stepBadgeEl) stepBadgeEl.textContent = "⚡ Étape 3 / 4 • Défi Pratique";
      if (trackerEl) trackerEl.classList.add("hidden");
      if (stepGoalEl) {
        stepGoalEl.textContent = disc === "conjugaison"
          ? "Écris au moins 8 verbes sur 10 sans faute (mode Dys bienveillant) pour ouvrir l'Examen !"
          : "Réponds juste à au moins 8 questions sur 10 (80 %) pour ouvrir l'Examen du Maître !";
      }
      if (stepCtaEl) {
        stepCtaEl.dataset.mode = "practice";
        stepCtaEl.disabled = false;
        stepCtaEl.textContent = bp.practicePassed
          ? "🔁 Rejouer le Défi Pratique (10 questions)"
          : "⚡ Lancer le Défi Pratique (10 questions)";
      }
      if (passInfoEl) {
        passInfoEl.classList.remove("hidden");
        passInfoEl.textContent = bp.practicePassed
          ? `✅ Défi déjà réussi (${bp.practiceBestPct || 80} %) • L'Examen est ouvert !`
          : "🎁 Récompense si réussi : +20 🪙 et +25 XP";
      }
    } else {
      if (stepBadgeEl) stepBadgeEl.textContent = "🥋 Étape 4 / 4 • Examen du Maître";
      if (trackerEl) trackerEl.classList.add("hidden");
      if (stepGoalEl) {
        stepGoalEl.textContent = `C'est le grand défi ! Valide ${getBeltPassRuleText(disc)} pour remporter cette ceinture.`;
      }
      if (stepCtaEl) {
        stepCtaEl.dataset.mode = "pass";
        stepCtaEl.disabled = false;
        stepCtaEl.textContent = bp.passed
          ? "🔁 Repasser l'examen"
          : "🥋 Passer l'Examen de ceinture !";
      }
      if (passInfoEl) {
        passInfoEl.classList.remove("hidden");
        passInfoEl.textContent = `🎁 Coffre du Maître : ${chestCoins} 🪙 + 2 💎${trophyObj ? " + Trophée " + trophyObj.emoji : ""}`;
      }
    }
  }

  openModal("modal-belt-mission");
}

function buildBeltQuestions(disc, beltObj, mode) {
  const pack = getDisciplinePack(disc);
  const beltIdx = pack.belts.findIndex((b) => b.id === beltObj.id);
  const earlierBelts = pack.belts.slice(0, beltIdx);
  const tagEx = (ex, isCurr) => Object.assign({}, ex, {
    _isCurrentBelt: isCurr,
    _beltId: beltObj.id,
    _exKey: getBeltExerciseKey(disc, beltObj.id, ex)
  });

  if (mode === "train") {
    return pickBeltTrainCardSlice(beltObj.exercises, bpCardNum, bpTrainRetryShift, disc, beltObj.id).map((ex) => tagEx(ex, true));
  }

  if (mode === "practice") {
    return shuffleArr(beltObj.exercises || []).slice(0, 10).map((ex) => tagEx(ex, true));
  }

  // mode === "pass" (Smart Exam: prioritize missedKeys replay + unseen examExercises)
  if (disc === "homophones") {
    const currCount = earlierBelts.length ? 5 : 10;
    const curr = pickSmartExamQuestions(disc, beltObj, currCount, true, earlierBelts.length ? 3 : 4);
    if (!earlierBelts.length) return curr;
    const prev = pickSmartEarlierExamQuestions(disc, earlierBelts, 5);
    return prev.concat(curr);
  }

  if (disc === "conjugaison") {
    const prevCount = earlierBelts.length ? 4 : 0;
    const prev = pickSmartEarlierExamQuestions(disc, earlierBelts, prevCount);
    const curr = pickSmartExamQuestions(disc, beltObj, 12 - prev.length, true, 4);
    return shuffleArr(prev.concat(curr)).map((ex, i) => Object.assign({}, ex, { _forceFormat: i < 4 ? "qcm" : "write" }));
  }

  // grammaire: 10 questions mixing earlier + current (missedKeys + unseen examExercises)
  const prevCount = earlierBelts.length ? 4 : 0;
  const prev = pickSmartEarlierExamQuestions(disc, earlierBelts, prevCount);
  const curr = pickSmartExamQuestions(disc, beltObj, 10 - prev.length, true, 4);
  return shuffleArr(prev.concat(curr));
}

function startBeltSession(mode) {
  if (!activeBeltObj) return;
  if (typeof cancelExerciseAutoAdvance === "function") cancelExerciseAutoAdvance();
  const bp = ensureBeltProgress(activeBeltObj.id);
  const perfectCards = Math.min(3, bp.perfectCards || 0);

  if (mode === "practice" && perfectCards < 3 && !bp.passed) {
    sfx.ko();
    return;
  }
  if (mode === "pass" && !bp.practicePassed && !bp.passed) {
    sfx.ko();
    return;
  }
  if (!bp.lessonDone) {
    bp.lessonDone = true;
    saveState();
  }
  if (typeof stopSpeech === "function") stopSpeech();

  closeModal("modal-belt-mission");
  activeBeltMode = mode;
  bpCardNum = (bp.perfectCards || 0) + 1;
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
  const passNowBtn = document.getElementById("bp-res-pass-now");
  passNowBtn.classList.add("hidden");
  passNowBtn.dataset.nextMode = "";
  document.getElementById("bp-res-wishlist").innerHTML = "";

  document.getElementById("bp-title").textContent = `${activeBeltObj.label} — ${
    mode === "pass"
      ? "Passage de ceinture 🥋"
      : mode === "practice"
        ? "Défi Pratique ⚡"
        : `Carte d'Entraînement N°${bpCardNum} 🃏`
  }`;

  const cardBadge = document.getElementById("bp-card-badge");
  if (cardBadge) {
    cardBadge.classList.remove("hidden");
    if (mode === "train") {
      cardBadge.textContent = `Carte N°${bpCardNum} • Objectif : 10 / 10 sans faute`;
    } else if (mode === "practice") {
      cardBadge.textContent = "Défi Pratique • Objectif : 8 / 10 (80 %)";
    } else {
      cardBadge.textContent = activeDiscipline === "conjugaison"
        ? "Examen officiel • Objectif : 10 / 12"
        : "Examen officiel • Objectif : 8 / 10";
    }
  }

  document.getElementById("bp-rule-toggle").classList.toggle("hidden", mode === "pass");
  const drawer = document.getElementById("bp-rule-drawer");
  const ruleSpeakBtn = document.getElementById("bp-rule-speak");
  if (drawer) {
    drawer.classList.add("hidden");
    let ruleTextEl = drawer.querySelector("#bp-rule-text") || drawer.querySelector(".bp-rule-copy");
    if (!ruleTextEl) {
      if (ruleSpeakBtn && drawer.contains(ruleSpeakBtn)) {
        Array.from(drawer.childNodes).forEach((ch) => {
          if (ch !== ruleSpeakBtn && !(ch.contains && ch.contains(ruleSpeakBtn))) {
            drawer.removeChild(ch);
          }
        });
        ruleTextEl = document.createElement("span");
        ruleTextEl.className = "bp-rule-copy";
        drawer.insertBefore(ruleTextEl, drawer.firstChild);
      } else {
        drawer.innerHTML = `<span class="bp-rule-copy"></span>`;
        ruleTextEl = drawer.querySelector(".bp-rule-copy");
      }
    }
    ruleTextEl.innerHTML = `📜 <strong>Rappel :</strong> ${escHtml(activeBeltObj.rule)}`;
  }

  renderBeltQuestion();
  showScreen("screen-belt-play");
}

function renderBeltQuestion() {
  if (typeof cancelExerciseAutoAdvance === "function") cancelExerciseAutoAdvance();
  if (typeof stopSpeech === "function") stopSpeech();
  if (typeof hideAzertyKeyboard === "function") hideAzertyKeyboard();
  bpAnswered = false;
  bpSelectedChunks = new Set();
  const q = bpQuestions[bpIdx];
  const srcType = getExerciseSourceType(q);

  const playCardEl = document.getElementById("bp-play-card");
  if (playCardEl) playCardEl.classList.remove("is-flash-good");

  document.getElementById("bp-counter").textContent = `Q ${bpIdx + 1} / ${bpQuestions.length}`;
  document.getElementById("bp-combo").textContent = `🔥 ${bpCombo}`;
  document.getElementById("bp-progress").style.width = `${Math.round((bpIdx / bpQuestions.length) * 100)}%`;
  const pillEl = document.getElementById("bp-belt-pill");
  if (pillEl) {
    if (q._isErrorReplay) {
      pillEl.textContent = q._isCurrentBelt ? `🔁 À revoir • ${activeBeltObj.label}` : "🔁 Erreur à revoir";
    } else {
      pillEl.textContent = q._isCurrentBelt ? activeBeltObj.label : "Révision ceintures préc.";
    }
  }

  const srcBadge = document.getElementById("bp-source-badge");
  if (srcBadge) {
    srcBadge.className = `source-pill ${srcType === "charivari" ? "charivari" : "generated"} hidden`;
    srcBadge.textContent = srcType === "charivari" ? "📘 Support Charivari" : "✨ Exercice créé";
  }

  const fb = document.getElementById("bp-feedback");
  fb.classList.add("hidden");
  fb.innerHTML = "";
  const bpFooter = document.getElementById("bp-sticky-footer");
  if (bpFooter) bpFooter.classList.add("hidden");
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
    const isShortOpts = (q.options || []).every((o) => String(o).length <= 18);
    grid.className = `options-grid${isShortOpts ? " is-compact-2col" : ""}`;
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
      srcEl.textContent = `Départ : « ${baseSentence} »`;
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
      const allOpts = shuffleArr([q.answer].concat((q.distractors || []).slice(0, 3)));
      const isShortOpts = allOpts.every((o) => String(o).length <= 18);
      grid.className = `options-grid${isShortOpts ? " is-compact-2col" : ""}`;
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
      bar.className = "accent-bar bp-conj-accent-bar";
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
          input.dispatchEvent(new Event("input", { bubbles: true }));
        });
        k.addEventListener("click", (e) => e.preventDefault());
        bar.appendChild(k);
      });
      form.appendChild(bar);

      const submitBtn = document.createElement("button");
      submitBtn.type = "submit";
      submitBtn.className = "btn btn-primary bp-conj-submit";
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
      if (typeof configureSpellingInput === "function") configureSpellingInput(input);
      if (typeof showAzertyKeyboard === "function") {
        showAzertyKeyboard(input, { label: "✍️ Clavier Azuria · Conjugaison", submitLabel: "✓ Valider" });
      }
      setTimeout(() => {
        try { input.focus({ preventScroll: true }); } catch (err) { input.focus(); }
      }, 50);
    }
  } else {
    // Grammaire
    srcEl.classList.add("hidden");
    document.getElementById("bp-prompt").textContent = q.question;

    if (q.kind === "pick") {
      const targetBeltId = q._beltId || activeBeltObj?.id;
      const isSingleVerbBelt = targetBeltId === "gram-blanche" || Boolean(q.isPasseCompose);
      const requireConfirm = isSingleVerbBelt || q.answerIndices.length !== 1;
      const wrap = document.createElement("div");
      wrap.className = "tokens-wrap";
      const btns = [];
      const valBtn = document.createElement("button");
      valBtn.type = "button";
      valBtn.className = "btn btn-primary";
      valBtn.textContent = isSingleVerbBelt
        ? "✅ Valider"
        : `✅ Valider (${q.answerIndices.length} à trouver)`;
      valBtn.disabled = true;
      if (!requireConfirm) valBtn.classList.add("hidden");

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
        resolveBeltQuestion(ok, expText, chText, q.tip, q._isCurrentBelt, "", { chosenIndices: chosen });
      };

      q.tokens.forEach((tok, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chunk-btn";
        b.textContent = tok;
        b.addEventListener("click", () => {
          if (bpAnswered) return;
          sfx.tap();
          if (!requireConfirm) {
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

      valBtn.addEventListener("click", checkPick);
      stage.appendChild(valBtn);
    } else {
      // classify
      const sent = document.createElement("div");
      sent.className = "inline-sentence";
      sent.innerHTML = `${escHtml(q.sentenceBefore)}<span class="inline-highlight">${escHtml(q.highlight)}</span>${escHtml(q.sentenceAfter)}`;
      stage.appendChild(sent);

      const grid = document.createElement("div");
      const opts = shuffleArr(q.options);
      const isShortOpts = opts.every((o) => String(o).length <= 16);
      grid.className = `options-grid${isShortOpts ? " is-compact-2col" : ""}`;
      opts.forEach((opt) => {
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

function resolveBeltQuestion(ok, expectedText, userText, tip, isCurrentBelt, extraHtml = "", opts = {}) {
  if (bpAnswered) return;
  bpAnswered = true;
  if (typeof hideAzertyKeyboard === "function") hideAzertyKeyboard();
  const q = bpQuestions[bpIdx];
  const srcType = getExerciseSourceType(q);
  const earnedCoins = activeBeltMode === "pass" ? 3 : 2;
  const targetBeltId = q?._beltId || activeBeltObj?.id;
  const exKey = q?._exKey || (targetBeltId ? getBeltExerciseKey(activeDiscipline, targetBeltId, q) : "");

  if (targetBeltId && exKey) {
    const tbp = ensureBeltProgress(targetBeltId);
    if (!tbp.seenKeys.includes(exKey)) {
      tbp.seenKeys.push(exKey);
      if (tbp.seenKeys.length > 250) {
        tbp.seenKeys = tbp.seenKeys.slice(-250);
      }
    }
    if (!ok) {
      if (!tbp.missedKeys.includes(exKey)) tbp.missedKeys.push(exKey);
    } else {
      tbp.missedKeys = tbp.missedKeys.filter((k) => k !== exKey);
    }
  }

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
      expObj = explainGrammarError(q, userText, opts);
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

  bpRecap.push({
    ok,
    expected: expectedText,
    user: userText,
    tip,
    source: srcType,
    headline: expObj?.headline || "",
    reason: expObj?.reason || "",
    speakable: expObj?.speakable || tip
  });
  checkBadges();
  updateTopbar();
  saveState();

  const fb = document.getElementById("bp-feedback");
  const bpFooter = document.getElementById("bp-sticky-footer");
  const nxt = document.getElementById("bp-next");

  if (ok) {
    fb.classList.add("hidden");
    fb.innerHTML = "";
    if (bpFooter) bpFooter.classList.add("hidden");
    nxt.classList.add("hidden");
    const advanceBeltFn = () => {
      if (bpIdx < bpQuestions.length - 1) {
        bpIdx++;
        renderBeltQuestion();
      } else {
        finishBeltSession();
      }
    };
    if (typeof scheduleExerciseAutoAdvance === "function") {
      scheduleExerciseAutoAdvance(
        "screen-belt-play",
        `✅ Bravo ! +${earnedCoins} 🪙  ·  Suite →`,
        900,
        advanceBeltFn,
        document.getElementById("bp-play-card")
      );
    } else {
      advanceBeltFn();
    }
    return;
  }

  if (typeof cancelExerciseAutoAdvance === "function") cancelExerciseAutoAdvance();
  fb.className = "feedback-box bad";
  fb.classList.remove("hidden");
  fb.innerHTML = `
    <strong>❌ Pas tout à fait : ${escHtml(expectedText)}</strong>
    ${extraHtml}
    ${explainHtml}
    <div>💡 ${escHtml(tip)}</div>
  `;
  const speakBtn = fb.querySelector(".js-bp-speak-explain");
  if (speakBtn) {
    speakBtn.addEventListener("click", () => {
      if (typeof speakTipText === "function") {
        speakTipText(expObj?.speakable || tip, false);
      }
    });
  }

  if (bpFooter) bpFooter.classList.remove("hidden");
  nxt.classList.remove("hidden");
  nxt.textContent = bpIdx === bpQuestions.length - 1
    ? (activeBeltMode === "train" ? "Voir le bilan 🃏" : "Voir le résultat 🏆")
    : "Continuer →";
}

function finishBeltSession() {
  if (typeof cancelExerciseAutoAdvance === "function") cancelExerciseAutoAdvance();
  if (typeof stopSpeech === "function") stopSpeech();
  if (typeof hideAzertyKeyboard === "function") hideAzertyKeyboard();

  document.getElementById("bp-play-card").classList.add("hidden");
  const resCard = document.getElementById("bp-results-card");
  resCard.classList.remove("hidden");

  const total = bpQuestions.length;
  const pct = total ? Math.round((bpScore / total) * 100) : 0;
  const errCount = Math.max(0, total - bpScore);

  const bp = ensureBeltProgress(activeBeltObj.id);
  const wasPassed = Boolean(bp.passed);
  const wasPracticeUnlocked = Boolean((bp.perfectCards || 0) >= 3 || bp.passed);
  const wasPassUnlocked = Boolean(bp.practicePassed || bp.passed);

  let passedExam = false;
  let bonusCoins = 0;
  let bonusXp = 0;
  let earnedBeltNow = false;
  let unlockedPracticeNow = false;
  let unlockedPassNow = false;
  let cardPerfectNow = false;
  let unlockedTrophyObj = null;
  let chestCoins = 0;

  if (activeBeltMode === "train") {
    bp.trained = true;
    bp.trainBestPct = Math.max(bp.trainBestPct || 0, pct);
    bp.bestPct = Math.max(bp.bestPct || 0, pct);

    if (total > 0 && bpScore === total) {
      cardPerfectNow = true;
      bp.perfectCards = (bp.perfectCards || 0) + 1;
      if (!bp.completedCardNums.includes(bpCardNum)) {
        bp.completedCardNums.push(bpCardNum);
      }
      if (bp.perfectCards >= 3) {
        bp.trainedPassed = true;
      }
      unlockedPracticeNow = !wasPracticeUnlocked && bp.perfectCards >= 3 && !bp.passed;
      bonusCoins = 12;
      bonusXp = 15;
      awardCoinsGems(bonusCoins, 0);
      if (typeof addXp === "function") addXp(bonusXp);
      if (typeof playAudioKey === "function") {
        playAudioKey("fx", bp.perfectCards >= 3 ? "defi_debloque" : "carte_validee");
      }
    } else {
      bpTrainRetryShift++;
      bonusCoins = 4;
      bonusXp = 5;
      awardCoinsGems(bonusCoins, 0);
      if (typeof addXp === "function") addXp(bonusXp);
      if (typeof playAudioKey === "function") {
        playAudioKey("fx", "essaie_encore");
      }
    }
  } else if (activeBeltMode === "practice") {
    bp.practiced = true;
    bp.practiceBestPct = Math.max(bp.practiceBestPct || 0, pct);
    bp.bestPct = Math.max(bp.bestPct || 0, pct);

    if (pct >= 80) {
      bp.practicePassed = true;
      unlockedPassNow = !wasPassUnlocked && !bp.passed;
      bonusCoins = 20;
      bonusXp = 25;
      awardCoinsGems(bonusCoins, 0);
      if (typeof addXp === "function") addXp(bonusXp);
      if (typeof playAudioKey === "function") {
        playAudioKey("fx", bpScore === total ? "sans_faute" : "bravo");
      }
    } else {
      bonusCoins = 6;
      bonusXp = 8;
      awardCoinsGems(bonusCoins, 0);
      if (typeof addXp === "function") addXp(bonusXp);
      if (typeof playAudioKey === "function") {
        playAudioKey("fx", "essaie_encore");
      }
    }
  } else {
    // mode === "pass"
    if (activeDiscipline === "homophones") {
      passedExam = bpScore >= 8 && (bpCurrentBeltTotal >= 10 || bpCurrentBeltScore >= 4);
    } else if (activeDiscipline === "conjugaison") {
      passedExam = bpScore >= 10;
    } else {
      passedExam = bpScore >= 8;
    }
    bp.bestPct = Math.max(bp.bestPct || 0, pct);

    if (passedExam) {
      bp.passed = true;
      bp.lessonDone = true;
      bp.trained = true;
      bp.trainedPassed = true;
      bp.practiced = true;
      bp.practicePassed = true;
      if ((bp.perfectCards || 0) < 3) bp.perfectCards = 3;

      if (!wasPassed) {
        earnedBeltNow = true;
        bonusXp = 60;
        if (typeof addXp === "function") addXp(bonusXp);
        const pack = getDisciplinePack(activeDiscipline);
        const rankIdx = Math.max(0, (pack?.belts || []).findIndex((b) => b.id === activeBeltObj.id));
        chestCoins = 60 + rankIdx * 8;
        const mTrophy = typeof getBeltMilestoneTrophy === "function"
          ? getBeltMilestoneTrophy(activeDiscipline, activeBeltObj.belt)
          : null;
        if (mTrophy && typeof unlockTrophy === "function") {
          unlockedTrophyObj = unlockTrophy(mTrophy.id) || mTrophy;
        }
        if (typeof playAudioKey === "function") {
          playAudioKey("fx", "ceinture");
        }
      } else {
        bonusCoins = 12;
        bonusXp = 20;
        awardCoinsGems(bonusCoins, 0);
        if (typeof addXp === "function") addXp(bonusXp);
        if (typeof playAudioKey === "function") {
          playAudioKey("fx", "bravo");
        }
      }
    } else {
      bonusCoins = 6;
      bonusXp = 10;
      awardCoinsGems(bonusCoins, 0);
      if (typeof addXp === "function") addXp(bonusXp);
      if (typeof playAudioKey === "function") {
        playAudioKey("fx", "essaie_encore");
      }
    }
  }

  if (typeof addWeeklySessionProgress === "function") addWeeklySessionProgress(1);
  else if (typeof recordDailyActivity === "function") recordDailyActivity();

  checkBadges();
  saveState();
  updateTopbar();

  if (typeof World25D !== "undefined" && World25D) {
    if (earnedBeltNow && typeof World25D.refreshAvatarAndPet === "function") {
      World25D.refreshAvatarAndPet();
    }
    if (typeof World25D.refreshWorldState === "function") {
      World25D.refreshWorldState();
    }
  }

  const unlockBanner = document.getElementById("bp-res-unlock-banner");
  const showUnlockBanner = unlockedPracticeNow || unlockedPassNow;
  if (unlockBanner) {
    unlockBanner.classList.toggle("hidden", !showUnlockBanner);
    if (unlockedPracticeNow) {
      unlockBanner.textContent = "🎉 3 / 3 cartes sans faute réussies ! Tu as débloqué le Défi Pratique ⚡ !";
    } else if (unlockedPassNow) {
      unlockBanner.textContent = "🎉 Défi Pratique réussi ! Tu as débloqué l'Examen de ceinture 🥋 !";
    }
  }

  const passNowBtn = document.getElementById("bp-res-pass-now");
  if (passNowBtn) {
    if (activeBeltMode === "train" && (bp.perfectCards >= 3 || bp.passed) && !bp.practicePassed && !bp.passed) {
      passNowBtn.textContent = "⚡ Défi Pratique débloqué ! Le lancer →";
      passNowBtn.dataset.nextMode = "practice";
      passNowBtn.classList.remove("hidden");
    } else if ((bp.practicePassed && !bp.passed) && activeBeltMode !== "pass") {
      passNowBtn.textContent = "🥋 Passer l'examen de ceinture maintenant !";
      passNowBtn.dataset.nextMode = "pass";
      passNowBtn.classList.remove("hidden");
    } else {
      passNowBtn.dataset.nextMode = "";
      passNowBtn.classList.add("hidden");
    }
  }

  const retryBtn = document.getElementById("bp-res-retry");
  if (retryBtn) {
    if (activeBeltMode === "train" && cardPerfectNow && bp.perfectCards < 3) {
      retryBtn.textContent = `🃏 Carte suivante (N°${bp.perfectCards + 1}) →`;
    } else {
      retryBtn.textContent = "🔁 Recommencer";
    }
  }

  document.getElementById("bp-res-belt-svg").innerHTML = renderBeltSvg(activeBeltObj.belt, Boolean(bp.passed));
  const resTitleEl = document.getElementById("bp-res-title");
  const resSumEl = document.getElementById("bp-res-summary");
  const perfectCardsCount = Math.min(3, bp.perfectCards || 0);
  const remainingCards = Math.max(0, 3 - perfectCardsCount);

  if (activeBeltMode === "train") {
    if (cardPerfectNow) {
      if (bp.passed) {
        resTitleEl.textContent = `🃏 Carte N°${bpCardNum} réussie sans faute !`;
        resSumEl.textContent = `Score : ${bpScore} / ${total} (0 erreur !) • Ceinture déjà obtenue 🥋 • +${bonusCoins} 🪙 + ${bonusXp} XP`;
      } else if (unlockedPracticeNow) {
        resTitleEl.textContent = "🎉 3 cartes sans faute réussies !";
        resSumEl.textContent = `Score : ${bpScore} / ${total} (0 erreur !) • Cartes validées : 3 / 3 ! Tu peux maintenant lancer le Défi Pratique ⚡ (+${bonusCoins} 🪙 + ${bonusXp} XP)`;
      } else if (remainingCards > 0) {
        resTitleEl.textContent = `🃏 Carte N°${bpCardNum} validée sans faute !`;
        resSumEl.textContent = `Score : ${bpScore} / ${total} (0 erreur !) • Plus que ${remainingCards} carte(s) sans faute pour débloquer le Défi Pratique ⚡ ! (+${bonusCoins} 🪙 + ${bonusXp} XP)`;
      } else {
        resTitleEl.textContent = `🃏 Carte N°${bpCardNum} réussie sans faute !`;
        resSumEl.textContent = bp.practicePassed
          ? `Score : ${bpScore} / ${total} (0 erreur !) • L'Examen de ceinture 🥋 t'attend ! (+${bonusCoins} 🪙 + ${bonusXp} XP)`
          : `Score : ${bpScore} / ${total} (0 erreur !) • Tes 3 cartes sont validées : il te reste le Défi Pratique ⚡ (8/10) ! (+${bonusCoins} 🪙 + ${bonusXp} XP)`;
      }
    } else {
      resTitleEl.textContent = `💪 Carte N°${bpCardNum} : ${bpScore} / ${total} — presque sans faute !`;
      if (bp.passed) {
        resSumEl.textContent = `Il y a ${errCount} erreur${errCount > 1 ? "s" : ""} : regarde les explications ci-dessous pour t'entraîner (+${bonusCoins} 🪙 + ${bonusXp} XP).`;
      } else if (remainingCards > 0) {
        resSumEl.textContent = `Il y a ${errCount} erreur${errCount > 1 ? "s" : ""} ! Relis les explications ci-dessous et retente : plus que ${remainingCards} carte(s) sans faute pour débloquer le Défi Pratique ⚡ (+${bonusCoins} 🪙 + ${bonusXp} XP).`;
      } else {
        resSumEl.textContent = `Il y a ${errCount} erreur${errCount > 1 ? "s" : ""}. Tes 3 cartes sont déjà validées : passe au Défi Pratique ⚡ quand tu es prête ! (+${bonusCoins} 🪙 + ${bonusXp} XP)`;
      }
    }
  } else if (activeBeltMode === "practice") {
    if (pct >= 80) {
      resTitleEl.textContent = unlockedPassNow
        ? "⚡ Défi Pratique réussi ! Examen débloqué 🥋"
        : "⚡ Défi Pratique réussi avec brio !";
      resSumEl.textContent = bp.passed
        ? `Score : ${bpScore} / ${total} (${pct}%) • Série max : 🔥 ${bpMaxCombo} • Ceinture déjà obtenue 🥋 (+${bonusCoins} 🪙 + ${bonusXp} XP)`
        : `Score : ${bpScore} / ${total} (${pct}%) • Série max : 🔥 ${bpMaxCombo} • Dernière étape : passe maintenant l'Examen de ceinture 🥋 ! (+${bonusCoins} 🪙 + ${bonusXp} XP)`;
    } else {
      const neededCorrect = Math.ceil(total * 0.8);
      const missingPts = Math.max(1, neededCorrect - bpScore);
      resTitleEl.textContent = "💪 Presque ! Vise 8 / 10 (80 %) pour ouvrir l'examen";
      resSumEl.textContent = `Score : ${bpScore} / ${total} (${pct}%) • Il ne te manquait que ${missingPts} bonne(s) réponse(s) pour débloquer l'Examen de ceinture 🥋 ! Relis les explications et réessaie (+${bonusCoins} 🪙 + ${bonusXp} XP).`;
    }
  } else {
    const examMin = activeDiscipline === "conjugaison" ? 10 : 8;
    resTitleEl.textContent = earnedBeltNow
      ? `🥋 Félicitations ! ${activeBeltObj.label} obtenue !`
      : passedExam
        ? "🏆 Ceinture confirmée avec brio !"
        : "💪 Bel essai ! Continue, tu vas vite décrocher la ceinture !";
    if (earnedBeltNow) {
      resSumEl.textContent = `Score : ${bpScore} / ${total} (${pct}%) • Série max : 🔥 ${bpMaxCombo} • Toutes les étapes sont validées ! 🎁 Coffre du Maître (${chestCoins} 🪙 + 2 💎)`;
    } else if (passedExam) {
      resSumEl.textContent = `Score : ${bpScore} / ${total} (${pct}%) • Série max : 🔥 ${bpMaxCombo} • +${bonusCoins} 🪙 + ${bonusXp} XP`;
    } else if (activeDiscipline === "homophones" && bpScore >= 8 && bpCurrentBeltTotal < 10 && bpCurrentBeltScore < 4) {
      resSumEl.textContent = `Score : ${bpScore} / ${total} (${pct}%) — pense à réussir au moins 4 questions sur la règle de cette ceinture (${bpCurrentBeltScore}/${bpCurrentBeltTotal}) pour la valider 🥋 ! (+${bonusCoins} 🪙 + ${bonusXp} XP)`;
    } else {
      resSumEl.textContent = `Score : ${bpScore} / ${total} (${pct}%) • Série max : 🔥 ${bpMaxCombo} • Objectif pour décrocher la ceinture : ${examMin} / ${total}. Relis les astuces ci-dessous et retente l'examen 🥋 ! (+${bonusCoins} 🪙 + ${bonusXp} XP)`;
    }
  }

  if (typeof renderWishlistBanner === "function") {
    renderWishlistBanner("bp-res-wishlist");
  }

  const recapEl = document.getElementById("bp-res-recap");
  recapEl.innerHTML = "";
  bpRecap.forEach((r) => {
    const d = document.createElement("div");
    d.className = `recap-item ${r.ok ? "ok" : "ko"}`;
    const isChar = r.source === "charivari";
    const userLine = (!r.ok && r.user)
      ? `<div class="subtle-note">Ta réponse : <strong>${escHtml(r.user)}</strong></div>`
      : "";
    const explainLine = (!r.ok && (r.headline || r.reason))
      ? `<div class="error-explain-box" style="margin-top:4px;">
           <div class="error-explain-head">👩‍🏫 <strong>${escHtml(r.headline || "Explication :")}</strong></div>
           <div class="error-explain-reason">${escHtml(r.reason || r.tip)}</div>
           <div><button type="button" class="btn btn-soft btn-sm js-bp-recap-speak">🔊 Écouter l'explication</button></div>
         </div>`
      : "";
    d.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <strong>${r.ok ? "✅" : "❌"} ${escHtml(r.expected)}</strong>
        <span class="source-pill ${isChar ? "charivari" : "generated"}">${isChar ? "📘 Charivari" : "✨ Créé"}</span>
      </div>
      ${userLine}
      ${explainLine}
      <div class="subtle-note">💡 ${escHtml(r.tip)}</div>
    `;
    if (!r.ok) {
      const recSpeakBtn = d.querySelector(".js-bp-recap-speak");
      if (recSpeakBtn) {
        recSpeakBtn.addEventListener("click", () => {
          if (typeof speakTipText === "function") {
            speakTipText(r.speakable || r.tip, false);
          }
        });
      }
    }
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
  } else if (
    (activeBeltMode === "train" && cardPerfectNow) ||
    (activeBeltMode === "practice" && pct >= 80) ||
    (activeBeltMode === "pass" && passedExam)
  ) {
    sfx.win();
    launchConfetti();
  }
}

function initBeltsModule() {
  document.querySelectorAll("#bm-disc-tabs [data-bm-disc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (typeof sfx !== "undefined") sfx.tap();
      const targetDisc = btn.dataset.bmDisc;
      if (targetDisc) openBeltMap(targetDisc);
    });
  });

  const lessonDoneBtn = document.getElementById("mbm-btn-lesson-done");
  if (lessonDoneBtn) {
    lessonDoneBtn.addEventListener("click", () => {
      sfx.tap();
      if (typeof stopSpeech === "function") stopSpeech();
      if (!activeBeltObj) return;
      const bp = ensureBeltProgress(activeBeltObj.id);
      if (!bp.lessonDone) {
        bp.lessonDone = true;
        if (typeof addXp === "function") addXp(5);
        saveState();
      }
      openBeltMap(activeDiscipline);
      const nextStep = getBeltNextStep(activeBeltObj.id);
      openBeltMissionModal(activeDiscipline, activeBeltObj, nextStep === "lesson" ? "train" : nextStep);
    });
  }

  const stepCtaBtn = document.getElementById("mbm-step-cta");
  if (stepCtaBtn) {
    stepCtaBtn.addEventListener("click", () => {
      const mode = stepCtaBtn.dataset.mode || "train";
      startBeltSession(mode);
    });
  }

  const relessonBtn = document.getElementById("mbm-step-relesson-btn");
  if (relessonBtn) {
    relessonBtn.addEventListener("click", () => {
      sfx.tap();
      if (activeBeltObj) openBeltMissionModal(activeDiscipline, activeBeltObj, "lesson");
    });
  }

  const mbmSpeakBtn = document.getElementById("mbm-speak-rule");
  if (mbmSpeakBtn) {
    mbmSpeakBtn.addEventListener("click", () => {
      sfx.tap();
      if (activeBeltObj && typeof speakBeltRule === "function") {
        speakBeltRule(activeBeltObj, false);
      }
    });
  }

  const mbmLessonLink = document.getElementById("mbm-lesson-link");
  if (mbmLessonLink) {
    mbmLessonLink.addEventListener("click", () => {
      sfx.tap();
      if (typeof stopSpeech === "function") stopSpeech();
      closeModal("modal-belt-mission");
      if (typeof openLessonsScreen === "function") {
        openLessonsScreen(null, activeDiscipline === "grammaire" ? "grammaire" : "orthographe");
      }
    });
  }

  const mbmModal = document.getElementById("modal-belt-mission");
  if (mbmModal) {
    mbmModal.addEventListener("click", (e) => {
      if (e.target === mbmModal && typeof stopSpeech === "function") stopSpeech();
    });
    mbmModal.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof stopSpeech === "function") stopSpeech();
      });
    });
  }

  document.getElementById("bp-rule-toggle").addEventListener("click", () => {
    sfx.tap();
    const drawer = document.getElementById("bp-rule-drawer");
    drawer.classList.toggle("hidden");
    if (drawer.classList.contains("hidden") && typeof stopSpeech === "function") {
      stopSpeech();
    }
  });

  const bpRuleSpeak = document.getElementById("bp-rule-speak");
  if (bpRuleSpeak) {
    bpRuleSpeak.addEventListener("click", () => {
      sfx.tap();
      if (activeBeltObj && typeof speakBeltRule === "function") {
        speakBeltRule(activeBeltObj, false);
      }
    });
  }

  document.getElementById("bp-next").addEventListener("click", () => {
    if (typeof cancelExerciseAutoAdvance === "function") cancelExerciseAutoAdvance();
    if (bpIdx < bpQuestions.length - 1) {
      bpIdx++;
      renderBeltQuestion();
    } else {
      finishBeltSession();
    }
  });

  const passNowBtn = document.getElementById("bp-res-pass-now");
  passNowBtn.addEventListener("click", () => {
    const nextMode = passNowBtn.dataset.nextMode || "pass";
    startBeltSession(nextMode);
  });
  document.getElementById("bp-res-retry").addEventListener("click", () => startBeltSession(activeBeltMode));
  document.getElementById("bp-res-back").addEventListener("click", () => {
    if (typeof stopSpeech === "function") stopSpeech();
    openBeltMap(activeDiscipline);
  });
}
