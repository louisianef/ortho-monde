/* =========================================================================
   WORLD MAP RPG + INTERACTIVE & CONTEMPLATIVE HOUSE + TROPHIES + WISHLIST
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
  decor_front: "Déco au sol"
};

let activeHouseCat = "furniture";
let houseContemplateMode = false;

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
  if (typeof renderAvatarWishlistSummary === "function") renderAvatarWishlistSummary();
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
      if (it.source === "house") {
        activeHouseCat = it.cat || "furniture";
        houseContemplateMode = false;
        renderHouseScreen();
        showScreen("screen-house");
      } else if (it.source === "petStyle") {
        if (typeof openAvatarView === "function") openAvatarView("pets");
      } else {
        if (typeof openAvatarView === "function") openAvatarView("avatar", it.cat || "outfit");
      }
    });
  }
  const clearBtn = el.querySelector("[data-wish-clear]");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => toggleWishlistItem(it.id));
  }
}

function buildCoachAdviceText() {
  const st = (typeof state !== "undefined" && state) ? state : {};
  const petId = st.avatar?.pet;
  const hasPet = petId && petId !== "pet-none";
  const petName = hasPet ? getPetCustom(petId).name : "Ton coach";
  const prefix = hasPet ? `🐾 ${petName} te murmure : ` : "🦉 Conseil du Coach : ";

  if (st.wishlistItemId) {
    const wish = getAnyCatalogItem(st.wishlistItemId);
    if (wish && !isCatalogItemOwned(wish)) {
      const missC = Math.max(0, (wish.coins || 0) - (st.coins || 0));
      const missG = Math.max(0, (wish.gems || 0) - (st.gems || 0));
      if (missC === 0 && missG === 0) {
        return `${prefix}« Tu as tout ce qu'il faut pour débloquer ${wish.name} ⭐ ! Va vite l'obtenir ! »`;
      }
    }
  }

  const dq = st.dailyQuest || { target: 10, progress: 0, claimed: false };
  if (!dq.claimed && dq.progress >= dq.target) {
    return `${prefix}« Ta Quête du jour est terminée ! Ouvre vite le coffre cadeau 🎁 ! »`;
  }

  const discs = [
    { key: "homophones", label: "Homophones", pack: typeof HOMOPHONES_DATA !== "undefined" ? HOMOPHONES_DATA : null },
    { key: "conjugaison", label: "Conjugaison", pack: typeof CONJUGAISON_DATA !== "undefined" ? CONJUGAISON_DATA : null },
    { key: "grammaire", label: "Grammaire", pack: typeof GRAMMAIRE_DATA !== "undefined" ? GRAMMAIRE_DATA : null }
  ];

  // Check if any belt passed training and is ready for exam
  for (const d of discs) {
    for (const b of (d.pack?.belts || [])) {
      const bp = st.beltsProgress?.[b.id];
      if (bp && bp.trainedPassed && !bp.passed) {
        return `${prefix}« Tu as réussi l'entraînement de la ${b.label} (${d.label}) ! Tu es prête pour le Passage de Ceinture 🥋 ! »`;
      }
    }
  }

  const revCount = Object.keys(st.reviewQueue || {}).filter((id) => typeof findWordById === "function" && findWordById(id)).length;
  if (revCount >= 3) {
    return `${prefix}« ${revCount} mot(s) attendent leur revanche sur l'Île des Dictées ! Quelques minutes suffisent pour gagner plein de 🪙. »`;
  }

  // Suggest next un-passed belt from the discipline with fewest belts
  const sortedDiscs = discs.slice().sort((a, b) => countEarnedBelts(a.key) - countEarnedBelts(b.key));
  for (const d of sortedDiscs) {
    const nextBelt = (d.pack?.belts || []).find((b) => !st.beltsProgress?.[b.id]?.passed);
    if (nextBelt) {
      return `${prefix}« En route vers le Dojo ${d.label} pour préparer ta ${nextBelt.label} ! »`;
    }
  }

  return `${prefix}« Quelle exploratrice formidable ! Continue tes voyages ou viens décorer ta Maison ! »`;
}

function renderWorldMapSvgHtml(stats) {
  const st = (typeof state !== "undefined" && state) ? state : {};
  const petId = st.avatar?.pet;
  const hasPet = petId && petId !== "pet-none";
  const petMini = hasPet
    ? `<g transform="translate(490, 228) scale(0.36)">${renderPetInnerSvg(petId, getPetCustom(petId))}</g>`
    : "";

  return `<svg class="world-map-svg" viewBox="0 0 900 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Carte du monde interactive d'OrthoMonde">
    <defs>
      <linearGradient id="om-sea-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#BAE6FD"/>
        <stop offset="52%" stop-color="#7DD3FC"/>
        <stop offset="100%" stop-color="#38BDF8"/>
      </linearGradient>
      <filter id="om-island-shadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0369A1" flood-opacity="0.24"/>
      </filter>
    </defs>

    <!-- Ocean & decorative waves -->
    <rect width="900" height="500" rx="26" fill="url(#om-sea-grad)"/>
    <path d="M55 82 Q75 74 95 82 T135 82" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
    <path d="M740 74 Q760 66 780 74 T820 74" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
    <path d="M360 448 Q385 439 410 448 T460 448" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
    <path d="M68 258 Q88 250 108 258" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
    <path d="M782 260 Q802 252 822 260" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round" opacity="0.55"/>

    <!-- Soft drifting clouds -->
    <g opacity="0.82" fill="#FFFFFF">
      <ellipse cx="420" cy="46" rx="28" ry="11"/><circle cx="408" cy="41" r="11"/><circle cx="430" cy="39" r="13"/>
      <ellipse cx="520" cy="458" rx="30" ry="10"/><circle cx="508" cy="452" r="10"/><circle cx="530" cy="451" r="12"/>
    </g>

    <!-- Compass rose top-center -->
    <g transform="translate(450, 74)" opacity="0.88">
      <circle cx="0" cy="0" r="24" fill="#FFFBEB" stroke="#F59E0B" stroke-width="2.2"/>
      <polygon points="0,-19 5,-5 0,-8 -5,-5" fill="#EC4899"/>
      <polygon points="0,19 5,5 0,8 -5,5" fill="#4F46E5"/>
      <polygon points="-19,0 -5,-5 -8,0 -5,5" fill="#94A3B8"/>
      <polygon points="19,0 5,-5 8,0 5,5" fill="#94A3B8"/>
      <circle cx="0" cy="0" r="3.5" fill="#F59E0B"/>
    </g>

    <!-- Golden dotted routes from Ma Maison -->
    <path d="M392 222 Q295 186 232 145" fill="none" stroke="#FEF08A" stroke-width="5.5" stroke-dasharray="10 10" stroke-linecap="round"/>
    <path d="M508 222 Q605 186 668 145" fill="none" stroke="#FEF08A" stroke-width="5.5" stroke-dasharray="10 10" stroke-linecap="round"/>
    <path d="M392 288 Q295 330 236 364" fill="none" stroke="#FEF08A" stroke-width="5.5" stroke-dasharray="10 10" stroke-linecap="round"/>
    <path d="M508 288 Q605 330 664 364" fill="none" stroke="#FEF08A" stroke-width="5.5" stroke-dasharray="10 10" stroke-linecap="round"/>

    <!-- Tiny sailboat -->
    <g transform="translate(320, 250)">
      <path d="M-14 4 L14 4 L9 12 L-9 12 Z" fill="#B45309"/>
      <polygon points="-2,3 -2,-14 11,1" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>
      <polygon points="-4,3 -4,-10 -12,1" fill="#FDE047"/>
    </g>

    <!-- ISLAND 1: ÎLE DES DICTÉES (Top-Left) -->
    <g class="map-island-node" data-map-target="dictees" role="button" tabindex="0" aria-label="Explorer l'Île des Dictées">
      <ellipse cx="185" cy="136" rx="116" ry="62" fill="#FDE68A" stroke="#F59E0B" stroke-width="3" filter="url(#om-island-shadow)"/>
      <ellipse cx="185" cy="126" rx="98" ry="48" fill="#86EFAC"/>
      <!-- Pyramid + Burj tower + Palm -->
      <polygon points="124,132 152,82 180,132" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>
      <polygon points="152,82 180,132 156,132" fill="#D97706"/>
      <polygon points="204,132 212,62 220,132" fill="#0284C7" stroke="#0369A1" stroke-width="1.5"/>
      <line x1="212" y1="53" x2="212" y2="64" stroke="#0369A1" stroke-width="2.5"/>
      <path d="M242 132 Q245 112 248 100" stroke="#78350F" stroke-width="4" fill="none"/>
      <path d="M248 100 Q232 94 226 104 M248 100 Q262 94 268 104" stroke="#15803D" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      <rect x="86" y="148" width="198" height="46" rx="14" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5"/>
      <text x="185" y="168" text-anchor="middle" font-size="14.5" font-weight="900" fill="#1E1B4B">📖 Île des Dictées</text>
      <text x="185" y="185" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0369A1">${stats.totalMastered} / ${stats.totalWords} mots maîtrisés</text>
    </g>

    <!-- ISLAND 2: DOJO DES HOMOPHONES (Top-Right) -->
    <g class="map-island-node" data-map-target="homophones" role="button" tabindex="0" aria-label="Explorer le Dojo des Homophones">
      <ellipse cx="715" cy="136" rx="116" ry="62" fill="#FED7AA" stroke="#EA580C" stroke-width="3" filter="url(#om-island-shadow)"/>
      <ellipse cx="715" cy="126" rx="98" ry="48" fill="#BBF7D0"/>
      <!-- Torii Dojo Gate -->
      <rect x="688" y="88" width="7" height="44" rx="2" fill="#DC2626"/>
      <rect x="735" y="88" width="7" height="44" rx="2" fill="#DC2626"/>
      <path d="M674 84 Q715 74 756 84 L752 92 Q715 84 678 92 Z" fill="#B91C1C"/>
      <rect x="684" y="98" width="62" height="6" rx="2" fill="#DC2626"/>
      <circle cx="715" cy="116" r="11" fill="#FFFBEB" stroke="#F59E0B" stroke-width="2.5"/>
      <circle cx="715" cy="116" r="4.5" fill="#EF4444"/>
      <rect x="610" y="148" width="210" height="46" rx="14" fill="#FFFFFF" stroke="#EA580C" stroke-width="2.5"/>
      <text x="715" y="168" text-anchor="middle" font-size="14" font-weight="900" fill="#1E1B4B">🎯 Dojo Homophones</text>
      <text x="715" y="185" text-anchor="middle" font-size="11.5" font-weight="800" fill="#C2410C">${stats.hBelts} / 11 ceintures</text>
    </g>

    <!-- ISLAND 3: MONTAGNE DE LA CONJUGAISON (Bottom-Left) -->
    <g class="map-island-node" data-map-target="conjugaison" role="button" tabindex="0" aria-label="Explorer la Montagne de la Conjugaison">
      <ellipse cx="190" cy="378" rx="118" ry="62" fill="#FBCFE8" stroke="#DB2777" stroke-width="3" filter="url(#om-island-shadow)"/>
      <ellipse cx="190" cy="368" rx="100" ry="48" fill="#A7F3D0"/>
      <!-- Twin Mountain Peaks + Lightning -->
      <polygon points="128,376 168,314 206,376" fill="#6366F1" stroke="#3730A3" stroke-width="2"/>
      <polygon points="154,335 168,314 182,335 174,331 168,337 161,331" fill="#FFFFFF"/>
      <polygon points="178,376 218,308 254,376" fill="#EC4899" stroke="#9D174D" stroke-width="2"/>
      <polygon points="204,331 218,308 232,331 224,327 218,333 211,327" fill="#FFFFFF"/>
      <polygon points="196,312 188,330 196,330 192,346 208,325 199,325" fill="#FDE047" stroke="#B45309" stroke-width="1.4"/>
      <rect x="76" y="392" width="228" height="46" rx="14" fill="#FFFFFF" stroke="#DB2777" stroke-width="2.5"/>
      <text x="190" y="412" text-anchor="middle" font-size="14" font-weight="900" fill="#1E1B4B">⚡ Montagne Conjugaison</text>
      <text x="190" y="429" text-anchor="middle" font-size="11.5" font-weight="800" fill="#BE185D">${stats.cBelts} / 11 ceintures</text>
    </g>

    <!-- ISLAND 4: CITADELLE DE LA GRAMMAIRE (Bottom-Right) -->
    <g class="map-island-node" data-map-target="grammaire" role="button" tabindex="0" aria-label="Explorer la Citadelle de la Grammaire">
      <ellipse cx="710" cy="378" rx="118" ry="62" fill="#A7F3D0" stroke="#059669" stroke-width="3" filter="url(#om-island-shadow)"/>
      <ellipse cx="710" cy="368" rx="100" ry="48" fill="#DCFCE7"/>
      <!-- Citadel Castle -->
      <rect x="672" y="330" width="20" height="44" rx="3" fill="#EEF2FF" stroke="#4F46E5" stroke-width="2"/>
      <polygon points="669,330 682,310 695,330" fill="#4F46E5"/>
      <rect x="692" y="340" width="36" height="34" fill="#FFFFFF" stroke="#4F46E5" stroke-width="2"/>
      <rect x="728" y="330" width="20" height="44" rx="3" fill="#EEF2FF" stroke="#4F46E5" stroke-width="2"/>
      <polygon points="725,330 738,310 751,330" fill="#4F46E5"/>
      <path d="M703 374 L703 356 Q710 349 717 356 L717 374 Z" fill="#F59E0B"/>
      <rect x="598" y="392" width="224" height="46" rx="14" fill="#FFFFFF" stroke="#059669" stroke-width="2.5"/>
      <text x="710" y="412" text-anchor="middle" font-size="14" font-weight="900" fill="#1E1B4B">🔍 Citadelle Grammaire</text>
      <text x="710" y="429" text-anchor="middle" font-size="11.5" font-weight="800" fill="#047857">${stats.gBelts} / 11 ceintures</text>
    </g>

    <!-- CENTER ISLAND: MA MAISON -->
    <g class="map-island-node" data-map-target="house" role="button" tabindex="0" aria-label="Entrer dans Ma Maison">
      <ellipse cx="450" cy="258" rx="104" ry="58" fill="#FEF3C7" stroke="#EC4899" stroke-width="3" filter="url(#om-island-shadow)"/>
      <ellipse cx="450" cy="250" rx="88" ry="44" fill="#BBF7D0"/>
      <!-- Cozy cottage -->
      <rect x="404" y="216" width="58" height="42" rx="6" fill="#FFFBEB" stroke="#B45309" stroke-width="2"/>
      <polygon points="396,220 433,188 470,220" fill="#EC4899" stroke="#9D174D" stroke-width="2" stroke-linejoin="round"/>
      <rect x="448" y="192" width="9" height="16" rx="2" fill="#F59E0B"/>
      <circle cx="453" cy="182" r="4" fill="#FFF" opacity="0.85"/>
      <rect x="424" y="236" width="16" height="22" rx="8" fill="#38BDF8" stroke="#0369A1" stroke-width="1.6"/>
      <circle cx="414" cy="236" r="6" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.5"/>
      <!-- Mini hero & pet in garden -->
      <svg x="456" y="220" width="38" height="38" viewBox="0 0 200 200">${renderAvatarCharacterSvg(st.avatar)}</svg>
      ${petMini}
      <rect x="358" y="270" width="184" height="44" rx="14" fill="#FFFFFF" stroke="#EC4899" stroke-width="2.5"/>
      <text x="450" y="290" text-anchor="middle" font-size="14" font-weight="900" fill="#1E1B4B">🏠 Ma Maison</text>
      <text x="450" y="306" text-anchor="middle" font-size="11.2" font-weight="800" fill="#BE185D">${stats.houseOwned} décos • ${stats.trophyCount} 🏆</text>
    </g>
  </svg>`;
}

function renderWorldMapHeroAndMap() {
  if (typeof updateTopbar === "function") updateTopbar();

  const avEl = document.getElementById("map-hero-avatar");
  if (avEl) avEl.innerHTML = renderAvatarSvg(state.avatar, 92);

  const nameEl = document.getElementById("map-hero-name");
  if (nameEl) nameEl.textContent = `Bonjour, ${state.heroName || "Exploratrice"} !`;

  const rankEl = document.getElementById("map-hero-rank");
  if (rankEl && typeof getExplorerRank === "function") rankEl.textContent = getExplorerRank();

  const lvlInfo = (typeof getHeroLevelInfo === "function")
    ? getHeroLevelInfo()
    : { level: state.level || 1, xpInLevel: 0, xpForNext: 100, pct: 0 };
  const curXp = lvlInfo.xpInLevel ?? lvlInfo.currentXp ?? lvlInfo.xpIntoLevel ?? 0;
  const nextXp = lvlInfo.xpForNext ?? lvlInfo.nextXp ?? lvlInfo.xpNeeded ?? 100;
  const xpPct = lvlInfo.pct ?? (nextXp ? Math.min(100, Math.round((curXp / nextXp) * 100)) : 0);

  const lvlBadge = document.getElementById("map-level-badge");
  if (lvlBadge) lvlBadge.textContent = `Niv. ${lvlInfo.level || 1}`;
  const xpText = document.getElementById("map-xp-text");
  if (xpText) xpText.textContent = `${curXp} / ${nextXp} XP`;
  const xpFill = document.getElementById("map-xp-fill");
  if (xpFill) xpFill.style.width = `${xpPct}%`;

  const lists = (typeof allLists === "function") ? allLists() : [];
  const totalMastered = Object.keys(state.mastered || {}).length;
  const totalWords = lists.reduce((acc, l) => acc + (l.words?.length || 0), 0);
  const hBelts = typeof countEarnedBelts === "function" ? countEarnedBelts("homophones") : 0;
  const cBelts = typeof countEarnedBelts === "function" ? countEarnedBelts("conjugaison") : 0;
  const gBelts = typeof countEarnedBelts === "function" ? countEarnedBelts("grammaire") : 0;
  const totalBelts = hBelts + cBelts + gBelts;
  const trophyCount = Object.keys(state.unlockedTrophies || {}).length;
  const totalTrophies = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA?.trophies) ? HOUSE_DATA.trophies.length : 23;
  const houseOwned = Object.keys(state.ownedHouseItems || {}).length;

  const statsEl = document.getElementById("map-stats-summary");
  if (statsEl) {
    statsEl.textContent = `${totalBelts} / 33 ceintures • ${totalMastered} / ${totalWords} mots • ${trophyCount} / ${totalTrophies} trophées`;
  }

  const streakDays = state.streakDays || { count: 0, lastDate: "" };
  const streakEl = document.getElementById("map-day-streak");
  if (streakEl) {
    const cnt = streakDays.count || 0;
    streakEl.textContent = cnt > 0
      ? `🔥 ${cnt} jour${cnt > 1 ? "s" : ""} de suite`
      : "🌱 1re journée d'aventure";
  }

  const coachEl = document.getElementById("map-coach-bubble");
  if (coachEl) coachEl.textContent = buildCoachAdviceText();

  renderWishlistBanner("map-wishlist-wrap");

  // Daily Quest
  const dq = state.dailyQuest || { target: 10, progress: 0, claimed: false };
  const dqPct = dq.target ? Math.min(100, Math.round((dq.progress / dq.target) * 100)) : 0;
  const dqTxt = document.getElementById("dq-progress-text");
  if (dqTxt) dqTxt.textContent = dq.claimed ? "Coffre du jour récupéré ✅" : `${dq.progress} / ${dq.target} bonnes réponses`;
  const dqFill = document.getElementById("dq-progress-fill");
  if (dqFill) dqFill.style.width = `${dqPct}%`;
  const dqBtn = document.getElementById("dq-claim-btn");
  if (dqBtn) dqBtn.classList.toggle("hidden", dq.claimed || dq.progress < dq.target);

  // Weekly Quest
  const wq = state.weeklyQuest || { target: 5, progress: 0, claimed: false };
  const wqPct = wq.target ? Math.min(100, Math.round((wq.progress / wq.target) * 100)) : 0;
  const wqTxt = document.getElementById("wq-progress-text");
  if (wqTxt) wqTxt.textContent = wq.claimed ? "Grand coffre de la semaine ouvert ✅" : `${wq.progress} / ${wq.target} sessions terminées`;
  const wqFill = document.getElementById("wq-progress-fill");
  if (wqFill) wqFill.style.width = `${wqPct}%`;
  const wqBtn = document.getElementById("wq-claim-btn");
  if (wqBtn) wqBtn.classList.toggle("hidden", wq.claimed || wq.progress < wq.target);

  // Interactive World Map SVG
  const stageEl = document.getElementById("world-map-stage");
  if (stageEl) {
    stageEl.innerHTML = renderWorldMapSvgHtml({
      totalMastered, totalWords, hBelts, cBelts, gBelts, houseOwned, trophyCount
    });
    stageEl.querySelectorAll(".map-island-node").forEach((node) => {
      const go = () => {
        sfx.tap();
        const tgt = node.dataset.mapTarget;
        if (tgt === "dictees") { renderDicteesHome(); showScreen("screen-dictees"); }
        else if (tgt === "house") { renderHouseScreen(); showScreen("screen-house"); }
        else if (tgt) openBeltMap(tgt);
      };
      node.addEventListener("click", go);
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      });
    });
  }

  // Compact Complementary Kingdom Cards
  const kMap = document.getElementById("kingdoms-map");
  if (!kMap) return;
  kMap.innerHTML = "";

  const kingdoms = [
    {
      id: "dictees", cls: "k-dictees", emoji: "📖", title: "Île des Dictées",
      sub: `${lists.length} voyages • ${totalWords} mots`,
      desc: "Apprends chaque fiche étape par étape et collectionne les monuments !",
      stat: `${totalMastered} / ${totalWords} mots maîtrisés`,
      pct: totalWords ? Math.round((totalMastered / totalWords) * 100) : 0,
      action: () => { renderDicteesHome(); showScreen("screen-dictees"); }
    },
    {
      id: "homophones", cls: "k-homo", emoji: "🎯", title: "Dojo des Homophones",
      sub: "11 ceintures • Charivari",
      desc: "Déjoue et/est, a/à, on/ont, ses/ces, leur/leurs… jusqu'à la ceinture noire !",
      stat: `${hBelts} / 11 ceintures`,
      pct: Math.round((hBelts / 11) * 100),
      pack: typeof HOMOPHONES_DATA !== "undefined" ? HOMOPHONES_DATA : null,
      action: () => openBeltMap("homophones")
    },
    {
      id: "conjugaison", cls: "k-conj", emoji: "⚡", title: "Montagne de la Conjugaison",
      sub: "11 ceintures • Charivari",
      desc: "Présent, imparfait, futur, passé composé, passé simple et conditionnel !",
      stat: `${cBelts} / 11 ceintures`,
      pct: Math.round((cBelts / 11) * 100),
      pack: typeof CONJUGAISON_DATA !== "undefined" ? CONJUGAISON_DATA : null,
      action: () => openBeltMap("conjugaison")
    },
    {
      id: "grammaire", cls: "k-gram", emoji: "🔍", title: "Citadelle de la Grammaire",
      sub: "11 ceintures • Charivari",
      desc: "Verbes, sujets, natures, COD/COI, attributs et adverbes dans la phrase !",
      stat: `${gBelts} / 11 ceintures`,
      pct: Math.round((gBelts / 11) * 100),
      pack: typeof GRAMMAIRE_DATA !== "undefined" ? GRAMMAIRE_DATA : null,
      action: () => openBeltMap("grammaire")
    }
  ];

  kingdoms.forEach((k) => {
    const card = document.createElement("div");
    card.className = `kingdom-card ${k.cls}`;
    let beltDotsHtml = "";
    if (k.pack && Array.isArray(k.pack.belts)) {
      beltDotsHtml = `<div class="kingdom-belts-preview">${k.pack.belts.map((b) => {
        const pal = BELT_PALETTE[b.belt] || BELT_PALETTE.blanche;
        const earned = Boolean(state.beltsProgress?.[b.id]?.passed);
        return `<span class="belt-dot ${earned ? "earned" : ""}" style="background:${pal.fill};" title="${escHtml(b.label)}"></span>`;
      }).join("")}</div>`;
    }
    card.innerHTML = `
      <div class="kingdom-head">
        <div class="kingdom-badge">${k.emoji}</div>
        <div>
          <div class="list-num-pill">${escHtml(k.sub)}</div>
          <h3 style="margin:0; font-size:1.12rem; font-weight:900;">${escHtml(k.title)}</h3>
        </div>
      </div>
      <p style="margin:0; font-size:0.86rem; color:var(--ink-muted); font-weight:650;">${escHtml(k.desc)}</p>
      ${beltDotsHtml}
      <div class="progress-wrap">
        <div class="progress-meta"><span>${escHtml(k.stat)}</span><span>${k.pct}%</span></div>
        <div class="progress-bar"><div class="progress-fill" style="width:${k.pct}%"></div></div>
      </div>
      <div style="display:flex; justify-content:flex-end;">
        <span class="btn btn-primary btn-sm">Explorer →</span>
      </div>
    `;
    card.addEventListener("click", () => { sfx.tap(); k.action(); });
    kMap.appendChild(card);
  });
}

/* =========================================================================
   MA MAISON (INTERACTIVE & CONTEMPLATIVE SVG ROOM)
   ========================================================================= */
function isHouseItemEquipped(it) {
  if (!it || typeof state === "undefined" || !state.house) return false;
  const h = state.house;
  if (it.slot === "wall") return h.wall === it.id;
  if (it.slot === "floor") return h.floor === it.id;
  if (it.slot === "window") return h.window === it.id;
  return Boolean(h.slots && h.slots[it.slot] === it.id);
}

function renderHouseWindowSvg(winId) {
  let sky = `<rect x="272" y="52" width="154" height="122" fill="#BAE6FD"/>
    <circle cx="394" cy="80" r="14" fill="#FDE047"/>
    <path d="M272 146 Q320 128 365 144 T426 142 L426 174 L272 174 Z" fill="#86EFAC"/>
    <circle cx="305" cy="136" r="14" fill="#22C55E"/><circle cx="320" cy="130" r="12" fill="#4ADE80"/>`;
  if (winId === "win-mer") {
    sky = `<rect x="272" y="52" width="154" height="122" fill="#7DD3FC"/>
      <circle cx="310" cy="78" r="12" fill="#FEF08A"/>
      <path d="M272 130 Q340 120 426 130 L426 174 L272 174 Z" fill="#0284C7"/>
      <path d="M350 130 L382 130 L376 138 L356 138 Z" fill="#B45309"/>
      <polygon points="365,129 365,103 382,126" fill="#FFFFFF"/>`;
  } else if (winId === "win-montagne") {
    sky = `<rect x="272" y="52" width="154" height="122" fill="#E0F2FE"/>
      <polygon points="274,174 322,94 372,174" fill="#64748B"/>
      <polygon points="308,117 322,94 336,117" fill="#FFFFFF"/>
      <polygon points="334,174 384,86 426,174" fill="#475569"/>
      <polygon points="369,112 384,86 400,112" fill="#FFFFFF"/>`;
  } else if (winId === "win-galaxie") {
    sky = `<rect x="272" y="52" width="154" height="122" fill="#0F172A"/>
      <circle cx="390" cy="78" r="13" fill="#FEF08A"/>
      <circle cx="395" cy="74" r="11" fill="#0F172A"/>
      <circle cx="298" cy="74" r="2.2" fill="#FFF"/><circle cx="332" cy="95" r="2" fill="#FDE047"/>
      <circle cx="355" cy="68" r="2.4" fill="#38BDF8"/><circle cx="312" cy="135" r="2" fill="#F472B6"/>
      <line x1="296" y1="112" x2="328" y2="96" stroke="#FEF08A" stroke-width="2" stroke-linecap="round"/>`;
  }
  return `<g data-inspect-type="item" data-inspect-id="${escHtml(winId || "win-jardin")}" style="cursor:pointer;">
    ${sky}
    <rect x="272" y="52" width="154" height="122" rx="6" fill="none" stroke="#FFFFFF" stroke-width="7"/>
    <rect x="268" y="48" width="162" height="130" rx="8" fill="none" stroke="#94A3B8" stroke-width="2.5"/>
    <line x1="349" y1="52" x2="349" y2="174" stroke="#FFFFFF" stroke-width="5"/>
    <line x1="272" y1="116" x2="426" y2="116" stroke="#FFFFFF" stroke-width="5"/>
    <path d="M268 48 L294 48 Q284 115 268 176 Z" fill="#F472B6" opacity="0.55"/>
    <path d="M430 48 L404 48 Q414 115 430 176 Z" fill="#F472B6" opacity="0.55"/>
  </g>`;
}

function renderHouseWallBeltsAndTrophiesSvg() {
  const st = (typeof state !== "undefined" && state) ? state : {};
  const discs = [
    { key: "homophones", label: "H", pack: typeof HOMOPHONES_DATA !== "undefined" ? HOMOPHONES_DATA : null, y: 66 },
    { key: "conjugaison", label: "C", pack: typeof CONJUGAISON_DATA !== "undefined" ? CONJUGAISON_DATA : null, y: 86 },
    { key: "grammaire", label: "G", pack: typeof GRAMMAIRE_DATA !== "undefined" ? GRAMMAIRE_DATA : null, y: 106 }
  ];

  let beltsHtml = "";
  discs.forEach((d) => {
    beltsHtml += `<text x="476" y="${d.y + 8}" font-size="10" font-weight="900" fill="#475569">${d.label}</text>`;
    const belts = d.pack?.belts || [];
    belts.forEach((b, idx) => {
      const earned = Boolean(st.beltsProgress?.[b.id]?.passed);
      const pal = BELT_PALETTE[b.belt] || BELT_PALETTE.blanche;
      const bx = 490 + idx * 15;
      beltsHtml += `<rect x="${bx}" y="${d.y}" width="12" height="9" rx="2.5" fill="${earned ? pal.fill : "#E2E8F0"}" stroke="${earned ? pal.stroke : "#CBD5E1"}" stroke-width="1.2" opacity="${earned ? "1" : "0.55"}"/>`;
    });
  });

  const unlockedIds = Object.keys(st.unlockedTrophies || {});
  const trophyObjs = unlockedIds.map((id) => getTrophyById(id)).filter(Boolean);
  let trophiesHtml = "";
  if (trophyObjs.length === 0) {
    trophiesHtml = `<text x="565" y="166" text-anchor="middle" font-size="9.5" font-weight="700" fill="#64748B">Réussis ceintures &amp; dictées</text>
      <text x="565" y="180" text-anchor="middle" font-size="9.5" font-weight="700" fill="#64748B">pour exposer tes trophées !</text>`;
  } else {
    const maxShow = 10;
    trophyObjs.slice(0, maxShow).forEach((tr, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const tx = 486 + col * 38;
      const ty = 148 + row * 30;
      trophiesHtml += `<g data-inspect-type="trophy" data-inspect-id="${escHtml(tr.id)}" style="cursor:pointer;">
        <rect x="${tx - 13}" y="${ty - 12}" width="26" height="24" rx="7" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.4"/>
        <text x="${tx}" y="${ty + 5}" text-anchor="middle" font-size="14">${escHtml(tr.emoji)}</text>
      </g>`;
    });
  }

  return `<g>
    <rect x="462" y="38" width="206" height="170" rx="12" fill="#FFFBEB" stroke="#D97706" stroke-width="3"/>
    <g data-inspect-type="belts-wall" style="cursor:pointer;">
      <text x="565" y="56" text-anchor="middle" font-size="10.5" font-weight="900" fill="#92400E">🥋 Ceintures &amp; Trophées 🏆</text>
      ${beltsHtml}
    </g>
    <line x1="474" y1="126" x2="656" y2="126" stroke="#FDE68A" stroke-width="2.5"/>
    ${trophiesHtml}
  </g>`;
}

function renderHouseFurnitureSlotSvg(slot, itemId) {
  if (!itemId) return "";
  const wrapStart = `<g data-inspect-type="item" data-inspect-id="${escHtml(itemId)}" style="cursor:pointer;">`;
  const wrapEnd = `</g>`;

  if (slot === "wall_left") {
    if (itemId === "furn-bibliotheque") {
      return `${wrapStart}
        <rect x="52" y="74" width="124" height="218" rx="6" fill="#78350F" stroke="#451A03" stroke-width="2.5"/>
        <rect x="62" y="86" width="104" height="54" fill="#92400E"/>
        <rect x="62" y="152" width="104" height="54" fill="#92400E"/>
        <rect x="62" y="218" width="104" height="58" fill="#92400E"/>
        <rect x="68" y="96" width="14" height="44" rx="2" fill="#EC4899"/>
        <rect x="84" y="102" width="12" height="38" rx="2" fill="#38BDF8"/>
        <rect x="98" y="94" width="15" height="46" rx="2" fill="#FACC15"/>
        <rect x="115" y="104" width="13" height="36" rx="2" fill="#4ADE80"/>
        <rect x="70" y="162" width="16" height="44" rx="2" fill="#818CF8"/>
        <rect x="88" y="168" width="14" height="38" rx="2" fill="#FB7185"/>
        <circle cx="140" cy="186" r="16" fill="#38BDF8" stroke="#FACC15" stroke-width="2.5"/>
        <rect x="72" y="228" width="18" height="48" rx="2" fill="#F59E0B"/>
        <rect x="94" y="236" width="14" height="40" rx="2" fill="#A855F7"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-carte-etoiles") {
      return `${wrapStart}
        <rect x="66" y="64" width="130" height="88" rx="8" fill="#1E1B4B" stroke="#F59E0B" stroke-width="4"/>
        <line x1="88" y1="90" x2="118" y2="108" stroke="#FDE047" stroke-width="1.5" stroke-dasharray="3 3"/>
        <line x1="118" y1="108" x2="146" y2="86" stroke="#FDE047" stroke-width="1.5" stroke-dasharray="3 3"/>
        <line x1="146" y1="86" x2="174" y2="118" stroke="#FDE047" stroke-width="1.5" stroke-dasharray="3 3"/>
        <circle cx="88" cy="90" r="4" fill="#FDE047"/><circle cx="118" cy="108" r="5" fill="#38BDF8"/>
        <circle cx="146" cy="86" r="4.5" fill="#FDE047"/><circle cx="174" cy="118" r="4" fill="#F472B6"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-guirlande-etoiles") {
      return `${wrapStart}
        <path d="M20 34 Q95 72 175 40 Q215 62 248 36" fill="none" stroke="#F59E0B" stroke-width="2.5"/>
        <polygon points="62,48 65,55 72,56 67,61 68,68 62,64 56,68 57,61 52,56 59,55" fill="#FDE047" stroke="#D97706" stroke-width="1"/>
        <polygon points="116,56 119,63 126,64 121,69 122,76 116,72 110,76 111,69 106,64 113,63" fill="#FDE047" stroke="#D97706" stroke-width="1"/>
        <polygon points="172,42 175,49 182,50 177,55 178,62 172,58 166,62 167,55 162,50 169,49" fill="#FDE047" stroke="#D97706" stroke-width="1"/>
        <polygon points="222,46 225,53 232,54 227,59 228,66 222,62 216,66 217,59 212,54 219,53" fill="#FDE047" stroke="#D97706" stroke-width="1"/>
      ${wrapEnd}`;
    }
  }

  if (slot === "wall_right") {
    if (itemId === "furn-horloge-hibou") {
      return `${wrapStart}
        <line x1="734" y1="138" x2="734" y2="176" stroke="#78350F" stroke-width="3"/>
        <circle cx="734" cy="180" r="8" fill="#FACC15" stroke="#B45309" stroke-width="1.5"/>
        <ellipse cx="734" cy="112" rx="28" ry="30" fill="#92400E" stroke="#451A03" stroke-width="2"/>
        <polygon points="710,92 706,76 722,86" fill="#78350F"/>
        <polygon points="758,92 762,76 746,86" fill="#78350F"/>
        <circle cx="734" cy="114" r="19" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/>
        <line x1="734" y1="114" x2="734" y2="101" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="734" y1="114" x2="744" y2="118" stroke="#EF4444" stroke-width="2.2" stroke-linecap="round"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-etagere-fleurs") {
      return `${wrapStart}
        <rect x="684" y="138" width="96" height="10" rx="4" fill="#B45309" stroke="#78350F" stroke-width="1.8"/>
        <rect x="698" y="116" width="22" height="22" rx="4" fill="#FB7185"/>
        <circle cx="709" cy="108" r="8" fill="#F472B6"/><circle cx="709" cy="108" r="3" fill="#FDE047"/>
        <rect x="734" y="114" width="22" height="24" rx="4" fill="#38BDF8"/>
        <circle cx="745" cy="106" r="8" fill="#C084FC"/><circle cx="745" cy="106" r="3" fill="#FEF08A"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-guirlande-lanternes") {
      return `${wrapStart}
        <path d="M674 42 Q730 68 790 40" fill="none" stroke="#92400E" stroke-width="2.5"/>
        <ellipse cx="698" cy="64" rx="10" ry="13" fill="#FB7185" stroke="#FACC15" stroke-width="1.8"/>
        <ellipse cx="732" cy="70" rx="10" ry="13" fill="#38BDF8" stroke="#FACC15" stroke-width="1.8"/>
        <ellipse cx="766" cy="62" rx="10" ry="13" fill="#FACC15" stroke="#EA580C" stroke-width="1.8"/>
      ${wrapEnd}`;
    }
  }

  if (slot === "floor_left") {
    if (itemId === "furn-coussin-lecture") {
      return `${wrapStart}
        <ellipse cx="122" cy="342" rx="64" ry="20" fill="#EC4899" stroke="#9D174D" stroke-width="2"/>
        <ellipse cx="122" cy="328" rx="54" ry="22" fill="#F472B6" stroke="#9D174D" stroke-width="2"/>
        <ellipse cx="116" cy="316" rx="22" ry="10" fill="#FBCFE8"/>
        <rect x="172" y="330" width="34" height="10" rx="3" fill="#38BDF8" stroke="#0369A1" stroke-width="1.5"/>
        <rect x="175" y="320" width="28" height="10" rx="3" fill="#FACC15" stroke="#B45309" stroke-width="1.5"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-lit-cabane") {
      return `${wrapStart}
        <polygon points="34,296 122,198 210,296" fill="none" stroke="#B45309" stroke-width="7" stroke-linejoin="round"/>
        <rect x="34" y="294" width="176" height="58" rx="8" fill="#FEF3C7" stroke="#92400E" stroke-width="2.5"/>
        <rect x="44" y="290" width="44" height="22" rx="8" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="2"/>
        <rect x="78" y="294" width="128" height="44" rx="8" fill="#38BDF8" stroke="#0284C7" stroke-width="2"/>
        <polygon points="74,252 84,264 94,252" fill="#EC4899"/>
        <polygon points="104,234 114,246 124,234" fill="#FACC15"/>
        <polygon points="134,244 144,256 154,244" fill="#4ADE80"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-hamac-etoile") {
      return `${wrapStart}
        <line x1="48" y1="220" x2="72" y2="276" stroke="#FACC15" stroke-width="3"/>
        <line x1="196" y1="220" x2="172" y2="276" stroke="#FACC15" stroke-width="3"/>
        <path d="M58 272 Q122 332 186 272 Q122 356 58 272 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/>
        <ellipse cx="92" cy="288" rx="18" ry="10" fill="#E0F2FE"/>
        <polygon points="132,294 134,300 140,301 135,305 136,311 132,308 128,311 129,305 124,301 130,300" fill="#FDE047"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-lit-chateau") {
      return `${wrapStart}
        <rect x="34" y="220" width="24" height="134" rx="4" fill="#A855F7" stroke="#6B21A8" stroke-width="2"/>
        <polygon points="30,220 46,188 62,220" fill="#FACC15" stroke="#B45309" stroke-width="2"/>
        <rect x="184" y="220" width="24" height="134" rx="4" fill="#A855F7" stroke="#6B21A8" stroke-width="2"/>
        <polygon points="180,220 196,188 212,220" fill="#FACC15" stroke="#B45309" stroke-width="2"/>
        <rect x="52" y="294" width="138" height="58" rx="8" fill="#F3E8FF" stroke="#7E22CE" stroke-width="2.2"/>
        <rect x="64" y="296" width="122" height="44" rx="8" fill="#EC4899" stroke="#9D174D" stroke-width="2"/>
        <ellipse cx="74" cy="295" rx="18" ry="10" fill="#FFFFFF"/>
      ${wrapEnd}`;
    }
  }

  if (slot === "floor_center") {
    if (itemId === "furn-tapis-nuage") {
      return `${wrapStart}
        <ellipse cx="386" cy="394" rx="136" ry="38" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="3.5"/>
        <circle cx="290" cy="390" r="22" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="2"/>
        <circle cx="482" cy="390" r="22" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="2"/>
        <ellipse cx="386" cy="394" rx="126" ry="32" fill="#FFFFFF"/>
        <ellipse cx="386" cy="394" rx="95" ry="20" fill="#F0F9FF" opacity="0.7"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-tapis-arc") {
      return `${wrapStart}
        <ellipse cx="386" cy="396" rx="138" ry="40" fill="#F472B6" stroke="#DB2777" stroke-width="2.5"/>
        <ellipse cx="386" cy="396" rx="116" ry="32" fill="#FACC15"/>
        <ellipse cx="386" cy="396" rx="92" ry="24" fill="#4ADE80"/>
        <ellipse cx="386" cy="396" rx="68" ry="16" fill="#38BDF8"/>
        <ellipse cx="386" cy="396" rx="44" ry="9" fill="#A855F7"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-tapis-galaxie") {
      return `${wrapStart}
        <ellipse cx="386" cy="396" rx="140" ry="40" fill="#312E81" stroke="#FACC15" stroke-width="3"/>
        <ellipse cx="386" cy="396" rx="108" ry="26" fill="none" stroke="#818CF8" stroke-width="2" stroke-dasharray="6 4"/>
        <circle cx="315" cy="392" r="4" fill="#FDE047"/><circle cx="456" cy="400" r="3.5" fill="#F472B6"/>
        <circle cx="362" cy="414" r="3" fill="#38BDF8"/><circle cx="422" cy="380" r="3" fill="#FFF"/>
      ${wrapEnd}`;
    }
  }

  if (slot === "floor_right") {
    if (itemId === "furn-bureau-ecrivaine") {
      return `${wrapStart}
        <rect x="618" y="256" width="136" height="14" rx="4" fill="#B45309" stroke="#78350F" stroke-width="2"/>
        <rect x="626" y="270" width="14" height="84" fill="#92400E"/>
        <rect x="732" y="270" width="14" height="84" fill="#92400E"/>
        <rect x="652" y="244" width="44" height="12" rx="2" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
        <path d="M706 254 L718 228" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/>
        <rect x="720" y="238" width="18" height="18" rx="4" fill="#4F46E5"/>
        <rect x="656" y="294" width="46" height="60" rx="8" fill="#F472B6" stroke="#9D174D" stroke-width="2"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-chevalet-artiste") {
      return `${wrapStart}
        <line x1="654" y1="358" x2="684" y2="216" stroke="#92400E" stroke-width="6" stroke-linecap="round"/>
        <line x1="714" y1="358" x2="684" y2="216" stroke="#92400E" stroke-width="6" stroke-linecap="round"/>
        <rect x="646" y="232" width="76" height="64" rx="4" fill="#FFFFFF" stroke="#78350F" stroke-width="3"/>
        <path d="M652 288 Q675 256 716 288 Z" fill="#38BDF8"/>
        <circle cx="698" cy="250" r="8" fill="#FACC15"/>
        <ellipse cx="734" cy="306" rx="16" ry="11" fill="#FEF3C7" stroke="#92400E" stroke-width="1.8"/>
        <circle cx="728" cy="304" r="3" fill="#EC4899"/><circle cx="738" cy="302" r="3" fill="#38BDF8"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-piano-enchante") {
      return `${wrapStart}
        <rect x="600" y="226" width="154" height="124" rx="8" fill="#1E293B" stroke="#0F172A" stroke-width="2.5"/>
        <rect x="608" y="282" width="138" height="22" rx="3" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
        <rect x="618" y="282" width="8" height="13" fill="#0F172A"/><rect x="636" y="282" width="8" height="13" fill="#0F172A"/>
        <rect x="664" y="282" width="8" height="13" fill="#0F172A"/><rect x="682" y="282" width="8" height="13" fill="#0F172A"/>
        <rect x="700" y="282" width="8" height="13" fill="#0F172A"/><rect x="724" y="282" width="8" height="13" fill="#0F172A"/>
        <rect x="652" y="236" width="48" height="32" rx="3" fill="#FFFBEB"/>
        <text x="630" y="216" font-size="18" fill="#F59E0B">🎵</text>
        <text x="720" y="212" font-size="16" fill="#EC4899">🎶</text>
      ${wrapEnd}`;
    }
  }

  if (slot === "pet_spot") {
    if (itemId === "furn-panier-douillet") {
      return `${wrapStart}
        <ellipse cx="278" cy="350" rx="52" ry="20" fill="#D97706" stroke="#92400E" stroke-width="2.2"/>
        <ellipse cx="278" cy="342" rx="42" ry="14" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.5"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-arbre-chat-bleu") {
      return `${wrapStart}
        <rect x="228" y="346" width="98" height="16" rx="6" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
        <rect x="236" y="302" width="44" height="44" rx="8" fill="#38BDF8" stroke="#0284C7" stroke-width="2"/>
        <circle cx="258" cy="326" r="12" fill="#0F172A"/>
        <rect x="288" y="246" width="16" height="100" rx="4" fill="#FDE68A" stroke="#D97706" stroke-width="1.8"/>
        <rect x="252" y="250" width="14" height="54" rx="4" fill="#FDE68A" stroke="#D97706" stroke-width="1.8"/>
        <rect x="232" y="236" width="94" height="15" rx="7" fill="#7DD3FC" stroke="#0284C7" stroke-width="2"/>
        <ellipse cx="278" cy="236" rx="40" ry="7" fill="#E0F2FE"/>
        <line x1="314" y1="251" x2="314" y2="278" stroke="#0284C7" stroke-width="2"/>
        <circle cx="314" cy="283" r="6" fill="#F472B6" stroke="#BE185D" stroke-width="1.4"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-tente-tipi") {
      return `${wrapStart}
        <polygon points="222,360 278,244 334,360" fill="#FB7185" stroke="#9F1239" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="256,360 278,296 300,360" fill="#FEF3C7"/>
        <line x1="270" y1="234" x2="286" y2="256" stroke="#92400E" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="286" y1="234" x2="270" y2="256" stroke="#92400E" stroke-width="3.5" stroke-linecap="round"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-trone-coussin") {
      return `${wrapStart}
        <ellipse cx="278" cy="348" rx="54" ry="22" fill="#7C3AED" stroke="#4C1D95" stroke-width="2.5"/>
        <ellipse cx="278" cy="340" rx="42" ry="13" fill="#A855F7"/>
        <polygon points="266,342 268,332 274,337 278,329 282,337 288,332 290,342" fill="#FACC15"/>
      ${wrapEnd}`;
    }
  }

  if (slot === "decor_front") {
    if (itemId === "furn-plante-monstera") {
      return `${wrapStart}
        <polygon points="494,360 526,360 532,324 488,324" fill="#D97706" stroke="#92400E" stroke-width="2"/>
        <ellipse cx="494" cy="306" rx="18" ry="12" transform="rotate(-24 494 306)" fill="#22C55E" stroke="#15803D" stroke-width="1.6"/>
        <ellipse cx="526" cy="304" rx="18" ry="12" transform="rotate(24 526 304)" fill="#16A34A" stroke="#14532D" stroke-width="1.6"/>
        <ellipse cx="510" cy="292" rx="14" ry="18" fill="#4ADE80" stroke="#15803D" stroke-width="1.6"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-lampe-lune") {
      return `${wrapStart}
        <rect x="504" y="328" width="12" height="32" rx="4" fill="#92400E"/>
        <ellipse cx="510" cy="360" rx="18" ry="6" fill="#78350F"/>
        <circle cx="510" cy="306" r="24" fill="#FEF08A" opacity="0.35"/>
        <circle cx="510" cy="306" r="18" fill="#FEF9C3" stroke="#F59E0B" stroke-width="2"/>
        <circle cx="504" cy="302" r="3" fill="#FDE047"/><circle cx="516" cy="312" r="2.5" fill="#FDE047"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-boule-neige") {
      return `${wrapStart}
        <rect x="490" y="336" width="40" height="22" rx="6" fill="#78350F" stroke="#451A03" stroke-width="2"/>
        <circle cx="510" cy="314" r="24" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2.5"/>
        <polygon points="500,330 510,302 520,330" fill="#EC4899"/>
        <circle cx="500" cy="308" r="2" fill="#FFF"/><circle cx="520" cy="314" r="2" fill="#FFF"/>
        <circle cx="512" cy="298" r="2" fill="#FDE047"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-aquarium") {
      return `${wrapStart}
        <rect x="478" y="330" width="64" height="30" rx="5" fill="#92400E"/>
        <rect x="474" y="288" width="72" height="44" rx="8" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5"/>
        <path d="M484 328 Q488 312 484 302 M532 328 Q528 310 534 300" stroke="#16A34A" stroke-width="3" fill="none"/>
        <ellipse cx="505" cy="310" rx="8" ry="5" fill="#FB923C"/>
        <polygon points="497,310 490,305 490,315" fill="#EA580C"/>
        <circle cx="518" cy="298" r="2.2" fill="#FFF"/><circle cx="522" cy="306" r="1.6" fill="#FFF"/>
      ${wrapEnd}`;
    }
    if (itemId === "furn-coffre-tresor") {
      return `${wrapStart}
        <rect x="480" y="324" width="60" height="34" rx="6" fill="#92400E" stroke="#FACC15" stroke-width="2.5"/>
        <path d="M480 324 Q510 300 540 324 Z" fill="#B45309" stroke="#FACC15" stroke-width="2.5"/>
        <circle cx="496" cy="322" r="5" fill="#FACC15"/><circle cx="510" cy="319" r="5" fill="#38BDF8"/>
        <circle cx="524" cy="322" r="5" fill="#EC4899"/>
        <rect x="505" y="328" width="10" height="12" rx="2" fill="#FACC15"/>
      ${wrapEnd}`;
    }
  }
  return "";
}

function renderHouseSvg(interactive = true) {
  const st = (typeof state !== "undefined" && state) ? state : {};
  const h = st.house || {};
  const slots = h.slots || {};
  const wallItem = getHouseItem(h.wall || "wall-ciel-doux") || { color: "#E0F2FE", trim: "#BAE6FD" };
  const floorItem = getHouseItem(h.floor || "floor-parquet-miel") || { color: "#E6B88A", trim: "#C68B59" };
  const winId = h.window || "win-jardin";

  const isStarWall = h.wall === "wall-etoile";
  const wallStars = isStarWall
    ? `<circle cx="95" cy="48" r="2" fill="#FDE047"/><circle cx="215" cy="88" r="2.2" fill="#FFF"/>
       <circle cx="445" cy="64" r="2" fill="#38BDF8"/><circle cx="725" cy="52" r="2.2" fill="#FDE047"/>`
    : "";

  const petId = st.avatar?.pet;
  const hasPet = petId && petId !== "pet-none";
  const petCustom = hasPet ? getPetCustom(petId) : null;
  const petOnTree = slots.pet_spot === "furn-arbre-chat-bleu";
  const petX = petOnTree ? 238 : 236;
  const petY = petOnTree ? 162 : 278;

  const petSvg = hasPet
    ? `<g data-inspect-type="pet" data-inspect-id="${escHtml(petId)}" ${interactive ? 'style="cursor:pointer;"' : ""}>
        <svg x="${petX}" y="${petY}" width="84" height="84" viewBox="0 0 100 100">${renderPetInnerSvg(petId, petCustom)}</svg>
        <rect x="234" y="366" width="88" height="20" rx="10" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2"/>
        <text x="278" y="380" text-anchor="middle" font-size="11" font-weight="900" fill="#0369A1">💙 ${escHtml(petCustom.name)}</text>
      </g>`
    : `<g data-inspect-type="adopt-pet" ${interactive ? 'style="cursor:pointer;"' : ""}>
        <rect x="226" y="294" width="104" height="32" rx="12" fill="rgba(255,255,255,0.85)" stroke="#94A3B8" stroke-dasharray="4 3" stroke-width="1.8"/>
        <text x="278" y="314" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">🐾 Adopte un ami !</text>
      </g>`;

  const heroSvg = `<g data-inspect-type="hero" ${interactive ? 'style="cursor:pointer;"' : ""}>
    <ellipse cx="390" cy="368" rx="34" ry="8" fill="rgba(15,23,42,0.14)"/>
    <svg x="330" y="242" width="120" height="126" viewBox="0 0 200 200">${renderAvatarCharacterSvg(st.avatar)}</svg>
  </g>`;

  return `<svg class="house-room-svg" viewBox="0 0 800 460" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ma Maison OrthoMonde">
    <!-- Back wall & trim -->
    <rect x="0" y="0" width="800" height="305" fill="${wallItem.color}"/>
    ${wallStars}
    <rect x="0" y="292" width="800" height="14" fill="${wallItem.trim || "#CBD5E1"}"/>

    <!-- Floor & planks -->
    <rect x="0" y="305" width="800" height="155" fill="${floorItem.color}"/>
    <line x1="0" y1="342" x2="800" y2="342" stroke="${floorItem.trim || "#94A3B8"}" stroke-width="1.5" opacity="0.5"/>
    <line x1="0" y1="384" x2="800" y2="384" stroke="${floorItem.trim || "#94A3B8"}" stroke-width="1.5" opacity="0.5"/>
    <line x1="0" y1="428" x2="800" y2="428" stroke="${floorItem.trim || "#94A3B8"}" stroke-width="1.5" opacity="0.5"/>

    <!-- Window & Wall of Belts/Trophies -->
    ${renderHouseWindowSvg(winId)}
    ${renderHouseWallBeltsAndTrophiesSvg()}

    <!-- Wall furniture -->
    ${renderHouseFurnitureSlotSvg("wall_left", slots.wall_left)}
    ${renderHouseFurnitureSlotSvg("wall_right", slots.wall_right)}

    <!-- Floor center rug -->
    ${renderHouseFurnitureSlotSvg("floor_center", slots.floor_center)}

    <!-- Left, Right, Pet Spot & Front Decor -->
    ${renderHouseFurnitureSlotSvg("floor_left", slots.floor_left)}
    ${renderHouseFurnitureSlotSvg("floor_right", slots.floor_right)}
    ${renderHouseFurnitureSlotSvg("pet_spot", slots.pet_spot)}
    ${renderHouseFurnitureSlotSvg("decor_front", slots.decor_front)}

    <!-- Heroine & Pet -->
    ${heroSvg}
    ${petSvg}
  </svg>`;
}

function bindHouseStageClicks(stageEl) {
  const bar = document.getElementById("house-inspect-bar");
  const setBar = (html) => {
    if (!bar) return;
    bar.innerHTML = html;
  };
  stageEl.querySelectorAll("[data-inspect-type]").forEach((node) => {
    node.addEventListener("click", () => {
      const kind = node.dataset.inspectType;
      const id = node.dataset.inspectId;
      if (kind === "pet") {
        sfx.ok();
        const petCustom = getPetCustom(id);
        const treeSpot = state.house?.slots?.pet_spot === "furn-arbre-chat-bleu";
        const msgs = [
          `💕 <strong>${escHtml(petCustom.name)}</strong> ronronne de bonheur et fait des petits sauts !`,
          `✨ <strong>${escHtml(petCustom.name)}</strong> te fait plein de câlins${treeSpot ? " depuis son Arbre à chat bleu" : ""} ! 💖`,
          `🐾 <strong>${escHtml(petCustom.name)}</strong> adore vivre dans ta maison !`
        ];
        setBar(msgs[Math.floor(Math.random() * msgs.length)]);
      } else if (kind === "adopt-pet") {
        sfx.tap();
        if (typeof openAvatarView === "function") openAvatarView("pets");
      } else if (kind === "hero") {
        sfx.tap();
        const totalB = (typeof countEarnedBelts === "function")
          ? countEarnedBelts("homophones") + countEarnedBelts("conjugaison") + countEarnedBelts("grammaire")
          : 0;
        setBar(`🦸‍♀️ <strong>${escHtml(state.heroName || "Exploratrice")}</strong> admire sa pièce et ses <strong>${totalB} ceinture(s)</strong> !`);
      } else if (kind === "trophy") {
        sfx.tap();
        const tr = getTrophyById(id);
        if (tr) {
          setBar(`${escHtml(tr.emoji)} <strong>${escHtml(tr.title)}</strong> — Trophée exclusif obtenu via : <em>${escHtml(tr.originLabel)}</em> !`);
        }
      } else if (kind === "belts-wall") {
        sfx.tap();
        const totalB = (typeof countEarnedBelts === "function")
          ? countEarnedBelts("homophones") + countEarnedBelts("conjugaison") + countEarnedBelts("grammaire")
          : 0;
        const tCnt = Object.keys(state.unlockedTrophies || {}).length;
        setBar(`🥋 <strong>Mur des Récompenses</strong> : ${totalB} / 33 ceintures Charivari et ${tCnt} trophée(s) exposés !`);
      } else if (kind === "item") {
        sfx.tap();
        const it = getHouseItem(id);
        if (it) {
          setBar(`${escHtml(it.emoji || "✨")} <strong>${escHtml(it.name)}</strong> — ${escHtml(it.story || "Un bel objet de ta maison !")}`);
        }
      }
    });
  });
}

function renderHouseScreen() {
  if (typeof updateTopbar === "function") updateTopbar();

  const roomCard = document.getElementById("house-room-card");
  const editorPanel = document.getElementById("house-editor-panel");
  const contBtn = document.getElementById("btn-house-contemplate");

  if (roomCard) roomCard.classList.toggle("contemplate-mode", houseContemplateMode);
  if (editorPanel) editorPanel.classList.toggle("hidden", houseContemplateMode);
  if (contBtn) {
    contBtn.textContent = houseContemplateMode ? "🛠️ Mode Décoration" : "🌸 Mode Contemplation";
    contBtn.classList.toggle("active", houseContemplateMode);
  }

  const stageEl = document.getElementById("house-svg-stage");
  if (stageEl) {
    stageEl.innerHTML = renderHouseSvg(true);
    bindHouseStageClicks(stageEl);
  }

  const barEl = document.getElementById("house-inspect-bar");
  if (barEl && (!barEl.dataset.initialized || !barEl.textContent.trim())) {
    barEl.dataset.initialized = "1";
    barEl.innerHTML = "🏡 <strong>Bienvenue chez toi !</strong> Clique sur ton familier, un meuble ou un trophée pour l'admirer.";
  }

  const statsEl = document.getElementById("house-stats-pill");
  if (statsEl) {
    const ownedCount = Object.keys(state.ownedHouseItems || {}).length;
    const trCount = Object.keys(state.unlockedTrophies || {}).length;
    const beltCount = (typeof countEarnedBelts === "function")
      ? countEarnedBelts("homophones") + countEarnedBelts("conjugaison") + countEarnedBelts("grammaire")
      : 0;
    statsEl.textContent = `🛋️ ${ownedCount} décos • 🏆 ${trCount} trophées • 🥋 ${beltCount} ceintures`;
  }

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
      const unlockedAt = state.unlockedTrophies?.[tr.id];
      const unlocked = Boolean(unlockedAt);
      const card = document.createElement("div");
      card.className = `shop-item-card trophy-card ${unlocked ? "equipped" : ""}`;
      card.innerHTML = `
        <div style="font-size:2.1rem; ${unlocked ? "" : "filter:grayscale(1); opacity:0.45;"}">${escHtml(tr.emoji)}</div>
        <strong style="font-size:0.88rem;">${escHtml(tr.title)}</strong>
        <span class="subtle-note" style="font-size:0.75rem;">${escHtml(tr.originLabel)}</span>
        ${unlocked
          ? `<span class="step-badge done">Exposé sur ton mur 🏆</span>`
          : `<span class="tier-pill">🔒 Récompense d'épreuve</span>`
        }
      `;
      gridEl.appendChild(card);
    });
    return;
  }

  const items = ((typeof HOUSE_DATA !== "undefined" && HOUSE_DATA?.items) || []).filter((it) => it.cat === activeHouseCat);
  items.forEach((it) => {
    const owned = it.starter || Boolean(state.ownedHouseItems && state.ownedHouseItems[it.id]);
    const equipped = isHouseItemEquipped(it);
    const canAfford = (state.coins >= (it.coins || 0)) && (state.gems >= (it.gems || 0));
    const isWished = state.wishlistItemId === it.id;
    const isShell = it.slot === "wall" || it.slot === "floor" || it.slot === "window";

    const card = document.createElement("div");
    card.className = `shop-item-card ${equipped ? "equipped" : owned ? "owned" : ""}`;
    const visual = (isShell && it.color)
      ? `<div class="swatch-dot" style="background:${it.color};"></div>`
      : `<div style="font-size:2rem;">${escHtml(it.emoji || "🛋️")}</div>`;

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

    card.innerHTML = `
      ${visual}
      <strong style="font-size:0.88rem;">${escHtml(it.name)}</strong>
      <span class="subtle-note" style="font-size:0.72rem;">${escHtml(HOUSE_SLOT_LABELS[it.slot] || it.slot)}</span>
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
      state.house = state.house || { wall: "wall-ciel-doux", floor: "floor-parquet-miel", window: "win-jardin", slots: {} };
      state.house.slots = state.house.slots || {};

      if (equipped) {
        if (isShell) { sfx.tap(); return; }
        state.house.slots[it.slot] = null;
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
      else state.house.slots[it.slot] = it.id;

      const bar = document.getElementById("house-inspect-bar");
      if (bar) {
        const petId = state.avatar?.pet;
        const petName = (petId && petId !== "pet-none") ? getPetCustom(petId).name : null;
        if (it.id === "furn-arbre-chat-bleu" && petName) {
          bar.innerHTML = `💙 <strong>${escHtml(it.name)} installé !</strong> ${escHtml(petName)} grimpe tout en haut pour faire la sieste !`;
        } else {
          bar.innerHTML = `${escHtml(it.emoji || "✨")} <strong>${escHtml(it.name)}</strong> installé(e) dans ta maison !`;
        }
      }

      saveState();
      updateTopbar();
      renderHouseScreen();
    });

    gridEl.appendChild(card);
  });
}

function initHouseModule() {
  const contBtn = document.getElementById("btn-house-contemplate");
  if (contBtn) {
    contBtn.addEventListener("click", () => {
      sfx.tap();
      houseContemplateMode = !houseContemplateMode;
      const bar = document.getElementById("house-inspect-bar");
      if (bar && houseContemplateMode) {
        bar.innerHTML = "🌸 <strong>Mode Contemplation activé</strong> : profite de ta pièce et clique sur tes objets ou ton familier !";
      }
      renderHouseScreen();
    });
  }
}
