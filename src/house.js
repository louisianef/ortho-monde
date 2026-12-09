/* =========================================================================
   WORLD HUD META + COMPASS/QUESTS MODALS + MA MAISON 2.5D (4 PIÈCES LISSES)
   ========================================================================= */
const HOUSE_SLOT_LABELS = {
  wall: "Mur",
  floor: "Sol",
  window: "Fenêtre",
  wall_left: "Mur gauche",
  wall_right: "Mur droit",
  floor_left: "Coin repos",
  floor_center: "Tapis central",
  floor_right: "Coin création",
  pet_spot: "Coin Familier",
  decor_front: "Déco & Lumières",
  room_bed: "Lit",
  room_desk: "Bureau"
};

const HOUSE_ROOMS_META = [
  { id: "salon", icon: "🛋️", short: "Salon", label: "🛋️ Salon" },
  { id: "chambre", icon: "🛏️", short: "Chambre", label: "🛏️ Chambre" },
  { id: "trophies", icon: "🏆", short: "Trophées", label: "🏆 Trophées" },
  { id: "jardin", icon: "🌿", short: "Jardin", label: "🌿 Jardin" }
];

const HOUSE_ROOM_BADGES = {
  salon: "🛋️ Salon",
  chambre: "🛏️ Chambre",
  trophies: "🏆 Trophées",
  jardin: "🌿 Jardin"
};

const ROOM_SLOT_ANCHORS = {
  salon: {
    wall_left: { x: 215, y: 128 },
    wall_right: { x: 610, y: 132 },
    floor_left: { x: 185, y: 372 },
    floor_center: { x: 460, y: 428 },
    floor_right: { x: 730, y: 374 },
    pet_spot: { x: 312, y: 368 },
    decor_front: { x: 576, y: 368 }
  },
  chambre: {
    wall_left: { x: 245, y: 138 },
    room_bed: { x: 215, y: 372 },
    floor_center: { x: 468, y: 428 },
    decor_front: { x: 575, y: 368 },
    room_desk: { x: 730, y: 374 }
  },
  trophies: {
    decor_front: { x: 170, y: 392 }
  },
  jardin: {
    floor_left: { x: 248, y: 355 },
    pet_spot: { x: 485, y: 376 },
    wall_right: { x: 695, y: 112 }
  }
};

let activeHouseCat = "furniture";
let houseUiMode = "visit"; // "visit" | "decorate"
let activeHouseSlotKey = null;
let lastPlacedHouseSlot = null;

// House 2.5D live character + heart animation + panoramic camera state
const houseHeroPos = { x: 455, y: 395, tx: 455, ty: 395, facing: 1 };
const housePetPos = { x: 350, y: 400, jumpY: 0, jumpVel: 0 };
const houseHearts = [];
let houseAnimRaf = 0;
let houseAnimLast = 0;
let houseToastTimer = 0;

const houseCam = {
  x: 0,
  y: 0,
  w: 920,
  h: 500,
  targetX: 0,
  vx: 0,
  minX: 0,
  maxX: 0,
  dragging: false,
  pointerId: null,
  startClientX: 0,
  startCamX: 0,
  lastClientX: 0,
  lastTime: 0,
  moved: false,
  suppressClickUntil: 0
};

function showHouseToast(html, durationMs = 2600) {
  const el = document.getElementById("house-toast");
  if (!el) return;
  if (houseToastTimer) {
    clearTimeout(houseToastTimer);
    houseToastTimer = 0;
  }
  el.innerHTML = html;
  el.classList.remove("hidden");
  if (durationMs > 0) {
    houseToastTimer = setTimeout(() => {
      houseToastTimer = 0;
      el.classList.add("hidden");
    }, durationMs);
  }
}

function hideHouseToast() {
  if (houseToastTimer) {
    clearTimeout(houseToastTimer);
    houseToastTimer = 0;
  }
  const el = document.getElementById("house-toast");
  if (el) el.classList.add("hidden");
}

function applyHouseCameraViewBox() {
  const svgEl = document.getElementById("house-svg-el");
  if (!svgEl) return;
  svgEl.setAttribute(
    "viewBox",
    `${houseCam.x.toFixed(1)} ${houseCam.y.toFixed(1)} ${houseCam.w.toFixed(1)} ${houseCam.h.toFixed(1)}`
  );
}

function computeHouseCameraBounds(resetCenter = false) {
  const stageEl = document.getElementById("house-25d-stage");
  const sw = Math.max(240, stageEl?.clientWidth || window.innerWidth || 920);
  const sh = Math.max(180, stageEl?.clientHeight || window.innerHeight || 500);
  const aspect = sw / sh;

  if (aspect < 1.55) {
    const camH = houseUiMode === "decorate" ? 540 : 620;
    const camY = houseUiMode === "decorate" ? -26 : -64;
    const camW = camH * aspect;
    houseCam.h = camH;
    houseCam.y = camY;
    houseCam.w = camW;
    houseCam.minX = 0;
    houseCam.maxX = Math.max(0, 920 - camW);
    if (resetCenter) {
      const centered = houseHeroPos.x - camW / 2;
      houseCam.x = Math.max(houseCam.minX, Math.min(houseCam.maxX, centered));
      houseCam.targetX = houseCam.x;
      houseCam.vx = 0;
    } else {
      houseCam.x = Math.max(houseCam.minX, Math.min(houseCam.maxX, houseCam.x));
      houseCam.targetX = Math.max(houseCam.minX, Math.min(houseCam.maxX, houseCam.targetX));
    }
  } else if (aspect <= 1.84) {
    houseCam.w = 920;
    houseCam.h = 920 / aspect;
    houseCam.y = (500 - houseCam.h) / 2;
    houseCam.minX = 0;
    houseCam.maxX = 0;
    houseCam.x = 0;
    houseCam.targetX = 0;
    houseCam.vx = 0;
  } else {
    houseCam.h = 520;
    houseCam.y = -10;
    houseCam.w = houseCam.h * aspect;
    const centeredX = (920 - houseCam.w) / 2;
    houseCam.minX = Math.min(0, centeredX);
    houseCam.maxX = Math.max(0, centeredX);
    houseCam.x = centeredX;
    houseCam.targetX = centeredX;
    houseCam.vx = 0;
  }
  applyHouseCameraViewBox();
}

function getHouseItem(id) {
  if (typeof HOUSE_DATA === "undefined" || !HOUSE_DATA || !Array.isArray(HOUSE_DATA.items)) return null;
  return HOUSE_DATA.items.find((it) => it.id === id) || null;
}

function getPetStyleItem(id) {
  if (typeof HOUSE_DATA === "undefined" || !HOUSE_DATA) return null;
  const col = (HOUSE_DATA.petColors || []).find((c) => c.id === id);
  if (col) return Object.assign({}, col, { styleKind: "color", cat: "petColor" });
  const pat = (HOUSE_DATA.petPatterns || []).find((p) => p.id === id);
  if (pat) return Object.assign({}, pat, { styleKind: "pattern", cat: "petPattern" });
  const acc = (HOUSE_DATA.petAccessories || []).find((a) => a.id === id);
  if (acc) return Object.assign({}, acc, { styleKind: "accessory", cat: "petAccessory" });
  return null;
}

function getAnyCatalogItem(id) {
  if (!id) return null;
  if (typeof getShopItem === "function") {
    const sh = getShopItem(id);
    if (sh) return Object.assign({}, sh, { source: "shop" });
  }
  const hi = getHouseItem(id);
  if (hi) return Object.assign({}, hi, { source: "house" });
  const ps = getPetStyleItem(id);
  if (ps) return Object.assign({}, ps, { source: "petStyle" });
  return null;
}

function isCatalogItemOwned(itemOrId) {
  const it = typeof itemOrId === "string" ? getAnyCatalogItem(itemOrId) : itemOrId;
  if (!it) return false;
  if (it.starter) return true;
  if (typeof state === "undefined" || !state) return false;
  if (it.source === "shop" || (typeof getShopItem === "function" && getShopItem(it.id))) {
    return Boolean(state.ownedItems && state.ownedItems[it.id]);
  }
  if (it.source === "house" || getHouseItem(it.id)) {
    return Boolean(state.ownedHouseItems && state.ownedHouseItems[it.id]);
  }
  return Boolean(state.ownedPetStyles && state.ownedPetStyles[it.id]);
}

function getTrophyById(id) {
  if (typeof HOUSE_DATA === "undefined" || !HOUSE_DATA || !Array.isArray(HOUSE_DATA.trophies)) return null;
  return HOUSE_DATA.trophies.find((t) => t.id === id) || null;
}

function unlockTrophy(id) {
  const tr = getTrophyById(id);
  if (!tr || typeof state === "undefined" || !state) return null;
  state.unlockedTrophies = state.unlockedTrophies || {};
  if (!state.unlockedTrophies[id]) {
    state.unlockedTrophies[id] = new Date().toISOString();
    if (typeof saveState === "function") saveState();
  }
  return tr;
}

function getBeltMilestoneTrophy(disc, beltKey) {
  if (typeof HOUSE_DATA === "undefined" || !HOUSE_DATA || !Array.isArray(HOUSE_DATA.trophies)) return null;
  return HOUSE_DATA.trophies.find((t) => t.disc === disc && t.belt === beltKey) || null;
}

function getDicteeTrophy(listId) {
  if (typeof HOUSE_DATA === "undefined" || !HOUSE_DATA || !Array.isArray(HOUSE_DATA.trophies)) return null;
  return HOUSE_DATA.trophies.find((t) => t.listId === listId || t.id === `trophy-dictee-${listId}`) || null;
}

function toggleWishlistItem(itemId) {
  if (typeof state === "undefined" || !state) return;
  state.wishlistItemId = state.wishlistItemId === itemId ? null : itemId;
  if (typeof sfx !== "undefined") sfx.tap();
  if (typeof saveState === "function") saveState();
  renderWishlistBanner("map-wishlist-wrap");
  renderWishlistBanner("bp-res-wishlist");
  renderWishlistBanner("res-wishlist");
  renderWorldHudMeta();
  if (typeof renderAvatarWishlistSummary === "function") renderAvatarWishlistSummary();
}

function goToWishlistTarget(it) {
  if (!it) return;
  if (typeof closeModal === "function") {
    closeModal("modal-quests");
    closeModal("modal-compass");
  }
  if (it.source === "house") {
    activeHouseCat = it.cat || "furniture";
    state.house = state.house || {};
    const unlocked = getUnlockedHouseRooms();
    if (it.room && unlocked[it.room] !== false) {
      state.house.activeRoom = it.room;
    }
    if (typeof enterLandmark === "function") {
      enterLandmark("house");
      setHouseModeUi("decorate");
    } else {
      houseUiMode = "decorate";
      if (typeof World25D !== "undefined" && typeof World25D.setSceneMode === "function") {
        World25D.setSceneMode("house");
      }
      setHouseModeUi("decorate");
      if (typeof showScreen === "function") showScreen("screen-map");
    }
  } else if (it.source === "petStyle") {
    if (typeof World25D !== "undefined" && typeof World25D.setPaused === "function") World25D.setPaused(true);
    if (typeof openAvatarView === "function") openAvatarView("pets");
  } else {
    if (typeof World25D !== "undefined" && typeof World25D.setPaused === "function") World25D.setPaused(true);
    if (typeof openAvatarView === "function") openAvatarView("avatar", it.cat || "outfit");
  }
}

function renderWishlistBanner(containerId) {
  const el = document.getElementById(containerId);
  if (!el || typeof state === "undefined" || !state) return;

  if (!state.wishlistItemId) {
    el.innerHTML = "";
    el.classList.add("hidden");
    return;
  }
  const it = getAnyCatalogItem(state.wishlistItemId);
  if (!it || isCatalogItemOwned(it)) {
    state.wishlistItemId = null;
    if (typeof saveState === "function") saveState();
    el.innerHTML = "";
    el.classList.add("hidden");
    return;
  }

  const needC = it.coins || 0;
  const needG = it.gems || 0;
  const haveC = state.coins || 0;
  const haveG = state.gems || 0;
  const missC = Math.max(0, needC - haveC);
  const missG = Math.max(0, needG - haveG);
  const totalW = needC + needG * 60;
  const haveW = Math.min(needC, haveC) + Math.min(needG, haveG) * 60;
  const pct = totalW > 0 ? Math.min(100, Math.round((haveW / totalW) * 100)) : 100;
  const ready = missC === 0 && missG === 0;

  const iconHtml = it.color
    ? `<span class="swatch-dot" style="background:${it.color}; width:28px; height:28px; flex-shrink:0;"></span>`
    : `<span style="font-size:1.55rem; line-height:1;">${escHtml(it.emoji || "⭐")}</span>`;

  const priceTxt = [needC ? `${needC} 🪙` : "", needG ? `${needG} 💎` : ""].filter(Boolean).join(" + ");
  const missTxt = ready
    ? "🎉 Tu as assez de trésors pour l'obtenir !"
    : `Il te manque ${missC ? `${missC} 🪙` : ""}${missC && missG ? " et " : ""}${missG ? `${missG} 💎` : ""}`;

  el.classList.remove("hidden");
  el.innerHTML = `
    <div class="wishlist-banner ${ready ? "ready" : ""}">
      <div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">
        ${iconHtml}
        <div style="min-width:0; flex:1;">
          <div style="font-weight:900; font-size:0.94rem; color:var(--ink);">⭐ Mon objectif : ${escHtml(it.name)} <span class="subtle-note">(${priceTxt})</span></div>
          <div class="subtle-note" style="margin-bottom:5px;">${missTxt}</div>
          <div class="progress-bar" style="height:8px;"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
      </div>
      <div class="chips-row" style="flex-shrink:0;">
        ${ready ? `<button type="button" class="btn btn-good btn-sm" data-wish-go="1">🛒 Obtenir →</button>` : ""}
        <button type="button" class="icon-btn" style="min-width:36px; min-height:36px; font-size:0.9rem;" data-wish-clear="1" title="Retirer l'objectif">✕</button>
      </div>
    </div>
  `;

  const goBtn = el.querySelector("[data-wish-go]");
  if (goBtn) {
    goBtn.addEventListener("click", () => {
      sfx.tap();
      goToWishlistTarget(it);
    });
  }
  const clearBtn = el.querySelector("[data-wish-clear]");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => toggleWishlistItem(it.id));
  }
}

let activeParcoursTab = "todo";

function getListShortLabel(l) {
  if (!l) return "";
  const map = {
    "grande-muraille": "O1 Chine",
    "princesse-grenouille": "O2 Russie",
    "taj-mahal": "O3 Inde",
    "wayang-kulit": "O4 Indonésie",
    "voisin-totoro": "O5 Japon",
    "burj-khalifa": "O6 Dubaï",
    "masque-dogon": "O7 Mali",
    "palais-fes": "O8 Fès",
    "conte-griots": "O9 Sénégal",
    "sphinx-gizeh": "O10 Égypte"
  };
  if (map[l.id]) return map[l.id];
  return [l.code, l.country || l.title].filter(Boolean).join(" ").trim();
}

function getListNextStepMeta(l, stOverride = null, tierOverride = null) {
  const st = stOverride || ((typeof state !== "undefined" && state) ? state : {});
  const words = Array.isArray(l?.words) ? l.words : [];
  const total = words.length;
  const masteredCount = words.filter((w) => st.mastered?.[w.id]).length;
  const seenCount = words.filter((w) => st.seen?.[w.id]).length;
  const steps = st.listSteps?.[l?.id] || {};
  const listComplete = total > 0 && masteredCount >= total;
  const isStarted = !listComplete && (seenCount > 0 || masteredCount > 0 || Boolean(steps.learn || steps.quiz || steps.scramble || steps.dictation));

  const tierMax = Number(tierOverride !== null ? tierOverride : (st.tierFilter || 1));
  const selWords = words.filter((w) => (w.tier || 1) <= tierMax);
  const selTotal = selWords.length || total;
  const selSeen = selWords.length ? selWords.filter((w) => st.seen?.[w.id]).length : seenCount;
  const learnDone = selTotal > 0 && selSeen >= selTotal;

  let nextStep;
  if (listComplete) {
    nextStep = { mode: null, label: "Terminée 🎉", messageSuffix: "est 100 % maîtrisée !" };
  } else if (!learnDone && !steps.learn) {
    nextStep = selSeen > 0
      ? { mode: "learn", label: `Découvrir (${selSeen}/${selTotal} vus)`, messageSuffix: "termine l'étape Découvrir !" }
      : { mode: "learn", label: "Découvrir les mots", messageSuffix: "commence par Découvrir !" };
  } else if (!steps.quiz) {
    nextStep = { mode: "quiz", label: "Quiz des pièges", messageSuffix: "passe à l'étape Quiz !" };
  } else if (!steps.scramble) {
    nextStep = { mode: "scramble", label: "Lettres en vrac", messageSuffix: "passe à l'étape Lettres en vrac !" };
  } else if (!steps.dictation) {
    nextStep = { mode: "dictation", label: "Dictée intégrale", messageSuffix: "passe à l'étape Dictée !" };
  } else {
    nextStep = { mode: "dictation", label: `Niveaux 2 & 3 (${masteredCount}/${total})`, messageSuffix: `encore ${total - masteredCount} mot(s) à maîtriser !` };
  }

  return {
    total,
    masteredCount,
    seenCount,
    selTotal,
    selSeen,
    learnDone,
    steps,
    listComplete,
    isStarted,
    nextStep
  };
}

function getNextPedagogicalAction() {
  const st = (typeof state !== "undefined" && state) ? state : {};

  // 1. Daily or weekly quest ready to claim
  const dq = st.dailyQuest || { target: 10, progress: 0, claimed: false };
  const wq = st.weeklyQuest || { target: 5, progress: 0, claimed: false };
  if ((!dq.claimed && dq.progress >= dq.target) || (!wq.claimed && wq.progress >= wq.target)) {
    return {
      landmarkId: "dictees",
      kind: "quest",
      title: "Coffre de quête prêt !",
      message: "Coffre de quête prêt à ouvrir 🎁 !",
      ctaLabel: "🎁 Ouvrir le coffre",
      listId: null,
      beltId: null,
      disc: null,
      lessonId: null
    };
  }

  // 2. Affordable wishlist item
  if (st.wishlistItemId) {
    const wish = getAnyCatalogItem(st.wishlistItemId);
    if (wish && !isCatalogItemOwned(wish)) {
      const missC = Math.max(0, (wish.coins || 0) - (st.coins || 0));
      const missG = Math.max(0, (wish.gems || 0) - (st.gems || 0));
      if (missC === 0 && missG === 0) {
        return {
          landmarkId: wish.source === "house" ? "house" : "avatar",
          kind: "wishlist",
          title: wish.name,
          message: `Tu peux obtenir « ${wish.name} » ⭐ dès maintenant !`,
          ctaLabel: "🛒 Obtenir",
          listId: null,
          beltId: null,
          disc: null,
          lessonId: null
        };
      }
    }
  }

  const discs = [
    { key: "homophones", label: "Homophones", emoji: "🎯", pack: typeof HOMOPHONES_DATA !== "undefined" ? HOMOPHONES_DATA : null },
    { key: "conjugaison", label: "Conjugaison", emoji: "⚡", pack: typeof CONJUGAISON_DATA !== "undefined" ? CONJUGAISON_DATA : null },
    { key: "grammaire", label: "Grammaire", emoji: "🔍", pack: typeof GRAMMAIRE_DATA !== "undefined" ? GRAMMAIRE_DATA : null }
  ];

  // 3. Started belt not yet passed (exam ready > practice ready > cards in progress)
  for (const d of discs) {
    for (const b of (d.pack?.belts || [])) {
      const bp = st.beltsProgress?.[b.id];
      if (bp && bp.practicePassed && !bp.passed) {
        return {
          landmarkId: d.key,
          kind: "belt",
          title: `${d.label} • ${b.label}`,
          message: `${d.label} • ${b.label} : examen prêt à passer 🥋 !`,
          ctaLabel: "🥋 Passer l'examen",
          listId: null,
          beltId: b.id,
          disc: d.key,
          lessonId: null
        };
      }
    }
  }
  for (const d of discs) {
    for (const b of (d.pack?.belts || [])) {
      const bp = st.beltsProgress?.[b.id];
      const perf = Math.min(3, bp?.perfectCards || (bp?.trainedPassed ? 3 : 0));
      if (bp && !bp.passed && (perf >= 3 || bp.trainedPassed) && !bp.practicePassed) {
        return {
          landmarkId: d.key,
          kind: "belt",
          title: `${d.label} • ${b.label}`,
          message: `${d.label} • ${b.label} : Défi Pratique débloqué ⚡ !`,
          ctaLabel: "⚡ Défi Pratique",
          listId: null,
          beltId: b.id,
          disc: d.key,
          lessonId: null
        };
      }
    }
  }
  for (const d of discs) {
    for (const b of (d.pack?.belts || [])) {
      const bp = st.beltsProgress?.[b.id];
      const perf = Math.min(3, bp?.perfectCards || (bp?.trainedPassed ? 3 : 0));
      if (bp && !bp.passed && (bp.lessonDone || bp.trained || perf > 0 || bp.practiced)) {
        const left = Math.max(1, 3 - perf);
        const message = (bp.lessonDone && perf === 0 && !bp.trained)
          ? `${d.label} • ${b.label} : leçon lue — place aux 3 cartes !`
          : `${d.label} • ${b.label} : encore ${left} carte${left > 1 ? "s" : ""} sans faute !`;
        return {
          landmarkId: d.key,
          kind: "belt",
          title: `${d.label} • ${b.label}`,
          message,
          ctaLabel: "▶ Continuer",
          listId: null,
          beltId: b.id,
          disc: d.key,
          lessonId: null
        };
      }
    }
  }

  // 4. Started dictée list not yet completed
  const lists = (typeof allLists === "function") ? allLists() : [];
  for (const l of lists) {
    const meta = getListNextStepMeta(l, st);
    if (!meta.listComplete && meta.isStarted) {
      const shortLbl = getListShortLabel(l);
      return {
        landmarkId: "dictees",
        kind: "dictee",
        title: `${l.title} (${shortLbl})`,
        message: `Dictée ${shortLbl} : ${meta.nextStep.messageSuffix}`,
        ctaLabel: "▶ Continuer",
        listId: l.id,
        beltId: null,
        disc: null,
        lessonId: l.lessonId || null
      };
    }
  }

  // 5. Words waiting in reviewQueue
  const revCount = Object.keys(st.reviewQueue || {}).filter((id) => typeof findWordById === "function" && findWordById(id)).length;
  if (revCount >= 3) {
    return {
      landmarkId: "dictees",
      kind: "review",
      title: "Mots à revoir",
      message: `${revCount} mots à revoir au Port des Dictées 📖 !`,
      ctaLabel: "🔁 Revoir mes mots",
      listId: null,
      beltId: null,
      disc: null,
      lessonId: null
    };
  }

  // 6. New player (nothing started yet across dictées & belts)
  const hasAnyDicteeActivity = lists.some((l) => {
    const meta = getListNextStepMeta(l, st);
    return meta.listComplete || meta.isStarted;
  });
  const hasAnyBeltActivity = discs.some((d) => (d.pack?.belts || []).some((b) => {
    const bp = st.beltsProgress?.[b.id];
    return bp && (bp.passed || bp.lessonDone || bp.trained || (bp.perfectCards || 0) > 0 || bp.practiced);
  }));
  if (!hasAnyDicteeActivity && !hasAnyBeltActivity) {
    const firstList = lists.find((l) => l.id === "grande-muraille") || lists[0] || null;
    const firstShort = firstList ? getListShortLabel(firstList) : "O1 Chine";
    return {
      landmarkId: "dictees",
      kind: "dictee",
      title: firstList ? `${firstList.title} (${firstShort})` : "Dictée O1 Chine",
      message: `Commence ton 1er voyage : Dictée ${firstShort} (Niveau 1) !`,
      ctaLabel: `▶ Commencer ${firstShort}`,
      listId: firstList ? firstList.id : "grande-muraille",
      beltId: null,
      disc: null,
      lessonId: firstList?.lessonId || "O.1"
    };
  }

  // 7. Next unstarted belt in the least advanced discipline
  const sortedDiscs = discs.slice().sort((a, b) => {
    const ca = typeof countEarnedBelts === "function" ? countEarnedBelts(a.key) : 0;
    const cb = typeof countEarnedBelts === "function" ? countEarnedBelts(b.key) : 0;
    return ca - cb;
  });
  for (const d of sortedDiscs) {
    const nextBelt = (d.pack?.belts || []).find((b) => !st.beltsProgress?.[b.id]?.passed);
    if (nextBelt) {
      return {
        landmarkId: d.key,
        kind: "belt",
        title: `${d.label} • ${nextBelt.label}`,
        message: `${d.label} : commence la ${nextBelt.label} !`,
        ctaLabel: "▶ Commencer",
        listId: null,
        beltId: nextBelt.id,
        disc: d.key,
        lessonId: null
      };
    }
  }

  // Fallback if all 33 belts passed: next uncompleted dictée or lesson
  const nextList = lists.find((l) => !getListNextStepMeta(l, st).listComplete);
  if (nextList) {
    const shortLbl = getListShortLabel(nextList);
    return {
      landmarkId: "dictees",
      kind: "dictee",
      title: `${nextList.title} (${shortLbl})`,
      message: `Découvre la dictée ${shortLbl} !`,
      ctaLabel: "▶ Ouvrir",
      listId: nextList.id,
      beltId: null,
      disc: null,
      lessonId: nextList.lessonId || null
    };
  }

  const lessonsArr = (typeof LESSONS_DATA !== "undefined" && Array.isArray(LESSONS_DATA.lessons)) ? LESSONS_DATA.lessons : [];
  const nextLes = lessonsArr.find((les) => !st.completedLessons?.[les.id]);
  if (nextLes) {
    return {
      landmarkId: "lessons",
      kind: "lesson",
      title: `${nextLes.code} — ${nextLes.title}`,
      message: `Valide la leçon ${nextLes.code} dans le Grimoire 📜 !`,
      ctaLabel: "▶ Ouvrir la leçon",
      listId: null,
      beltId: null,
      disc: null,
      lessonId: nextLes.id
    };
  }

  return {
    landmarkId: "lessons",
    kind: "explore",
    title: "Atlas d'Azuria",
    message: "Explore le Planisphère, le Grimoire 📜 ou Ma Maison 🏡 !",
    ctaLabel: "📜 Explorer",
    listId: null,
    beltId: null,
    disc: null,
    lessonId: null
  };
}

function runNextPedagogicalAction() {
  const act = getNextPedagogicalAction();
  if (!act) return;
  if (act.kind === "quest") {
    if (typeof renderQuestMap === "function") renderQuestMap();
    if (typeof openModal === "function") openModal("modal-quests");
    return;
  }
  if (act.kind === "wishlist") {
    const wish = (typeof state !== "undefined" && state.wishlistItemId) ? getAnyCatalogItem(state.wishlistItemId) : null;
    if (wish) {
      goToWishlistTarget(wish);
      return;
    }
  }
  if (act.kind === "dictee" && act.listId && typeof openDicteeList === "function") {
    openDicteeList(act.listId);
    return;
  }
  if (act.kind === "belt" && act.disc && typeof openBeltMap === "function") {
    openBeltMap(act.disc);
    const pack = typeof getDisciplinePack === "function" ? getDisciplinePack(act.disc) : null;
    const bObj = (pack?.belts || []).find((b) => b.id === act.beltId);
    if (bObj && typeof openBeltMissionModal === "function") {
      openBeltMissionModal(act.disc, bObj);
    }
    return;
  }
  if (act.kind === "lesson" && act.lessonId && typeof openLessonsScreen === "function") {
    openLessonsScreen(act.lessonId);
    return;
  }
  if (typeof enterLandmark === "function") {
    enterLandmark(act.landmarkId || "dictees");
  }
}

function buildCoachAdviceText() {
  const st = (typeof state !== "undefined" && state) ? state : {};
  const petId = st.avatar?.pet;
  const hasPet = petId && petId !== "pet-none";
  const petName = hasPet ? getPetCustom(petId).name : "Ton coach";
  const prefix = hasPet ? `🐾 ${petName} : ` : "🦉 Coach : ";
  const act = getNextPedagogicalAction();
  return `${prefix}${act.message}`;
}

function _getHouseLessonsProgress() {
  const lessonsArr = (typeof LESSONS_DATA !== "undefined" && LESSONS_DATA && Array.isArray(LESSONS_DATA.lessons))
    ? LESSONS_DATA.lessons
    : [];
  const totalLessons = lessonsArr.length || 24;
  const completedMap = (typeof state !== "undefined" && state && state.completedLessons) ? state.completedLessons : {};
  const doneLessons = lessonsArr.length
    ? lessonsArr.filter((l) => Boolean(completedMap[l.id])).length
    : Object.values(completedMap).filter(Boolean).length;
  return { doneLessons, totalLessons };
}

function renderCompassLocations(stats) {
  const petId = state.avatar?.pet;
  const petLabel = (petId && petId !== "pet-none") ? getPetCustom(petId).name : "Azuro";
  const lessonProg = (stats && typeof stats.doneLessons === "number" && typeof stats.totalLessons === "number")
    ? { doneLessons: stats.doneLessons, totalLessons: stats.totalLessons }
    : _getHouseLessonsProgress();

  const locations = [
    {
      id: "dictees", family: "dictees", emoji: "📖", title: "Port des Dictées",
      sub: `${stats.totalMastered} / ${stats.totalWords} mots maîtrisés`,
      pct: stats.totalWords ? Math.round((stats.totalMastered / stats.totalWords) * 100) : 0
    },
    {
      id: "lessons", family: "learning", emoji: "📜", title: "Grimoire des Leçons",
      sub: `${lessonProg.doneLessons} / ${lessonProg.totalLessons} leçons réussies`,
      pct: lessonProg.totalLessons ? Math.min(100, Math.round((lessonProg.doneLessons / lessonProg.totalLessons) * 100)) : 0
    },
    {
      id: "homophones", family: "learning", emoji: "🎯", title: "Dojo Homophones",
      sub: `${stats.hBelts} / 11 ceintures`,
      pct: Math.round((stats.hBelts / 11) * 100)
    },
    {
      id: "conjugaison", family: "learning", emoji: "⚡", title: "Tour Conjugaison",
      sub: `${stats.cBelts} / 11 ceintures`,
      pct: Math.round((stats.cBelts / 11) * 100)
    },
    {
      id: "grammaire", family: "learning", emoji: "🔍", title: "Château Grammaire",
      sub: `${stats.gBelts} / 11 ceintures`,
      pct: Math.round((stats.gBelts / 11) * 100)
    },
    {
      id: "house", family: "universe", emoji: "🏡", title: "Ma Maison",
      sub: `${stats.houseOwned} décos • ${stats.trophyCount} 🏆`,
      pct: Math.min(100, Math.round((stats.trophyCount / Math.max(1, stats.totalTrophies)) * 100))
    },
    {
      id: "avatar", family: "universe", emoji: "🛍️", title: "Avatar & Familiers",
      sub: `Tenues & Studio (${petLabel})`,
      pct: Math.min(100, Object.keys(state.ownedItems || {}).length * 10)
    }
  ];

  const el = document.getElementById("compass-grid");
  if (!el) return;
  el.innerHTML = "";
  locations.forEach((loc) => {
    const card = document.createElement("div");
    card.className = `compass-card family-${loc.family}`;
    card.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        <div style="font-size:1.75rem; line-height:1;">${loc.emoji}</div>
        <div style="min-width:0; flex:1;">
          <strong style="display:block; font-size:0.95rem;">${escHtml(loc.title)}</strong>
          <span class="subtle-note">${escHtml(loc.sub)}</span>
        </div>
      </div>
      <div class="progress-bar" style="height:8px;"><div class="progress-fill" style="width:${loc.pct}%"></div></div>
      <div class="chips-row" style="justify-content:space-between;">
        <button type="button" class="btn btn-primary btn-sm js-compass-enter">Entrer →</button>
        <button type="button" class="btn btn-soft btn-sm js-compass-tp" title="Aller devant le bâtiment">🚶 Y aller</button>
      </div>
    `;
    card.querySelector(".js-compass-enter").addEventListener("click", (e) => {
      e.stopPropagation();
      sfx.tap();
      if (typeof closeModal === "function") closeModal("modal-compass");
      if (typeof enterLandmark === "function") enterLandmark(loc.id);
    });
    card.querySelector(".js-compass-tp").addEventListener("click", (e) => {
      e.stopPropagation();
      sfx.tap();
      if (typeof closeModal === "function") closeModal("modal-compass");
      if (typeof showScreen === "function") showScreen("screen-map");
      if (typeof World25D !== "undefined") {
        if (typeof World25D.setSceneMode === "function") World25D.setSceneMode("world");
        if (typeof World25D.teleportToLandmark === "function") World25D.teleportToLandmark(loc.id);
      }
      renderHouseBarVisibility();
    });
    card.addEventListener("click", () => {
      sfx.tap();
      if (typeof closeModal === "function") closeModal("modal-compass");
      if (typeof enterLandmark === "function") enterLandmark(loc.id);
    });
    el.appendChild(card);
  });
}

function switchParcoursTab(tabKey = "todo") {
  activeParcoursTab = ["todo", "belts", "badges"].includes(tabKey) ? tabKey : "todo";
  document.querySelectorAll("#parcours-tabs [data-parcours-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.parcoursTab === activeParcoursTab);
  });
  const pTodo = document.getElementById("parcours-pane-todo");
  const pBelts = document.getElementById("parcours-pane-belts");
  const pBadges = document.getElementById("parcours-pane-badges");
  if (pTodo) pTodo.classList.toggle("hidden", activeParcoursTab !== "todo");
  if (pBelts) pBelts.classList.toggle("hidden", activeParcoursTab !== "belts");
  if (pBadges) pBadges.classList.toggle("hidden", activeParcoursTab !== "badges");
}

function renderParcoursModal() {
  if (typeof state === "undefined" || !state) return;
  switchParcoursTab(activeParcoursTab);

  const discs = [
    { key: "homophones", label: "🎯 Homophones", short: "Homophones", pack: typeof HOMOPHONES_DATA !== "undefined" ? HOMOPHONES_DATA : null },
    { key: "conjugaison", label: "⚡ Conjugaison", short: "Conjugaison", pack: typeof CONJUGAISON_DATA !== "undefined" ? CONJUGAISON_DATA : null },
    { key: "grammaire", label: "🔍 Grammaire", short: "Grammaire", pack: typeof GRAMMAIRE_DATA !== "undefined" ? GRAMMAIRE_DATA : null }
  ];
  const lists = (typeof allLists === "function") ? allLists() : [];
  const lessons = (typeof LESSONS_DATA !== "undefined" && Array.isArray(LESSONS_DATA.lessons)) ? LESSONS_DATA.lessons : [];

  const inProgressItems = [];
  const todoItems = [];

  // A. Belts in progress vs next unstarted belt per discipline
  discs.forEach((d) => {
    const belts = d.pack?.belts || [];
    let addedNextTodo = false;
    belts.forEach((b) => {
      const bp = state.beltsProgress?.[b.id];
      const perf = Math.min(3, bp?.perfectCards || (bp?.trainedPassed ? 3 : 0));
      const isPassed = Boolean(bp?.passed);
      const isStarted = !isPassed && Boolean(bp && (bp.lessonDone || bp.trained || perf > 0 || bp.practiced || bp.trainedPassed || bp.practicePassed));
      if (isStarted) {
        let sub = "";
        let pct = 15;
        let pillCls = "is-progress";
        let pillTxt = `⏳ En cours (${perf}/3)`;
        if (bp.practicePassed) {
          sub = "Étape 4/4 • Défi Pratique validé ! Il ne reste plus que l'Examen de ceinture 🥋.";
          pct = 88;
          pillCls = "is-ready";
          pillTxt = "🥋 Examen prêt !";
        } else if (perf >= 3 || bp.trainedPassed) {
          sub = "Étape 3/4 • 3 cartes validées ! Réussis le Défi Pratique (8/10) pour ouvrir l'examen.";
          pct = 64;
          pillCls = "is-ready";
          pillTxt = "⚡ Défi prêt !";
        } else if (bp.lessonDone && perf === 0 && !bp.trained) {
          sub = "Étape 2/4 • Leçon lue ! Valide maintenant 3 cartes sans faute (5/5).";
          pct = 20;
          pillCls = "is-progress";
          pillTxt = "🃏 3 cartes";
        } else {
          const left = Math.max(1, 3 - perf);
          sub = `Étape 2/4 • Encore ${left} carte${left > 1 ? "s" : ""} sans faute (5/5), puis Défi et Examen.`;
          pct = Math.max(22, 18 + Math.round((perf / 3) * 40));
        }
        inProgressItems.push({
          title: `${d.short} • ${b.label}`,
          sub,
          pct,
          pillCls,
          pillTxt,
          cta: "▶ Continuer",
          onClick: () => {
            if (typeof closeModal === "function") closeModal("modal-quests");
            if (typeof openBeltMap === "function") openBeltMap(d.key);
            if (typeof openBeltMissionModal === "function") openBeltMissionModal(d.key, b);
          }
        });
      } else if (!isPassed && !addedNextTodo) {
        addedNextTodo = true;
        const objText = typeof getBeltObjectiveText === "function" ? getBeltObjectiveText(b) : (b.shortTitle || "Nouvelle ceinture");
        todoItems.push({
          title: `${d.short} • ${b.label}`,
          sub: `${objText} (Leçon → 3 cartes → Défi → Examen).`,
          pct: 0,
          pillCls: "is-new",
          pillTxt: "🆕 À commencer",
          cta: "▶ Commencer",
          onClick: () => {
            if (typeof closeModal === "function") closeModal("modal-quests");
            if (typeof openBeltMap === "function") openBeltMap(d.key);
            if (typeof openBeltMissionModal === "function") openBeltMissionModal(d.key, b);
          }
        });
      }
    });
  });

  // B. Dictées in progress vs next unstarted dictées
  let todoDicteesAdded = 0;
  lists.forEach((l) => {
    const meta = getListNextStepMeta(l, state);
    const shortLbl = getListShortLabel(l);
    if (!meta.listComplete && meta.isStarted) {
      const pct = meta.total > 0
        ? (meta.masteredCount > 0 ? Math.round((meta.masteredCount / meta.total) * 100) : Math.max(8, Math.round((meta.seenCount / meta.total) * 28)))
        : 10;
      inProgressItems.push({
        title: `${l.emoji || "📖"} ${shortLbl ? shortLbl + " — " : ""}${l.title}`,
        sub: `${meta.masteredCount} / ${meta.total} mots maîtrisés • Prochaine étape : ${meta.nextStep.label}`,
        pct,
        pillCls: "is-progress",
        pillTxt: "⏳ En cours",
        cta: "▶ Continuer",
        onClick: () => {
          if (typeof closeModal === "function") closeModal("modal-quests");
          if (typeof openDicteeList === "function") openDicteeList(l.id);
        }
      });
    } else if (!meta.listComplete && !meta.isStarted && todoDicteesAdded < 2) {
      todoDicteesAdded++;
      todoItems.push({
        title: `${l.emoji || "📖"} ${shortLbl ? shortLbl + " — " : ""}${l.title}`,
        sub: `Voyage de ${meta.total} mots • Commence au Niveau 1 (mots en gras).`,
        pct: 0,
        pillCls: "is-new",
        pillTxt: "🆕 Pas commencée",
        cta: "▶ Commencer",
        onClick: () => {
          if (typeof closeModal === "function") closeModal("modal-quests");
          if (typeof openDicteeList === "function") openDicteeList(l.id);
        }
      });
    }
  });

  // C. Lessons opened without validated quiz + next unstarted lessons
  let todoLessonsAdded = 0;
  lessons.forEach((les) => {
    const isDone = Boolean(state.completedLessons?.[les.id]);
    const isOpened = Boolean(state.openedLessons?.[les.id]);
    if (!isDone && isOpened) {
      inProgressItems.push({
        title: `📜 ${les.code || les.id} — ${les.title}`,
        sub: "Fiche déjà lue ! Réussis 2 / 3 au mini-quiz pour la valider (+10 🪙, +15 XP).",
        pct: 50,
        pillCls: "is-progress",
        pillTxt: "👀 Quiz à faire",
        cta: "▶ Passer le quiz",
        onClick: () => {
          if (typeof closeModal === "function") closeModal("modal-quests");
          if (typeof openLessonsScreen === "function") openLessonsScreen(les.id);
        }
      });
    } else if (!isDone && !isOpened && todoLessonsAdded < 2) {
      todoLessonsAdded++;
      todoItems.push({
        title: `📜 ${les.code || les.id} — ${les.title}`,
        sub: "Lis la règle et réussis le mini-quiz (2 / 3) pour gagner +10 🪙 et +15 XP.",
        pct: 0,
        pillCls: "is-new",
        pillTxt: "🆕 Nouvelle",
        cta: "▶ Commencer",
        onClick: () => {
          if (typeof closeModal === "function") closeModal("modal-quests");
          if (typeof openLessonsScreen === "function") openLessonsScreen(les.id);
        }
      });
    }
  });

  const renderCardList = (elId, arr, emptyMsg) => {
    const box = document.getElementById(elId);
    if (!box) return;
    box.innerHTML = "";
    if (!arr.length) {
      box.innerHTML = `<div class="subtle-note" style="grid-column:1/-1; padding:6px 2px;">${escHtml(emptyMsg)}</div>`;
      return;
    }
    arr.forEach((item) => {
      const card = document.createElement("div");
      const cardTone = item.pillCls === "is-ready" ? "is-ready" : item.pillCls === "is-progress" ? "is-progress" : "";
      card.className = `parcours-item-card ${cardTone}`.trim();
      card.innerHTML = `
        <div class="parcours-item-head">
          <div class="parcours-item-title">${escHtml(item.title)}</div>
          <span class="state-pill ${item.pillCls}">${escHtml(item.pillTxt)}</span>
        </div>
        <div class="parcours-item-sub">${escHtml(item.sub)}</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${item.pct}%"></div></div>
        <div class="parcours-item-foot">
          <span class="subtle-note">${item.pct}%</span>
          <button type="button" class="btn ${item.pillCls === "is-new" ? "btn-soft" : "btn-primary"} btn-sm js-parcours-go">${escHtml(item.cta)}</button>
        </div>
      `;
      card.querySelector(".js-parcours-go").addEventListener("click", () => {
        sfx.tap();
        item.onClick();
      });
      box.appendChild(card);
    });
  };

  renderCardList(
    "parcours-in-progress-list",
    inProgressItems,
    "Aucune activité en cours pour l'instant — choisis une nouvelle étape ci-dessous !"
  );
  renderCardList(
    "parcours-todo-list",
    todoItems,
    "🎉 Bravo ! Tu as déjà exploré toutes les étapes proposées !"
  );

  // Tab 2: 33 Belts Rack
  const rack = document.getElementById("parcours-belts-rack");
  const beltsSum = document.getElementById("parcours-belts-summary");
  const totalBeltsEarned = discs.reduce((acc, d) => acc + (typeof countEarnedBelts === "function" ? countEarnedBelts(d.key) : 0), 0);
  if (beltsSum) {
    beltsSum.textContent = `${totalBeltsEarned} / 33 ceintures obtenues — clique sur n'importe quelle ceinture pour t'entraîner ou passer l'examen.`;
  }
  if (rack) {
    rack.innerHTML = "";
    discs.forEach((d) => {
      const earnedDisc = typeof countEarnedBelts === "function" ? countEarnedBelts(d.key) : 0;
      const row = document.createElement("div");
      row.className = "dojo-rack-row";
      row.innerHTML = `<strong style="font-size:0.95rem;">${d.label} (${earnedDisc} / 11)</strong>`;
      const grid = document.createElement("div");
      grid.className = "dojo-belts-grid";
      (d.pack?.belts || []).forEach((b) => {
        const bp = state.beltsProgress?.[b.id];
        const earned = Boolean(bp?.passed);
        const perf = Math.min(3, bp?.perfectCards || (bp?.trainedPassed ? 3 : 0));
        const started = !earned && Boolean(bp && (bp.trained || perf > 0 || bp.practiced || bp.trainedPassed || bp.practicePassed));
        const icon = earned ? "✅" : started ? "⏳" : "🆕";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `dojo-belt-btn ${earned ? "earned" : ""}`;
        btn.innerHTML = `<div style="width:48px; height:30px;">${renderBeltSvg(b.belt, earned)}</div><span>${icon} ${escHtml(b.belt.replace("-", " "))}</span>`;
        btn.addEventListener("click", () => {
          sfx.tap();
          if (typeof closeModal === "function") closeModal("modal-quests");
          if (typeof openBeltMap === "function") openBeltMap(d.key);
          if (typeof openBeltMissionModal === "function") openBeltMissionModal(d.key, b);
        });
        grid.appendChild(btn);
      });
      row.appendChild(grid);
      rack.appendChild(row);
    });
  }

  // Tab 3: Badges & Trophies
  if (typeof checkBadges === "function") checkBadges();
  const trCount = Object.keys(state.unlockedTrophies || {}).length;
  const totalTr = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA?.trophies) ? HOUSE_DATA.trophies.length : 28;
  const trSum = document.getElementById("parcours-trophies-summary");
  const badgesList = (typeof BADGES_DEF !== "undefined" && Array.isArray(BADGES_DEF)) ? BADGES_DEF : [];
  const unlockedBadgesCount = badgesList.filter((b) => Boolean(state.unlockedBadges?.[b.id])).length;
  if (trSum) {
    trSum.textContent = `🏅 ${unlockedBadgesCount} / ${badgesList.length} badges d'aventure • 🏆 ${trCount} / ${totalTr} trophées exposés dans ta Maison`;
  }
  const bGrid = document.getElementById("parcours-badges-grid");
  if (bGrid) {
    bGrid.innerHTML = "";
    badgesList.forEach((b) => {
      const unlocked = Boolean(state.unlockedBadges?.[b.id]);
      const tile = document.createElement("div");
      tile.className = `badge-tile ${unlocked ? "unlocked" : ""}`;
      tile.innerHTML = `<div class="badge-emoji">${b.emoji}</div><div class="badge-title">${escHtml(b.title)}</div><div class="badge-desc">${escHtml(b.desc)}</div>`;
      bGrid.appendChild(tile);
    });
  }
}

function renderWorldHudMeta() {
  if (typeof updateTopbar === "function") updateTopbar();
  if (typeof state === "undefined" || !state) return;

  const lists = (typeof allLists === "function") ? allLists() : [];
  const totalMastered = Object.keys(state.mastered || {}).length;
  const totalWords = lists.reduce((acc, l) => acc + (l.words?.length || 0), 0);
  const hBelts = typeof countEarnedBelts === "function" ? countEarnedBelts("homophones") : 0;
  const cBelts = typeof countEarnedBelts === "function" ? countEarnedBelts("conjugaison") : 0;
  const gBelts = typeof countEarnedBelts === "function" ? countEarnedBelts("grammaire") : 0;
  const totalBelts = hBelts + cBelts + gBelts;
  const trophyCount = Object.keys(state.unlockedTrophies || {}).length;
  const totalTrophies = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA?.trophies) ? HOUSE_DATA.trophies.length : 28;
  const houseOwned = Object.keys(state.ownedHouseItems || {}).length;

  const act = typeof getNextPedagogicalAction === "function" ? getNextPedagogicalAction() : null;
  const petId = state.avatar?.pet;
  const hasPet = petId && petId !== "pet-none";
  const coachIconEl = document.getElementById("hud-coach-icon");
  const coachTextEl = document.getElementById("hud-coach-text");
  if (coachIconEl) coachIconEl.textContent = hasPet ? "🐾" : "🦉";
  if (coachTextEl) coachTextEl.textContent = act ? act.message : buildCoachAdviceText();

  const wishMini = document.getElementById("hud-wishlist-mini");
  if (wishMini) {
    const wishIt = state.wishlistItemId ? getAnyCatalogItem(state.wishlistItemId) : null;
    if (!wishIt || isCatalogItemOwned(wishIt)) {
      if (state.wishlistItemId) {
        state.wishlistItemId = null;
        if (typeof saveState === "function") saveState();
      }
      wishMini.classList.add("hidden");
      wishMini.innerHTML = "";
    } else {
      const needC = wishIt.coins || 0;
      const needG = wishIt.gems || 0;
      const haveC = state.coins || 0;
      const haveG = state.gems || 0;
      const ready = haveC >= needC && haveG >= needG;
      const totalW = needC + needG * 60;
      const haveW = Math.min(needC, haveC) + Math.min(needG, haveG) * 60;
      const pct = totalW > 0 ? Math.min(100, Math.round((haveW / totalW) * 100)) : 100;
      wishMini.classList.remove("hidden");
      wishMini.classList.toggle("ready", ready);
      wishMini.innerHTML = `
        <div>⭐ <strong>${escHtml(wishIt.name)}</strong> ${ready ? "— Prêt 🛒" : `(${pct}%)`}</div>
        <div class="progress-bar" style="height:6px;"><div class="progress-fill" style="width:${pct}%"></div></div>
      `;
    }
  }

  const dq = state.dailyQuest || { target: 10, progress: 0, claimed: false };
  const wq = state.weeklyQuest || { target: 5, progress: 0, claimed: false };
  const canClaimQuest = (!dq.claimed && dq.progress >= dq.target) || (!wq.claimed && wq.progress >= wq.target);
  const qDot = document.getElementById("hud-quests-dot");
  if (qDot) qDot.classList.toggle("hidden", !canClaimQuest);
  const mbnDot = document.getElementById("mbn-quests-dot");
  if (mbnDot) mbnDot.classList.toggle("hidden", !canClaimQuest);

  const coachText = buildCoachAdviceText();

  // Quests Modal content
  const avEl = document.getElementById("map-hero-avatar");
  if (avEl) avEl.innerHTML = renderAvatarSvg(state.avatar, 84);

  const nameEl = document.getElementById("map-hero-name");
  if (nameEl) nameEl.textContent = `Bonjour, ${state.heroName || "Exploratrice"} !`;

  const rankEl = document.getElementById("map-hero-rank");
  if (rankEl && typeof getExplorerRank === "function") rankEl.textContent = getExplorerRank();

  const lvlInfo = (typeof getHeroLevelInfo === "function")
    ? getHeroLevelInfo()
    : { level: state.level || 1, xpInLevel: 0, xpForNext: 100, pct: 0 };
  const curXp = lvlInfo.xpInLevel ?? lvlInfo.currentXp ?? 0;
  const nextXp = lvlInfo.xpForNext ?? lvlInfo.nextXp ?? 100;
  const xpPct = lvlInfo.pct ?? (nextXp ? Math.min(100, Math.round((curXp / nextXp) * 100)) : 0);

  const lvlBadge = document.getElementById("map-level-badge");
  if (lvlBadge) lvlBadge.textContent = `⭐ Niveau ${lvlInfo.level || 1}`;
  const xpText = document.getElementById("map-xp-text");
  if (xpText) xpText.textContent = `${curXp} / ${nextXp} XP`;
  const xpFill = document.getElementById("map-xp-fill");
  if (xpFill) xpFill.style.width = `${xpPct}%`;

  const statsEl = document.getElementById("map-stats-summary");
  if (statsEl) {
    statsEl.textContent = `${totalBelts} / 33 ceintures • ${totalMastered} / ${totalWords} mots • ${trophyCount} / ${totalTrophies} trophées`;
  }

  const streakDays = state.streakDays || { count: 0, lastDate: "" };
  const streakEl = document.getElementById("map-day-streak");
  if (streakEl) {
    const cnt = streakDays.count || 0;
    streakEl.textContent = cnt > 0 ? `🔥 ${cnt} jour${cnt > 1 ? "s" : ""} de suite` : "🌱 1re journée d'aventure";
  }

  const coachEl = document.getElementById("map-coach-bubble");
  if (coachEl) coachEl.textContent = coachText;

  renderWishlistBanner("map-wishlist-wrap");

  const dqPct = dq.target ? Math.min(100, Math.round((dq.progress / dq.target) * 100)) : 0;
  const dqTxt = document.getElementById("dq-progress-text");
  if (dqTxt) dqTxt.textContent = dq.claimed ? "Coffre du jour récupéré ✅" : `${dq.progress} / ${dq.target} bonnes réponses`;
  const dqFill = document.getElementById("dq-progress-fill");
  if (dqFill) dqFill.style.width = `${dqPct}%`;
  const dqBtn = document.getElementById("dq-claim-btn");
  if (dqBtn) dqBtn.classList.toggle("hidden", dq.claimed || dq.progress < dq.target);

  const wqPct = wq.target ? Math.min(100, Math.round((wq.progress / wq.target) * 100)) : 0;
  const wqTxt = document.getElementById("wq-progress-text");
  if (wqTxt) wqTxt.textContent = wq.claimed ? "Grand coffre de la semaine ouvert ✅" : `${wq.progress} / ${wq.target} sessions terminées`;
  const wqFill = document.getElementById("wq-progress-fill");
  if (wqFill) wqFill.style.width = `${wqPct}%`;
  const wqBtn = document.getElementById("wq-claim-btn");
  if (wqBtn) wqBtn.classList.toggle("hidden", wq.claimed || wq.progress < wq.target);

  const lessonProg = _getHouseLessonsProgress();
  renderCompassLocations({
    totalMastered, totalWords, hBelts, cBelts, gBelts, totalBelts, houseOwned, trophyCount, totalTrophies,
    doneLessons: lessonProg.doneLessons, totalLessons: lessonProg.totalLessons
  });
  renderParcoursModal();
}

function renderWorldMapHeroAndMap() {
  renderWorldHudMeta();
}

/* =========================================================================
   PER-ROOM SLOTS & UNLOCK LOGIC
   ========================================================================= */
function ensureHouseRoomSlots() {
  if (typeof state === "undefined" || !state) return {};
  state.house = state.house || {};
  const defaults = {
    salon: { wall_left: null, wall_right: null, floor_left: "furn-coussin-lecture", floor_center: "furn-tapis-nuage", floor_right: null, pet_spot: null, decor_front: null },
    chambre: { wall_left: null, floor_center: null, room_bed: null, room_desk: null, decor_front: null },
    trophies: { decor_front: null },
    jardin: { floor_left: null, wall_right: null, pet_spot: "furn-panier-douillet" }
  };
  if (!state.house.roomSlots || typeof state.house.roomSlots !== "object") {
    state.house.roomSlots = {};
  }
  Object.keys(defaults).forEach((rm) => {
    state.house.roomSlots[rm] = Object.assign({}, defaults[rm], state.house.roomSlots[rm] || {});
  });
  state.house.flips = state.house.flips || {};
  return state.house.roomSlots;
}

function getRoomSlotItem(roomId, slotKey) {
  const rs = ensureHouseRoomSlots();
  return (rs[roomId] && rs[roomId][slotKey]) ? rs[roomId][slotKey] : null;
}

function setRoomSlotItem(roomId, slotKey, itemId) {
  const rs = ensureHouseRoomSlots();
  if (!rs[roomId]) rs[roomId] = {};
  rs[roomId][slotKey] = itemId || null;
}

function isHouseItemEquipped(it) {
  if (!it || typeof state === "undefined" || !state.house) return false;
  const h = state.house;
  if (it.slot === "wall") return h.wall === it.id;
  if (it.slot === "floor") return h.floor === it.id;
  if (it.slot === "window") return h.window === it.id;
  const roomId = it.room || "salon";
  return getRoomSlotItem(roomId, it.slot) === it.id;
}

function getUnlockedHouseRooms() {
  const st = (typeof state !== "undefined" && state) ? state : {};
  const hasAnyBeltCard = Object.values(st.beltsProgress || {}).some((b) => b && (b.trained || (b.perfectCards || 0) > 0 || b.passed));
  const hasAnyBelt = Object.values(st.beltsProgress || {}).some((b) => b && b.passed);
  const hasAnyDictee = Object.values(st.listSteps || {}).some((s) => s && s.dictation);
  const hasPet = (st.avatar?.pet && st.avatar.pet !== "pet-none")
    || Object.keys(st.ownedItems || {}).some((id) => id.startsWith("pet-") && id !== "pet-none");
  return {
    salon: true,
    chambre: Boolean((st.xp || 0) >= 15 || hasAnyBeltCard),
    trophies: Boolean(Object.keys(st.unlockedTrophies || {}).length > 0 || hasAnyBelt || hasAnyDictee),
    jardin: Boolean((st.level || 1) >= 2 || hasPet)
  };
}

function renderHouseBarVisibility() {
  const isHouseMode = typeof World25D !== "undefined" && typeof World25D.getSceneMode === "function"
    ? World25D.getSceneMode() === "house"
    : false;
  document.body.classList.toggle("is-in-house", isHouseMode);
  const houseBar = document.getElementById("hud-house-bar");
  const worldStage = document.getElementById("world-25d-stage");
  const worldLayer = document.querySelector(".hud-world-layer");
  if (houseBar) houseBar.classList.toggle("hidden", !isHouseMode);
  if (worldStage) worldStage.classList.toggle("hidden", isHouseMode);
  if (worldLayer) worldLayer.classList.toggle("hidden", isHouseMode);
  if (!isHouseMode) {
    hideHouseToast();
    if (houseAnimRaf) {
      cancelAnimationFrame(houseAnimRaf);
      houseAnimRaf = 0;
    }
  }
}

/* =========================================================================
   2.5D DOLLHOUSE RENDERER (920x500 ULTRA-SMOOTH VECTOR ARCHITECTURE & 41 ITEMS)
   ========================================================================= */
function renderHouseWindowSvg(winId, x = 370, y = 58, w = 180, h = 142) {
  let sky = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#D6ECEB"/>
    <circle cx="${x + w - 34}" cy="${y + 32}" r="16" fill="#F5DE8A"/>
    <path d="M${x} ${y + h - 30} Q${x + w * 0.35} ${y + h - 50} ${x + w * 0.68} ${y + h - 32} T${x + w} ${y + h - 34} L${x + w} ${y + h} L${x} ${y + h} Z" fill="#A7C4A0"/>
    <circle cx="${x + 36}" cy="${y + h - 42}" r="16" fill="#2F6E5D"/><circle cx="${x + 54}" cy="${y + h - 48}" r="14" fill="#5D997D"/>`;
  if (winId === "win-mer") {
    sky = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#BEE0E6"/>
      <circle cx="${x + 40}" cy="${y + 30}" r="14" fill="#F6E39C"/>
      <path d="M${x} ${y + h - 48} Q${x + w * 0.5} ${y + h - 58} ${x + w} ${y + h - 48} L${x + w} ${y + h} L${x} ${y + h} Z" fill="#1B7A8C"/>
      <path d="M${x + w * 0.52} ${y + h - 48} L${x + w * 0.72} ${y + h - 48} L${x + w * 0.68} ${y + h - 38} L${x + w * 0.56} ${y + h - 38} Z" fill="#6D4C3D"/>
      <polygon points="${x + w * 0.62},${y + h - 50} ${x + w * 0.62},${y + h - 82} ${x + w * 0.73},${y + h - 52}" fill="#FAF6EC"/>`;
  } else if (winId === "win-montagne") {
    sky = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#DCECE8"/>
      <polygon points="${x + 4},${y + h} ${x + w * 0.36},${y + 44} ${x + w * 0.72},${y + h}" fill="#5F7E75"/>
      <polygon points="${x + w * 0.26},${y + 72} ${x + w * 0.36},${y + 44} ${x + w * 0.46},${y + 72}" fill="#FAF6EC"/>
      <polygon points="${x + w * 0.45},${y + h} ${x + w * 0.76},${y + 34} ${x + w},${y + h}" fill="#3E5C54"/>
      <polygon points="${x + w * 0.66},${y + 66} ${x + w * 0.76},${y + 34} ${x + w * 0.86},${y + 66}" fill="#FAF6EC"/>`;
  } else if (winId === "win-galaxie") {
    sky = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#152825"/>
      <circle cx="${x + w - 38}" cy="${y + 32}" r="15" fill="#F5DE8A"/>
      <circle cx="${x + w - 32}" cy="${y + 27}" r="13" fill="#152825"/>
      <circle cx="${x + 32}" cy="${y + 30}" r="2.5" fill="#FAF6EC"/><circle cx="${x + 70}" cy="${y + 52}" r="2.2" fill="#F5DE8A"/>
      <circle cx="${x + 98}" cy="${y + 26}" r="2.6" fill="#6EC2D0"/><circle cx="${x + 48}" cy="${y + 92}" r="2.2" fill="#C89B3C"/>
      <line x1="${x + 30}" y1="${y + 74}" x2="${x + 68}" y2="${y + 54}" stroke="#F5DE8A" stroke-width="2" stroke-linecap="round"/>`;
  }
  const midX = x + w / 2;
  const midY = y + h / 2;
  return `<g data-inspect-type="item" data-inspect-id="${escHtml(winId || "win-jardin")}" style="cursor:pointer;">
    ${sky}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="#FAF6EC" stroke-width="8"/>
    <rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="10" fill="none" stroke="#6D4C3D" stroke-width="3"/>
    <rect x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${h + 2}" rx="8" fill="none" stroke="#C89B3C" stroke-width="1.4"/>
    <line x1="${midX}" y1="${y}" x2="${midX}" y2="${y + h}" stroke="#FAF6EC" stroke-width="5"/>
    <line x1="${x}" y1="${midY}" x2="${x + w}" y2="${midY}" stroke="#FAF6EC" stroke-width="5"/>
    <path d="M${x - 4} ${y - 4} L${x + 28} ${y - 4} Q${x + 15} ${midY} ${x - 4} ${y + h + 4} Z" fill="#8FB39D" opacity="0.72"/>
    <path d="M${x + w + 4} ${y - 4} L${x + w - 28} ${y - 4} Q${x + w - 15} ${midY} ${x + w + 4} ${y + h + 4} Z" fill="#8FB39D" opacity="0.72"/>
    <line x1="${x - 8}" y1="${y - 6}" x2="${x + w + 8}" y2="${y - 6}" stroke="#C89B3C" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

function renderDoorPortalSvg(roomTarget, x, y, label, unlocked = true, side = "left") {
  const lockMsg = roomTarget === "chambre"
    ? "🔒 Chambre verrouillée : réussis 1 carte d'entraînement ou atteins 15 XP !"
    : roomTarget === "trophies"
      ? "🔒 Salle des Trophées verrouillée : décroche 1 ceinture ou maîtrise 1 dictée !"
      : "🔒 Jardin verrouillé : adopte 1 familier (45 🪙) ou atteins le Niveau 2 !";

  const w = 74;
  const h = 166;
  const knobX = side === "left" ? x + w - 14 : x + 14;
  const isGarden = roomTarget === "jardin";
  const frameFill = unlocked ? (isGarden ? "#D4ECEB" : "#6D4C3D") : "#5A6B65";
  const innerGlass = isGarden
    ? `<rect x="${x + 10}" y="${y + 12}" width="${w - 20}" height="${h - 46}" rx="6" fill="#CBE6EA" stroke="#FAF6EC" stroke-width="2.5"/>
       <path d="M${x + 10} ${y + h - 55} Q${x + w / 2} ${y + h - 72} ${x + w - 10} ${y + h - 55} L${x + w - 10} ${y + h - 34} L${x + 10} ${y + h - 34} Z" fill="#A7C4A0"/>`
    : `<rect x="${x + 10}" y="${y + 14}" width="${w - 20}" height="54" rx="4" fill="rgba(250,246,236,0.12)" stroke="#C89B3C" stroke-width="1" stroke-opacity="0.45"/>
       <rect x="${x + 10}" y="${y + 78}" width="${w - 20}" height="64" rx="4" fill="rgba(250,246,236,0.1)" stroke="#C89B3C" stroke-width="1" stroke-opacity="0.45"/>`;

  return `<g data-door-room="${roomTarget}" data-door-unlocked="${unlocked ? "1" : "0"}" data-lock-msg="${escHtml(lockMsg)}" style="cursor:pointer;">
    <rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 5}" rx="10" fill="#F1EADA" stroke="#6D4C3D" stroke-width="2.5"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${frameFill}" stroke="#4A3327" stroke-width="2"/>
    ${innerGlass}
    <circle cx="${knobX}" cy="${y + h * 0.56}" r="5" fill="#C89B3C" stroke="#6D4C3D" stroke-width="1.5"/>
    <g transform="translate(${x + w / 2}, ${y - 16})">
      <rect x="-44" y="-12" width="88" height="22" rx="10" fill="${unlocked ? "rgba(250,246,236,0.96)" : "rgba(28,43,39,0.92)"}" stroke="${unlocked ? "#2F6E5D" : "#C89B3C"}" stroke-width="1.8"/>
      <text x="0" y="3" text-anchor="middle" font-size="11" font-weight="900" fill="${unlocked ? "#1C2B27" : "#F6DF90"}">${unlocked ? label : "🔒 " + label}</text>
    </g>
  </g>`;
}

function renderHouseSlotItemSvg(roomId, slotKey, itemId, flipped = false) {
  if (!itemId) return "";
  const anch = ROOM_SLOT_ANCHORS[roomId] && ROOM_SLOT_ANCHORS[roomId][slotKey];
  if (!anch) return "";

  const ax = anch.x;
  const ay = anch.y;
  const flipTransform = flipped ? `translate(${ax}, 0) scale(-1, 1) translate(${-ax}, 0)` : "";

  // Draw item relative to center (0,0) around anchor (ax, ay) for crisp placement across all 4 rooms!
  let shape = "";

  // WALL ITEMS
  if (itemId === "furn-carte-etoiles") {
    shape = `<rect x="-66" y="-44" width="132" height="88" rx="8" fill="#182D29" stroke="#C89B3C" stroke-width="3.8"/>
      <line x1="-42" y1="-18" x2="-12" y2="2" stroke="#F4D57A" stroke-width="1.8" stroke-dasharray="3 3"/>
      <line x1="-12" y1="2" x2="18" y2="-20" stroke="#F4D57A" stroke-width="1.8" stroke-dasharray="3 3"/>
      <line x1="18" y1="-20" x2="46" y2="12" stroke="#F4D57A" stroke-width="1.8" stroke-dasharray="3 3"/>
      <circle cx="-42" cy="-18" r="4.5" fill="#F4D57A"/><circle cx="-12" cy="2" r="5" fill="#6EC2D0"/>
      <circle cx="18" cy="-20" r="4.5" fill="#F4D57A"/><circle cx="46" cy="12" r="4.5" fill="#A7C4A0"/>`;
  } else if (itemId === "furn-bibliotheque") {
    shape = `<rect x="-62" y="-36" width="124" height="205" rx="7" fill="#6D4C3D" stroke="#4A3327" stroke-width="2.5"/>
      <rect x="-52" y="-24" width="104" height="52" rx="3" fill="#8A6350"/>
      <rect x="-52" y="40" width="104" height="52" rx="3" fill="#8A6350"/>
      <rect x="-52" y="104" width="104" height="54" rx="3" fill="#8A6350"/>
      <rect x="-46" y="-14" width="14" height="42" rx="2" fill="#B86B5E"/>
      <rect x="-30" y="-8" width="12" height="36" rx="2" fill="#1B7A8C"/>
      <rect x="-16" y="-16" width="15" height="44" rx="2" fill="#C89B3C"/>
      <rect x="1" y="-6" width="13" height="34" rx="2" fill="#2F6E5D"/>
      <rect x="-44" y="50" width="16" height="42" rx="2" fill="#65889E"/>
      <rect x="-26" y="56" width="14" height="36" rx="2" fill="#C98A63"/>
      <circle cx="24" cy="70" r="16" fill="#1B7A8C" stroke="#C89B3C" stroke-width="2.2"/>
      <rect x="-42" y="114" width="18" height="44" rx="2" fill="#C89B3C"/>
      <rect x="-20" y="120" width="15" height="38" rx="2" fill="#5D8A73"/>`;
  } else if (itemId === "furn-guirlande-etoiles") {
    shape = `<path d="M-110 -48 Q-36 -8 40 -40 Q76 -18 112 -46" fill="none" stroke="#C89B3C" stroke-width="2.6"/>
      <polygon points="-68,-32 -65,-25 -58,-24 -63,-19 -62,-12 -68,-16 -74,-12 -73,-19 -78,-24 -71,-25" fill="#F5DE8A" stroke="#C89B3C" stroke-width="1"/>
      <polygon points="-10,-22 -7,-15 0,-14 -5,-9 -4,-2 -10,-6 -16,-2 -15,-9 -20,-14 -13,-15" fill="#F5DE8A" stroke="#C89B3C" stroke-width="1"/>
      <polygon points="48,-36 51,-29 58,-28 53,-23 54,-16 48,-20 42,-16 43,-23 38,-28 45,-29" fill="#F5DE8A" stroke="#C89B3C" stroke-width="1"/>
      <polygon points="94,-32 97,-25 104,-24 99,-19 100,-12 94,-16 88,-12 89,-19 84,-24 91,-25" fill="#F5DE8A" stroke="#C89B3C" stroke-width="1"/>`;
  } else if (itemId === "furn-horloge-hibou") {
    shape = `<line x1="0" y1="24" x2="0" y2="62" stroke="#6D4C3D" stroke-width="3"/>
      <circle cx="0" cy="68" r="8.5" fill="#C89B3C" stroke="#6D4C3D" stroke-width="1.8"/>
      <ellipse cx="0" cy="-2" rx="30" ry="32" fill="#6D4C3D" stroke="#4A3327" stroke-width="2.2"/>
      <polygon points="-22,-22 -28,-38 -10,-28" fill="#5A3E31"/>
      <polygon points="22,-22 28,-38 10,-28" fill="#5A3E31"/>
      <circle cx="0" cy="0" r="20" fill="#FAF6EC" stroke="#C89B3C" stroke-width="2.2"/>
      <line x1="0" y1="0" x2="0" y2="-13" stroke="#1C2B27" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="10" y2="5" stroke="#2F6E5D" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (itemId === "furn-etagere-fleurs") {
    shape = `<rect x="-52" y="10" width="104" height="12" rx="5" fill="#6D4C3D" stroke="#4A3327" stroke-width="2"/>
      <rect x="-34" y="-14" width="24" height="24" rx="5" fill="#C97B70"/>
      <circle cx="-22" cy="-23" r="9" fill="#E3A8B2"/><circle cx="-22" cy="-23" r="3.5" fill="#F5DE8A"/>
      <rect x="8" y="-16" width="24" height="26" rx="5" fill="#2F6E5D"/>
      <circle cx="20" cy="-25" r="9" fill="#A7C4A0"/><circle cx="20" cy="-25" r="3.5" fill="#FAF6EC"/>`;
  } else if (itemId === "furn-guirlande-lanternes") {
    shape = `<path d="M-92 -28 Q0 4 92 -28" fill="none" stroke="#6D4C3D" stroke-width="3"/>
      <ellipse cx="-54" cy="-6" rx="12" ry="15" fill="#D48472" stroke="#C89B3C" stroke-width="2"/>
      <ellipse cx="-18" cy="-1" rx="12" ry="15" fill="#5AA6B5" stroke="#C89B3C" stroke-width="2"/>
      <ellipse cx="18" cy="-1" rx="12" ry="15" fill="#E7C266" stroke="#8F671D" stroke-width="2"/>
      <ellipse cx="54" cy="-6" rx="12" ry="15" fill="#7FA88E" stroke="#C89B3C" stroke-width="2"/>`;
  }

  // BEDS, COUCHES & HAMMOCK
  else if (itemId === "furn-coussin-lecture") {
    shape = `<ellipse cx="0" cy="6" rx="68" ry="22" fill="#2F6E5D" stroke="#134E41" stroke-width="2.2"/>
      <ellipse cx="0" cy="-8" rx="56" ry="23" fill="#4E8E78" stroke="#134E41" stroke-width="2.2"/>
      <ellipse cx="-8" cy="-18" rx="22" ry="10" fill="#D8ECE2"/>`;
  } else if (itemId === "furn-lit-doux") {
    shape = `<rect x="-92" y="-36" width="184" height="62" rx="10" fill="#FAF6EC" stroke="#6D4C3D" stroke-width="2.5"/>
      <rect x="-82" y="-46" width="46" height="24" rx="9" fill="#FFFFFF" stroke="#D2C7AD" stroke-width="2"/>
      <rect x="-44" y="-36" width="136" height="48" rx="9" fill="#5EA6B5" stroke="#1B7A8C" stroke-width="2"/>`;
  } else if (itemId === "furn-lit-cabane") {
    shape = `<polygon points="-92,-34 0,-132 92,-34" fill="none" stroke="#6D4C3D" stroke-width="8" stroke-linejoin="round"/>
      <polygon points="-24,-106 0,-106 -12,-90" fill="#C89B3C"/><polygon points="0,-106 24,-106 12,-90" fill="#2F6E5D"/>
      <rect x="-92" y="-36" width="184" height="62" rx="10" fill="#F1EADA" stroke="#6D4C3D" stroke-width="2.5"/>
      <rect x="-44" y="-36" width="136" height="48" rx="9" fill="#A7C4A0" stroke="#2F6E5D" stroke-width="2"/>`;
  } else if (itemId === "furn-lit-chateau") {
    shape = `<rect x="-90" y="-110" width="26" height="138" rx="5" fill="#6D4C3D" stroke="#4A3327" stroke-width="2"/>
      <polygon points="-94,-110 -77,-144 -60,-110" fill="#C89B3C" stroke="#6D4C3D" stroke-width="2"/>
      <rect x="64" y="-110" width="26" height="138" rx="5" fill="#6D4C3D" stroke="#4A3327" stroke-width="2"/>
      <polygon points="60,-110 77,-144 94,-110" fill="#C89B3C" stroke="#6D4C3D" stroke-width="2"/>
      <rect x="-72" y="-36" width="144" height="62" rx="10" fill="#FAF6EC" stroke="#C89B3C" stroke-width="2.2"/>
      <rect x="-60" y="-34" width="126" height="46" rx="9" fill="#9D5868" stroke="#6B3442" stroke-width="2"/>`;
  } else if (itemId === "furn-hamac-etoile") {
    shape = `<line x1="-80" y1="-98" x2="-80" y2="28" stroke="#6D4C3D" stroke-width="9" stroke-linecap="round"/>
      <line x1="80" y1="-98" x2="80" y2="28" stroke="#6D4C3D" stroke-width="9" stroke-linecap="round"/>
      <line x1="-80" y1="-72" x2="-58" y2="-20" stroke="#C89B3C" stroke-width="3.2"/>
      <line x1="80" y1="-72" x2="58" y2="-20" stroke="#C89B3C" stroke-width="3.2"/>
      <path d="M-64 -24 Q0 42 64 -24 Q0 62 -64 -24 Z" fill="#1B7A8C" stroke="#134E41" stroke-width="2.6"/>
      <circle cx="-16" cy="4" r="3" fill="#F5DE8A"/><circle cx="14" cy="6" r="3.5" fill="#FAF6EC"/>`;
  }

  // RUGS
  else if (itemId === "furn-tapis-nuage") {
    shape = `<ellipse cx="0" cy="0" rx="146" ry="38" fill="#FAF6EC" stroke="#A7C4A0" stroke-width="3.2"/>
      <ellipse cx="0" cy="0" rx="102" ry="20" fill="#E8F1EC" opacity="0.85"/>`;
  } else if (itemId === "furn-tapis-arc") {
    shape = `<ellipse cx="0" cy="0" rx="148" ry="40" fill="#C97B70" stroke="#8C483E" stroke-width="2.4"/>
      <ellipse cx="0" cy="0" rx="122" ry="32" fill="#E0B655"/>
      <ellipse cx="0" cy="0" rx="96" ry="24" fill="#A7C4A0"/>
      <ellipse cx="0" cy="0" rx="68" ry="16" fill="#5EA6B5"/>`;
  } else if (itemId === "furn-tapis-galaxie") {
    shape = `<ellipse cx="0" cy="0" rx="148" ry="40" fill="#182D29" stroke="#C89B3C" stroke-width="3"/>
      <circle cx="-72" cy="-5" r="4.5" fill="#F5DE8A"/><circle cx="72" cy="5" r="4" fill="#A7C4A0"/>
      <circle cx="0" cy="-12" r="3.5" fill="#5EA6B5"/><circle cx="-26" cy="14" r="3" fill="#FAF6EC"/>`;
  }

  // DESKS, EASEL, PIANO
  else if (itemId === "furn-bureau-etoile" || itemId === "furn-bureau-ecrivaine") {
    const isWriter = itemId === "furn-bureau-ecrivaine";
    shape = `<rect x="-70" y="-64" width="140" height="16" rx="5" fill="${isWriter ? "#6D4C3D" : "#8A6350"}" stroke="#4A3327" stroke-width="2"/>
      <rect x="-60" y="-48" width="16" height="82" rx="3" fill="#6D4C3D"/>
      <rect x="44" y="-48" width="16" height="82" rx="3" fill="#6D4C3D"/>
      <rect x="-36" y="-76" width="46" height="12" rx="3" fill="#FAF6EC" stroke="#D2C7AD" stroke-width="1.5"/>
      <rect x="24" y="-92" width="18" height="28" rx="6" fill="${isWriter ? "#C89B3C" : "#5EA6B5"}" stroke="#1C2B27" stroke-width="1.8"/>
      <rect x="-24" y="-24" width="48" height="58" rx="9" fill="#2F6E5D" stroke="#134E41" stroke-width="2"/>`;
  } else if (itemId === "furn-chevalet-artiste") {
    shape = `<line x1="-32" y1="36" x2="0" y2="-104" stroke="#6D4C3D" stroke-width="7" stroke-linecap="round"/>
      <line x1="32" y1="36" x2="0" y2="-104" stroke="#6D4C3D" stroke-width="7" stroke-linecap="round"/>
      <rect x="-40" y="-88" width="80" height="68" rx="5" fill="#FAF6EC" stroke="#6D4C3D" stroke-width="3"/>
      <circle cx="-12" cy="-58" r="11" fill="#C97B70"/><circle cx="14" cy="-46" r="12" fill="#2F6E5D"/>
      <circle cx="-8" cy="-40" r="8" fill="#C89B3C"/>`;
  } else if (itemId === "furn-piano-enchante") {
    shape = `<rect x="-78" y="-94" width="156" height="128" rx="9" fill="#2C221E" stroke="#1C2B27" stroke-width="2.5"/>
      <rect x="-70" y="-38" width="140" height="24" rx="4" fill="#FAF6EC" stroke="#D2C7AD" stroke-width="1.6"/>
      <rect x="-56" y="-38" width="9" height="14" fill="#1C2B27"/><rect x="-36" y="-38" width="9" height="14" fill="#1C2B27"/>
      <rect x="2" y="-38" width="9" height="14" fill="#1C2B27"/><rect x="22" y="-38" width="9" height="14" fill="#1C2B27"/>
      <rect x="42" y="-38" width="9" height="14" fill="#1C2B27"/>
      <text x="0" y="-62" text-anchor="middle" font-size="18" fill="#C89B3C">🎵</text>`;
  }

  // PET SPOTS
  else if (itemId === "furn-panier-douillet") {
    shape = `<ellipse cx="0" cy="4" rx="56" ry="22" fill="#8A6350" stroke="#6D4C3D" stroke-width="2.2"/>
      <ellipse cx="0" cy="-4" rx="44" ry="15" fill="#FAF6EC" stroke="#C89B3C" stroke-width="1.6"/>`;
  } else if (itemId === "furn-arbre-chat-bleu") {
    shape = `<rect x="-50" y="6" width="100" height="16" rx="6" fill="#1B7A8C" stroke="#134E41" stroke-width="2"/>
      <rect x="-42" y="-42" width="46" height="48" rx="8" fill="#38BDF8" stroke="#1B7A8C" stroke-width="2"/>
      <circle cx="-19" cy="-16" r="13" fill="#182D29"/>
      <rect x="12" y="-102" width="16" height="108" rx="4" fill="#E8D8B5" stroke="#C89B3C" stroke-width="2"/>
      <rect x="-46" y="-114" width="96" height="16" rx="7" fill="#7DD3FC" stroke="#1B7A8C" stroke-width="2"/>
      <circle cx="38" cy="-64" r="6.5" fill="#C89B3C" stroke="#6D4C3D" stroke-width="1.5"/>`;
  } else if (itemId === "furn-tente-tipi") {
    shape = `<polygon points="-60,22 0,-102 60,22" fill="#C97B70" stroke="#6D4C3D" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="-24,22 0,-48 24,22" fill="#FAF6EC"/>`;
  } else if (itemId === "furn-trone-coussin") {
    shape = `<ellipse cx="0" cy="6" rx="58" ry="24" fill="#2F6E5D" stroke="#134E41" stroke-width="2.5"/>
      <ellipse cx="0" cy="-4" rx="44" ry="14" fill="#4A8A76"/>
      <polygon points="-14,-2 -12,-14 -5,-8 0,-17 5,-8 12,-14 14,-2" fill="#C89B3C" stroke="#6D4C3D" stroke-width="1.4"/>`;
  }

  // DECOR FRONT
  else if (itemId === "furn-plante-monstera") {
    shape = `<polygon points="-18,16 18,16 24,-22 -24,-22" fill="#9E6247" stroke="#6D4C3D" stroke-width="2"/>
      <ellipse cx="-14" cy="-44" rx="18" ry="20" fill="#2F6E5D" stroke="#134E41" stroke-width="1.6"/>
      <ellipse cx="14" cy="-42" rx="18" ry="20" fill="#529176" stroke="#2F6E5D" stroke-width="1.6"/>
      <ellipse cx="0" cy="-58" rx="18" ry="22" fill="#A7C4A0" stroke="#2F6E5D" stroke-width="1.6"/>`;
  } else if (itemId === "furn-lampe-lune") {
    shape = `<rect x="-7" y="-24" width="14" height="42" rx="5" fill="#6D4C3D"/>
      <rect x="-18" y="12" width="36" height="10" rx="5" fill="#4A3327"/>
      <circle cx="0" cy="-46" r="22" fill="#FBF2DA" stroke="#C89B3C" stroke-width="2.5"/>`;
  } else if (itemId === "furn-globe-monde") {
    shape = `<rect x="-16" y="-4" width="32" height="16" rx="5" fill="#6D4C3D"/>
      <circle cx="0" cy="-34" r="26" fill="#1B7A8C" stroke="#C89B3C" stroke-width="2.5"/>
      <ellipse cx="-8" cy="-38" rx="10" ry="8" fill="#A7C4A0"/>
      <ellipse cx="12" cy="-24" rx="8" ry="7" fill="#529176"/>`;
  } else if (itemId === "furn-boule-neige") {
    shape = `<rect x="-24" y="-8" width="48" height="24" rx="6" fill="#6D4C3D" stroke="#4A3327" stroke-width="2"/>
      <circle cx="0" cy="-34" r="28" fill="#E3F2ED" stroke="#1B7A8C" stroke-width="2.5"/>
      <polygon points="-11,-14 0,-46 11,-14" fill="#C89B3C"/>
      <circle cx="-12" cy="-42" r="2" fill="#FAF6EC"/><circle cx="11" cy="-36" r="2.2" fill="#F5DE8A"/>`;
  } else if (itemId === "furn-aquarium") {
    shape = `<rect x="-36" y="-14" width="72" height="32" rx="6" fill="#6D4C3D"/>
      <rect x="-40" y="-60" width="80" height="48" rx="9" fill="#CBE6EA" stroke="#1B7A8C" stroke-width="2.5"/>
      <ellipse cx="-8" cy="-36" rx="9" ry="5.5" fill="#D98B5F"/>
      <ellipse cx="16" cy="-26" rx="7" ry="4.5" fill="#E0B655"/>
      <circle cx="-18" cy="-46" r="3" fill="#FAF6EC" opacity="0.85"/>`;
  } else if (itemId === "furn-coffre-tresor") {
    shape = `<rect x="-36" y="-24" width="72" height="40" rx="7" fill="#6D4C3D" stroke="#C89B3C" stroke-width="2.5"/>
      <path d="M-36 -24 Q0 -50 36 -24 Z" fill="#8A6350" stroke="#C89B3C" stroke-width="2.5"/>
      <circle cx="0" cy="-28" r="6.5" fill="#1B7A8C"/>
      <circle cx="-16" cy="-26" r="4" fill="#C97B70"/>
      <circle cx="16" cy="-26" r="4" fill="#2F6E5D"/>`;
  }

  if (!shape) return "";
  return `<g data-inspect-type="item" data-inspect-room="${roomId}" data-inspect-slot="${slotKey}" data-inspect-id="${escHtml(itemId)}" style="cursor:pointer;" transform="${flipTransform}">
    <g transform="translate(${ax}, ${ay})">${shape}</g>
  </g>`;
}

function renderHouseTrophyWallAndPedestalsSvg() {
  const st = (typeof state !== "undefined" && state) ? state : {};
  const discs = [
    { key: "homophones", label: "Homophones", pack: typeof HOMOPHONES_DATA !== "undefined" ? HOMOPHONES_DATA : null, y: 74 },
    { key: "conjugaison", label: "Conjugaison", pack: typeof CONJUGAISON_DATA !== "undefined" ? CONJUGAISON_DATA : null, y: 112 },
    { key: "grammaire", label: "Grammaire", pack: typeof GRAMMAIRE_DATA !== "undefined" ? GRAMMAIRE_DATA : null, y: 150 }
  ];

  let beltsHtml = "";
  discs.forEach((d) => {
    beltsHtml += `<text x="54" y="${d.y + 12}" font-size="11" font-weight="900" fill="#1C2B27">${d.label}</text>`;
    const belts = d.pack?.belts || [];
    belts.forEach((b, idx) => {
      const earned = Boolean(st.beltsProgress?.[b.id]?.passed);
      const pal = BELT_PALETTE[b.belt] || BELT_PALETTE.blanche;
      const bx = 136 + idx * 18;
      beltsHtml += `<rect x="${bx}" y="${d.y}" width="14" height="16" rx="3" fill="${earned ? pal.fill : "#E6DEC8"}" stroke="${earned ? pal.stroke : "#C4B89B"}" stroke-width="1.4" opacity="${earned ? "1" : "0.58"}"/>`;
    });
  });

  const rackSvg = `<g data-inspect-type="belts-wall" style="cursor:pointer;">
    <rect x="42" y="34" width="308" height="160" rx="14" fill="#FAF6EC" stroke="#6D4C3D" stroke-width="3.5"/>
    <rect x="46" y="38" width="300" height="152" rx="11" fill="none" stroke="#C89B3C" stroke-width="1.6"/>
    <text x="196" y="56" text-anchor="middle" font-size="13" font-weight="900" fill="#4A3327">🥋 Grand Râtelier des 33 Ceintures</text>
    ${beltsHtml}
  </g>`;

  const trophies = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA?.trophies) ? HOUSE_DATA.trophies : [];
  let pedestalsHtml = "";
  trophies.forEach((tr, i) => {
    const unlocked = Boolean(st.unlockedTrophies?.[tr.id]);
    const col = i % 7;
    const row = Math.floor(i / 7);
    const px = 408 + col * 58;
    const py = 82 + row * 58;
    pedestalsHtml += `<g data-inspect-type="trophy" data-inspect-id="${escHtml(tr.id)}" data-unlocked="${unlocked ? "1" : "0"}" style="cursor:pointer;">
      <rect x="${px - 21}" y="${py - 21}" width="42" height="42" rx="10" fill="${unlocked ? "#FBF2DA" : "#EFE9D6"}" stroke="${unlocked ? "#C89B3C" : "#C4B89B"}" stroke-width="${unlocked ? "2.2" : "1.4"}"/>
      <text x="${px}" y="${py + 7}" text-anchor="middle" font-size="20" opacity="${unlocked ? "1" : "0.38"}">${unlocked ? escHtml(tr.emoji) : "🔒"}</text>
    </g>`;
  });

  return `${rackSvg}
    <rect x="370" y="34" width="430" height="270" rx="14" fill="#FAF6EC" stroke="#6D4C3D" stroke-width="3.5" opacity="0.96"/>
    <rect x="374" y="38" width="422" height="262" rx="11" fill="none" stroke="#C89B3C" stroke-width="1.6"/>
    <text x="585" y="52" text-anchor="middle" font-size="12.5" font-weight="900" fill="#4A3327">🏆 Vitrine d'Azuria — ${trophies.length} Trophées</text>
    ${pedestalsHtml}`;
}

function renderHouseDecoratePadsSvg(roomId) {
  if (houseUiMode !== "decorate") return "";
  const anchors = ROOM_SLOT_ANCHORS[roomId] || {};
  let pads = "";
  Object.keys(anchors).forEach((slotKey) => {
    const anch = anchors[slotKey];
    const eqId = getRoomSlotItem(roomId, slotKey);
    const selected = activeHouseSlotKey === slotKey;
    const lbl = HOUSE_SLOT_LABELS[slotKey] || slotKey;
    pads += `<g data-slot-pick="${slotKey}" data-slot-room="${roomId}" style="cursor:pointer;">
      <rect x="${anch.x - 54}" y="${anch.y - 16}" width="108" height="30" rx="15"
            fill="${selected ? "#1F6E5C" : eqId ? "rgba(45, 122, 88, 0.92)" : "rgba(27, 122, 140, 0.92)"}"
            stroke="#FAF6EC" stroke-width="2.2"/>
      <text x="${anch.x}" y="${anch.y + 3}" text-anchor="middle" font-size="11" font-weight="900" fill="#FAF6EC">🛠️ ${escHtml(lbl)}</text>
    </g>`;
  });
  return pads;
}

function renderHouse25DSvg() {
  const st = (typeof state !== "undefined" && state) ? state : {};
  const h = st.house || {};
  const activeRoom = h.activeRoom || "salon";
  const flips = h.flips || {};
  const unlocked = getUnlockedHouseRooms();
  const wallItem = getHouseItem(h.wall || "wall-ciel-doux") || { color: "#E3F0EB", trim: "#B8D5CA" };
  const floorItem = getHouseItem(h.floor || "floor-parquet-miel") || { color: "#DFC39F", trim: "#B89367" };
  const winId = h.window || "win-jardin";

  // Room backdrop & doors (Botanical Manor / Zelda Serenity palette with full-bleed extensions)
  let backdrop = "";
  if (activeRoom === "salon") {
    const isStarWall = h.wall === "wall-etoile";
    backdrop = `
      <rect x="-420" y="-160" width="1760" height="480" fill="${wallItem.color}"/>
      ${isStarWall ? '<circle cx="140" cy="60" r="3" fill="#F5DE8A"/><circle cx="310" cy="45" r="2.5" fill="#FAF6EC"/><circle cx="770" cy="68" r="3" fill="#F5DE8A"/><circle cx="845" cy="92" r="2" fill="#6EC2D0"/>' : ""}
      <rect x="-420" y="294" width="1760" height="16" fill="${wallItem.trim || "#C8D8CE"}"/>
      <rect x="-420" y="310" width="1760" height="12" fill="#6D4C3D"/>
      <rect x="-420" y="309" width="1760" height="2" fill="#C89B3C"/>
      <rect x="-420" y="322" width="1760" height="360" fill="${floorItem.color}"/>
      <line x1="-420" y1="364" x2="1340" y2="364" stroke="${floorItem.trim || "#9A7A58"}" stroke-width="1.6" opacity="0.45"/>
      <line x1="-420" y1="412" x2="1340" y2="412" stroke="${floorItem.trim || "#9A7A58"}" stroke-width="1.6" opacity="0.45"/>
      <line x1="-420" y1="460" x2="1340" y2="460" stroke="${floorItem.trim || "#9A7A58"}" stroke-width="1.6" opacity="0.45"/>
      ${renderHouseWindowSvg(winId, 370, 56, 180, 146)}
      ${renderDoorPortalSvg("trophies", 20, 152, "Trophées", unlocked.trophies, "left")}
      ${renderDoorPortalSvg("chambre", 826, 152, "Chambre", unlocked.chambre, "right")}
      ${renderDoorPortalSvg("jardin", 718, 138, "Jardin", unlocked.jardin, "left")}
    `;
  } else if (activeRoom === "chambre") {
    backdrop = `
      <rect x="-420" y="-160" width="1760" height="480" fill="#EFEADB"/>
      <rect x="-420" y="245" width="1760" height="65" fill="#DDE6DB"/>
      <rect x="-420" y="243" width="1760" height="4" fill="#C89B3C"/>
      <rect x="-420" y="310" width="1760" height="12" fill="#6D4C3D"/>
      <rect x="-420" y="322" width="1760" height="360" fill="#DFC9AC"/>
      <line x1="-420" y1="364" x2="1340" y2="364" stroke="#B89A74" stroke-width="1.6" opacity="0.5"/>
      <line x1="-420" y1="416" x2="1340" y2="416" stroke="#B89A74" stroke-width="1.6" opacity="0.5"/>
      ${renderHouseWindowSvg(winId, 400, 60, 150, 134)}
      ${renderDoorPortalSvg("salon", 20, 152, "Salon", true, "left")}
    `;
  } else if (activeRoom === "trophies") {
    backdrop = `
      <rect x="-420" y="-160" width="1760" height="480" fill="#F4ECDA"/>
      <rect x="-420" y="220" width="1760" height="90" fill="#6D4C3D" opacity="0.16"/>
      <rect x="-420" y="308" width="1760" height="14" fill="#6D4C3D"/>
      <rect x="-420" y="307" width="1760" height="2.5" fill="#C89B3C"/>
      <rect x="-420" y="322" width="1760" height="360" fill="#D5E0D9"/>
      <rect x="120" y="362" width="680" height="96" rx="16" fill="#2F6E5D" opacity="0.22" stroke="#C89B3C" stroke-width="2.6"/>
      ${renderHouseTrophyWallAndPedestalsSvg()}
      ${renderDoorPortalSvg("salon", 826, 152, "Salon", true, "right")}
    `;
  } else {
    // Jardin des Familiers (Botanical Sanctuary)
    backdrop = `
      <rect x="-420" y="-160" width="1760" height="398" fill="#D4ECEB"/>
      <circle cx="835" cy="56" r="28" fill="#F5DE8A"/>
      <ellipse cx="260" cy="60" rx="54" ry="20" fill="#FAF6EC" opacity="0.9"/>
      <ellipse cx="580" cy="48" rx="64" ry="22" fill="#FAF6EC" opacity="0.9"/>
      <rect x="-420" y="232" width="1760" height="440" fill="#A7C4A0"/>
      <ellipse cx="460" cy="400" rx="430" ry="110" fill="#7DA87D" opacity="0.42"/>
      <!-- Cottage Porch Wall & Door back to Salon -->
      <rect x="0" y="88" width="114" height="232" fill="#FAF6EC" stroke="#6D4C3D" stroke-width="2.5"/>
      <polygon points="0,88 122,88 64,40 0,40" fill="#B4694C" stroke="#6D4C3D" stroke-width="2.5"/>
      ${renderDoorPortalSvg("salon", 20, 148, "Salon", true, "left")}
      <!-- Walnut Fence & Botanical Blossom Tree -->
      <g stroke="#4A3327" stroke-width="2">
        <line x1="125" y1="224" x2="885" y2="224" stroke="#6D4C3D" stroke-width="7"/>
        ${[150, 230, 310, 390, 470, 550, 630, 710, 790, 870].map((fx) => `<rect x="${fx}" y="198" width="12" height="52" rx="4" fill="#8A6350"/>`).join("")}
      </g>
      <rect x="810" y="160" width="22" height="106" rx="6" fill="#6D4C3D"/>
      <circle cx="820" cy="140" r="52" fill="#E6B3BE" stroke="#B67687" stroke-width="2"/>
      <circle cx="786" cy="152" r="32" fill="#F4D8DF"/>
      <circle cx="852" cy="154" r="30" fill="#F4D8DF"/>
    `;
  }

  // Room-scoped furniture
  const roomSlots = ensureHouseRoomSlots()[activeRoom] || {};
  let furnBack = "";
  let furnFront = "";
  Object.keys(roomSlots).forEach((slotKey) => {
    const itemId = roomSlots[slotKey];
    if (!itemId) return;
    const isFlipped = Boolean(flips[`${activeRoom}:${slotKey}`]);
    const markup = renderHouseSlotItemSvg(activeRoom, slotKey, itemId, isFlipped);
    if (slotKey === "decor_front") furnFront += markup;
    else furnBack += markup;
  });

  // Extra owned pets wandering in Jardin (in addition to active pet)
  let gardenPetsHtml = "";
  if (activeRoom === "jardin" && typeof HOUSE_DATA !== "undefined") {
    const ownedSpecies = Object.keys(st.ownedItems || {}).filter((id) => id.startsWith("pet-") && id !== "pet-none");
    const activePet = st.avatar?.pet;
    const extraPets = ownedSpecies.filter((id) => id !== activePet);
    extraPets.forEach((pid, idx) => {
      const cust = typeof getPetCustom === "function" ? getPetCustom(pid) : { name: "Ami" };
      const px = 635 + (idx % 3) * 86;
      const py = 335 + Math.floor(idx / 3) * 44;
      gardenPetsHtml += `<g data-inspect-type="pet" data-inspect-id="${escHtml(pid)}" style="cursor:pointer;" transform="translate(${px}, ${py})">
        <svg x="-34" y="-66" width="68" height="68" viewBox="0 0 100 100">${typeof renderPetInnerSvg === "function" ? renderPetInnerSvg(pid, cust) : ""}</svg>
        <rect x="-36" y="4" width="72" height="18" rx="9" fill="rgba(250,246,236,0.94)" stroke="#1B7A8C" stroke-width="1.6"/>
        <text x="0" y="16" text-anchor="middle" font-size="10" font-weight="900" fill="#134E41">💙 ${escHtml(cust.name)}</text>
      </g>`;
    });
  }

  const petId = st.avatar?.pet;
  const hasPet = petId && petId !== "pet-none";
  const petCustom = hasPet && typeof getPetCustom === "function" ? getPetCustom(petId) : null;
  const activePetHtml = hasPet
    ? `<g id="house-pet-sprite" data-inspect-type="pet" data-inspect-id="${escHtml(petId)}" style="cursor:pointer;" transform="translate(${housePetPos.x}, ${housePetPos.y - housePetPos.jumpY})">
        <svg x="-36" y="-68" width="72" height="72" viewBox="0 0 100 100">${typeof renderPetInnerSvg === "function" ? renderPetInnerSvg(petId, petCustom) : ""}</svg>
        <rect x="-38" y="4" width="76" height="18" rx="9" fill="rgba(250,246,236,0.96)" stroke="#1B7A8C" stroke-width="1.8"/>
        <text x="0" y="16.5" text-anchor="middle" font-size="10.5" font-weight="900" fill="#134E41">💙 ${escHtml(petCustom.name)}</text>
      </g>`
    : `<g data-inspect-type="adopt-pet" style="cursor:pointer;" transform="translate(340, 395)">
        <rect x="-64" y="-18" width="128" height="32" rx="14" fill="rgba(250,246,236,0.94)" stroke="#1B7A8C" stroke-dasharray="4 3" stroke-width="2"/>
        <text x="0" y="2" text-anchor="middle" font-size="11.5" font-weight="900" fill="#135463">🐾 Adopter Azuro !</text>
      </g>`;

  const heroHtml = `<g id="house-hero-sprite" data-inspect-type="hero" style="cursor:pointer;" transform="translate(${houseHeroPos.x}, ${houseHeroPos.y})">
    <ellipse cx="0" cy="4" rx="34" ry="9" fill="rgba(28,43,39,0.16)"/>
    <g transform="scale(${houseHeroPos.facing}, 1)">
      <svg x="-52" y="-108" width="104" height="108" viewBox="0 0 200 200">${typeof renderAvatarCharacterSvg === "function" ? renderAvatarCharacterSvg(st.avatar) : ""}</svg>
    </g>
  </g>`;

  return `<svg id="house-svg-el" class="house-room-svg" viewBox="${houseCam.x.toFixed(1)} ${houseCam.y.toFixed(1)} ${houseCam.w.toFixed(1)} ${houseCam.h.toFixed(1)}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ma Maison Azuria">
    ${backdrop}
    ${furnBack}
    ${gardenPetsHtml}
    ${activePetHtml}
    ${heroHtml}
    ${furnFront}
    ${renderHouseDecoratePadsSvg(activeRoom)}
    <g id="house-hearts-layer" pointer-events="none"></g>
  </svg>`;
}

function _spawnHouseHearts(x, y) {
  for (let i = 0; i < 6; i++) {
    houseHearts.push({
      x: x + (Math.random() - 0.5) * 36,
      y: y - 42 + (Math.random() - 0.5) * 16,
      vy: 38 + Math.random() * 24,
      life: 0.9 + Math.random() * 0.4
    });
  }
  _ensureHouseAnimLoop();
}

function _ensureHouseAnimLoop() {
  if (houseAnimRaf) return;
  houseAnimLast = 0;
  const tick = (now) => {
    const isHouseMode = typeof World25D !== "undefined" && typeof World25D.getSceneMode === "function"
      ? World25D.getSceneMode() === "house"
      : false;
    if (!isHouseMode) {
      houseAnimRaf = 0;
      return;
    }

    const dt = houseAnimLast ? Math.min(0.05, (now - houseAnimLast) / 1000) : 0.016;
    houseAnimLast = now;
    let active = false;

    const dx = houseHeroPos.tx - houseHeroPos.x;
    const dy = houseHeroPos.ty - houseHeroPos.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 3) {
      const step = Math.min(dist, 240 * dt);
      houseHeroPos.x += (dx / dist) * step;
      houseHeroPos.y += (dy / dist) * step;
      if (Math.abs(dx) > 2) houseHeroPos.facing = dx >= 0 ? 1 : -1;
      active = true;
    }

    const pTargetX = Math.max(95, Math.min(820, houseHeroPos.x - houseHeroPos.facing * 72));
    const pTargetY = houseHeroPos.y + 8;
    const pdx = pTargetX - housePetPos.x;
    const pdy = pTargetY - housePetPos.y;
    const pDist = Math.hypot(pdx, pdy);
    if (pDist > 4) {
      const pStep = Math.min(pDist, 200 * dt);
      housePetPos.x += (pdx / pDist) * pStep;
      housePetPos.y += (pdy / pDist) * pStep;
      active = true;
    }

    if (housePetPos.jumpY > 0 || housePetPos.jumpVel !== 0) {
      housePetPos.jumpY += housePetPos.jumpVel * dt;
      housePetPos.jumpVel -= 520 * dt;
      if (housePetPos.jumpY <= 0) {
        housePetPos.jumpY = 0;
        housePetPos.jumpVel = 0;
      } else {
        active = true;
      }
    }

    // Smooth camera sliding / inertia / gentle hero follow in portrait viewports
    if (!houseCam.dragging && houseCam.maxX > houseCam.minX) {
      if (Math.abs(houseCam.vx) > 6) {
        houseCam.targetX = Math.max(houseCam.minX, Math.min(houseCam.maxX, houseCam.x + houseCam.vx * dt));
        houseCam.x = houseCam.targetX;
        houseCam.vx *= Math.pow(0.08, dt);
        active = true;
      } else {
        houseCam.vx = 0;
        const diffX = houseCam.targetX - houseCam.x;
        if (Math.abs(diffX) > 0.6) {
          houseCam.x += diffX * Math.min(1, 10 * dt);
          active = true;
        } else {
          houseCam.x = houseCam.targetX;
        }
      }
      applyHouseCameraViewBox();
    }

    const heroEl = document.getElementById("house-hero-sprite");
    if (heroEl) {
      const hop = dist > 3 ? Math.abs(Math.sin(now * 0.016)) * 5 : 0;
      heroEl.setAttribute("transform", `translate(${houseHeroPos.x.toFixed(1)}, ${(houseHeroPos.y - hop).toFixed(1)})`);
      const innerScale = heroEl.querySelector("g");
      if (innerScale) innerScale.setAttribute("transform", `scale(${houseHeroPos.facing}, 1)`);
    }

    const petEl = document.getElementById("house-pet-sprite");
    if (petEl) {
      petEl.setAttribute("transform", `translate(${housePetPos.x.toFixed(1)}, ${(housePetPos.y - housePetPos.jumpY).toFixed(1)})`);
    }

    const heartsLayer = document.getElementById("house-hearts-layer");
    if (heartsLayer && houseHearts.length > 0) {
      let hHtml = "";
      for (let i = houseHearts.length - 1; i >= 0; i--) {
        const hh = houseHearts[i];
        hh.life -= dt;
        hh.y -= hh.vy * dt;
        if (hh.life <= 0) {
          houseHearts.splice(i, 1);
        } else {
          hHtml += `<text x="${hh.x.toFixed(1)}" y="${hh.y.toFixed(1)}" text-anchor="middle" font-size="18" opacity="${Math.min(1, hh.life * 1.4).toFixed(2)}">💙</text>`;
        }
      }
      heartsLayer.innerHTML = hHtml;
      if (houseHearts.length > 0) active = true;
    }

    if (active) {
      houseAnimRaf = requestAnimationFrame(tick);
    } else {
      houseAnimRaf = 0;
    }
  };
  houseAnimRaf = requestAnimationFrame(tick);
}

function focusHouseCameraOnRoomPoint(targetRoom, slotKey) {
  if (!slotKey || houseCam.maxX <= houseCam.minX) return;
  const anch = ROOM_SLOT_ANCHORS[targetRoom]?.[slotKey];
  if (!anch) return;
  houseCam.targetX = Math.max(houseCam.minX, Math.min(houseCam.maxX, anch.x - houseCam.w / 2));
  _ensureHouseAnimLoop();
}

function selectHouseSlot(slotKey, roomKey) {
  if (!slotKey) return;
  sfx.tap();
  activeHouseSlotKey = slotKey;
  lastPlacedHouseSlot = slotKey;
  if (slotKey === "wall" || slotKey === "floor" || slotKey === "window") activeHouseCat = "shell";
  else if (slotKey === "pet_spot") activeHouseCat = "pet_spot";
  else if (slotKey === "decor_front") activeHouseCat = "decor";
  else activeHouseCat = "furniture";

  state.house = state.house || {};
  const targetRoom = roomKey || state.house.activeRoom || "salon";
  state.house.activeRoom = targetRoom;
  houseUiMode = "decorate";

  const placedId = getRoomSlotItem(targetRoom, slotKey);
  const placedItem = placedId ? getHouseItem(placedId) : null;
  const slotLabel = HOUSE_SLOT_LABELS[slotKey] || slotKey;
  showHouseToast(
    placedItem
      ? `🎯 <strong>${escHtml(slotLabel)} :</strong> ${escHtml(placedItem.emoji || "")} ${escHtml(placedItem.name)} — choisis un objet ou 🔄`
      : `🎯 <strong>${escHtml(slotLabel)}</strong> — choisis un objet ci-dessous !`,
    3000
  );
  renderHouseScreen();
  requestAnimationFrame(() => {
    computeHouseCameraBounds(false);
    focusHouseCameraOnRoomPoint(targetRoom, slotKey);
  });
}

function bindHouseStageEvents(stageEl) {
  const setToast = (html) => showHouseToast(html, 2600);

  stageEl.querySelectorAll("[data-door-room]").forEach((node) => {
    node.addEventListener("click", (e) => {
      e.stopPropagation();
      if (Date.now() < houseCam.suppressClickUntil) return;
      const targetRoom = node.dataset.doorRoom;
      const unlocked = node.dataset.doorUnlocked === "1";
      if (!unlocked) {
        sfx.ko();
        setToast(escHtml(node.dataset.lockMsg || "🔒 Pièce verrouillée !"));
        return;
      }
      sfx.tap();
      state.house = state.house || {};
      state.house.activeRoom = targetRoom;
      activeHouseSlotKey = null;
      if (targetRoom === "trophies") activeHouseCat = "trophies";
      else if (targetRoom === "jardin") activeHouseCat = "pet_spot";
      else activeHouseCat = "furniture";
      saveState();
      renderHouseScreen();
      requestAnimationFrame(() => computeHouseCameraBounds(true));
    });
  });

  stageEl.querySelectorAll("[data-slot-pick]").forEach((node) => {
    node.addEventListener("click", (e) => {
      e.stopPropagation();
      if (Date.now() < houseCam.suppressClickUntil) return;
      selectHouseSlot(node.dataset.slotPick, node.dataset.slotRoom);
    });
  });

  stageEl.querySelectorAll("[data-inspect-type]").forEach((node) => {
    node.addEventListener("click", (e) => {
      e.stopPropagation();
      if (Date.now() < houseCam.suppressClickUntil) return;
      const kind = node.dataset.inspectType;
      const id = node.dataset.inspectId;
      if (kind === "pet") {
        sfx.ok();
        const petCustom = getPetCustom(id);
        if (node.id === "house-pet-sprite") {
          housePetPos.jumpVel = 185;
          _spawnHouseHearts(housePetPos.x, housePetPos.y);
        } else {
          _spawnHouseHearts(680, 340);
        }
        setToast(`💙 <strong>${escHtml(petCustom.name)}</strong> ronronne de bonheur et te fait plein de câlins !`);
      } else if (kind === "adopt-pet") {
        sfx.tap();
        if (typeof openAvatarView === "function") openAvatarView("pets");
      } else if (kind === "hero") {
        sfx.tap();
        setToast(`🦸‍♀️ <strong>${escHtml(state.heroName || "Exploratrice")}</strong> explore tranquillement sa maison !`);
      } else if (kind === "trophy") {
        sfx.tap();
        const tr = getTrophyById(id);
        const unlocked = node.dataset.unlocked === "1";
        if (tr) {
          setToast(unlocked
            ? `${escHtml(tr.emoji)} <strong>${escHtml(tr.title)}</strong> — ${escHtml(tr.originLabel)}`
            : `🔒 <strong>${escHtml(tr.title)}</strong> — À gagner : ${escHtml(tr.originLabel)}`);
        }
      } else if (kind === "belts-wall") {
        sfx.tap();
        const totalB = (typeof countEarnedBelts === "function")
          ? countEarnedBelts("homophones") + countEarnedBelts("conjugaison") + countEarnedBelts("grammaire")
          : 0;
        setToast(`🥋 <strong>Grand Râtelier</strong> : ${totalB} / 33 ceinture(s) Charivari exposée(s) !`);
      } else if (kind === "item") {
        sfx.tap();
        const it = getHouseItem(id);
        if (it) setToast(`${escHtml(it.emoji || "✨")} <strong>${escHtml(it.name)}</strong> — ${escHtml(it.story || "")}`);
        if (houseUiMode === "decorate" && node.dataset.inspectSlot) {
          selectHouseSlot(node.dataset.inspectSlot, node.dataset.inspectRoom);
        }
      }
    });
  });

  // Smooth horizontal drag sliding + tap floor to move heroine inside the room
  const svgEl = document.getElementById("house-svg-el");
  if (svgEl) {
    svgEl.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      houseCam.dragging = true;
      houseCam.pointerId = e.pointerId;
      houseCam.startClientX = e.clientX;
      houseCam.lastClientX = e.clientX;
      houseCam.startCamX = houseCam.x;
      houseCam.lastTime = performance.now();
      houseCam.vx = 0;
      houseCam.moved = false;
    });

    svgEl.addEventListener("pointermove", (e) => {
      if (!houseCam.dragging || e.pointerId !== houseCam.pointerId) return;
      const dxPx = e.clientX - houseCam.startClientX;
      if (!houseCam.moved && Math.abs(dxPx) >= 8) {
        houseCam.moved = true;
        try { svgEl.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (!houseCam.moved || houseCam.maxX <= houseCam.minX) return;
      const rect = svgEl.getBoundingClientRect();
      if (!rect.width) return;
      const scaleX = houseCam.w / rect.width;
      const nextX = Math.max(houseCam.minX, Math.min(houseCam.maxX, houseCam.startCamX - dxPx * scaleX));
      const now = performance.now();
      const dtSec = Math.max(0.008, (now - houseCam.lastTime) / 1000);
      const stepVx = -((e.clientX - houseCam.lastClientX) * scaleX) / dtSec;
      houseCam.vx = houseCam.vx * 0.45 + stepVx * 0.55;
      houseCam.lastClientX = e.clientX;
      houseCam.lastTime = now;
      houseCam.x = nextX;
      houseCam.targetX = nextX;
      applyHouseCameraViewBox();
    });

    const endDrag = (e) => {
      if (!houseCam.dragging || e.pointerId !== houseCam.pointerId) return;
      const wasMoved = houseCam.moved;
      houseCam.dragging = false;
      houseCam.pointerId = null;
      houseCam.moved = false;
      try {
        if (svgEl.hasPointerCapture && svgEl.hasPointerCapture(e.pointerId)) {
          svgEl.releasePointerCapture(e.pointerId);
        }
      } catch (err) {}
      if (wasMoved) {
        houseCam.suppressClickUntil = Date.now() + 220;
        _ensureHouseAnimLoop();
      }
    };
    svgEl.addEventListener("pointerup", endDrag);
    svgEl.addEventListener("pointercancel", endDrag);

    svgEl.addEventListener("click", (e) => {
      if (Date.now() < houseCam.suppressClickUntil) return;
      if (e.target && e.target.closest && e.target.closest("[data-door-room], [data-slot-pick], [data-inspect-type]")) {
        return;
      }
      const rect = svgEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const sx = houseCam.x + ((e.clientX - rect.left) / rect.width) * houseCam.w;
      const sy = houseCam.y + ((e.clientY - rect.top) / rect.height) * houseCam.h;
      houseHeroPos.tx = Math.max(95, Math.min(825, sx));
      houseHeroPos.ty = Math.max(338, Math.min(470, sy));
      if (houseCam.maxX > houseCam.minX) {
        const margin = 80;
        if (houseHeroPos.tx < houseCam.x + margin) {
          houseCam.targetX = Math.max(houseCam.minX, houseHeroPos.tx - houseCam.w * 0.35);
        } else if (houseHeroPos.tx > houseCam.x + houseCam.w - margin) {
          houseCam.targetX = Math.min(houseCam.maxX, houseHeroPos.tx - houseCam.w * 0.65);
        }
      }
      _ensureHouseAnimLoop();
    });
  }
}

function setHouseModeUi(mode) {
  houseUiMode = mode === "decorate" ? "decorate" : "visit";
  if (houseUiMode === "decorate") {
    showHouseToast("🛠️ Touche une pastille sur le décor ou choisis un objet ci-dessous !", 2800);
  } else {
    activeHouseSlotKey = null;
    hideHouseToast();
  }
  renderHouseScreen();
  requestAnimationFrame(() => computeHouseCameraBounds(false));
}

function renderHouseScreen() {
  if (typeof updateTopbar === "function") updateTopbar();
  ensureHouseRoomSlots();
  renderHouseBarVisibility();

  const isDecorating = houseUiMode === "decorate";
  const btnDeco = document.getElementById("btn-house-mode-decorate");
  const drawerEl = document.getElementById("house-editor-drawer");
  const layoutBody = document.getElementById("house-layout-body");

  if (btnDeco) btnDeco.classList.toggle("hidden", isDecorating);
  if (drawerEl) drawerEl.classList.toggle("hidden", !isDecorating);
  if (layoutBody) layoutBody.classList.toggle("is-decorating", isDecorating);

  const stageEl = document.getElementById("house-25d-stage");
  if (stageEl) {
    stageEl.innerHTML = renderHouse25DSvg();
    bindHouseStageEvents(stageEl);
    computeHouseCameraBounds(false);
    requestAnimationFrame(() => computeHouseCameraBounds(false));
  }

  const statsEl = document.getElementById("house-stats-pill");
  if (statsEl) {
    const ownedCount = Object.keys(state.ownedHouseItems || {}).length;
    const trCount = Object.keys(state.unlockedTrophies || {}).length;
    statsEl.textContent = `🛋️ ${ownedCount} · 🏆 ${trCount}`;
  }

  const walletEl = document.getElementById("house-drawer-wallet");
  if (walletEl) {
    walletEl.textContent = `🪙 ${state.coins || 0} · 💎 ${state.gems || 0}`;
  }

  // Room tabs
  const activeRoom = state.house?.activeRoom || "salon";
  const unlockedRooms = getUnlockedHouseRooms();
  const roomTabsEl = document.getElementById("house-room-tabs");
  if (roomTabsEl) {
    roomTabsEl.innerHTML = "";
    HOUSE_ROOMS_META.forEach((rm) => {
      const unlocked = unlockedRooms[rm.id] !== false;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip-btn ${activeRoom === rm.id ? "active" : ""}`;
      btn.title = rm.label;
      btn.innerHTML = `<span class="rm-ico">${unlocked ? rm.icon : "🔒"}</span><span class="rm-lbl">${escHtml(rm.short)}</span>`;
      btn.addEventListener("click", () => {
        if (!unlocked) {
          sfx.ko();
          if (rm.id === "chambre") showHouseToast("🔒 <strong>Chambre verrouillée :</strong> réussis 1 carte d'entraînement ou atteins 15 XP !", 3200);
          else if (rm.id === "trophies") showHouseToast("🔒 <strong>Salle des Trophées :</strong> obtiens ta 1re ceinture Charivari ou maîtrise 1 dictée !", 3200);
          else if (rm.id === "jardin") showHouseToast("🔒 <strong>Jardin des Familiers :</strong> adopte un familier ou passe au niveau 2 !", 3200);
          return;
        }
        sfx.tap();
        state.house = state.house || {};
        state.house.activeRoom = rm.id;
        activeHouseSlotKey = null;
        if (rm.id === "trophies") activeHouseCat = "trophies";
        else if (rm.id === "jardin") activeHouseCat = "pet_spot";
        else if (activeHouseCat === "trophies") activeHouseCat = "furniture";
        saveState();
        renderHouseScreen();
        requestAnimationFrame(() => computeHouseCameraBounds(true));
      });
      roomTabsEl.appendChild(btn);
    });
  }

  // Slot filter chip
  const slotFilterBtn = document.getElementById("house-slot-filter-chip");
  if (slotFilterBtn) {
    if (activeHouseSlotKey) {
      slotFilterBtn.classList.remove("hidden");
      slotFilterBtn.textContent = `🎯 ${HOUSE_SLOT_LABELS[activeHouseSlotKey] || activeHouseSlotKey} ✕`;
    } else {
      slotFilterBtn.classList.add("hidden");
    }
  }

  // Category tabs
  const tabsEl = document.getElementById("house-cat-tabs");
  if (tabsEl) {
    tabsEl.innerHTML = "";
    const cats = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA?.categories) ? HOUSE_DATA.categories : [];
    cats.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip-btn ${activeHouseCat === c.id ? "active" : ""}`;
      btn.textContent = `${c.emoji} ${c.label}`;
      btn.addEventListener("click", () => {
        sfx.tap();
        activeHouseCat = c.id;
        activeHouseSlotKey = null;
        renderHouseScreen();
      });
      tabsEl.appendChild(btn);
    });
  }

  const gridEl = document.getElementById("house-shop-grid");
  if (!gridEl) return;
  gridEl.innerHTML = "";

  if (activeHouseCat === "trophies") {
    const trophies = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA?.trophies) ? HOUSE_DATA.trophies : [];
    trophies.forEach((tr) => {
      const unlocked = Boolean(state.unlockedTrophies?.[tr.id]);
      const card = document.createElement("div");
      card.className = `shop-item-card trophy-card ${unlocked ? "equipped" : ""}`;
      card.innerHTML = `
        <div style="font-size:1.85rem; ${unlocked ? "" : "filter:grayscale(1); opacity:0.45;"}">${escHtml(tr.emoji)}</div>
        <strong style="font-size:0.82rem;">${escHtml(tr.title)}</strong>
        <span class="subtle-note" style="font-size:0.7rem;">${escHtml(tr.originLabel)}</span>
        ${unlocked ? `<span class="step-badge done">Exposé 🏆</span>` : `<span class="tier-pill">🔒 Récompense</span>`}
      `;
      gridEl.appendChild(card);
    });
    return;
  }

  let items = ((typeof HOUSE_DATA !== "undefined" && HOUSE_DATA?.items) || []).slice();
  if (activeHouseSlotKey) {
    const slotMatches = items.filter((it) => it.slot === activeHouseSlotKey);
    items = slotMatches.length ? slotMatches : items.filter((it) => it.cat === activeHouseCat);
  } else {
    items = items.filter((it) => it.cat === activeHouseCat);
  }

  items.sort((a, b) => {
    const aMatch = a.room === activeRoom ? 0 : 1;
    const bMatch = b.room === activeRoom ? 0 : 1;
    return aMatch - bMatch;
  });

  items.forEach((it) => {
    const owned = it.starter || Boolean(state.ownedHouseItems && state.ownedHouseItems[it.id]);
    const equipped = isHouseItemEquipped(it);
    const canAfford = (state.coins >= (it.coins || 0)) && (state.gems >= (it.gems || 0));
    const isWished = state.wishlistItemId === it.id;
    const isShell = it.slot === "wall" || it.slot === "floor" || it.slot === "window";
    const roomMatch = !isShell && it.room === activeRoom;

    const card = document.createElement("div");
    card.className = `shop-item-card ${equipped ? "equipped" : owned ? "owned" : ""} ${roomMatch ? "is-room-match" : ""}`;
    const visual = (isShell && it.color)
      ? `<div class="swatch-dot" style="background:${it.color};"></div>`
      : `<div style="font-size:1.7rem;">${escHtml(it.emoji || "🛋️")}</div>`;

    let badgeHtml = "";
    if (equipped) {
      badgeHtml = isShell ? `<span class="step-badge done">Installé ✅</span>` : `<span class="step-badge done">Posé ✅ (retirer)</span>`;
    } else if (owned) {
      badgeHtml = `<span class="step-badge">Poser</span>`;
    } else {
      const priceParts = [];
      if (it.coins) priceParts.push(`${it.coins} 🪙`);
      if (it.gems) priceParts.push(`${it.gems} 💎`);
      badgeHtml = `<span class="tier-pill ${canAfford ? "tier-1" : ""}">${priceParts.join(" + ")}</span>`;
    }

    const roomTag = !isShell && it.room ? ` • ${HOUSE_ROOM_BADGES[it.room] || it.room}` : "";
    card.innerHTML = `
      ${visual}
      <strong style="font-size:0.82rem;">${escHtml(it.name)}</strong>
      <span class="subtle-note" style="font-size:0.68rem;">${escHtml(HOUSE_SLOT_LABELS[it.slot] || it.slot)}${escHtml(roomTag)}</span>
      ${badgeHtml}
    `;

    if (!owned) {
      const pinBtn = document.createElement("button");
      pinBtn.type = "button";
      pinBtn.className = `wishlist-pin-btn ${isWished ? "pinned" : ""}`;
      pinBtn.textContent = isWished ? "⭐ Objectif" : "☆ Objectif";
      pinBtn.title = isWished ? "Retirer l'objectif" : "Épingler en objectif";
      pinBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleWishlistItem(it.id);
        renderHouseScreen();
      });
      card.appendChild(pinBtn);
    }

    card.addEventListener("click", () => {
      ensureHouseRoomSlots();
      const targetRoom = isShell ? activeRoom : (it.room || activeRoom);

      if (equipped) {
        if (isShell) { sfx.tap(); return; }
        setRoomSlotItem(targetRoom, it.slot, null);
        sfx.tap();
        saveState();
        renderHouseScreen();
        return;
      }

      if (!owned) {
        if (!canAfford) {
          sfx.ko();
          if (state.wishlistItemId !== it.id) {
            toggleWishlistItem(it.id);
            renderHouseScreen();
          }
          showHouseToast(`⭐ <strong>${escHtml(it.name)}</strong> épinglé en objectif !`, 2400);
          return;
        }
        state.coins -= (it.coins || 0);
        state.gems -= (it.gems || 0);
        state.ownedHouseItems = state.ownedHouseItems || {};
        state.ownedHouseItems[it.id] = true;
        if (state.wishlistItemId === it.id) state.wishlistItemId = null;
        sfx.win();
        launchConfetti();
      } else {
        sfx.tap();
      }

      if (it.slot === "wall") state.house.wall = it.id;
      else if (it.slot === "floor") state.house.floor = it.id;
      else if (it.slot === "window") state.house.window = it.id;
      else {
        setRoomSlotItem(targetRoom, it.slot, it.id);
        lastPlacedHouseSlot = it.slot;
        activeHouseSlotKey = it.slot;
      }

      let switchedRoom = false;
      if (it.room && !isShell && unlockedRooms[it.room] !== false) {
        state.house.activeRoom = it.room;
        switchedRoom = true;
      }

      const petId = state.avatar?.pet;
      const petName = (petId && petId !== "pet-none") ? getPetCustom(petId).name : null;
      if (it.id === "furn-arbre-chat-bleu" && petName) {
        showHouseToast(`💙 <strong>${escHtml(it.name)} installé !</strong> ${escHtml(petName)} grimpe tout en haut !`, 2800);
      } else if (!isShell && !switchedRoom && it.room && unlockedRooms[it.room] === false) {
        showHouseToast(`${escHtml(it.emoji || "✨")} <strong>${escHtml(it.name)}</strong> placé dans ${escHtml(HOUSE_ROOM_BADGES[it.room] || it.room)} !`, 2600);
      } else {
        showHouseToast(`${escHtml(it.emoji || "✨")} <strong>${escHtml(it.name)}</strong> installé !`, 2200);
      }

      saveState();
      renderWorldHudMeta();
      renderHouseScreen();
      if (!isShell) {
        requestAnimationFrame(() => focusHouseCameraOnRoomPoint(targetRoom, it.slot));
      }
    });

    gridEl.appendChild(card);
  });
}

function rotateActiveHouseSlot() {
  ensureHouseRoomSlots();
  const activeRoom = state.house?.activeRoom || "salon";
  const roomSlots = state.house.roomSlots[activeRoom] || {};

  let targetSlot = null;
  if (activeHouseSlotKey && roomSlots[activeHouseSlotKey]) {
    targetSlot = activeHouseSlotKey;
  } else if (lastPlacedHouseSlot && roomSlots[lastPlacedHouseSlot]) {
    targetSlot = lastPlacedHouseSlot;
  } else {
    targetSlot = Object.keys(roomSlots).find((k) => roomSlots[k]) || null;
  }

  if (!targetSlot) {
    sfx.ko();
    showHouseToast("🔄 Place d'abord un meuble ou touche-le dans la pièce pour le retourner !", 2600);
    return;
  }

  const flipKey = `${activeRoom}:${targetSlot}`;
  state.house.flips = state.house.flips || {};
  state.house.flips[flipKey] = !state.house.flips[flipKey];
  saveState();
  sfx.tap();

  const item = getHouseItem(roomSlots[targetSlot]);
  showHouseToast(`🔄 <strong>${escHtml(item?.name || HOUSE_SLOT_LABELS[targetSlot] || targetSlot)}</strong> retourné(e) !`, 2000);
  renderHouseScreen();
}

function initHouseModule() {
  const exitBtn = document.getElementById("btn-house-exit");
  if (exitBtn) {
    exitBtn.addEventListener("click", () => {
      sfx.tap();
      houseUiMode = "visit";
      activeHouseSlotKey = null;
      hideHouseToast();
      if (typeof World25D !== "undefined" && typeof World25D.setSceneMode === "function") {
        World25D.setSceneMode("world");
      }
      renderHouseBarVisibility();
      renderWorldHudMeta();
      if (typeof syncMobileNavState === "function") syncMobileNavState();
    });
  }

  const decoBtn = document.getElementById("btn-house-mode-decorate");
  if (decoBtn) decoBtn.addEventListener("click", () => { sfx.tap(); setHouseModeUi("decorate"); });

  const doneBtn = document.getElementById("btn-house-done");
  if (doneBtn) doneBtn.addEventListener("click", () => { sfx.tap(); setHouseModeUi("visit"); });

  const rotateBtn = document.getElementById("btn-house-rotate");
  if (rotateBtn) rotateBtn.addEventListener("click", rotateActiveHouseSlot);

  const slotChip = document.getElementById("house-slot-filter-chip");
  if (slotChip) {
    slotChip.addEventListener("click", () => {
      sfx.tap();
      activeHouseSlotKey = null;
      renderHouseScreen();
    });
  }

  window.addEventListener("resize", () => {
    const isHouseMode = typeof World25D !== "undefined" && typeof World25D.getSceneMode === "function"
      ? World25D.getSceneMode() === "house"
      : false;
    if (isHouseMode) {
      requestAnimationFrame(() => computeHouseCameraBounds(false));
    }
  });

  document.querySelectorAll("#parcours-tabs [data-parcours-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.tap();
      switchParcoursTab(btn.dataset.parcoursTab || "todo");
    });
  });

  const visitTrophiesBtn = document.getElementById("btn-parcours-visit-trophies");
  if (visitTrophiesBtn) {
    visitTrophiesBtn.addEventListener("click", () => {
      sfx.tap();
      if (typeof closeModal === "function") closeModal("modal-quests");
      const unlocked = getUnlockedHouseRooms();
      state.house = state.house || {};
      if (unlocked.trophies) {
        state.house.activeRoom = "trophies";
        activeHouseCat = "trophies";
      }
      if (typeof enterLandmark === "function") enterLandmark("house");
      if (!unlocked.trophies) {
        showHouseToast("🔒 <strong>Salle des Trophées :</strong> décroche 1 ceinture ou maîtrise 1 dictée pour ouvrir la porte !", 3200);
      }
    });
  }
}
