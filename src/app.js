/* =========================================================================
   AZURIA CORE APP (STATE, AUDIO, TTS, PARCOURS, DOJO, DICTÉES)
   ========================================================================= */
const BADGES_DEF = [
  { id: "first-step", emoji: "🌱", title: "Premier pas", desc: "Terminer une première activité." },
  { id: "combo-5", emoji: "🔥", title: "En feu !", desc: "Réussir 5 bonnes réponses de suite." },
  { id: "combo-10", emoji: "⚡", title: "Éclair d'ortho", desc: "Réussir 10 bonnes réponses de suite." },
  { id: "perfect-run", emoji: "💯", title: "Zéro faute", desc: "Obtenir 100 % sur une session." },
  { id: "master-10", emoji: "🌟", title: "Étoile montante", desc: "Maîtriser 10 mots en dictée." },
  { id: "master-50", emoji: "🏅", title: "Chasseuse de pièges", desc: "Maîtriser 50 mots en dictée." },
  { id: "master-100", emoji: "🎖️", title: "Centurion des mots", desc: "Maîtriser 100 mots en dictée." },
  { id: "world-o1", emoji: "🧱", title: "Veilleuse de Chine", desc: "Compléter la dictée La grande muraille." },
  { id: "world-o2", emoji: "🐸", title: "Héroïne de Russie", desc: "Compléter la dictée La princesse grenouille." },
  { id: "world-o3", emoji: "🪷", title: "Architecte d'Inde", desc: "Compléter la dictée Le Taj Mahal." },
  { id: "world-o4", emoji: "🏮", title: "Maîtresse des Ombres", desc: "Compléter la dictée Le Wayang Kulit." },
  { id: "world-o5", emoji: "🌿", title: "Amie de la Forêt", desc: "Compléter la dictée Mon voisin Totoro." },
  { id: "world-1", emoji: "🏙️", title: "As de Dubaï", desc: "Compléter la dictée Burj Khalifa." },
  { id: "world-2", emoji: "🎭", title: "Gardienne Dogon", desc: "Compléter la dictée Masque Dogon." },
  { id: "world-3", emoji: "🕌", title: "Artisane de Fès", desc: "Compléter la dictée Palais de Fès." },
  { id: "world-4", emoji: "🥁", title: "Mémoire de Griot", desc: "Compléter la dictée Conte et griots." },
  { id: "world-5", emoji: "🦁", title: "Sage du Sphinx", desc: "Compléter la dictée Sphinx de Gizeh." },
  { id: "belt-first", emoji: "🥋", title: "Première ceinture", desc: "Obtenir ta première ceinture Charivari." },
  { id: "belt-10", emoji: "🏆", title: "Guerrière des mots", desc: "Obtenir 10 ceintures au Dojo." },
  { id: "belt-black", emoji: "🖤", title: "Ceinture noire !", desc: "Décrocher au moins une ceinture noire." },
  { id: "shop-fan", emoji: "🛍️", title: "Styliste d'Azuria", desc: "Débloquer 5 objets pour ton avatar." },
  { id: "streak-3", emoji: "🔥", title: "Première flamme", desc: "Maintenir une série de 3 jours." },
  { id: "streak-7", emoji: "🌟", title: "Semaine en feu", desc: "Maintenir une série de 7 jours." },
  { id: "streak-14", emoji: "💫", title: "Flamme tenace", desc: "Maintenir une série de 14 jours." },
  { id: "streak-30", emoji: "👑", title: "Flamme éternelle", desc: "Maintenir une série de 30 jours." }
];

const THEME_SVGS = {
  sky: `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="90" rx="14" fill="#E0F2FE"/><circle cx="92" cy="24" r="11" fill="#FDE047"/><path d="M0 72 Q35 58 68 70 T120 68 L120 90 L0 90 Z" fill="#FCD34D"/><polygon points="60,6 64,26 67,44 72,62 77,80 43,80 48,62 53,44 56,26" fill="#0284C7"/><polygon points="60,6 60,80 43,80 48,62 53,44 56,26" fill="#38BDF8"/><line x1="60" y1="2" x2="60" y2="10" stroke="#0369A1" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  terracotta: `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="90" rx="14" fill="#FFEDD5"/><rect x="44" y="34" width="32" height="44" rx="12" fill="#9A3412"/><rect x="50" y="42" width="8" height="10" rx="2" fill="#FEF3C7"/><rect x="62" y="42" width="8" height="10" rx="2" fill="#FEF3C7"/><line x1="60" y1="10" x2="60" y2="36" stroke="#7C2D12" stroke-width="5" stroke-linecap="round"/><line x1="28" y1="22" x2="92" y2="22" stroke="#7C2D12" stroke-width="5" stroke-linecap="round"/><line x1="28" y1="12" x2="28" y2="24" stroke="#EA580C" stroke-width="4" stroke-linecap="round"/><line x1="92" y1="12" x2="92" y2="24" stroke="#EA580C" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="64" r="4" fill="#FBBF24"/></svg>`,
  emerald: `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="90" rx="14" fill="#CCFBF1"/><rect x="20" y="14" width="80" height="70" rx="8" fill="#0F766E"/><path d="M36 84 L36 46 Q36 24 60 24 Q84 24 84 46 L84 84 Z" fill="#F59E0B"/><path d="M44 84 L44 48 Q44 33 60 33 Q76 33 76 48 L76 84 Z" fill="#FEF3C7"/><polygon points="60,44 64,53 74,53 66,59 69,68 60,62 51,68 54,59 46,53 56,53" fill="#0D9488"/></svg>`,
  berry: `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="90" rx="14" fill="#FCE7F3"/><circle cx="30" cy="24" r="12" fill="#FB923C"/><path d="M52 44 L76 44 L70 78 L58 78 Z" fill="#9D174D"/><ellipse cx="64" cy="44" rx="14" ry="5" fill="#FDE68A" stroke="#831843" stroke-width="2"/><path d="M53 47 L59 75 M75 47 L69 75 M64 49 L64 78" stroke="#FCE7F3" stroke-width="1.6"/><circle cx="94" cy="26" r="4" fill="#DB2777"/><path d="M97 26 L97 14 L106 17" fill="none" stroke="#DB2777" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  gold: `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="90" rx="14" fill="#FEF3C7"/><circle cx="26" cy="22" r="10" fill="#F59E0B"/><polygon points="48,74 82,20 112,74" fill="#FBBF24"/><polygon points="82,20 112,74 88,74" fill="#D97706"/><rect x="22" y="60" width="44" height="16" rx="6" fill="#B45309"/><circle cx="32" cy="48" r="12" fill="#D97706"/><path d="M22 44 L42 44 L44 58 L20 58 Z" fill="#92400E"/></svg>`,
  custom: `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="90" rx="14" fill="#EEF2FF"/><circle cx="60" cy="45" r="28" fill="#FFFFFF" stroke="#4F46E5" stroke-width="4"/><polygon points="60,24 67,45 60,42 53,45" fill="#EC4899"/><polygon points="60,66 67,45 60,48 53,45" fill="#4F46E5"/><circle cx="60" cy="45" r="4" fill="#F59E0B"/></svg>`
};

const CAT_LABELS = { nom: "Nom", verbe: "Verbe", adjectif: "Adjectif", invariable: "Invariable" };
const TIER_LABELS = { 1: "Niveau 1 • Gras", 2: "Niveau 2 • Normal", 3: "Niveau 3 • Italique" };
const ACCENTS = ["é", "è", "ê", "ë", "à", "â", "ç", "î", "ï", "ô", "ù", "û", "œ", "'"];

// Clé historique conservée impérativement pour préserver les sauvegardes existantes lors de la migration vers Azuria
const STORAGE_KEY = "orthomonde_state_v1";
const STREAK_FREEZE_COST = 40;
const STREAK_FREEZE_MAX = 2;
const STREAK_MILESTONES = [
  { days: 3, coins: 35, gems: 0, freezes: 1, label: "3 jours", badgeId: "streak-3" },
  { days: 7, coins: 60, gems: 2, freezes: 0, label: "7 jours", badgeId: "streak-7" },
  { days: 14, coins: 100, gems: 3, freezes: 1, label: "14 jours", badgeId: "streak-14" },
  { days: 30, coins: 200, gems: 5, freezes: 0, label: "30 jours", badgeId: "streak-30" }
];

function parseIsoLocal(iso) {
  if (typeof iso !== "string") return null;
  const m = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const day = Number(m[3]);
  const d = new Date(y, mo - 1, day, 12, 0, 0, 0);
  if (d.getFullYear() !== y || d.getMonth() !== (mo - 1) || d.getDate() !== day) return null;
  return d;
}

function formatIsoLocal(dateObj) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return "";
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function offsetIsoDate(iso, deltaDays = 0) {
  const d = parseIsoLocal(iso);
  if (!d) return "";
  d.setDate(d.getDate() + Math.trunc(Number(deltaDays) || 0));
  return formatIsoLocal(d);
}

function isoDaysBetween(isoA, isoB) {
  const a = parseIsoLocal(isoA);
  const b = parseIsoLocal(isoB);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86400000);
}

function getCurrentWeekIsoDates() {
  const today = todayIso();
  const d = parseIsoLocal(today) || new Date();
  const dow = d.getDay();
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  const mondayIso = offsetIsoDate(today, mondayOffset);
  const labels = ["L", "M", "M", "J", "V", "S", "D"];
  return labels.map((shortLabel, idx) => {
    const iso = offsetIsoDate(mondayIso, idx);
    const diff = isoDaysBetween(today, iso);
    return { iso, shortLabel, isToday: diff === 0, isFuture: diff > 0 };
  });
}

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function currentWeekIso() {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function defaultState() {
  return {
    heroName: "Exploratrice",
    xp: 0,
    level: 1,
    stars: 0,
    coins: 25,
    gems: 0,
    bestStreak: 0,
    soundFx: true,
    voiceEnabled: true,
    autoReadTip: true,
    speechSlow: false,
    preferredVoiceName: "",
    geminiApiKey: "",
    tierFilter: 3,
    tierDefaultMigratedV110: true,
    updatedAt: 0,
    deviceId: "",
    sessionLen: "10",
    seenWelcome: false,
    avatar: {
      skin: "skin-claire",
      hair: "hair-bob",
      hairColor: "hcol-chatain",
      outfit: "outfit-apprentie",
      hat: "hat-none",
      item: "item-plume",
      pet: "pet-none",
      bg: "bg-ciel"
    },
    petCustoms: {
      "pet-chaton": { name: "Azuro", furColor: "#38BDF8", pattern: "pat-ventre", accessory: "pacc-none" },
      "pet-chouette": { name: "Plume", furColor: "#FDE68A", pattern: "pat-ventre", accessory: "pacc-none" },
      "pet-renard": { name: "Flamme", furColor: "#FB923C", pattern: "pat-ventre", accessory: "pacc-none" },
      "pet-panda": { name: "Bambou", furColor: "#FDE68A", pattern: "pat-uni", accessory: "pacc-none" },
      "pet-licorne": { name: "Céleste", furColor: "#38BDF8", pattern: "pat-ventre", accessory: "pacc-none" },
      "pet-dragon": { name: "Saphir", furColor: "#38BDF8", pattern: "pat-ventre", accessory: "pacc-none" }
    },
    ownedItems: {},
    ownedPetStyles: {},
    house: {
      wall: "wall-ciel-doux",
      floor: "floor-parquet-miel",
      window: "win-jardin",
      activeRoom: "salon",
      roomSlots: {
        salon: {
          wall_left: null,
          wall_right: null,
          floor_left: "furn-coussin-lecture",
          floor_center: "furn-tapis-nuage",
          floor_right: null,
          pet_spot: null,
          decor_front: null
        },
        chambre: {
          wall_left: null,
          floor_center: null,
          room_bed: null,
          room_desk: null,
          decor_front: null
        },
        trophies: {
          decor_front: null
        },
        jardin: {
          floor_left: null,
          wall_right: null,
          pet_spot: "furn-panier-douillet"
        }
      },
      flips: {}
    },
    worldStars: { date: todayIso(), collected: [] },
    ownedHouseItems: {},
    unlockedTrophies: {},
    wishlistItemId: null,
    beltsProgress: {},
    dailyQuest: { date: todayIso(), target: 15, progress: 0, claimed: false },
    dailyGoals: {
      date: todayIso(),
      correctCount: 0,
      sessionsCount: 0,
      claimed: { flame: false, momentum: false, chest: false }
    },
    weeklyQuest: { weekKey: currentWeekIso(), target: 5, progress: 0, claimed: false },
    streakDays: {
      count: 0,
      best: 0,
      lastDate: "",
      freezes: 1,
      maxFreezes: STREAK_FREEZE_MAX,
      history: {},
      claimedMilestones: {},
      pendingFreezeNotice: null
    },
    mastered: {},
    seen: {},
    reviewQueue: {},
    wordMistakes: {},
    dicteePackProgress: {},
    grandDicteeSave: {},
    listSteps: {},
    listStepBest: {},
    completedLessons: {},
    openedLessons: {},
    unlockedBadges: {},
    customLists: [],
    vocabMastered: {},
    vocabSeen: {},
    vocabReviewQueue: {},
    vocabThemeProgress: {},
    customVocabThemes: [],
    coachCollapsed: false
  };
}

function getHeroLevelInfo(xpOverride = null) {
  const totalXp = Math.max(0, Number(xpOverride !== null ? xpOverride : (state ? state.xp : 0)) || 0);
  let lvl = 1;
  let remaining = totalXp;
  let needed = 100;
  while (remaining >= needed && lvl < 99) {
    remaining -= needed;
    lvl++;
    needed = 100 + (lvl - 1) * 50;
  }
  const pct = needed > 0 ? Math.min(100, Math.round((remaining / needed) * 100)) : 100;
  return {
    level: lvl,
    xp: totalXp,
    xpInLevel: remaining,
    xpForNext: needed,
    currentXp: remaining,
    nextXp: needed,
    pct
  };
}

function normalizeStreakDaysObj(rawSd) {
  const sdSrc = rawSd && typeof rawSd === "object" ? rawSd : {};
  const count = Math.max(0, Math.floor(Number(sdSrc.count || 0)) || 0);
  const best = Math.max(count, Math.floor(Number(sdSrc.best || 0)) || 0);
  const freezes = sdSrc.freezes === undefined
    ? 1
    : Math.max(0, Math.min(STREAK_FREEZE_MAX, Math.floor(Number(sdSrc.freezes) || 0)));
  const lastDate = (typeof sdSrc.lastDate === "string" && parseIsoLocal(sdSrc.lastDate)) ? sdSrc.lastDate : "";
  const history = {};
  if (sdSrc.history && typeof sdSrc.history === "object") {
    Object.keys(sdSrc.history).forEach((iso) => {
      const val = sdSrc.history[iso];
      if (parseIsoLocal(iso) && (val === "done" || val === "frozen")) {
        history[iso] = val;
      }
    });
  }
  if (lastDate && !history[lastDate]) {
    history[lastDate] = "done";
  }
  const claimedMilestones = {};
  if (sdSrc.claimedMilestones && typeof sdSrc.claimedMilestones === "object") {
    Object.keys(sdSrc.claimedMilestones).forEach((k) => {
      if (sdSrc.claimedMilestones[k]) claimedMilestones[String(k)] = true;
    });
  }
  let pendingFreezeNotice = null;
  if (sdSrc.pendingFreezeNotice && typeof sdSrc.pendingFreezeNotice === "object") {
    const missed = Math.max(0, Math.floor(Number(sdSrc.pendingFreezeNotice.missed || 0)) || 0);
    const noticeCount = Math.max(0, Math.floor(Number(sdSrc.pendingFreezeNotice.count || count)) || 0);
    if (missed > 0) {
      pendingFreezeNotice = { missed, count: noticeCount };
    }
  }
  return {
    count,
    best,
    lastDate,
    freezes,
    maxFreezes: STREAK_FREEZE_MAX,
    history,
    claimedMilestones,
    pendingFreezeNotice
  };
}

function normalizeDailyGoalsObj(rawDg, rawDq) {
  const today = todayIso();
  if (rawDg && typeof rawDg === "object" && rawDg.date === today) {
    const cl = rawDg.claimed && typeof rawDg.claimed === "object" ? rawDg.claimed : {};
    return {
      date: today,
      correctCount: Math.max(0, Math.floor(Number(rawDg.correctCount || 0)) || 0),
      sessionsCount: Math.max(0, Math.floor(Number(rawDg.sessionsCount || 0)) || 0),
      claimed: {
        flame: Boolean(cl.flame),
        momentum: Boolean(cl.momentum),
        chest: Boolean(cl.chest)
      }
    };
  }
  if (!rawDg && rawDq && typeof rawDq === "object" && rawDq.date === today) {
    return {
      date: today,
      correctCount: Math.max(0, Math.floor(Number(rawDq.progress || 0)) || 0),
      sessionsCount: 0,
      claimed: {
        flame: false,
        momentum: false,
        chest: Boolean(rawDq.claimed)
      }
    };
  }
  return {
    date: today,
    correctCount: 0,
    sessionsCount: 0,
    claimed: { flame: false, momentum: false, chest: false }
  };
}

function normalizeLoadedState(parsed) {
  const def = defaultState();
  const src = parsed && typeof parsed === "object" ? parsed : {};
  const merged = Object.assign({}, def, src);
  merged.coachCollapsed = Boolean(src.coachCollapsed);
  merged.avatar = Object.assign({}, def.avatar, src.avatar || {});

  const mergedPets = {};
  Object.keys(def.petCustoms).forEach((sp) => {
    mergedPets[sp] = Object.assign({}, def.petCustoms[sp], (src.petCustoms && src.petCustoms[sp]) || {});
  });
  if (src.petCustoms && typeof src.petCustoms === "object") {
    Object.keys(src.petCustoms).forEach((sp) => {
      if (!mergedPets[sp]) mergedPets[sp] = Object.assign({}, src.petCustoms[sp]);
    });
  }
  merged.petCustoms = mergedPets;

  const srcHouse = src.house && typeof src.house === "object" ? src.house : {};
  merged.house = Object.assign({}, def.house, srcHouse);
  if (!["salon", "chambre", "trophies", "jardin"].includes(merged.house.activeRoom)) {
    merged.house.activeRoom = "salon";
  }
  const mergedRoomSlots = {};
  Object.keys(def.house.roomSlots).forEach((rm) => {
    mergedRoomSlots[rm] = Object.assign({}, def.house.roomSlots[rm], (srcHouse.roomSlots && srcHouse.roomSlots[rm]) || {});
  });
  // Migrate legacy global house.slots into room-scoped roomSlots without losing furniture
  if (srcHouse.slots && typeof srcHouse.slots === "object" && !srcHouse.roomSlots) {
    const itemsList = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA && Array.isArray(HOUSE_DATA.items)) ? HOUSE_DATA.items : [];
    Object.keys(srcHouse.slots).forEach((slotKey) => {
      const itemId = srcHouse.slots[slotKey];
      if (!itemId) return;
      const meta = itemsList.find((x) => x.id === itemId);
      const targetRoom = (meta && meta.room)
        ? meta.room
        : (slotKey.startsWith("room_") ? "chambre" : itemId === "furn-panier-douillet" ? "jardin" : "salon");
      if (!mergedRoomSlots[targetRoom]) mergedRoomSlots[targetRoom] = {};
      mergedRoomSlots[targetRoom][slotKey] = itemId;
    });
  }
  merged.house.roomSlots = mergedRoomSlots;
  merged.house.flips = Object.assign({}, srcHouse.flips || {});
  if (!src.worldStars || src.worldStars.date !== todayIso() || !Array.isArray(src.worldStars.collected)) {
    merged.worldStars = { date: todayIso(), collected: [] };
  } else {
    merged.worldStars = { date: todayIso(), collected: src.worldStars.collected.slice() };
  }

  merged.ownedItems = Object.assign({}, src.ownedItems || {});
  merged.ownedPetStyles = Object.assign({}, src.ownedPetStyles || {});
  merged.ownedHouseItems = Object.assign({}, src.ownedHouseItems || {});
  merged.unlockedTrophies = Object.assign({}, src.unlockedTrophies || {});
  merged.beltsProgress = Object.assign({}, src.beltsProgress || {});
  Object.keys(merged.beltsProgress).forEach((bid) => {
    const bp = merged.beltsProgress[bid];
    if (!bp || typeof bp !== "object") return;
    if (bp.passed) {
      bp.lessonDone = true;
      bp.trained = true;
      bp.trainedPassed = true;
      bp.practiced = true;
      bp.practicePassed = true;
      if ((bp.perfectCards || 0) < 3) bp.perfectCards = 3;
      if (!Array.isArray(bp.completedCardNums) || bp.completedCardNums.length < 3) {
        bp.completedCardNums = [1, 2, 3];
      }
    }
    if (bp.perfectCards === undefined) bp.perfectCards = bp.trainedPassed ? 3 : 0;
    if (!Array.isArray(bp.completedCardNums)) bp.completedCardNums = bp.perfectCards >= 3 ? [1, 2, 3] : [];
    if (bp.trained === undefined) bp.trained = false;
    if (bp.trainedPassed === undefined) bp.trainedPassed = false;
    if (bp.trainBestPct === undefined) bp.trainBestPct = 0;
    if (bp.practiced === undefined) bp.practiced = false;
    if (bp.practicePassed === undefined) bp.practicePassed = Boolean(bp.passed);
    if (bp.practiceBestPct === undefined) bp.practiceBestPct = bp.passed ? (bp.bestPct || 80) : 0;
    if (bp.passed === undefined) bp.passed = false;
    if (bp.bestPct === undefined) bp.bestPct = 0;
    if (bp.lessonDone === undefined) {
      bp.lessonDone = Boolean(bp.passed || bp.trained || (bp.perfectCards || 0) > 0 || bp.practiced);
    }
    if (bp.manualUnlocked === undefined) bp.manualUnlocked = false;
    bp.seenKeys = Array.isArray(bp.seenKeys) ? Array.from(new Set(bp.seenKeys.map(String))) : [];
    bp.missedKeys = Array.isArray(bp.missedKeys) ? Array.from(new Set(bp.missedKeys.map(String))) : [];
  });

  merged.dailyGoals = normalizeDailyGoalsObj(src.dailyGoals, src.dailyQuest);
  merged.dailyQuest = {
    date: merged.dailyGoals.date,
    target: 15,
    progress: Math.min(15, merged.dailyGoals.correctCount),
    claimed: Boolean(merged.dailyGoals.claimed.chest)
  };
  if (!merged.weeklyQuest || merged.weeklyQuest.weekKey !== currentWeekIso()) {
    merged.weeklyQuest = { weekKey: currentWeekIso(), target: 5, progress: 0, claimed: false };
  }
  merged.streakDays = normalizeStreakDaysObj(src.streakDays);
  if (merged.voiceEnabled === undefined) merged.voiceEnabled = true;
  if (merged.autoReadTip === undefined) merged.autoReadTip = true;
  if (merged.preferredVoiceName === undefined) merged.preferredVoiceName = "";
  merged.geminiApiKey = typeof src.geminiApiKey === "string" ? src.geminiApiKey.trim() : "";
  if (merged.wishlistItemId === undefined) merged.wishlistItemId = null;
  merged.mastered = Object.assign({}, src.mastered || {});
  merged.seen = Object.assign({}, src.seen || {});
  merged.reviewQueue = Object.assign({}, src.reviewQueue || {});
  merged.wordMistakes = {};
  if (src.wordMistakes && typeof src.wordMistakes === "object") {
    Object.keys(src.wordMistakes).forEach((wid) => {
      const cnt = Math.max(0, Math.floor(Number(src.wordMistakes[wid] || 0)) || 0);
      if (cnt > 0) merged.wordMistakes[String(wid)] = cnt;
    });
  }
  merged.dicteePackProgress = {};
  if (src.dicteePackProgress && typeof src.dicteePackProgress === "object") {
    Object.keys(src.dicteePackProgress).forEach((k) => {
      const entry = src.dicteePackProgress[k];
      if (!entry || typeof entry !== "object") return;
      const normPacks = {};
      if (entry.packs && typeof entry.packs === "object") {
        Object.keys(entry.packs).forEach((pIdx) => {
          const p = entry.packs[pIdx];
          if (!p || typeof p !== "object") return;
          normPacks[String(pIdx)] = {
            learnDone: Boolean(p.learnDone),
            quizDone: Boolean(p.quizDone),
            scrambleDone: Boolean(p.scrambleDone),
            quizBest: Math.max(0, Number(p.quizBest || 0) || 0),
            scrambleBest: Math.max(0, Number(p.scrambleBest || 0) || 0),
            learnedWordIds: Array.isArray(p.learnedWordIds) ? Array.from(new Set(p.learnedWordIds.map(String))) : [],
            manualUnlocked: Boolean(p.manualUnlocked)
          };
        });
      }
      merged.dicteePackProgress[String(k)] = {
        packSize: Math.max(1, Number(entry.packSize || 8) || 8),
        packs: normPacks,
        finaleDone: Boolean(entry.finaleDone),
        finaleBest: Math.max(0, Number(entry.finaleBest || 0) || 0),
        legacyFinaleUnlocked: Boolean(entry.legacyFinaleUnlocked),
        manualFinaleUnlocked: Boolean(entry.manualFinaleUnlocked)
      };
    });
  }
  merged.grandDicteeSave = {};
  if (src.grandDicteeSave && typeof src.grandDicteeSave === "object") {
    Object.keys(src.grandDicteeSave).forEach((k) => {
      const sv = src.grandDicteeSave[k];
      if (!sv || typeof sv !== "object" || !Array.isArray(sv.wordIds) || !sv.wordIds.length) return;
      let normCatchUp = null;
      if (sv.catchUp && typeof sv.catchUp === "object" && Array.isArray(sv.catchUp.queueIds) && sv.catchUp.queueIds.length) {
        normCatchUp = {
          queueIds: sv.catchUp.queueIds.map(String),
          totalInitial: Math.max(sv.catchUp.queueIds.length, Math.floor(Number(sv.catchUp.totalInitial || 0)) || 0),
          completedCount: Math.max(0, Math.floor(Number(sv.catchUp.completedCount || 0)) || 0)
        };
      }
      merged.grandDicteeSave[String(k)] = {
        wordIds: sv.wordIds.map(String),
        index: Math.max(0, Math.floor(Number(sv.index || 0)) || 0),
        results: Array.isArray(sv.results) ? sv.results.slice() : [],
        score: Math.max(0, Math.floor(Number(sv.score || 0)) || 0),
        maxCombo: Math.max(0, Math.floor(Number(sv.maxCombo || 0)) || 0),
        paperMode: Boolean(sv.paperMode),
        ...(normCatchUp ? { catchUp: normCatchUp } : {}),
        updatedAt: Number(sv.updatedAt || Date.now()) || Date.now()
      };
    });
  }
  merged.listSteps = Object.assign({}, src.listSteps || {});
  merged.listStepBest = Object.assign({}, src.listStepBest || {});
  // Preserve Finale access for existing v1.0.8/v1.0.9 saves where listSteps already unlocked/passed dictation
  Object.keys(merged.listSteps).forEach((lid) => {
    const st = merged.listSteps[lid];
    if (!st || typeof st !== "object") return;
    if (st.scramble || st.dictation) {
      const hasPackEntries = Object.keys(merged.dicteePackProgress).some((k) => k.startsWith(`${lid}::`));
      if (!hasPackEntries) {
        const t1Key = `${lid}::1`;
        merged.dicteePackProgress[t1Key] = merged.dicteePackProgress[t1Key] || {
          packSize: 8,
          packs: {},
          finaleDone: Boolean(st.dictation),
          finaleBest: st.dictation ? Number(merged.listStepBest?.[lid]?.dictation || 80) : 0,
          legacyFinaleUnlocked: true,
          manualFinaleUnlocked: false
        };
      }
      const t3Key = `${lid}::3`;
      if (!merged.dicteePackProgress[t3Key]) {
        merged.dicteePackProgress[t3Key] = {
          packSize: 8,
          packs: {},
          finaleDone: Boolean(st.dictation),
          finaleBest: st.dictation ? Number(merged.listStepBest?.[lid]?.dictation || 80) : 0,
          legacyFinaleUnlocked: true,
          manualFinaleUnlocked: false
        };
      }
    }
  });
  merged.completedLessons = Object.assign({}, src.completedLessons || {});
  merged.openedLessons = Object.assign({}, src.openedLessons || {});
  merged.unlockedBadges = Object.assign({}, src.unlockedBadges || {});
  merged.customLists = Array.isArray(src.customLists) ? src.customLists : [];
  merged.vocabMastered = Object.assign({}, src.vocabMastered || {});
  merged.vocabSeen = Object.assign({}, src.vocabSeen || {});
  merged.vocabReviewQueue = Object.assign({}, src.vocabReviewQueue || {});
  merged.vocabThemeProgress = {};
  if (src.vocabThemeProgress && typeof src.vocabThemeProgress === "object") {
    Object.keys(src.vocabThemeProgress).forEach((tid) => {
      const tp = src.vocabThemeProgress[tid];
      if (!tp || typeof tp !== "object") return;
      merged.vocabThemeProgress[String(tid)] = {
        flashcardsDone: Boolean(tp.flashcardsDone),
        quizBestPct: Math.max(0, Math.min(100, Number(tp.quizBestPct || 0) || 0)),
        matchDone: Boolean(tp.matchDone),
        challengePassed: Boolean(tp.challengePassed),
        challengeBestPct: Math.max(0, Math.min(100, Number(tp.challengeBestPct || 0) || 0))
      };
    });
  }
  merged.customVocabThemes = Array.isArray(src.customVocabThemes) ? src.customVocabThemes.slice() : [];
  if (![1, 2, 3].includes(Number(merged.tierFilter))) {
    merged.tierFilter = 3;
  }
  if (src.tierDefaultMigratedV110 !== true) {
    merged.tierFilter = 3;
  }
  merged.tierDefaultMigratedV110 = true;
  merged.updatedAt = Math.max(0, Number(src.updatedAt || 0) || 0);
  merged.deviceId = typeof src.deviceId === "string" ? src.deviceId : "";
  if (src.seenWelcome === undefined) {
    merged.seenWelcome = Boolean((merged.xp || 0) > 0);
  } else {
    merged.seenWelcome = Boolean(src.seenWelcome);
  }
  merged.level = getHeroLevelInfo(merged.xp).level;
  return merged;
}

let bootRecoveryPending = false;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      bootRecoveryPending = true;
      return defaultState();
    }
    return normalizeLoadedState(JSON.parse(raw));
  } catch (e) {
    bootRecoveryPending = true;
    return defaultState();
  }
}

let state = loadState();

function saveState(opts = {}) {
  const options = (opts && typeof opts === "object") ? opts : {};
  if (bootRecoveryPending && !options.bypassBootGuard) {
    return;
  }
  if (options.touchUpdatedAt !== false) {
    state.updatedAt = Date.now();
  }
  if (!state.deviceId && typeof AzuriaLocalVault !== "undefined" && typeof AzuriaLocalVault.getCachedDeviceId === "function") {
    state.deviceId = AzuriaLocalVault.getCachedDeviceId();
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
  if (typeof AzuriaLocalVault !== "undefined" && typeof AzuriaLocalVault.saveSnapshot === "function") {
    AzuriaLocalVault.saveSnapshot(state);
  }
  if (!options.skipCloudPush && typeof CloudSync !== "undefined" && typeof CloudSync.schedulePush === "function") {
    CloudSync.schedulePush();
  }
}

function allLists() {
  const base = (INITIAL_DATA && Array.isArray(INITIAL_DATA.lists)) ? INITIAL_DATA.lists : [];
  const custom = Array.isArray(state.customLists) ? state.customLists : [];
  return base.concat(custom);
}

function getListById(id) {
  return allLists().find((l) => l.id === id) || null;
}

function findWordById(wid) {
  for (const l of allLists()) {
    const found = l.words.find((w) => w.id === wid);
    if (found) return found;
  }
  return null;
}

/* AUDIO & TTS */
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freqs, dur, type = "sine", vol = 0.09) {
  if (!state.soundFx) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, now + idx * (dur * 0.75));
      gain.gain.setValueAtTime(vol, now + idx * (dur * 0.75));
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * (dur * 0.75) + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * (dur * 0.75));
      osc.stop(now + idx * (dur * 0.75) + dur + 0.02);
    });
  } catch (e) {}
}

const sfx = {
  tap: () => playTone([520], 0.06, "triangle", 0.04),
  ok: () => playTone([523.25, 659.25, 783.99], 0.14, "sine", 0.08),
  ko: () => playTone([280, 220], 0.16, "triangle", 0.07),
  win: () => playTone([523.25, 659.25, 783.99, 1046.5], 0.18, "sine", 0.09)
};

/* HELPERS */
function escHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function normalizeSpaces(s) {
  return String(s || "").replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
}

function highlightTrapsHtml(word, traps) {
  if (!word) return "";
  const mask = new Array(word.length).fill(false);
  const sortedTraps = (traps || []).slice().sort((a, b) => b.length - a.length);
  for (const t of sortedTraps) {
    if (!t) continue;
    let idx = word.indexOf(t);
    if (idx === -1) idx = word.toLowerCase().indexOf(t.toLowerCase());
    while (idx !== -1) {
      let free = true;
      for (let k = idx; k < idx + t.length; k++) {
        if (mask[k]) { free = false; break; }
      }
      if (free) {
        for (let k = idx; k < idx + t.length; k++) mask[k] = true;
        break;
      }
      idx = word.indexOf(t, idx + 1);
    }
  }
  let out = "";
  let inMark = false;
  for (let i = 0; i < word.length; i++) {
    if (mask[i] && !inMark) { out += '<mark class="trap">'; inMark = true; }
    else if (!mask[i] && inMark) { out += "</mark>"; inMark = false; }
    out += escHtml(word[i]);
  }
  if (inMark) out += "</mark>";
  return out;
}

function redactWordInText(text, wObj) {
  if (!text || !wObj) return text || "";
  let res = String(text);
  const targets = [wObj.word, wObj.fem].concat(wObj.alt || []).filter(Boolean);
  targets.sort((a, b) => b.length - a.length);
  for (const tgt of targets) {
    const escaped = tgt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("(^|[^A-Za-zÀ-ÖØ-öø-ÿœŒæÆ])(" + escaped + ")(?=[^A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]|$)", "gi");
    res = res.replace(re, "$1•••");
  }
  return res;
}

function buildSilhouette(word) {
  const chars = Array.from(word);
  const lettersOnly = chars.filter((c) => /[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]/.test(c)).length;
  const sil = chars.map((ch, idx) => {
    if (!/[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]/.test(ch)) return ch === " " ? "  " : ch;
    if (idx === 0 || (chars.length >= 5 && idx === chars.length - 1)) return ch;
    return "_";
  }).join(" ");
  return `${sil}  (${lettersOnly} lettres)`;
}

function renderLcsDiff(expected, actual) {
  const a = Array.from(expected);
  const b = Array.from(actual);
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (a[i] === b[j]) dp[i][j] = 1 + dp[i + 1][j + 1];
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  let expHtml = "";
  let actHtml = "";
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      const ch = escHtml(a[i]);
      expHtml += `<span class="diff-ok">${ch}</span>`;
      actHtml += `<span class="diff-ok">${ch}</span>`;
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      expHtml += `<span class="diff-miss">${escHtml(a[i])}</span>`;
      i++;
    } else {
      actHtml += `<span class="diff-extra">${escHtml(b[j])}</span>`;
      j++;
    }
  }
  while (i < n) expHtml += `<span class="diff-miss">${escHtml(a[i++])}</span>`;
  while (j < m) actHtml += `<span class="diff-extra">${escHtml(b[j++])}</span>`;
  return { expHtml, actHtml };
}

/* ECONOMY, XP, STREAK, CHEST & QUESTS */
function awardCoinsGems(coins = 0, gems = 0) {
  state.coins = Math.max(0, (state.coins || 0) + coins);
  state.gems = Math.max(0, (state.gems || 0) + gems);
  saveState();
}

function addXp(amount = 0) {
  const prevLvl = getHeroLevelInfo().level;
  state.xp = Math.max(0, (state.xp || 0) + Number(amount || 0));
  const info = getHeroLevelInfo();
  state.level = info.level;
  saveState();
  return { leveledUp: info.level > prevLvl, level: info.level, info };
}

function ensureStreakState() {
  if (!state.streakDays || typeof state.streakDays !== "object" || state.streakDays.freezes === undefined || !state.streakDays.history || !state.streakDays.claimedMilestones) {
    state.streakDays = normalizeStreakDaysObj(state.streakDays);
  } else {
    state.streakDays.count = Math.max(0, Math.floor(Number(state.streakDays.count || 0)) || 0);
    state.streakDays.best = Math.max(state.streakDays.count, Math.floor(Number(state.streakDays.best || 0)) || 0);
    state.streakDays.freezes = Math.max(0, Math.min(STREAK_FREEZE_MAX, Math.floor(Number(state.streakDays.freezes) || 0)));
    state.streakDays.maxFreezes = STREAK_FREEZE_MAX;
  }
  return state.streakDays;
}

function ensureDailyGoalsState() {
  const today = todayIso();
  if (!state.dailyGoals || typeof state.dailyGoals !== "object" || state.dailyGoals.date !== today) {
    state.dailyGoals = {
      date: today,
      correctCount: 0,
      sessionsCount: 0,
      claimed: { flame: false, momentum: false, chest: false }
    };
  } else {
    state.dailyGoals.correctCount = Math.max(0, Math.floor(Number(state.dailyGoals.correctCount || 0)) || 0);
    state.dailyGoals.sessionsCount = Math.max(0, Math.floor(Number(state.dailyGoals.sessionsCount || 0)) || 0);
    const cl = state.dailyGoals.claimed && typeof state.dailyGoals.claimed === "object" ? state.dailyGoals.claimed : {};
    state.dailyGoals.claimed = {
      flame: Boolean(cl.flame),
      momentum: Boolean(cl.momentum),
      chest: Boolean(cl.chest)
    };
  }
  return state.dailyGoals;
}

function syncDailyQuestMirror() {
  const dg = ensureDailyGoalsState();
  state.dailyQuest = {
    date: dg.date,
    target: 15,
    progress: Math.min(15, dg.correctCount),
    claimed: Boolean(dg.claimed && dg.claimed.chest)
  };
}

function reconcileStreakState(suppressCloudPush = false) {
  const sd = ensureStreakState();
  const today = todayIso();
  let changed = false;

  if (sd.lastDate && !parseIsoLocal(sd.lastDate)) {
    sd.lastDate = "";
    sd.count = 0;
    changed = true;
  }

  if (sd.count > 0 && sd.lastDate) {
    const gap = isoDaysBetween(sd.lastDate, today);
    if (gap >= 2) {
      const missed = gap - 1;
      if (missed <= (sd.freezes || 0)) {
        sd.freezes -= missed;
        for (let i = 1; i <= missed; i++) {
          const missedIso = offsetIsoDate(sd.lastDate, i);
          if (missedIso) sd.history[missedIso] = "frozen";
        }
        sd.lastDate = offsetIsoDate(today, -1);
        sd.pendingFreezeNotice = { missed, count: sd.count };
        changed = true;
      } else {
        sd.count = 0;
        changed = true;
      }
    }
  }

  if (sd.best < sd.count) {
    sd.best = sd.count;
    changed = true;
  }

  Object.keys(sd.history || {}).forEach((iso) => {
    if (!parseIsoLocal(iso) || isoDaysBetween(iso, today) > 40) {
      delete sd.history[iso];
      changed = true;
    }
  });

  if (changed) saveState({ skipCloudPush: Boolean(suppressCloudPush) });
  return sd;
}

let streakToastTimer = null;
let streakToastPending = null;
let streakToastAt = 0;

function clearStreakCelebrationToast() {
  if (streakToastTimer) {
    clearTimeout(streakToastTimer);
    streakToastTimer = null;
  }
  streakToastPending = null;
  streakToastAt = 0;
  const toast = document.getElementById("exercise-ok-toast");
  if (toast && toast.classList.contains("is-streak-toast")) {
    toast.classList.remove("is-streak-toast");
    toast.classList.add("hidden");
    toast.textContent = "";
  }
}

function flashStreakCelebrationToast(msg) {
  if (!msg) return;
  const now = Date.now();
  streakToastPending = { text: msg, at: now };
  streakToastAt = now;
  if (streakToastTimer) {
    clearTimeout(streakToastTimer);
    streakToastTimer = null;
  }
  const toast = document.getElementById("exercise-ok-toast");
  if (toast) {
    toast.textContent = msg;
    toast.classList.add("is-streak-toast");
    toast.classList.remove("hidden");
  }
  streakToastTimer = setTimeout(() => {
    streakToastTimer = null;
    streakToastPending = null;
    const t = document.getElementById("exercise-ok-toast");
    if (t && t.classList.contains("is-streak-toast") && !exerciseAutoAdvanceFn) {
      t.classList.remove("is-streak-toast");
      t.classList.add("hidden");
      t.textContent = "";
    }
  }, 3200);
}

function recordDailyActivity() {
  reconcileStreakState();
  const dg = ensureDailyGoalsState();
  const sd = ensureStreakState();
  const today = todayIso();

  if ((dg.sessionsCount || 0) < 1 && (dg.correctCount || 0) < 5) {
    syncQuestsDot();
    updateTopbar();
    return false;
  }

  const alreadyDoneToday = sd.lastDate === today && sd.history?.[today] === "done" && (sd.count || 0) >= 1;
  if (alreadyDoneToday) {
    if ((sd.best || 0) < sd.count) {
      sd.best = sd.count;
      saveState();
    }
    syncQuestsDot();
    updateTopbar();
    return false;
  }

  const yesterday = offsetIsoDate(today, -1);
  if (sd.lastDate === today) {
    sd.count = Math.max(1, sd.count || 0);
  } else if (sd.lastDate === yesterday && (sd.count || 0) > 0) {
    sd.count = sd.count + 1;
  } else {
    sd.count = 1;
  }

  sd.lastDate = today;
  sd.history = sd.history || {};
  sd.history[today] = "done";
  sd.best = Math.max(sd.best || 0, sd.count);
  state.streakDays = sd;

  saveState();
  checkBadges();
  updateTopbar();
  syncQuestsDot();

  const dayWord = sd.count > 1 ? "jours" : "jour";
  flashStreakCelebrationToast(`🔥 Flamme allumée ! Série de ${sd.count} ${dayWord} !`);
  return true;
}

function hasClaimableDefi() {
  const dg = ensureDailyGoalsState();
  const sd = ensureStreakState();
  const wq = state.weeklyQuest || { target: 5, progress: 0, claimed: false };
  const flameReady = !dg.claimed.flame && (dg.sessionsCount >= 1 || dg.correctCount >= 5);
  const momentumReady = !dg.claimed.momentum && dg.correctCount >= 15;
  const chestReady = !dg.claimed.chest && dg.sessionsCount >= 2;
  const weeklyReady = !wq.claimed && (wq.progress || 0) >= (wq.target || 5);
  const milestoneReady = STREAK_MILESTONES.some((m) =>
    !sd.claimedMilestones?.[String(m.days)] && (sd.count || 0) >= m.days
  );
  return flameReady || momentumReady || chestReady || weeklyReady || milestoneReady;
}

function syncQuestsDot() {
  const canClaim = hasClaimableDefi();
  const mbnDot = document.getElementById("mbn-quests-dot");
  if (mbnDot) mbnDot.classList.toggle("hidden", !canClaim);
  const hudDot = document.getElementById("hud-quests-dot");
  if (hudDot) hudDot.classList.toggle("hidden", !canClaim);
}

function addQuestProgress(n = 1) {
  const delta = Math.max(0, Number(n) || 0);
  const dg = ensureDailyGoalsState();
  dg.correctCount += delta;
  syncDailyQuestMirror();
  recordDailyActivity();
  saveState();
  syncQuestsDot();
  if (currentScreen === "screen-defis") renderDefisScreen();
}

function addWeeklySessionProgress(n = 1) {
  const delta = Math.max(0, Number(n) || 0);
  const dg = ensureDailyGoalsState();
  dg.sessionsCount += delta;
  syncDailyQuestMirror();
  const wk = currentWeekIso();
  if (!state.weeklyQuest || state.weeklyQuest.weekKey !== wk) {
    state.weeklyQuest = { weekKey: wk, target: 5, progress: 0, claimed: false };
  }
  if (!state.weeklyQuest.claimed) {
    state.weeklyQuest.progress = Math.min(state.weeklyQuest.target || 5, (state.weeklyQuest.progress || 0) + delta);
  }
  recordDailyActivity();
  saveState();
  syncQuestsDot();
  if (currentScreen === "screen-defis") renderDefisScreen();
}

function claimDailyGoal(goalKey) {
  const dg = ensureDailyGoalsState();
  if (goalKey === "flame") {
    const eligible = dg.sessionsCount >= 1 || dg.correctCount >= 5;
    if (dg.claimed.flame || !eligible) return false;
    dg.claimed.flame = true;
    awardCoinsGems(10, 0);
    saveState();
    sfx.win();
    launchConfetti();
    updateTopbar();
    syncQuestsDot();
    if (typeof World25D !== "undefined" && typeof World25D.refreshWorldState === "function") World25D.refreshWorldState();
    if (currentScreen === "screen-defis") renderDefisScreen();
    return true;
  }
  if (goalKey === "momentum") {
    if (dg.claimed.momentum || dg.correctCount < 15) return false;
    dg.claimed.momentum = true;
    awardCoinsGems(20, 0);
    addXp(15);
    saveState();
    sfx.win();
    launchConfetti();
    updateTopbar();
    syncQuestsDot();
    if (typeof World25D !== "undefined" && typeof World25D.refreshWorldState === "function") World25D.refreshWorldState();
    if (currentScreen === "screen-defis") renderDefisScreen();
    return true;
  }
  if (goalKey === "chest") {
    if (dg.claimed.chest || dg.sessionsCount < 2) return false;
    openTreasureChest(
      "daily_chest",
      "Tu as terminé 2 sessions aujourd'hui ! Clique sur le coffre du jour :",
      30,
      1,
      null,
      0
    );
    return true;
  }
  return false;
}

function claimStreakMilestone(days) {
  const targetDays = Math.floor(Number(days) || 0);
  const ms = STREAK_MILESTONES.find((m) => m.days === targetDays);
  if (!ms) return false;
  const sd = ensureStreakState();
  if (sd.claimedMilestones[String(ms.days)]) return false;
  if ((sd.count || 0) < ms.days) return false;

  sd.claimedMilestones[String(ms.days)] = true;
  saveState();
  syncQuestsDot();

  const extraFreezes = ms.freezes || 0;
  const atFreezeCap = extraFreezes > 0 && (sd.freezes || 0) >= STREAK_FREEZE_MAX;
  const desc = atFreezeCap
    ? `Bravo pour ta série de ${ms.days} jours ! Tes Gels sont déjà au max (2/2) : tu gagnes +20 🪙 bonus !`
    : `Bravo pour ta série de ${ms.days} jours d'affilée ! Clique sur le coffre :`;

  openTreasureChest(
    `🔥 Palier ${ms.days} jours atteint !`,
    desc,
    ms.coins || 0,
    ms.gems || 0,
    null,
    extraFreezes
  );
  return true;
}

function buyStreakFreeze() {
  const sd = ensureStreakState();
  if ((sd.freezes || 0) >= STREAK_FREEZE_MAX) return false;
  if ((state.coins || 0) < STREAK_FREEZE_COST) {
    sfx.ko();
    return false;
  }
  state.coins -= STREAK_FREEZE_COST;
  sd.freezes = (sd.freezes || 0) + 1;
  saveState();
  sfx.win();
  updateTopbar();
  if (typeof World25D !== "undefined" && typeof World25D.refreshWorldState === "function") World25D.refreshWorldState();
  if (currentScreen === "screen-defis") renderDefisScreen();
  return true;
}

let pendingChestReward = { coins: 50, gems: 1, trophyObj: null, freezes: 0 };
let chestOpened = false;

function openTreasureChest(title, desc, coins = 50, gems = 1, trophyObj = null, freezes = 0) {
  if (title === "daily") {
    const dg = ensureDailyGoalsState();
    syncDailyQuestMirror();
    if (state.dailyQuest.claimed || (state.dailyQuest.progress || 0) < (state.dailyQuest.target || 15)) return;
    dg.claimed.chest = true;
    syncDailyQuestMirror();
    addXp(25);
    saveState();
    title = "Quête du jour réussie ! 🎁";
    desc = "Tu as rempli ton objectif quotidien ! Clique sur le coffre :";
    coins = 30;
    gems = 1;
    trophyObj = null;
    freezes = 0;
  } else if (title === "daily_chest") {
    const dg = ensureDailyGoalsState();
    if (dg.claimed.chest || (dg.sessionsCount || 0) < 2) return;
    dg.claimed.chest = true;
    syncDailyQuestMirror();
    addXp(25);
    saveState();
    title = "Coffre du jour débloqué ! 🎁";
    desc = desc || "2 sessions terminées aujourd'hui ! Clique sur le coffre :";
    coins = 30;
    gems = 1;
    trophyObj = null;
    freezes = 0;
  } else if (title === "weekly") {
    const wk = currentWeekIso();
    if (!state.weeklyQuest || state.weeklyQuest.weekKey !== wk) return;
    if (state.weeklyQuest.claimed || (state.weeklyQuest.progress || 0) < (state.weeklyQuest.target || 5)) return;
    state.weeklyQuest.claimed = true;
    addXp(50);
    saveState();
    title = "Défi de la semaine réussi ! 🏆";
    desc = "5 sessions cette semaine, quelle régularité ! Clique sur le coffre :";
    coins = 90;
    gems = 2;
    trophyObj = null;
    freezes = 0;
  }
  pendingChestReward = { coins, gems, trophyObj, freezes: Math.max(0, Number(freezes) || 0) };
  chestOpened = false;
  document.getElementById("chest-title").textContent = title;
  document.getElementById("chest-desc").textContent = desc;
  document.getElementById("btn-open-chest").textContent = "🎁";
  document.getElementById("btn-open-chest").disabled = false;
  document.getElementById("chest-rewards").classList.add("hidden");
  document.getElementById("chest-rewards").innerHTML = "";
  document.getElementById("chest-close-btn").classList.add("hidden");
  syncQuestsDot();
  if (currentScreen === "screen-defis") renderDefisScreen();
  openModal("modal-chest");
}

/* CUSTOM LIST FRENCH TRAP ANALYZER */
function splitDet(raw) {
  const clean = normalizeSpaces(raw);
  const detMatch = clean.match(/^(l'|un |une |le |la |les |des )/i);
  if (detMatch) {
    return { det: detMatch[1].toLowerCase(), word: clean.slice(detMatch[1].length).trim() };
  }
  return { det: "", word: clean };
}

function analyzeFrenchWord(raw, cat, listId, idx) {
  let fem = undefined;
  let baseRaw = raw;
  if (raw.includes("/")) {
    const parts = raw.split("/");
    baseRaw = parts[0].trim();
    fem = parts[1].trim();
  }
  const { det, word } = splitDet(baseRaw);
  const patterns = [
    { p: "sc", tip: "Attention aux deux lettres « sc » collées !" },
    { p: "ph", tip: "Le son [f] s'écrit « ph »." },
    { p: "ç", tip: "N'oublie pas la cédille sous le « ç »." },
    { p: "œ", tip: "Le « o » et le « e » sont collés (« œ »)." },
    { p: "qu", tip: "Le son [k] s'écrit « qu »." },
    { p: "tion", tip: "La fin [sion] s'écrit « tion » avec un « t »." },
    { p: "ssion", tip: "La fin [sion] s'écrit avec deux « ss »." },
    { p: "eau", tip: "Le son [o] s'écrit « eau »." },
    { p: "mb", tip: "Règle : toujours un « m » devant le « b » !" },
    { p: "mp", tip: "Règle : toujours un « m » devant le « p » !" },
    { p: "mm", tip: "Attention aux deux « mm »." },
    { p: "nn", tip: "Attention aux deux « nn »." },
    { p: "ll", tip: "Attention aux deux « ll »." },
    { p: "rr", tip: "Attention aux deux « rr »." },
    { p: "tt", tip: "Attention aux deux « tt »." },
    { p: "ss", tip: "Deux « ss » pour faire le son [s]." }
  ];
  const traps = [];
  const tips = [];
  const low = word.toLowerCase();
  for (const item of patterns) {
    if (low.includes(item.p) && traps.length < 3) {
      traps.push(item.p);
      tips.push(item.tip);
    }
  }
  if (traps.length === 0) {
    const acc = word.match(/[éèêëàâîïôùûç]/i);
    if (acc) { traps.push(acc[0]); tips.push(`N'oublie pas l'accent sur « ${acc[0]} ».`); }
    else { const last = word.slice(-1); traps.push(last); tips.push(`Observe bien la fin du mot (« ${last} »).`); }
  }
  const mainTrap = traps[0];
  let gIdx = word.toLowerCase().indexOf(mainTrap.toLowerCase());
  if (gIdx === -1) gIdx = Math.max(0, word.length - 1);
  const ans = word.slice(gIdx, gIdx + mainTrap.length);
  const before = word.slice(0, gIdx);
  const after = word.slice(gIdx + ans.length);
  const altChoicesMap = {
    "sc": ["ss", "c", "s"], "ph": ["f", "ff", "pf"], "ç": ["c", "ss", "s"],
    "œ": ["eu", "oe", "e"], "qu": ["k", "c", "q"], "tion": ["sion", "ssion", "cion"],
    "ssion": ["tion", "sion", "cion"], "eau": ["au", "o", "ô"], "mb": ["nb", "mm", "n"],
    "mp": ["np", "mm", "n"], "mm": ["m", "nm", "n"], "nn": ["n", "m", "gn"],
    "ll": ["l", "y", "lh"], "rr": ["r", "re", "h"], "tt": ["t", "th", "d"],
    "ss": ["s", "c", "z"], "é": ["è", "ê", "e"], "è": ["é", "ê", "e"], "ê": ["è", "é", "e"]
  };
  const pool = altChoicesMap[ans.toLowerCase()] || ["e", "s", "t", "n"];
  const choices = [ans];
  for (const c of pool) if (!choices.includes(c) && choices.length < 4) choices.push(c);
  while (choices.length < 3) {
    const fb = ["a", "e", "i", "s", "t"][choices.length];
    if (!choices.includes(fb)) choices.push(fb);
  }
  const dSet = new Set();
  for (const c of choices) if (c !== ans) {
    const cand = before + c + after;
    if (cand && cand !== word) dSet.add(cand);
  }
  if (dSet.size < 3 && word.length > 2) dSet.add(word + "s");
  if (dSet.size < 3 && word.length > 2) dSet.add(word + "e");
  if (dSet.size < 3) dSet.add(word.slice(0, -1) || word + "t");
  if (dSet.size < 3) dSet.add(word + "t");
  return {
    id: `${listId}-w${idx}`,
    det, word, fem,
    proper: /^[A-ZÀ-ÖØ-Þ]/.test(word),
    cat, tier: 1, traps,
    tip: tips.join(" "),
    clue: `Mot de catégorie ${CAT_LABELS[cat] || cat} (${word.length} lettres).`,
    sentence: `Écris correctement ce mot dans ta dictée : ${det}___${fem ? " / " + fem : ""}.`,
    distractors: Array.from(dSet).slice(0, 3),
    gap: { before, answer: ans, after, choices }
  };
}

/* NAVIGATION, CONFETTI, BADGES */
let currentScreen = "screen-map";
let activeListId = null;
let activeCat = "all";
let isGlobalReviewMode = false;
let subScreenOrigin = "screen-map";

function updateBackButtonLabel() {
  const backBtn = document.getElementById("btn-back");
  if (!backBtn) return;
  const isMap = currentScreen === "screen-map";
  backBtn.classList.toggle("hidden", isMap);
  if (isMap) return;

  if (currentScreen === "screen-list") {
    backBtn.textContent = "← Dictées";
  } else if (currentScreen === "screen-belt-play") {
    backBtn.textContent = "← Ceintures";
  } else if (["screen-learn", "screen-quiz", "screen-scramble", "screen-dictation", "screen-results"].includes(currentScreen)) {
    backBtn.textContent = isGlobalReviewMode ? "← Révision" : "← Dictée";
  } else if (currentScreen === "screen-lessons") {
    const detailPane = document.getElementById("lesson-detail-pane");
    backBtn.textContent = (detailPane && !detailPane.classList.contains("hidden")) ? "← Leçons" : "← Carte";
  } else if (currentScreen === "screen-vocab") {
    const themePane = document.getElementById("vocab-theme-pane");
    backBtn.textContent = (themePane && !themePane.classList.contains("hidden")) ? "← Vocab." : "← Carte";
  } else if (currentScreen === "screen-vocab-play") {
    backBtn.textContent = "← Thème";
  } else if ((currentScreen === "screen-dojo" || currentScreen === "screen-avatar") && subScreenOrigin === "screen-defis") {
    backBtn.textContent = "← Défis";
  } else {
    backBtn.textContent = "← Carte";
  }
}

const EXERCISE_SCREENS = new Set([
  "screen-learn", "screen-quiz", "screen-scramble", "screen-dictation", "screen-belt-play", "screen-vocab-play"
]);

let exerciseAutoAdvanceTimer = null;
let exerciseAutoAdvanceFn = null;
let exerciseAutoAdvanceToken = 0;
let exerciseAutoAdvanceAt = 0;

function cancelExerciseAutoAdvance(preserveFreshStreakToast = false) {
  exerciseAutoAdvanceToken++;
  if (exerciseAutoAdvanceTimer) {
    clearTimeout(exerciseAutoAdvanceTimer);
    exerciseAutoAdvanceTimer = null;
  }
  exerciseAutoAdvanceFn = null;
  const keepStreak = Boolean(preserveFreshStreakToast && streakToastAt && (Date.now() - streakToastAt < 1200));
  if (!keepStreak) {
    const toast = document.getElementById("exercise-ok-toast");
    if (toast) {
      toast.classList.remove("is-streak-toast");
      toast.classList.add("hidden");
      toast.textContent = "";
    }
    if (streakToastTimer) {
      clearTimeout(streakToastTimer);
      streakToastTimer = null;
    }
    streakToastPending = null;
  }
  document.querySelectorAll(".is-flash-good").forEach((el) => el.classList.remove("is-flash-good"));
}

function flushExerciseAutoAdvance() {
  const fn = exerciseAutoAdvanceFn;
  if (!fn) return;
  if (exerciseAutoAdvanceTimer) {
    clearTimeout(exerciseAutoAdvanceTimer);
    exerciseAutoAdvanceTimer = null;
  }
  fn();
}

function scheduleExerciseAutoAdvance(screenId, toastText, delayMs, advanceFn, cardEl = null) {
  const freshStreak = streakToastPending && (Date.now() - streakToastPending.at < 1200)
    ? streakToastPending.text
    : null;
  streakToastPending = null;
  cancelExerciseAutoAdvance(Boolean(freshStreak));
  const tok = ++exerciseAutoAdvanceToken;
  exerciseAutoAdvanceAt = Date.now();
  const runOnce = () => {
    if (tok !== exerciseAutoAdvanceToken) return;
    if (screenId && currentScreen !== screenId) {
      cancelExerciseAutoAdvance(false);
      return;
    }
    cancelExerciseAutoAdvance(Boolean(streakToastAt && (Date.now() - streakToastAt < 1200)));
    if (typeof advanceFn === "function") advanceFn();
  };
  exerciseAutoAdvanceFn = runOnce;
  const toast = document.getElementById("exercise-ok-toast");
  if (toast) {
    if (freshStreak) {
      toast.textContent = freshStreak;
      toast.classList.add("is-streak-toast");
    } else {
      toast.textContent = toastText || "✅ Bravo ! · Suite →";
      toast.classList.remove("is-streak-toast");
    }
    toast.classList.remove("hidden");
  }
  if (cardEl) {
    cardEl.classList.remove("is-flash-good");
    void cardEl.offsetWidth;
    cardEl.classList.add("is-flash-good");
  }
  exerciseAutoAdvanceTimer = setTimeout(runOnce, Math.max(200, Number(delayMs) || 900));
}

function updateTopLocationPill(inHouse, questsOpen) {
  const locPill = document.getElementById("top-loc-pill");
  if (!locPill) return;
  let txt = "🌍 Planisphère";

  if (inHouse) {
    const rm = state.house?.activeRoom || "salon";
    const roomLabels = {
      salon: "🏡 Salon",
      chambre: "🏡 Chambre",
      trophies: "🏡 Trophées",
      jardin: "🏡 Jardin"
    };
    txt = roomLabels[rm] || "🏡 Ma Maison";
  } else if (currentScreen === "screen-defis" || questsOpen) {
    txt = "🎯 Défis";
  } else if (currentScreen === "screen-belt-map" || currentScreen === "screen-belt-play") {
    const disc = typeof activeDiscipline !== "undefined" ? activeDiscipline : "grammaire";
    const discName = disc === "homophones" ? "Homophones" : disc === "conjugaison" ? "Conjugaison" : "Grammaire";
    txt = `🥋 ${discName}`;
  } else if (currentScreen === "screen-lessons") {
    const detailPane = document.getElementById("lesson-detail-pane");
    const les = activeLessonId && detailPane && !detailPane.classList.contains("hidden") ? getLessonById(activeLessonId) : null;
    txt = les ? `📖 ${les.code || les.id}` : "📖 Leçons";
  } else if (currentScreen === "screen-vocab") {
    const themePane = document.getElementById("vocab-theme-pane");
    const th = (typeof activeVocabThemeId !== "undefined" && activeVocabThemeId && themePane && !themePane.classList.contains("hidden") && typeof getVocabThemeById === "function")
      ? getVocabThemeById(activeVocabThemeId)
      : null;
    txt = th ? `📘 ${th.title}` : "📘 Vocabulaire";
  } else if (currentScreen === "screen-vocab-play") {
    txt = "📘 Exercice";
  } else if (currentScreen === "screen-avatar") {
    txt = "🦸‍♀️ Avatar";
  } else if (currentScreen === "screen-dojo") {
    txt = "🏆 Badges";
  } else if (currentScreen === "screen-dictees") {
    txt = "📖 Dictées";
  } else if (["screen-list", "screen-learn", "screen-quiz", "screen-scramble", "screen-dictation", "screen-results"].includes(currentScreen)) {
    if (isGlobalReviewMode) {
      txt = "🔁 Révision";
    } else {
      const l = activeListId ? getListById(activeListId) : null;
      txt = l ? `📍 ${l.country || l.title}` : "📖 Dictée";
    }
  } else if (currentScreen === "screen-map") {
    const selId = (typeof World25D !== "undefined" && typeof World25D.getSelectedDicteeId === "function")
      ? World25D.getSelectedDicteeId()
      : null;
    if (selId) {
      const l = getListById(selId);
      txt = l ? `📍 ${l.country || l.title}` : "🌍 Planisphère";
    } else {
      const reg = (typeof World25D !== "undefined" && typeof World25D.getActiveRegion === "function")
        ? World25D.getActiveRegion()
        : "all";
      if (reg === "asiaoceania") txt = "🏯 Asie & Océanie";
      else if (reg === "euraf") txt = "🌍 Europe & Afrique";
      else if (reg === "americas") txt = "🗽 Amériques";
      else if (reg === "active") txt = "⏳ En cours";
      else txt = "🌍 Planisphère";
    }
  }
  locPill.textContent = txt;
}

function syncMobileNavState() {
  const questsOpen = Boolean(document.getElementById("modal-quests")?.classList.contains("open"));
  const inHouse = currentScreen === "screen-map" &&
    typeof World25D !== "undefined" &&
    typeof World25D.getSceneMode === "function" &&
    World25D.getSceneMode() === "house";

  document.body.classList.toggle("is-in-exercise", EXERCISE_SCREENS.has(currentScreen));
  document.body.classList.toggle("is-in-house", inHouse);
  document.body.classList.toggle("has-back-btn", currentScreen !== "screen-map");

  updateTopLocationPill(inHouse, questsOpen);
  syncQuestsDot();

  const nav = document.getElementById("mobile-bottom-nav");
  if (!nav) return;
  let activeKey = "";
  if (inHouse) activeKey = "house";
  else if (currentScreen === "screen-defis" || questsOpen) activeKey = "defis";
  else if (currentScreen === "screen-belt-map" || currentScreen === "screen-belt-play") activeKey = "belts";
  else if (currentScreen === "screen-lessons") activeKey = "lessons";
  else if (currentScreen === "screen-vocab" || currentScreen === "screen-vocab-play") activeKey = "vocab";
  else if ([
    "screen-map", "screen-dictees", "screen-list", "screen-learn",
    "screen-quiz", "screen-scramble", "screen-dictation", "screen-results"
  ].includes(currentScreen)) activeKey = "map";

  nav.querySelectorAll("[data-mbn]").forEach((btn) => {
    btn.classList.toggle("active", Boolean(activeKey && btn.dataset.mbn === activeKey));
  });
}

function showScreen(id) {
  cancelExerciseAutoAdvance(Boolean(streakToastAt && (Date.now() - streakToastAt < 1200)));
  if (currentScreen !== id && typeof stopSpeech === "function") {
    stopSpeech();
  }
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  const el = document.getElementById(id);
  if (el) el.classList.add("active");
  currentScreen = id;

  const isMap = id === "screen-map";
  if (typeof World25D !== "undefined" && typeof World25D.setPaused === "function") {
    World25D.setPaused(!isMap);
  }
  if (isMap && typeof renderHouseBarVisibility === "function") {
    renderHouseBarVisibility();
  }

  updateBackButtonLabel();
  syncMobileNavState();

  if (id === "screen-learn" || id === "screen-dictation" || id === "screen-belt-play") {
    if (typeof syncAzertyKeyboardForActiveScreen === "function") syncAzertyKeyboardForActiveScreen();
  } else if (typeof hideAzertyKeyboard === "function") {
    hideAzertyKeyboard();
  }

  if (!isMap && el) el.scrollTop = 0;
}

function closeOverlayToWorld() {
  if (typeof stopSpeech === "function") stopSpeech();
  if (typeof World25D !== "undefined") {
    if (typeof World25D.getSceneMode === "function" && World25D.getSceneMode() === "house" && typeof World25D.setSceneMode === "function") {
      World25D.setSceneMode("world");
    }
    if (typeof World25D.refreshAvatarAndPet === "function") World25D.refreshAvatarAndPet();
    if (typeof World25D.refreshWorldState === "function") World25D.refreshWorldState();
    if (typeof World25D.setPaused === "function") World25D.setPaused(false);
  }
  renderQuestMap();
  showScreen("screen-map");
}

function enterLandmark(id) {
  if (typeof closeModal === "function") {
    closeModal("modal-compass");
    closeModal("modal-quests");
  }
  if (id === "house") {
    const okToast = document.getElementById("exercise-ok-toast");
    if (okToast) okToast.classList.add("hidden");
    if (typeof World25D !== "undefined" && typeof World25D.setSceneMode === "function") {
      World25D.setSceneMode("house");
    }
    if (typeof setHouseModeUi === "function") setHouseModeUi("visit");
    if (typeof renderHouseScreen === "function") renderHouseScreen();
    showScreen("screen-map");
    syncMobileNavState();
    return;
  }
  if (typeof World25D !== "undefined") {
    if (typeof World25D.getSceneMode === "function" && World25D.getSceneMode() === "house" && typeof World25D.setSceneMode === "function") {
      World25D.setSceneMode("world");
    }
    if (typeof World25D.setPaused === "function") World25D.setPaused(true);
  }
  if (id === "defis") {
    openDefisScreen();
  } else if (id === "dictees") {
    renderDicteesHome();
    showScreen("screen-dictees");
  } else if (id === "homophones" || id === "conjugaison" || id === "grammaire") {
    openBeltMap(id);
  } else if (id === "avatar") {
    if (currentScreen !== "screen-defis") subScreenOrigin = "screen-map";
    renderAvatarScreen();
    showScreen("screen-avatar");
  } else if (id === "dojo") {
    if (currentScreen !== "screen-defis") subScreenOrigin = "screen-map";
    renderDojoScreen();
    showScreen("screen-dojo");
  } else if (id === "lessons") {
    openLessonsScreen();
  } else if (id === "vocab") {
    if (typeof openVocabScreen === "function") openVocabScreen();
  }
}

function handleBack() {
  if (currentScreen === "screen-belt-play") {
    openBeltMap(activeDiscipline);
  } else if (currentScreen === "screen-vocab-play") {
    if (typeof openVocabScreen === "function") openVocabScreen(typeof activeVocabThemeId !== "undefined" ? activeVocabThemeId : null);
  } else if (currentScreen === "screen-vocab") {
    const themePane = document.getElementById("vocab-theme-pane");
    if (themePane && !themePane.classList.contains("hidden")) {
      if (typeof openVocabScreen === "function") openVocabScreen(null);
    } else {
      closeOverlayToWorld();
    }
  } else if (currentScreen === "screen-lessons") {
    const detailPane = document.getElementById("lesson-detail-pane");
    if (detailPane && !detailPane.classList.contains("hidden")) {
      openLessonsScreen(null);
    } else {
      closeOverlayToWorld();
    }
  } else if ((currentScreen === "screen-avatar" || currentScreen === "screen-dojo") && subScreenOrigin === "screen-defis") {
    subScreenOrigin = "screen-map";
    openDefisScreen();
  } else if (["screen-belt-map", "screen-dictees", "screen-avatar", "screen-dojo", "screen-defis"].includes(currentScreen)) {
    closeOverlayToWorld();
  } else if (currentScreen === "screen-list") {
    renderDicteesHome();
    showScreen("screen-dictees");
  } else if (["screen-learn", "screen-quiz", "screen-scramble", "screen-dictation", "screen-results"].includes(currentScreen)) {
    if (isGlobalReviewMode) {
      isGlobalReviewMode = false;
      renderDicteesHome();
      showScreen("screen-dictees");
    } else {
      renderListHub(activeListId);
      showScreen("screen-list");
    }
  } else {
    closeOverlayToWorld();
  }
}

function launchConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#4F46E5", "#EC4899", "#F59E0B", "#22C55E", "#06B6D4"];
  const parts = Array.from({ length: 70 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    vx: (Math.random() - 0.5) * 5,
    vy: 3 + Math.random() * 4.5,
    r: 4 + Math.random() * 5,
    c: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * 6.28
  }));
  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += 0.1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2);
      ctx.restore();
    });
    frame++;
    if (frame < 95) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(tick);
}

function checkBadges() {
  const totalMastered = Object.keys(state.mastered).length;
  let changed = false;
  const award = (id) => {
    if (!state.unlockedBadges[id]) {
      state.unlockedBadges[id] = new Date().toISOString();
      changed = true;
    }
  };
  if (state.bestStreak >= 5) award("combo-5");
  if (state.bestStreak >= 10) award("combo-10");
  if (totalMastered >= 10) award("master-10");
  if (totalMastered >= 50) award("master-50");
  if (totalMastered >= 100) award("master-100");
  const mapWorld = {
    "grande-muraille": "world-o1", "princesse-grenouille": "world-o2",
    "taj-mahal": "world-o3", "wayang-kulit": "world-o4", "voisin-totoro": "world-o5",
    "burj-khalifa": "world-1", "masque-dogon": "world-2",
    "palais-fes": "world-3", "conte-griots": "world-4", "sphinx-gizeh": "world-5"
  };
  Object.entries(mapWorld).forEach(([lid, bid]) => {
    if (state.listSteps[lid] && state.listSteps[lid].dictation) award(bid);
  });
  const earnedBeltsTotal = countEarnedBelts("homophones") + countEarnedBelts("conjugaison") + countEarnedBelts("grammaire");
  if (earnedBeltsTotal >= 1) award("belt-first");
  if (earnedBeltsTotal >= 10) award("belt-10");
  if (["homo-noire", "conj-noire", "gram-noire"].some((id) => state.beltsProgress?.[id]?.passed)) award("belt-black");
  if (Object.keys(state.ownedItems || {}).length >= 5) award("shop-fan");
  const bestDays = Math.max(Number(state.streakDays?.best || 0), Number(state.streakDays?.count || 0));
  if (bestDays >= 3) award("streak-3");
  if (bestDays >= 7) award("streak-7");
  if (bestDays >= 14) award("streak-14");
  if (bestDays >= 30) award("streak-30");
  if (changed) saveState();
}

function getExplorerRank() {
  const m = Object.keys(state.mastered).length;
  const b = countEarnedBelts("homophones") + countEarnedBelts("conjugaison") + countEarnedBelts("grammaire");
  const score = m + b * 10;
  if (score >= 300) return "👑 Légende d'Azuria";
  if (score >= 180) return "🌟 Grand Maître des Mots";
  if (score >= 90) return "📚 Chevalière du Dojo";
  if (score >= 30) return "✈️ Exploratrice Curieuse";
  return "🧭 Apprentie Voyageuse";
}

function setSettingTileUI(btn, active, icon, stateTxt, titleTxt = null) {
  if (!btn) return;
  btn.classList.toggle("is-active", Boolean(active));
  btn.classList.toggle("is-muted", !active);
  btn.classList.toggle("muted", !active);
  if (titleTxt) btn.title = titleTxt;
  const iconEl = btn.querySelector(".js-setting-icon");
  const stateEl = btn.querySelector(".js-setting-state");
  if (iconEl || stateEl) {
    if (iconEl) iconEl.textContent = icon;
    if (stateEl) stateEl.textContent = stateTxt;
  } else {
    btn.textContent = icon;
  }
}

function updateVoiceToggleUI() {
  const enabled = state.voiceEnabled !== false;
  const topVoice = document.getElementById("btn-toggle-voice");
  if (topVoice) {
    topVoice.textContent = enabled ? "🔊" : "🔇";
    topVoice.classList.toggle("muted", !enabled);
    topVoice.title = enabled ? "Voix activée (cliquer pour couper)" : "Voix coupée (cliquer pour réactiver)";
  }
  const settingsVoice = document.getElementById("settings-voice-btn");
  setSettingTileUI(
    settingsVoice,
    enabled,
    enabled ? "🔊" : "🔇",
    enabled ? "Activée" : "Coupée",
    enabled ? "Voix auto activée" : "Voix auto coupée"
  );
  const fcVoice = document.getElementById("fc-voice-toggle");
  if (fcVoice) {
    fcVoice.textContent = enabled ? "🔊 Voix auto" : "🔇 Son coupé";
    fcVoice.classList.toggle("is-muted", !enabled);
    fcVoice.setAttribute("aria-pressed", String(enabled));
  }
}

function updateSettingsTilesUI() {
  const fxBtn = document.getElementById("btn-toggle-fx");
  setSettingTileUI(
    fxBtn,
    Boolean(state.soundFx),
    state.soundFx ? "🔔" : "🔕",
    state.soundFx ? "Activés" : "Coupés",
    state.soundFx ? "Effets sonores activés" : "Effets sonores coupés"
  );
  const spBtn = document.getElementById("btn-toggle-speed");
  setSettingTileUI(
    spBtn,
    Boolean(state.speechSlow),
    state.speechSlow ? "🐢" : "🐇",
    state.speechSlow ? "Lente (Dys)" : "Normale",
    state.speechSlow ? "Lecture lente activée" : "Lecture normale"
  );
  const fsBtn = document.getElementById("btn-toggle-fullscreen");
  const isFs = Boolean(document.fullscreenElement);
  setSettingTileUI(
    fsBtn,
    isFs,
    isFs ? "🗗" : "⛶",
    isFs ? "Quitter" : "Ouvrir",
    isFs ? "Quitter le plein écran" : "Mode plein écran"
  );
  updateVoiceToggleUI();
}

function toggleVoiceEnabled() {
  state.voiceEnabled = !(state.voiceEnabled !== false);
  if (!state.voiceEnabled && typeof stopSpeech === "function") {
    stopSpeech();
  }
  saveState();
  updateVoiceToggleUI();
  sfx.tap();
}

function updateTopbar() {
  const lvlInfo = getHeroLevelInfo();
  state.level = lvlInfo.level;
  document.getElementById("top-level").textContent = lvlInfo.level;
  const topXpFill = document.getElementById("top-xp-fill");
  if (topXpFill) topXpFill.style.width = `${lvlInfo.pct}%`;
  document.getElementById("top-coins").textContent = state.coins || 0;
  document.getElementById("top-gems").textContent = state.gems || 0;

  const sd = ensureStreakState();
  const today = todayIso();
  const yesterday = offsetIsoDate(today, -1);
  const isLitToday = Boolean(sd.history && sd.history[today] === "done");
  const isFrozenYesterday = !isLitToday && Boolean(sd.history && sd.history[yesterday] === "frozen") && (sd.count || 0) > 0;
  const topStreakDaysEl = document.getElementById("top-streak-days");
  if (topStreakDaysEl) topStreakDaysEl.textContent = sd.count || 0;
  const topStreakPill = document.getElementById("top-streak-pill");
  if (topStreakPill) {
    topStreakPill.classList.toggle("is-lit", isLitToday);
    topStreakPill.classList.toggle("is-frozen", isFrozenYesterday);
    topStreakPill.title = `Ma série quotidienne : ${sd.count || 0} jour(s) • Record : ${sd.best || 0} j • ❄️ ${sd.freezes || 0}/${STREAK_FREEZE_MAX}`;
  }

  const topStreakEl = document.getElementById("top-streak");
  if (topStreakEl) topStreakEl.textContent = state.bestStreak || 0;
  document.getElementById("top-hero-name").textContent = state.heroName || "Exploratrice";
  const earnedTotal = countEarnedBelts("homophones") + countEarnedBelts("conjugaison") + countEarnedBelts("grammaire");
  document.getElementById("top-hero-sub").textContent = `${earnedTotal} ceinture(s) • ${Object.keys(state.mastered).length} mots`;
  document.getElementById("top-av-mini").innerHTML = renderAvatarSvg(state.avatar, 36);

  updateSettingsTilesUI();
  syncQuestsDot();
}

/* QUEST MAP HOME */
function renderQuestMap() {
  updateTopbar();
  if (typeof renderWorldMapHeroAndMap === "function") {
    renderWorldMapHeroAndMap();
  }
  syncQuestsDot();
  if (currentScreen === "screen-defis") {
    renderDefisScreen();
  }
}

/* DEDICATED DÉFIS SCREEN (COACH + QUÊTES + WISHLIST + PROFIL) */
function openDefisScreen() {
  if (typeof stopSpeech === "function") stopSpeech();
  if (typeof closeModal === "function") {
    closeModal("modal-compass");
    closeModal("modal-quests");
  }
  if (typeof World25D !== "undefined") {
    if (typeof World25D.getSceneMode === "function" && World25D.getSceneMode() === "house" && typeof World25D.setSceneMode === "function") {
      World25D.setSceneMode("world");
    }
    if (typeof World25D.setPaused === "function") World25D.setPaused(true);
  }
  reconcileStreakState();
  showScreen("screen-defis");
  renderDefisScreen();
}

function calcStreakMilestonePct(count) {
  const c = Math.max(0, Number(count) || 0);
  if (c <= 3) return Math.round((c / 3) * 25);
  if (c <= 7) return Math.round(25 + ((c - 3) / 4) * 25);
  if (c <= 14) return Math.round(50 + ((c - 7) / 7) * 25);
  return Math.min(100, Math.round(75 + ((c - 14) / 16) * 25));
}

function renderDefisScreen() {
  reconcileStreakState();
  const dg = ensureDailyGoalsState();
  const sd = ensureStreakState();
  syncDailyQuestMirror();
  updateTopbar();
  checkBadges();
  syncQuestsDot();

  const coachCard = document.getElementById("defis-coach-card");
  if (coachCard) {
    const act = typeof getNextPedagogicalAction === "function" ? getNextPedagogicalAction() : null;
    const msg = (act && act.message) ? act.message : "Explore une dictée, une leçon ou une ceinture pour progresser !";
    const subTitle = (act && act.title) ? act.title : "Ton objectif du moment";
    coachCard.innerHTML = `
      <div class="defis-coach-inner">
        <div class="defis-coach-owl" aria-hidden="true">🦉</div>
        <div class="defis-coach-body">
          <div class="defis-coach-kicker">Conseil du Coach · ${escHtml(subTitle)}</div>
          <div class="defis-coach-msg">${escHtml(msg)}</div>
        </div>
        <button type="button" class="btn btn-good js-defis-coach-go">▶ Y aller</button>
      </div>
    `;
    const goBtn = coachCard.querySelector(".js-defis-coach-go");
    if (goBtn) {
      goBtn.addEventListener("click", () => {
        sfx.tap();
        if (typeof runNextPedagogicalAction === "function") {
          runNextPedagogicalAction();
        } else {
          enterLandmark("dictees");
        }
      });
    }
  }

  const streakCard = document.getElementById("defis-streak-card");
  if (streakCard) {
    const today = todayIso();
    const yesterday = offsetIsoDate(today, -1);
    const curStreak = sd.count || 0;
    const bestStreakDays = sd.best || 0;
    const isLitToday = Boolean(sd.history && sd.history[today] === "done");
    const isFrozenYesterday = !isLitToday && Boolean(sd.history && sd.history[yesterday] === "frozen") && curStreak > 0;
    const weekDates = getCurrentWeekIsoDates();
    const msPct = calcStreakMilestonePct(curStreak);
    const freezeCount = sd.freezes || 0;
    const canBuyFreeze = freezeCount < STREAK_FREEZE_MAX && (state.coins || 0) >= STREAK_FREEZE_COST;
    const notice = sd.pendingFreezeNotice;

    const noticeHtml = notice ? `
      <div class="streak-freeze-notice">
        <span>❄️ Ouf ! Ton Gel de série a protégé ta flamme de ${notice.count || curStreak} jour${(notice.count || curStreak) > 1 ? "s" : ""} !</span>
        <button type="button" class="btn btn-soft btn-sm js-dismiss-freeze-notice" style="min-height:30px; padding:3px 9px;">✕</button>
      </div>
    ` : "";

    const weekHtml = weekDates.map((d) => {
      const st = sd.history ? sd.history[d.iso] : "";
      const orbCls = st === "done"
        ? "is-done"
        : st === "frozen"
          ? "is-frozen"
          : d.isToday
            ? "is-today"
            : d.isFuture
              ? "is-future"
              : "is-missed";
      const orbIcon = st === "done" ? "🔥" : st === "frozen" ? "❄️" : "•";
      return `
        <div class="streak-day-cell">
          <span class="streak-day-lbl ${d.isToday ? "is-today" : ""}">${escHtml(d.shortLabel)}</span>
          <div class="streak-day-orb ${orbCls}" title="${escHtml(d.iso)}">${orbIcon}</div>
        </div>
      `;
    }).join("");

    const milestonesHtml = STREAK_MILESTONES.map((m) => {
      const claimed = Boolean(sd.claimedMilestones && sd.claimedMilestones[String(m.days)]);
      const ready = !claimed && curStreak >= m.days;
      const rewParts = [`+${m.coins} 🪙`];
      if (m.gems) rewParts.push(`+${m.gems} 💎`);
      if (m.freezes) rewParts.push(`+${m.freezes} ❄️`);
      return `
        <div class="streak-ms-tile ${claimed ? "is-done" : ready ? "is-claimable" : ""}">
          <span class="streak-ms-days">🔥 ${m.days} j</span>
          <span class="streak-ms-rew">${rewParts.join(" · ")}</span>
          ${claimed
            ? '<span class="state-pill is-done">✅ Reçu</span>'
            : ready
              ? `<button type="button" class="btn btn-warn btn-sm js-claim-streak-milestone" data-days="${m.days}" style="min-height:30px; padding:3px 9px;">🎁 Réclamer</button>`
              : `<span class="subtle-note">🔒 ${Math.min(curStreak, m.days)}/${m.days} j</span>`}
        </div>
      `;
    }).join("");

    streakCard.innerHTML = `
      <div class="defis-streak-top">
        <div class="defis-streak-hero">
          <div class="defis-streak-orb ${isLitToday ? "is-lit" : isFrozenYesterday ? "is-frozen" : ""}" aria-hidden="true">${isFrozenYesterday ? "❄️" : "🔥"}</div>
          <div style="min-width:0;">
            <h3 class="defis-streak-title">🔥 ${curStreak} jour${curStreak > 1 ? "s" : ""} de série</h3>
            <div class="subtle-note">${isLitToday ? "Bravo, ta flamme brille aujourd'hui !" : "Termine 1 activité ou 5 bonnes réponses pour allumer ta flamme."}</div>
          </div>
        </div>
        <div class="defis-streak-chips">
          <span class="rank-chip streak-chip">🏆 Record : ${bestStreakDays} j</span>
          ${isLitToday
            ? '<span class="state-pill is-done">✅ Flamme du jour</span>'
            : '<span class="state-pill is-progress">🎯 1 activité ou 5 réponses</span>'}
        </div>
      </div>

      ${noticeHtml}

      <div class="streak-week-strip" aria-label="Calendrier de la semaine">${weekHtml}</div>

      <div class="streak-milestones-wrap">
        <div class="streak-milestones-head">
          <strong style="font-size:0.9rem; color:#9A3412;">🏅 Paliers de série (3 j · 7 j · 14 j · 30 j)</strong>
          <span class="subtle-note">${curStreak} / 30 jours</span>
        </div>
        <div class="progress-bar" style="height:8px;"><div class="progress-fill" style="width:${msPct}%"></div></div>
        <div class="streak-milestones-grid">${milestonesHtml}</div>
      </div>

      <div class="streak-freeze-row">
        <div class="streak-freeze-info">
          <strong style="font-size:0.92rem; color:#0369A1;">❄️ ${freezeCount} / ${STREAK_FREEZE_MAX} Gel${freezeCount > 1 ? "s" : ""} de série</strong>
          <span class="subtle-note">Protège ta flamme automatiquement si tu manques une journée.</span>
        </div>
        ${freezeCount >= STREAK_FREEZE_MAX
          ? '<span class="state-pill is-done">✅ Max (2/2)</span>'
          : `<button type="button" class="btn btn-primary btn-sm js-buy-streak-freeze" ${canBuyFreeze ? "" : "disabled"}>❄️ Acheter (${STREAK_FREEZE_COST} 🪙)</button>`}
      </div>
    `;

    const dismissBtn = streakCard.querySelector(".js-dismiss-freeze-notice");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        sfx.tap();
        sd.pendingFreezeNotice = null;
        saveState();
        renderDefisScreen();
      });
    }
    streakCard.querySelectorAll(".js-claim-streak-milestone").forEach((btn) => {
      btn.addEventListener("click", () => {
        sfx.tap();
        claimStreakMilestone(Number(btn.dataset.days));
      });
    });
    const buyFreezeBtn = streakCard.querySelector(".js-buy-streak-freeze");
    if (buyFreezeBtn) {
      buyFreezeBtn.addEventListener("click", () => {
        buyStreakFreeze();
      });
    }
  }

  const wk = currentWeekIso();
  if (!state.weeklyQuest || state.weeklyQuest.weekKey !== wk) {
    state.weeklyQuest = { weekKey: wk, target: 5, progress: 0, claimed: false };
  }
  const wq = state.weeklyQuest;
  const wqTarget = Math.max(1, Number(wq.target || 5));
  const wqProg = Math.min(wqTarget, Number(wq.progress || 0));
  const wqPct = Math.round((wqProg / wqTarget) * 100);
  const wqReady = !wq.claimed && wqProg >= wqTarget;

  const flameDone = dg.sessionsCount >= 1 || dg.correctCount >= 5;
  const flameReady = !dg.claimed.flame && flameDone;
  const flamePct = flameDone ? 100 : Math.min(90, Math.round((dg.correctCount / 5) * 100));
  const flameText = dg.claimed.flame
    ? "Récompense récupérée ✅"
    : flameDone
      ? "Flamme allumée ! Réclame ta récompense 🔥"
      : `${Math.min(5, dg.correctCount)} / 5 bonnes réponses (ou 1 session)`;

  const momProg = Math.min(15, dg.correctCount);
  const momPct = Math.round((momProg / 15) * 100);
  const momReady = !dg.claimed.momentum && dg.correctCount >= 15;
  const momText = dg.claimed.momentum ? "Super élan validé ✅" : `${momProg} / 15 bonnes réponses`;

  const chestProg = Math.min(2, dg.sessionsCount);
  const chestPct = Math.round((chestProg / 2) * 100);
  const chestReady = !dg.claimed.chest && dg.sessionsCount >= 2;
  const chestText = dg.claimed.chest ? "Coffre du jour récupéré ✅" : `${chestProg} / 2 sessions terminées`;

  const questsBox = document.getElementById("defis-quests-list");
  if (questsBox) {
    questsBox.innerHTML = `
      <div class="daily-quest-box defis-quest-card ${flameReady ? "is-claimable" : ""}">
        <div class="defis-quest-head">
          <div>
            <strong style="font-size:0.96rem; color:#9A3412;">🔥 Objectif 1 : Allumer la flamme</strong>
            <div class="subtle-note">${flameText}</div>
            <span class="defis-quest-reward">🎁 +10 🪙</span>
          </div>
          ${flameReady
            ? '<button type="button" class="btn btn-warn btn-sm js-claim-daily-goal" data-goal="flame">🪙 Réclamer +10</button>'
            : (!dg.claimed.flame ? '<button type="button" class="btn btn-soft btn-sm js-defis-quest-go">Y aller →</button>' : '<span class="state-pill is-done">✅ Reçu</span>')}
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${flamePct}%"></div></div>
      </div>

      <div class="daily-quest-box defis-quest-card ${momReady ? "is-claimable" : ""}">
        <div class="defis-quest-head">
          <div>
            <strong style="font-size:0.96rem; color:#92400E;">⚡ Objectif 2 : Super élan (15 réponses)</strong>
            <div class="subtle-note">${momText}</div>
            <span class="defis-quest-reward">🎁 +20 🪙 · +15 XP</span>
          </div>
          ${momReady
            ? '<button type="button" class="btn btn-warn btn-sm js-claim-daily-goal" data-goal="momentum">⚡ Réclamer +20</button>'
            : (!dg.claimed.momentum ? '<button type="button" class="btn btn-soft btn-sm js-defis-quest-go">Y aller →</button>' : '<span class="state-pill is-done">✅ Reçu</span>')}
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${momPct}%"></div></div>
      </div>

      <div class="daily-quest-box defis-quest-card ${chestReady ? "is-claimable" : ""}">
        <div class="defis-quest-head">
          <div>
            <strong style="font-size:0.96rem; color:#92400E;">🎁 Objectif 3 : Coffre du jour (2 sessions)</strong>
            <div class="subtle-note">${chestText}</div>
            <span class="defis-quest-reward">🎁 +30 🪙 · +1 💎 · +25 XP</span>
          </div>
          ${chestReady
            ? '<button type="button" class="btn btn-warn btn-sm js-claim-daily-goal" data-goal="chest">🎁 Ouvrir le coffre !</button>'
            : (!dg.claimed.chest ? '<button type="button" class="btn btn-soft btn-sm js-defis-quest-go">Y aller →</button>' : '<span class="state-pill is-done">✅ Reçu</span>')}
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${chestPct}%"></div></div>
      </div>

      <div class="weekly-quest-box defis-quest-card ${wqReady ? "is-claimable" : ""}">
        <div class="defis-quest-head">
          <div>
            <strong style="font-size:0.96rem; color:#0369A1;">🗓️ Défi de la semaine</strong>
            <div class="subtle-note">${wq.claimed ? "Grand coffre de la semaine ouvert ✅" : `${wqProg} / ${wqTarget} sessions terminées`}</div>
            <span class="defis-quest-reward">🎁 +90 🪙 · +2 💎 · +50 XP</span>
          </div>
          ${wqReady
            ? '<button type="button" class="btn btn-warn btn-sm js-defis-claim-weekly">🎁 Ouvrir le coffre !</button>'
            : (!wq.claimed ? '<button type="button" class="btn btn-soft btn-sm js-defis-quest-go">Y aller →</button>' : '<span class="state-pill is-done">✅ Reçu</span>')}
        </div>
        <div class="progress-bar"><div class="progress-fill weekly-fill" style="width:${wqPct}%"></div></div>
      </div>
    `;
    questsBox.querySelectorAll(".js-claim-daily-goal").forEach((btn) => {
      btn.addEventListener("click", () => {
        sfx.tap();
        claimDailyGoal(btn.dataset.goal);
      });
    });
    const claimWeeklyBtn = questsBox.querySelector(".js-defis-claim-weekly");
    if (claimWeeklyBtn) {
      claimWeeklyBtn.addEventListener("click", () => {
        sfx.tap();
        openTreasureChest("weekly");
      });
    }
    questsBox.querySelectorAll(".js-defis-quest-go").forEach((btn) => {
      btn.addEventListener("click", () => {
        sfx.tap();
        if (typeof runNextPedagogicalAction === "function") {
          runNextPedagogicalAction();
        } else {
          enterLandmark("dictees");
        }
      });
    });
  }

  if (typeof renderWishlistBanner === "function") {
    renderWishlistBanner("defis-wishlist-wrap");
  }
  const wishWrap = document.getElementById("defis-wishlist-wrap");
  if (wishWrap && (!state.wishlistItemId || wishWrap.classList.contains("hidden"))) {
    wishWrap.classList.remove("hidden");
    wishWrap.innerHTML = `
      <div class="wishlist-banner is-empty">
        <div style="display:flex; align-items:center; gap:10px; min-width:0; flex: 1 1 220px;">
          <span style="font-size:1.65rem; line-height:1;">🏡</span>
          <div style="min-width:0; flex:1;">
            <strong style="display:block; font-size:0.95rem; color:var(--ink);">Objectif Ma Maison</strong>
            <span class="subtle-note">Épingle un meuble ou une tenue en objectif ⭐ pour suivre tes économies !</span>
          </div>
        </div>
        <div class="chips-row">
          <button type="button" class="btn btn-soft btn-sm js-defis-wish-house">🏡 Ma Maison</button>
          <button type="button" class="btn btn-soft btn-sm js-defis-wish-shop">🛍️ Boutique</button>
        </div>
      </div>
    `;
    const houseBtn = wishWrap.querySelector(".js-defis-wish-house");
    if (houseBtn) houseBtn.addEventListener("click", () => { sfx.tap(); enterLandmark("house"); });
    const shopBtn = wishWrap.querySelector(".js-defis-wish-shop");
    if (shopBtn) shopBtn.addEventListener("click", () => {
      sfx.tap();
      subScreenOrigin = "screen-defis";
      enterLandmark("avatar");
    });
  }

  const profileMeta = document.getElementById("defis-profile-meta");
  if (profileMeta) {
    const lvlInfo = getHeroLevelInfo();
    const earnedBelts = countEarnedBelts("homophones") + countEarnedBelts("conjugaison") + countEarnedBelts("grammaire");
    const masteredWords = Object.keys(state.mastered || {}).length;
    const dayStreak = (state.streakDays && state.streakDays.count) ? state.streakDays.count : 0;
    profileMeta.innerHTML = `
      <div class="defis-av-mini">${renderAvatarSvg(state.avatar, 64)}</div>
      <div style="flex:1; min-width:190px; display:flex; flex-direction:column; gap:5px;">
        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
          <strong style="font-size:1.05rem; color:var(--ink);">${escHtml(state.heroName || "Exploratrice")}</strong>
          <span class="rank-chip">${escHtml(getExplorerRank())}</span>
        </div>
        <div class="chips-row">
          <span class="rank-chip level-chip">⭐ Niveau ${lvlInfo.level}</span>
          <span class="rank-chip streak-chip">${dayStreak > 0 ? `🔥 ${dayStreak} jour${dayStreak > 1 ? "s" : ""}` : "🌱 1re journée"}</span>
          <span class="subtle-note">⚡ Record : ${state.bestStreak || 0} • 🥋 ${earnedBelts}/33 • 📖 ${masteredWords} mots</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-meta"><span>Expérience</span><span>${lvlInfo.xpInLevel} / ${lvlInfo.xpForNext} XP</span></div>
          <div class="progress-bar" style="height:9px;"><div class="progress-fill xp-fill" style="width:${lvlInfo.pct}%"></div></div>
        </div>
      </div>
    `;
  }
}

/* DOJO & TROPHIES SCREEN */
function renderDojoScreen() {
  checkBadges();
  updateTopbar();
  const totalBelts = countEarnedBelts("homophones") + countEarnedBelts("conjugaison") + countEarnedBelts("grammaire");
  document.getElementById("dojo-belts-summary").textContent = `${totalBelts} / 33 ceintures obtenues`;

  const rack = document.getElementById("dojo-rack");
  rack.innerHTML = "";
  [
    { disc: "homophones", title: "🎯 Homophones", pack: HOMOPHONES_DATA },
    { disc: "conjugaison", title: "⚡ Conjugaison", pack: CONJUGAISON_DATA },
    { disc: "grammaire", title: "🔍 Grammaire", pack: GRAMMAIRE_DATA }
  ].forEach((rowInfo) => {
    const row = document.createElement("div");
    row.className = "dojo-rack-row";
    row.innerHTML = `<strong style="font-size:0.98rem;">${rowInfo.title} (${countEarnedBelts(rowInfo.disc)} / 11)</strong>`;
    const grid = document.createElement("div");
    grid.className = "dojo-belts-grid";
    rowInfo.pack.belts.forEach((b) => {
      const earned = Boolean(state.beltsProgress?.[b.id]?.passed);
      const btn = document.createElement("button");
      btn.className = `dojo-belt-btn ${earned ? "earned" : ""}`;
      btn.innerHTML = `<div style="width:52px; height:32px;">${renderBeltSvg(b.belt, earned)}</div><span>${escHtml(b.belt.replace("-", " "))}</span>`;
      btn.addEventListener("click", () => {
        sfx.tap();
        openBeltMap(rowInfo.disc);
        openBeltMissionModal(rowInfo.disc, b);
      });
      grid.appendChild(btn);
    });
    row.appendChild(grid);
    rack.appendChild(row);
  });

  const totalMastered = Object.keys(state.mastered).length;
  const totalWords = allLists().reduce((acc, l) => acc + l.words.length, 0);
  document.getElementById("dojo-dictees-summary").textContent = `${totalMastered} / ${totalWords} mots maîtrisés dans les Îles des Dictées`;

  const badgesGrid = document.getElementById("dojo-badges-grid");
  badgesGrid.innerHTML = "";
  BADGES_DEF.forEach((b) => {
    const unlocked = Boolean(state.unlockedBadges[b.id]);
    const el = document.createElement("div");
    el.className = `badge-tile ${unlocked ? "unlocked" : ""}`;
    el.innerHTML = `<div class="badge-emoji">${b.emoji}</div><div class="badge-title">${escHtml(b.title)}</div><div class="badge-desc">${escHtml(b.desc)}</div>`;
    badgesGrid.appendChild(el);
  });
}

/* LESSONS GRIMOIRE (G1–G7 & O.1–O.17) */
let activeLessonDomain = "all";
let activeLessonId = null;
let lessonQuizAnswers = {};

function getAllLessons() {
  if (typeof LESSONS_DATA !== "undefined" && LESSONS_DATA && Array.isArray(LESSONS_DATA.lessons)) {
    return LESSONS_DATA.lessons;
  }
  return [];
}

function getLessonById(lessonId) {
  if (!lessonId) return null;
  return getAllLessons().find((les) => les.id === lessonId || les.code === lessonId) || null;
}

function openLessonsScreen(lessonId = null, domainFilter = null) {
  if (typeof stopSpeech === "function") stopSpeech();
  if (typeof closeModal === "function") {
    closeModal("modal-compass");
    closeModal("modal-quests");
  }
  if (typeof World25D !== "undefined" && typeof World25D.getSceneMode === "function" && World25D.getSceneMode() === "house" && typeof World25D.setSceneMode === "function") {
    World25D.setSceneMode("world");
  }
  if (domainFilter && ["all", "grammaire", "orthographe"].includes(domainFilter)) {
    activeLessonDomain = domainFilter;
  }
  if (!lessonId) activeLessonId = null;
  showScreen("screen-lessons");
  if (lessonId) {
    openLessonDetail(lessonId);
  } else {
    const listPane = document.getElementById("lessons-list-pane");
    const detailPane = document.getElementById("lesson-detail-pane");
    if (listPane) listPane.classList.remove("hidden");
    if (detailPane) detailPane.classList.add("hidden");
    updateBackButtonLabel();
    syncMobileNavState();
    renderLessonsScreen();
  }
}

function renderLessonsScreen() {
  updateTopbar();
  const lessons = getAllLessons();
  const completed = state.completedLessons || {};
  const opened = state.openedLessons || {};
  const doneCount = lessons.filter((les) => Boolean(completed[les.id])).length;
  const totalCount = lessons.length;
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  const progText = document.getElementById("lessons-progress-text");
  if (progText) progText.textContent = `${doneCount} / ${totalCount} leçon(s) validée(s) (${pct}%)`;
  const progFill = document.getElementById("lessons-progress-fill");
  if (progFill) progFill.style.width = `${pct}%`;

  const gramCount = lessons.filter((les) => les.domain === "grammaire").length;
  const orthoCount = lessons.filter((les) => les.domain === "orthographe").length;
  document.querySelectorAll("#lessons-tabs [data-domain]").forEach((btn) => {
    const dom = btn.dataset.domain;
    btn.classList.toggle("active", dom === activeLessonDomain);
    if (dom === "all") btn.textContent = `📚 Toutes (${totalCount})`;
    else if (dom === "grammaire") btn.textContent = `🔍 Grammaire G1–G7 (${gramCount})`;
    else if (dom === "orthographe") btn.textContent = `✍️ Orthographe O.1–O.17 (${orthoCount})`;
  });

  const filtered = lessons.filter((les) => activeLessonDomain === "all" || les.domain === activeLessonDomain);

  // Next lesson recommendation banner
  const nextBanner = document.getElementById("lessons-next-banner");
  if (nextBanner) {
    const nextLes = filtered.find((les) => !completed[les.id] && opened[les.id])
      || filtered.find((les) => !completed[les.id])
      || lessons.find((les) => !completed[les.id]);
    if (!nextLes) {
      nextBanner.classList.remove("hidden");
      nextBanner.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px; flex:1; min-width:220px;">
          <strong style="color:var(--good);">🏆 Bravo ! Toutes les leçons du Grimoire sont validées !</strong>
        </div>
      `;
    } else {
      const isRead = Boolean(opened[nextLes.id]);
      nextBanner.classList.remove("hidden");
      nextBanner.innerHTML = `
        <div style="min-width:0; flex:1;">
          <div style="font-size:0.74rem; font-weight:850; text-transform:uppercase; letter-spacing:0.04em; color:var(--primary-dark); margin-bottom:2px;">🎯 Prochaine leçon conseillée</div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:2px;">
            <strong style="font-size:0.98rem; color:var(--ink);">${escHtml(nextLes.code || nextLes.id)} — ${escHtml(nextLes.title)}</strong>
            <span class="state-pill ${isRead ? "is-progress" : "is-new"}">${isRead ? "👀 Lue • quiz à faire" : "🆕 Nouvelle"}</span>
          </div>
          <div class="subtle-note">${escHtml(isRead ? "Tu as déjà lu la fiche — passe le mini-quiz (2/3) pour gagner +10 🪙 et +15 XP !" : nextLes.summary || "")}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm js-lessons-next-go">▶ Ouvrir</button>
      `;
      const goBtn = nextBanner.querySelector(".js-lessons-next-go");
      if (goBtn) {
        goBtn.addEventListener("click", () => {
          sfx.tap();
          openLessonDetail(nextLes.id);
        });
      }
    }
  }

  const grid = document.getElementById("lessons-grid");
  if (!grid) return;
  grid.innerHTML = "";
  filtered.forEach((les) => {
    const comp = completed[les.id];
    const isDone = Boolean(comp);
    const isOpened = !isDone && Boolean(opened[les.id]);
    const isGram = les.domain === "grammaire";
    const card = document.createElement("div");
    card.className = `lesson-card ${isDone ? "done" : ""} domain-${les.domain || "orthographe"}`;
    let linkLabel = "";
    if (les.linkedListId) linkLabel = "📖 Dictée liée";
    else if (les.linkedDisc === "homophones") linkLabel = "🎯 Homophones";
    else if (les.linkedDisc === "conjugaison") linkLabel = "⚡ Conjugaison";
    else if (les.linkedDisc === "grammaire") linkLabel = "🔍 Grammaire";
    const scoreTxt = isDone && typeof comp === "object" && comp.score !== undefined
      ? `${comp.score}/${comp.total || 3}`
      : "3/3";
    const pillHtml = isDone
      ? `<span class="state-pill is-done">✅ Validée (${scoreTxt})</span>`
      : isOpened
        ? `<span class="state-pill is-progress">👀 Lue • quiz à faire</span>`
        : `<span class="state-pill is-new">🆕 Nouvelle</span>`;
    card.innerHTML = `
      <div class="chips-row" style="justify-content:space-between;">
        <span class="lesson-code-pill">${escHtml(les.code || les.id)}</span>
        ${pillHtml}
      </div>
      <h3>${escHtml(les.title)}</h3>
      <p class="subtle-note" style="margin:0;">${escHtml(les.summary || "")}</p>
      <div class="chips-row" style="justify-content:space-between; margin-top:auto;">
        <span class="lesson-domain-pill">${isGram ? "🔍 Grammaire" : "✍️ Orthographe"}</span>
        <span class="subtle-note">${linkLabel ? escHtml(linkLabel) + " • " : ""}🎯 3 Q</span>
      </div>
    `;
    card.addEventListener("click", () => {
      sfx.tap();
      openLessonDetail(les.id);
    });
    grid.appendChild(card);
  });
}

function finalizeLessonQuiz(les, quizItems) {
  const score = quizItems.filter((_, idx) => Boolean(lessonQuizAnswers[idx] && lessonQuizAnswers[idx].ok)).length;
  const total = quizItems.length;
  const passed = score >= Math.min(2, total);
  const resultBox = document.getElementById("ld-quiz-result");
  if (!resultBox) return;
  resultBox.classList.remove("hidden");

  const allLessons = getAllLessons();
  const curIdx = allLessons.findIndex((x) => x.id === les.id);
  const nextLes = (curIdx >= 0 && curIdx + 1 < allLessons.length)
    ? allLessons[curIdx + 1]
    : allLessons.find((x) => x.id !== les.id && !state.completedLessons?.[x.id]);
  const nextBtnHtml = nextLes
    ? `<button type="button" class="btn btn-primary btn-sm js-ld-next-lesson">Leçon suivante →</button>`
    : "";

  if (passed) {
    state.completedLessons = state.completedLessons || {};
    const prevRec = state.completedLessons[les.id];
    const firstTime = !prevRec;
    const prevBest = (prevRec && typeof prevRec === "object" && prevRec.score) ? prevRec.score : 0;
    state.completedLessons[les.id] = { date: todayIso(), score: Math.max(prevBest, score), total };
    if (firstTime) {
      awardCoinsGems(10, 0);
      addXp(15);
      addQuestProgress(1);
      checkBadges();
      updateTopbar();
      saveState();
      if (typeof renderWorldHudMeta === "function") renderWorldHudMeta();
      syncQuestsDot();
      sfx.win();
      launchConfetti();
      if (typeof World25D !== "undefined" && typeof World25D.refreshWorldState === "function") {
        World25D.refreshWorldState();
      }
      resultBox.className = "feedback-box good";
      resultBox.innerHTML = `
        <strong>🎉 Bravo ! Leçon ${escHtml(les.code || les.id)} validée (${score} / ${total}) ! +10 🪙 et +15 XP !</strong>
        <div class="chips-row" style="margin-top:8px;">
          ${score < total ? '<button type="button" class="btn btn-soft btn-sm js-ld-quiz-retry">🔁 Viser 3 / 3</button>' : ""}
          ${nextBtnHtml}
        </div>
      `;
    } else {
      saveState();
      if (typeof renderWorldHudMeta === "function") renderWorldHudMeta();
      syncQuestsDot();
      sfx.ok();
      resultBox.className = "feedback-box good";
      resultBox.innerHTML = `
        <strong>🌟 Super révision ! Score : ${score} / ${total} (leçon déjà validée).</strong>
        <div class="chips-row" style="margin-top:8px;">
          <button type="button" class="btn btn-soft btn-sm js-ld-quiz-retry">🔁 Refaire le quiz</button>
          ${nextBtnHtml}
        </div>
      `;
    }
  } else {
    sfx.ko();
    resultBox.className = "feedback-box warn";
    resultBox.innerHTML = `
      <strong>🤔 Tu as obtenu ${score} / ${total}. Relis la fiche et l'astuce ci-dessus puis réessaie !</strong>
      <div class="chips-row" style="margin-top:8px;">
        <button type="button" class="btn btn-warn btn-sm js-ld-quiz-retry">🔁 Recommencer le mini-quiz</button>
      </div>
    `;
  }

  const retryBtn = resultBox.querySelector(".js-ld-quiz-retry");
  if (retryBtn) {
    retryBtn.addEventListener("click", () => {
      sfx.tap();
      renderLessonQuiz(les);
    });
  }
  const nextBtn = resultBox.querySelector(".js-ld-next-lesson");
  if (nextBtn && nextLes) {
    nextBtn.addEventListener("click", () => {
      sfx.tap();
      openLessonDetail(nextLes.id);
    });
  }
}

function renderLessonQuiz(les) {
  lessonQuizAnswers = {};
  const quizWrap = document.getElementById("ld-quiz-wrap");
  const resultBox = document.getElementById("ld-quiz-result");
  if (!quizWrap || !resultBox) return;
  resultBox.classList.add("hidden");
  resultBox.innerHTML = "";
  quizWrap.innerHTML = "";

  const quizItems = Array.isArray(les.quiz) ? les.quiz : [];
  quizItems.forEach((qItem, qIdx) => {
    const card = document.createElement("div");
    card.className = "lesson-quiz-card";
    const promptEl = document.createElement("div");
    promptEl.style.fontWeight = "850";
    promptEl.innerHTML = `<strong>Question ${qIdx + 1} / ${quizItems.length} :</strong> ${escHtml(qItem.q || "")}`;
    card.appendChild(promptEl);

    const optsRow = document.createElement("div");
    optsRow.className = "lesson-quiz-opts";
    const explainEl = document.createElement("div");
    explainEl.className = "lesson-quiz-explain hidden";

    (qItem.options || []).forEach((opt) => {
      const optBtn = document.createElement("button");
      optBtn.type = "button";
      optBtn.className = "lesson-quiz-opt";
      optBtn.textContent = opt;
      optBtn.addEventListener("click", () => {
        if (lessonQuizAnswers[qIdx] !== undefined) return;
        const isOk = opt === qItem.answer;
        lessonQuizAnswers[qIdx] = { chosen: opt, ok: isOk };
        optsRow.querySelectorAll(".lesson-quiz-opt").forEach((b) => {
          b.disabled = true;
          if (b.textContent === qItem.answer) b.classList.add("ok");
        });
        if (!isOk) optBtn.classList.add("ko");
        explainEl.classList.remove("hidden");
        explainEl.innerHTML = `${isOk ? "✅" : "❌"} ${escHtml(qItem.explain || "")}`;
        if (isOk) sfx.ok();
        else sfx.ko();
        if (Object.keys(lessonQuizAnswers).length === quizItems.length) {
          finalizeLessonQuiz(les, quizItems);
        }
      });
      optsRow.appendChild(optBtn);
    });

    card.appendChild(optsRow);
    card.appendChild(explainEl);
    quizWrap.appendChild(card);
  });
}

function openLessonDetail(lessonId) {
  const les = getLessonById(lessonId);
  if (!les) {
    openLessonsScreen(null);
    return;
  }
  if (typeof stopSpeech === "function") stopSpeech();
  activeLessonId = les.id;
  state.openedLessons = state.openedLessons || {};
  state.openedLessons[les.id] = true;
  saveState();

  const listPane = document.getElementById("lessons-list-pane");
  const detailPane = document.getElementById("lesson-detail-pane");
  if (listPane) listPane.classList.add("hidden");
  if (detailPane) detailPane.classList.remove("hidden");
  updateBackButtonLabel();
  syncMobileNavState();
  const screenEl = document.getElementById("screen-lessons");
  if (screenEl) screenEl.scrollTop = 0;

  const isGram = les.domain === "grammaire";
  const isDone = Boolean(state.completedLessons?.[les.id]);
  document.getElementById("ld-code").textContent = les.code || les.id;
  const domEl = document.getElementById("ld-domain");
  domEl.textContent = isGram ? "🔍 Grammaire" : "✍️ Orthographe";
  domEl.className = "lesson-domain-pill";
  document.getElementById("ld-title").textContent = les.title || "";
  document.getElementById("ld-summary").textContent = (les.summary || "") + (isDone ? "  ✅ Leçon déjà validée" : "");

  const ptsEl = document.getElementById("ld-points");
  ptsEl.innerHTML = "";
  (les.points || []).forEach((pt) => {
    const li = document.createElement("li");
    li.textContent = pt;
    ptsEl.appendChild(li);
  });

  const exEl = document.getElementById("ld-examples");
  exEl.innerHTML = "";
  (les.examples || []).forEach((ex) => {
    const li = document.createElement("li");
    li.textContent = ex;
    exEl.appendChild(li);
  });

  document.getElementById("ld-tip").innerHTML = `💡 <strong>Astuce à retenir :</strong> ${escHtml(les.tip || "")}`;
  const calloutEl = document.getElementById("ld-callout");
  if (calloutEl) {
    if (les.callout && (les.callout.title || les.callout.text)) {
      calloutEl.classList.remove("hidden");
      calloutEl.innerHTML = `<strong>${escHtml(les.callout.title || "⭐ Astuce")}</strong><div>${escHtml(les.callout.text || "")}</div>`;
    } else {
      calloutEl.classList.add("hidden");
      calloutEl.innerHTML = "";
    }
  }

  const linkBtn = document.getElementById("ld-link-btn");
  if (linkBtn) {
    const linkedList = les.linkedListId ? getListById(les.linkedListId) : null;
    if (linkedList) {
      linkBtn.textContent = `📖 Ouvrir la dictée : ${linkedList.title}`;
      linkBtn.dataset.action = "list";
      linkBtn.dataset.target = linkedList.id;
      linkBtn.classList.remove("hidden");
    } else if (["homophones", "conjugaison", "grammaire"].includes(les.linkedDisc)) {
      const discLabels = {
        homophones: "🎯 Dojo des Homophones",
        conjugaison: "⚡ Tour de Conjugaison",
        grammaire: "🔍 Château de Grammaire"
      };
      linkBtn.textContent = `🥋 S'entraîner : ${discLabels[les.linkedDisc]}`;
      linkBtn.dataset.action = "disc";
      linkBtn.dataset.target = les.linkedDisc;
      linkBtn.classList.remove("hidden");
    } else {
      linkBtn.dataset.action = "";
      linkBtn.dataset.target = "";
      linkBtn.classList.add("hidden");
    }
  }

  renderLessonQuiz(les);
}

/* DICTÉES ISLAND HOME */
function getListArtworkHtml(l, showBadge = true) {
  if (!l) return "";
  const artSrc = (typeof ARTWORKS_DATA !== "undefined" && ARTWORKS_DATA && ARTWORKS_DATA[l.id]) ? ARTWORKS_DATA[l.id] : null;
  const badgeText = l.custom ? "Perso" : `${l.code ? l.code + " • " : ""}Liste ${l.num}`;
  const badgeHtml = showBadge ? `<span class="list-artwork-badge">${escHtml(badgeText)}</span>` : "";
  const innerHtml = artSrc
    ? `<img class="list-artwork-img" src="${artSrc}" alt="${escHtml(l.title || "")}" loading="lazy">`
    : (THEME_SVGS[l.theme] || THEME_SVGS.custom);
  return `<div class="list-artwork-wrap">${innerHtml}${badgeHtml}</div>`;
}

function getListProgressMetaSafe(l, tierOverride = null) {
  const words = Array.isArray(l?.words) ? l.words : [];
  const activeTier = Number(tierOverride !== null ? tierOverride : (state.tierFilter || 3));
  const tierMax = [1, 2, 3].includes(activeTier) ? activeTier : 3;
  const tierWords = words.filter((w) => (w.tier || 1) <= tierMax);
  const effectiveWords = tierWords.length ? tierWords : words;
  const listMistakeCount = words.filter((w) => Boolean(state.reviewQueue?.[w.id])).length;
  const tierMistakeCount = effectiveWords.filter((w) => Boolean(state.reviewQueue?.[w.id])).length;

  if (typeof computeListRealProgress === "function") {
    const res = Object.assign({}, computeListRealProgress(l, state, tierOverride) || {});
    if (res.listMistakeCount === undefined) res.listMistakeCount = listMistakeCount;
    if (res.tierMistakeCount === undefined) res.tierMistakeCount = tierMistakeCount;
    if (res.listMistakeCount > 0) {
      res.listComplete = false;
      res.realPct = Math.min(99, Math.max(1, Number(res.realPct || 0) || 1));
      res.isStarted = true;
      res.nextStep = {
        mode: "review",
        label: `🩹 ${res.listMistakeCount} erreur${res.listMistakeCount > 1 ? "s" : ""} à refaire`
      };
    }
    return res;
  }

  const tp = ensureDicteeTierProgress(l.id, tierMax, false);
  const writtenSet = new Set();
  Object.values(tp.packs || {}).forEach((pk) => {
    if (pk && Array.isArray(pk.learnedWordIds)) pk.learnedWordIds.forEach((wid) => writtenSet.add(wid));
  });
  const masteredCount = words.filter((w) => state.mastered?.[w.id]).length;
  const tierMasteredCount = effectiveWords.filter((w) => state.mastered?.[w.id]).length;
  const writtenCount = Math.max(writtenSet.size, tierMasteredCount);
  const total = words.length;
  const tierTotal = effectiveWords.length || total;
  const steps = state.listSteps?.[l.id] || {};
  const rawComplete = (total > 0 && masteredCount >= total) || (tierMax === 3 && Boolean(tp.finaleDone));
  const listComplete = rawComplete && listMistakeCount === 0;
  const rawPct = tierTotal > 0 ? Math.round((writtenCount / tierTotal) * 100) : 0;
  const hasRealPack = Object.values(tp.packs || {}).some((pk) => (
    pk && (pk.learnDone || pk.quizDone || pk.scrambleDone || (Array.isArray(pk.learnedWordIds) && pk.learnedWordIds.length > 0))
  ));
  const hasAny = writtenCount > 0 || masteredCount > 0 || Boolean(tp.finaleDone) || hasRealPack || listMistakeCount > 0;
  const realPct = listComplete ? 100 : hasAny ? Math.max(1, Math.min(99, rawPct)) : 0;
  const isStarted = !listComplete && realPct > 0;
  const fbMeta = typeof getListNextStepMeta === "function" ? getListNextStepMeta(l, state, tierMax) : null;
  const nextStep = listMistakeCount > 0
    ? { mode: "review", label: `🩹 ${listMistakeCount} erreur${listMistakeCount > 1 ? "s" : ""} à refaire` }
    : (fbMeta?.nextStep || { label: listComplete ? "Terminée 🎉" : "Découvrir les mots" });
  return {
    total,
    tierTotal,
    masteredCount,
    writtenCount,
    seenCount: words.filter((w) => state.seen?.[w.id]).length,
    listMistakeCount,
    tierMistakeCount,
    realPct,
    steps,
    listComplete,
    isStarted,
    nextStep
  };
}

function renderDicteesHome() {
  updateTopbar();
  const lists = allLists();
  let totalWords = 0;
  let totalMastered = 0;
  lists.forEach((l) => {
    totalWords += l.words.length;
    l.words.forEach((w) => { if (state.mastered[w.id]) totalMastered++; });
  });
  const pct = totalWords ? Math.round((totalMastered / totalWords) * 100) : 0;
  document.getElementById("global-progress-text").textContent = `${totalMastered} / ${totalWords} mots maîtrisés (${pct}%)`;
  document.getElementById("global-progress-fill").style.width = `${pct}%`;
  document.getElementById("explorer-rank").textContent = getExplorerRank();

  const reviewIds = Object.keys(state.reviewQueue).filter((id) => findWordById(id));
  const revBanner = document.getElementById("home-review-banner");
  if (reviewIds.length > 0) {
    revBanner.classList.remove("hidden");
    document.getElementById("home-review-count").textContent = reviewIds.length;
  } else {
    revBanner.classList.add("hidden");
  }

  const grid = document.getElementById("lists-grid");
  grid.innerHTML = "";
  const cardsData = lists.map((l) => {
    const meta = getListProgressMetaSafe(l);
    const realPct = typeof meta.realPct === "number"
      ? meta.realPct
      : (meta.total ? Math.round((meta.masteredCount / meta.total) * 100) : 0);
    const bucket = meta.listComplete ? 2 : meta.isStarted ? 0 : 1;
    return { l, meta, realPct, bucket };
  });
  cardsData.sort((a, b) => {
    if (a.bucket !== b.bucket) return a.bucket - b.bucket;
    if (a.bucket === 0 && b.realPct !== a.realPct) return b.realPct - a.realPct;
    return (Number(a.l.num || 999) - Number(b.l.num || 999));
  });

  cardsData.forEach(({ l, meta, realPct }) => {
    const errCount = Number(meta.listMistakeCount || 0) || 0;
    const effectiveDone = Boolean(meta.listComplete) && errCount === 0;
    const displayPct = errCount > 0 ? Math.min(99, realPct) : realPct;
    const progCount = meta.writtenCount !== undefined
      ? Math.min(meta.tierTotal || meta.total, meta.writtenCount)
      : meta.masteredCount;
    const progTotal = meta.tierTotal || meta.total;
    const statusPill = errCount > 0
      ? `<span class="state-pill is-progress">🩹 ${errCount} erreur${errCount > 1 ? "s" : ""} à refaire</span>`
      : effectiveDone
        ? `<span class="state-pill is-done">✅ Terminée</span>`
        : meta.isStarted
          ? `<span class="state-pill is-progress">🔥 En cours</span>`
          : `<span class="state-pill is-new">🆕 Pas commencée</span>`;
    const nextLine = errCount > 0
      ? `<strong>Prochaine étape :</strong> ${escHtml(meta.nextStep?.label || `🩹 ${errCount} erreur${errCount > 1 ? "s" : ""} à refaire`)}`
      : effectiveDone
        ? `🎉 Liste maîtrisée à 100 % !`
        : `<strong>Prochaine étape :</strong> ${escHtml(meta.nextStep?.label || "Découvrir les mots")}`;
    const ctaLabel = effectiveDone ? "Revoir" : (meta.isStarted || errCount > 0) ? "▶ Continuer" : "Commencer";
    const ctaCls = (meta.isStarted || errCount > 0) && !effectiveDone ? "btn-primary" : "btn-soft";

    const hasArt = Boolean(typeof ARTWORKS_DATA !== "undefined" && ARTWORKS_DATA && ARTWORKS_DATA[l.id]);
    const countryPrefix = hasArt ? "" : `${escHtml(l.emoji || "🌍")} `;
    const card = document.createElement("div");
    card.className = `list-card theme-${l.theme || "custom"} ${effectiveDone ? "is-done" : (meta.isStarted || errCount > 0) ? "is-in-progress" : ""}`.trim();
    card.innerHTML = `
      ${getListArtworkHtml(l, true)}
      <div class="list-card-head" style="justify-content:space-between; align-items:flex-start;">
        <div style="min-width:0; flex:1;">
          <h3>${escHtml(l.title)}</h3>
          <div class="list-country">${countryPrefix}${escHtml(l.country || "Ma liste")} • ${meta.total} mots</div>
        </div>
        ${statusPill}
      </div>
      <div class="progress-wrap">
        <div class="progress-meta"><span>Progression</span><span>${progCount} / ${progTotal} mots (${displayPct}%)</span></div>
        <div class="progress-bar"><div class="progress-fill" style="width:${displayPct}%"></div></div>
      </div>
      <div class="list-card-foot" style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:auto;">
        <div class="subtle-note" style="color:var(--ink); flex:1; min-width:0;">${nextLine}</div>
        <button type="button" class="btn ${ctaCls} btn-sm list-card-cta">${ctaLabel}</button>
      </div>
    `;
    card.addEventListener("click", () => {
      sfx.tap();
      isGlobalReviewMode = false;
      activeListId = l.id;
      activeCat = "all";
      renderListHub(l.id);
      showScreen("screen-list");
    });
    grid.appendChild(card);
  });
}

/* LIST HUB */
const expandedDonePacks = new Set();

function openDicteeList(listId) {
  const l = getListById(listId);
  if (!l) {
    enterLandmark("dictees");
    return;
  }
  if (typeof closeModal === "function") {
    closeModal("modal-compass");
    closeModal("modal-quests");
  }
  isGlobalReviewMode = false;
  activeListId = l.id;
  activeCat = "all";
  renderListHub(l.id);
  showScreen("screen-list");
}

function getFilteredWords(listId, catOverride = null) {
  const l = getListById(listId);
  if (!l) return [];
  const cat = catOverride || activeCat;
  const maxTier = Number(state.tierFilter || 3);
  return l.words.filter((w) => {
    if ((w.tier || 1) > maxTier) return false;
    if (cat === "review") return Boolean(state.reviewQueue[w.id]);
    if (cat !== "all" && w.cat !== cat) return false;
    return true;
  });
}

function getDicteeTierKey(listId, tierOverride = null) {
  const t = Number(tierOverride !== null ? tierOverride : (state.tierFilter || 3));
  return `${listId}::${[1, 2, 3].includes(t) ? t : 3}`;
}

function getListWordsForTier(listObj, tierOverride = null) {
  if (!listObj || !Array.isArray(listObj.words)) return [];
  const maxTier = Number(tierOverride !== null ? tierOverride : (state.tierFilter || 3));
  return listObj.words.filter((w) => (w.tier || 1) <= maxTier);
}

function splitWordsIntoPacks(words) {
  const arr = Array.isArray(words) ? words : [];
  const total = arr.length;
  if (!total) return [];
  if (total <= 8) return [arr.slice()];
  const packCount = Math.ceil(total / 8);
  const baseSize = Math.floor(total / packCount);
  const remainder = total % packCount;
  const packs = [];
  let cursor = 0;
  for (let i = 0; i < packCount; i++) {
    const size = baseSize + (i < remainder ? 1 : 0);
    packs.push(arr.slice(cursor, cursor + size));
    cursor += size;
  }
  return packs;
}

function hasAnyRecordedPackInList(listId) {
  if (!listId || !state.dicteePackProgress) return false;
  return Object.keys(state.dicteePackProgress).some((k) => {
    if (!k.startsWith(`${listId}::`)) return false;
    const entry = state.dicteePackProgress[k];
    if (!entry) return false;
    if (entry.finaleDone) return true;
    const packs = entry.packs || {};
    return Object.values(packs).some((p) => p && (p.learnDone || p.quizDone || p.scrambleDone));
  });
}

function ensureDicteeTierProgress(listId, tierOverride = null, createIfMissing = true) {
  const key = getDicteeTierKey(listId, tierOverride);
  state.dicteePackProgress = state.dicteePackProgress || {};
  let entry = state.dicteePackProgress[key];
  if (!entry || typeof entry !== "object") {
    const fresh = {
      packSize: 8,
      packs: {},
      finaleDone: false,
      finaleBest: 0,
      legacyFinaleUnlocked: false,
      manualFinaleUnlocked: false
    };
    if (!createIfMissing) return fresh;
    state.dicteePackProgress[key] = fresh;
    entry = fresh;
  }
  entry.packSize = Math.max(1, Number(entry.packSize || 8) || 8);
  entry.packs = (entry.packs && typeof entry.packs === "object") ? entry.packs : {};
  entry.finaleDone = Boolean(entry.finaleDone);
  entry.finaleBest = Math.max(0, Number(entry.finaleBest || 0) || 0);
  entry.legacyFinaleUnlocked = Boolean(entry.legacyFinaleUnlocked);
  entry.manualFinaleUnlocked = Boolean(entry.manualFinaleUnlocked);
  return entry;
}

function ensureDicteePackEntry(tierProg, packIndex) {
  const k = String(packIndex);
  if (!tierProg.packs[k] || typeof tierProg.packs[k] !== "object") {
    tierProg.packs[k] = {
      learnDone: false,
      quizDone: false,
      scrambleDone: false,
      quizBest: 0,
      scrambleBest: 0,
      learnedWordIds: [],
      manualUnlocked: false
    };
  }
  const p = tierProg.packs[k];
  p.learnDone = Boolean(p.learnDone);
  p.quizDone = Boolean(p.quizDone);
  p.scrambleDone = Boolean(p.scrambleDone);
  p.quizBest = Math.max(0, Number(p.quizBest || 0) || 0);
  p.scrambleBest = Math.max(0, Number(p.scrambleBest || 0) || 0);
  p.learnedWordIds = Array.isArray(p.learnedWordIds) ? p.learnedWordIds : [];
  p.manualUnlocked = Boolean(p.manualUnlocked);
  return p;
}

function recordWordMistake(wordId) {
  if (!wordId) return;
  state.wordMistakes = state.wordMistakes || {};
  state.wordMistakes[wordId] = (Number(state.wordMistakes[wordId] || 0) || 0) + 1;
  state.reviewQueue = state.reviewQueue || {};
  state.reviewQueue[wordId] = true;
  saveState();
}

function clearWordMistake(wordId) {
  if (!wordId) return;
  if (state.reviewQueue) delete state.reviewQueue[wordId];
  if (state.wordMistakes) delete state.wordMistakes[wordId];
  state.mastered = state.mastered || {};
  state.mastered[wordId] = true;
  saveState();
}

function isWordPrioritized(wObj) {
  if (!wObj || !wObj.id) return false;
  return Boolean(state.reviewQueue?.[wObj.id] || (Number(state.wordMistakes?.[wObj.id] || 0) || 0) > 0);
}

function sortWordsWithMistakePriority(words) {
  const arr = Array.isArray(words) ? words.slice() : [];
  const priority = [];
  const normal = [];
  arr.forEach((w) => {
    if (isWordPrioritized(w)) priority.push(w);
    else normal.push(w);
  });
  priority.sort((a, b) => {
    const ma = Number(state.wordMistakes?.[a.id] || 0) || (state.reviewQueue?.[a.id] ? 1 : 0);
    const mb = Number(state.wordMistakes?.[b.id] || 0) || (state.reviewQueue?.[b.id] ? 1 : 0);
    return mb - ma;
  });
  return priority.concat(normal);
}

function getListMistakeWords(listId) {
  const l = getListById(listId);
  if (!l || !Array.isArray(l.words)) return [];
  const mistakes = l.words.filter((w) => Boolean(state.reviewQueue?.[w.id]));
  mistakes.sort((a, b) => {
    const ma = Number(state.wordMistakes?.[a.id] || 0) || 1;
    const mb = Number(state.wordMistakes?.[b.id] || 0) || 1;
    return mb - ma;
  });
  return mistakes;
}

function syncListStepsFromPacks(listId) {
  if (!listId) return;
  const l = getListById(listId);
  if (!l) return;
  state.listSteps = state.listSteps || {};
  const prev = state.listSteps[listId] || {};
  const next = {
    learn: Boolean(prev.learn),
    quiz: Boolean(prev.quiz),
    scramble: Boolean(prev.scramble),
    dictation: Boolean(prev.dictation)
  };
  state.listStepBest = state.listStepBest || {};
  state.listStepBest[listId] = state.listStepBest[listId] || {};

  [1, 2, 3].forEach((tierNum) => {
    const tKey = getDicteeTierKey(listId, tierNum);
    const tp = state.dicteePackProgress?.[tKey];
    if (!tp) return;
    const tWords = getListWordsForTier(l, tierNum);
    const tPacks = splitWordsIntoPacks(tWords);
    if (tPacks.length > 0) {
      const pm = tp.packs || {};
      if (tPacks.every((_, idx) => Boolean(pm[String(idx)]?.learnDone))) next.learn = true;
      if (tPacks.every((_, idx) => Boolean(pm[String(idx)]?.quizDone))) next.quiz = true;
      if (tPacks.every((_, idx) => Boolean(pm[String(idx)]?.scrambleDone))) next.scramble = true;
      const bestQuiz = tPacks.reduce((acc, _, idx) => Math.max(acc, Number(pm[String(idx)]?.quizBest || 0)), 0);
      const bestScramble = tPacks.reduce((acc, _, idx) => Math.max(acc, Number(pm[String(idx)]?.scrambleBest || 0)), 0);
      if (bestQuiz > 0) state.listStepBest[listId].quiz = Math.max(state.listStepBest[listId].quiz || 0, bestQuiz);
      if (bestScramble > 0) state.listStepBest[listId].scramble = Math.max(state.listStepBest[listId].scramble || 0, bestScramble);
    }
    if (tp.finaleDone) next.dictation = true;
    if (tp.finaleBest > 0) {
      state.listStepBest[listId].dictation = Math.max(state.listStepBest[listId].dictation || 0, tp.finaleBest);
    }
  });

  state.listSteps[listId] = next;
  saveState();
}

let trailLockToastTimer = null;
function showDicteeTrailLockFeedback(btnEl, msg) {
  sfx.ko();
  if (btnEl) {
    btnEl.classList.remove("is-shake");
    void btnEl.offsetWidth;
    btnEl.classList.add("is-shake");
  }
  if (trailLockToastTimer) {
    clearTimeout(trailLockToastTimer);
    trailLockToastTimer = null;
  }
  const toast = document.getElementById("exercise-ok-toast");
  if (toast && msg) {
    toast.textContent = msg;
    toast.classList.add("is-streak-toast");
    toast.classList.remove("hidden");
    trailLockToastTimer = setTimeout(() => {
      trailLockToastTimer = null;
      if (!exerciseAutoAdvanceFn && !streakToastPending) {
        toast.classList.remove("is-streak-toast");
        toast.classList.add("hidden");
        toast.textContent = "";
      }
    }, 2800);
  }
}

function getValidGrandDicteeSave(listId, tierOverride = null) {
  const l = getListById(listId);
  if (!l) return null;
  const tierKey = getDicteeTierKey(listId, tierOverride);
  const sv = state.grandDicteeSave?.[tierKey];
  if (!sv || !Array.isArray(sv.wordIds) || !sv.wordIds.length) return null;
  const tierWords = getListWordsForTier(l, tierOverride);
  const byId = new Map(tierWords.map((w) => [w.id, w]));
  const restoredWords = sv.wordIds.map((wid) => byId.get(wid) || findWordById(wid)).filter(Boolean);
  if (!restoredWords.length) return null;
  const idx = Math.max(0, Math.floor(Number(sv.index || 0)) || 0);
  const rawQueueIds = Array.isArray(sv.catchUp?.queueIds) ? sv.catchUp.queueIds : [];
  const catchUpWords = rawQueueIds.map((wid) => byId.get(wid) || findWordById(wid)).filter(Boolean);
  if (catchUpWords.length > 0) {
    return { save: sv, words: restoredWords, index: idx, tierKey, catchUpWords };
  }
  if (idx >= restoredWords.length) return null;
  return { save: sv, words: restoredWords, index: idx, tierKey, catchUpWords: null };
}

function renderListHub(listId) {
  const l = getListById(listId);
  if (!l) return;
  activeListId = l.id;
  isGlobalReviewMode = false;

  const artBanner = document.getElementById("hub-artwork-banner");
  if (artBanner) {
    const artSrc = (typeof ARTWORKS_DATA !== "undefined" && ARTWORKS_DATA && ARTWORKS_DATA[l.id]) ? ARTWORKS_DATA[l.id] : null;
    artBanner.innerHTML = artSrc
      ? `<img class="list-artwork-img" src="${artSrc}" alt="${escHtml(l.title || "")}">`
      : (THEME_SVGS[l.theme] || THEME_SVGS.custom);
  }

  const codePrefix = l.code ? `${l.code} • ` : "";
  document.getElementById("hub-num").textContent = l.custom ? "Liste personnalisée" : `${codePrefix}Liste ${l.num} • ${l.country}`;
  document.getElementById("hub-title").textContent = l.title;
  document.getElementById("hub-sub").textContent = l.description || "";
  document.getElementById("btn-delete-custom").classList.toggle("hidden", !l.custom);

  const linkedLessonBtn = document.getElementById("btn-open-linked-lesson");
  if (linkedLessonBtn) {
    const linkedLesson = l.lessonId ? getLessonById(l.lessonId) : null;
    if (linkedLesson) {
      linkedLessonBtn.textContent = `📜 Leçon ${l.lessonId}`;
      linkedLessonBtn.dataset.lessonId = linkedLesson.id;
      linkedLessonBtn.classList.remove("hidden");
    } else {
      linkedLessonBtn.dataset.lessonId = "";
      linkedLessonBtn.classList.add("hidden");
    }
  }

  const activeTier = Number(state.tierFilter || 3);
  const realProg = getListProgressMetaSafe(l, activeTier);
  const listErrCount = Number(realProg.listMistakeCount || 0) || 0;
  const progCount = Math.min(realProg.tierTotal || realProg.total, realProg.writtenCount !== undefined ? realProg.writtenCount : realProg.masteredCount);
  const progTotal = realProg.tierTotal || realProg.total || l.words.length;
  let progPct = typeof realProg.realPct === "number" ? realProg.realPct : (progTotal ? Math.round((progCount / progTotal) * 100) : 0);
  if (listErrCount > 0) progPct = Math.min(99, Math.max(1, progPct));
  const errSuffix = listErrCount > 0 ? ` · 🩹 ${listErrCount} erreur${listErrCount > 1 ? "s" : ""} à refaire` : "";
  document.getElementById("hub-mastery-text").textContent = `${progPct}% · ${progCount}/${progTotal} mots${errSuffix}`;
  document.getElementById("hub-mastery-fill").style.width = `${progPct}%`;

  const tierWords1 = l.words.filter((w) => (w.tier || 1) <= 1);
  const tierWords2 = l.words.filter((w) => (w.tier || 1) <= 2);
  const tierWords3 = l.words;
  const tierMaster1 = tierWords1.filter((w) => state.mastered[w.id]).length;
  const tierMaster2 = tierWords2.filter((w) => state.mastered[w.id]).length;
  const tierMaster3 = tierWords3.filter((w) => state.mastered[w.id]).length;

  document.querySelectorAll("#tier-chips .chip-btn").forEach((b) => {
    const t = Number(b.dataset.tier);
    b.classList.toggle("active", t === activeTier);
    if (t === 1) b.textContent = `⭐ Niveau 1 (Gras) • ${tierMaster1}/${tierWords1.length}`;
    else if (t === 2) b.textContent = `⭐⭐ Niveaux 1+2 • ${tierMaster2}/${tierWords2.length}`;
    else if (t === 3) b.textContent = `⭐⭐⭐ Toute la liste • ${tierMaster3}/${tierWords3.length}`;
  });
  document.querySelectorAll("[data-slen]").forEach((b) => {
    b.classList.toggle("active", b.dataset.slen === String(state.sessionLen));
  });

  const revCount = l.words.filter((w) => state.reviewQueue[w.id] && (w.tier || 1) <= activeTier).length;
  const catChips = document.getElementById("cat-chips");
  const cats = [
    { k: "all", label: "Tous" }, { k: "nom", label: "Noms" },
    { k: "verbe", label: "Verbes" }, { k: "adjectif", label: "Adjectifs" }, { k: "invariable", label: "Invariables" }
  ];
  if (revCount > 0) cats.push({ k: "review", label: `🔁 À revoir (${revCount})`, warn: true });
  if (activeCat === "review" && revCount === 0) activeCat = "all";

  catChips.innerHTML = "";
  cats.forEach((c) => {
    const cnt = getFilteredWords(listId, c.k).length;
    if (c.k !== "all" && c.k !== "review" && cnt === 0) return;
    const btn = document.createElement("button");
    btn.className = `chip-btn ${c.warn ? "warn-chip" : ""} ${activeCat === c.k ? "active" : ""}`;
    btn.textContent = c.k === "review" ? c.label : `${c.label} (${cnt})`;
    btn.addEventListener("click", () => { sfx.tap(); activeCat = c.k; renderListHub(listId); });
    catChips.appendChild(btn);
  });

  const isFullTierTrack = activeCat === "all";
  const selected = getFilteredWords(listId);
  const selTotal = selected.length;
  document.getElementById("hub-selected-count").textContent = selTotal;

  const summaryEl = document.getElementById("hub-options-summary");
  if (summaryEl) {
    const tierShort = activeTier === 1 ? "Niveau 1 (Gras)" : activeTier === 2 ? "Niveaux 1+2" : "Toute la liste";
    const catPart = activeCat !== "all" ? ` · ${activeCat === "review" ? "À revoir" : (CAT_LABELS[activeCat] || activeCat)}` : "";
    summaryEl.textContent = `${tierShort}${catPart} · ${selTotal} mot${selTotal > 1 ? "s" : ""}`;
  }

  // 1) Urgent review banner for mistakes in current list
  const listMistakes = getListMistakeWords(listId);
  const reviewBanner = document.getElementById("hub-review-banner");
  if (reviewBanner) {
    if (listMistakes.length > 0) {
      reviewBanner.classList.remove("hidden");
      reviewBanner.innerHTML = `
        <div class="hub-review-left">
          <div class="hub-review-icon" aria-hidden="true">🩹</div>
          <div class="hub-review-text">
            <div class="hub-review-title-row">
              <strong>🩹 Mes mots ratés (${listMistakes.length})</strong>
              <span class="hub-review-count">${listMistakes.length} prioritaire${listMistakes.length > 1 ? "s" : ""}</span>
            </div>
            <div class="subtle-note">Réussis-les sans indice pour les valider définitivement !</div>
          </div>
        </div>
        <div class="paper-mode-actions hub-review-actions">
          <button type="button" class="js-hub-review-cta js-hub-review-start">🩹 Retravailler (clavier)</button>
          <button type="button" class="btn btn-paper-mode js-hub-review-paper">📓 Sur cahier · ×2</button>
        </div>
      `;
      const revBtn = reviewBanner.querySelector(".js-hub-review-start");
      if (revBtn) {
        revBtn.addEventListener("click", () => {
          sfx.tap();
          startReviewMistakesMode(listId);
        });
      }
      const revPaperBtn = reviewBanner.querySelector(".js-hub-review-paper");
      if (revPaperBtn) {
        revPaperBtn.addEventListener("click", () => {
          sfx.tap();
          startPaperDictation(listId, listMistakes, { isMistakeReview: true });
        });
      }
    } else {
      reviewBanner.classList.add("hidden");
      reviewBanner.innerHTML = "";
    }
  }

  // 2) Compute pack trail state
  const tierWords = getListWordsForTier(l, activeTier);
  const trailSourceWords = isFullTierTrack ? tierWords : selected;
  const packs = splitWordsIntoPacks(trailSourceWords);
  const tierProg = ensureDicteeTierProgress(listId, activeTier, false);
  const tierKey = getDicteeTierKey(listId, activeTier);
  const hasRecordedAnyPack = hasAnyRecordedPackInList(listId);
  const legacyListSteps = state.listSteps?.[listId] || {};

  const packStates = packs.map((packWords, pIdx) => {
    const pk = (isFullTierTrack && tierProg.packs?.[String(pIdx)]) ? tierProg.packs[String(pIdx)] : {};
    const learnDone = isFullTierTrack ? Boolean(pk.learnDone) : false;
    const quizDone = isFullTierTrack ? Boolean(pk.quizDone) : false;
    const scrambleDone = isFullTierTrack ? Boolean(pk.scrambleDone) : false;
    return {
      packWords,
      packIndex: pIdx,
      learnDone,
      quizDone,
      scrambleDone,
      quizBest: Number(pk.quizBest || 0) || 0,
      scrambleBest: Number(pk.scrambleBest || 0) || 0
    };
  });

  const savedFinale = isFullTierTrack ? getValidGrandDicteeSave(listId, activeTier) : null;
  const allPacksScrambleDone = isFullTierTrack && packStates.length > 0 && packStates.every((ps) => ps.scrambleDone);
  const legacyFinaleUnlocked = Boolean(tierProg.legacyFinaleUnlocked)
    || (!hasRecordedAnyPack && Boolean(legacyListSteps.scramble || legacyListSteps.dictation));
  const finaleDone = Boolean(tierProg.finaleDone)
    || ((activeTier === 1 || activeTier === 3) && !hasRecordedAnyPack && Boolean(legacyListSteps.dictation));
  const finaleUnlocked = isFullTierTrack && (
    allPacksScrambleDone
    || finaleDone
    || legacyFinaleUnlocked
    || Boolean(tierProg.manualFinaleUnlocked)
    || Boolean(savedFinale)
  );

  let frontier = null;
  if (isFullTierTrack) {
    for (let i = 0; i < packStates.length; i++) {
      const ps = packStates[i];
      if (!ps.learnDone) { frontier = { packIndex: i, step: "learn" }; break; }
      if (!ps.quizDone) { frontier = { packIndex: i, step: "quiz" }; break; }
      if (!ps.scrambleDone) { frontier = { packIndex: i, step: "scramble" }; break; }
    }
    if (!frontier && packStates.length > 0 && !finaleDone) {
      frontier = { packIndex: -1, step: "finale" };
    }
  }

  // 3) Render sinuous trail in #hub-dictee-trail (Option B: collapse done & locked packs)
  const trailWrap = document.getElementById("hub-dictee-trail");
  if (!trailWrap) return;
  trailWrap.innerHTML = "";

  if (!packStates.length) {
    trailWrap.innerHTML = `<div class="card subtle-note">Aucun mot disponible pour ce filtre pour le moment.</div>`;
    return;
  }

  const renderListHubPreserveScroll = (targetListId) => {
    const screenEl = document.getElementById("screen-list");
    const prevTop = screenEl ? screenEl.scrollTop : 0;
    renderListHub(targetListId);
    if (screenEl) {
      screenEl.scrollTop = prevTop;
      requestAnimationFrame(() => {
        screenEl.scrollTop = prevTop;
      });
    }
  };

  const toggleDonePackPreserveScroll = (targetListId, packExpandKey, shouldExpand) => {
    if (shouldExpand) expandedDonePacks.add(packExpandKey);
    else expandedDonePacks.delete(packExpandKey);
    renderListHubPreserveScroll(targetListId);
  };

  packStates.forEach((ps, i) => {
    const pk = (isFullTierTrack && tierProg.packs?.[String(i)]) ? tierProg.packs[String(i)] : {};
    const packUnlocked = !isFullTierTrack || i === 0 || packStates[i - 1].scrambleDone || Boolean(pk.manualUnlocked);
    const masteredInPack = ps.packWords.filter((w) => state.mastered?.[w.id]).length;
    const isPackDone = Boolean(
      isFullTierTrack && (
        (ps.learnDone && ps.quizDone && ps.scrambleDone)
        || (finaleDone && ps.packWords.length > 0 && masteredInPack === ps.packWords.length)
      )
    );
    const packExpandKey = `${listId}::${activeTier}::${i}`;
    const isExpandedDone = isPackDone && expandedDonePacks.has(packExpandKey);

    if (isPackDone && !isExpandedDone) {
      const section = document.createElement("section");
      section.className = `dt-pack-section dt-theme-${i % 4} is-collapsed-done`;
      const rowBtn = document.createElement("button");
      rowBtn.type = "button";
      rowBtn.className = "dt-pack-collapse-row js-dt-toggle-done";
      rowBtn.setAttribute("aria-expanded", "false");
      rowBtn.setAttribute("aria-label", `Déplier le Paquet ${i + 1} terminé (${ps.packWords.length} mots)`);
      rowBtn.innerHTML = `<span>✅ Paquet ${i + 1} · ${ps.packWords.length} mots · Terminé</span> <span class="dt-collapse-pill is-action">Déplier ▾</span>`;
      rowBtn.addEventListener("click", () => {
        sfx.tap();
        toggleDonePackPreserveScroll(listId, packExpandKey, true);
      });
      section.appendChild(rowBtn);
      trailWrap.appendChild(section);
      return;
    }

    if (!packUnlocked) {
      const section = document.createElement("section");
      section.className = `dt-pack-section dt-theme-${i % 4} is-collapsed-locked is-locked`;
      const lockRow = document.createElement("div");
      lockRow.className = "dt-pack-collapse-row";
      lockRow.innerHTML = `<span class="dt-pack-locked-label">🔒 Paquet ${i + 1} · ${ps.packWords.length} mots</span><button type="button" class="dt-unlock-pack-btn js-dt-unlock-pack" aria-label="Débloquer le Paquet ${i + 1} (${ps.packWords.length} mots)">🔓 Débloquer</button>`;
      const unlockBtn = lockRow.querySelector(".js-dt-unlock-pack");
      if (unlockBtn) {
        unlockBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          sfx.tap();
          ensureDicteePackEntry(ensureDicteeTierProgress(listId, activeTier, true), i).manualUnlocked = true;
          saveState();
          renderListHubPreserveScroll(listId);
        });
      }
      section.appendChild(lockRow);
      trailWrap.appendChild(section);
      return;
    }

    const step1Unlocked = packUnlocked;
    const step2Unlocked = packUnlocked;
    const step3Unlocked = packUnlocked;

    const doneStepsCount = (ps.learnDone ? 1 : 0) + (ps.quizDone ? 1 : 0) + (ps.scrambleDone ? 1 : 0);

    const section = document.createElement("section");
    section.className = `dt-pack-section dt-theme-${i % 4} ${isExpandedDone ? "is-expanded-done" : "is-active-pack"}`;

    const chipsHtml = ps.packWords.map((w) => {
      const isMistake = Boolean(state.reviewQueue?.[w.id]);
      const isMast = !isMistake && Boolean(state.mastered?.[w.id]);
      const chipCls = isMistake ? "is-mistake" : isMast ? "is-mastered" : "";
      const prefix = isMistake ? "🔁 " : isMast ? "✓ " : "";
      return `<span class="dt-word-chip ${chipCls}">${prefix}${escHtml((w.det || "") + w.word)}</span>`;
    }).join("");

    if (isExpandedDone) {
      const expandedToggle = document.createElement("button");
      expandedToggle.type = "button";
      expandedToggle.className = "dt-pack-collapse-row is-expanded js-dt-toggle-done js-dt-collapse-done";
      expandedToggle.setAttribute("aria-expanded", "true");
      expandedToggle.setAttribute("aria-label", `Replier le Paquet ${i + 1} terminé (${ps.packWords.length} mots)`);
      expandedToggle.innerHTML = `<span>✅ Paquet ${i + 1}/${packStates.length} · ${ps.packWords.length} mots · Terminé</span> <span class="dt-collapse-pill is-action">Replier ▴</span>`;
      expandedToggle.addEventListener("click", () => {
        sfx.tap();
        toggleDonePackPreserveScroll(listId, packExpandKey, false);
      });
      section.appendChild(expandedToggle);
    }

    const header = document.createElement("div");
    header.className = "dt-pack-header";
    header.innerHTML = `
      <div class="dt-pack-title-row">
        <div class="chips-row">
          <span class="dt-pack-badge">Paquet ${i + 1}/${packStates.length}</span>
          <strong>${ps.packWords.length} mots</strong>
        </div>
        <div class="chips-row">
          <span class="dt-pack-progress">${isFullTierTrack ? `${doneStepsCount}/3 étapes · ` : ""}${masteredInPack}/${ps.packWords.length} 🌟</span>
        </div>
      </div>
      <div class="dt-word-chips">${chipsHtml}</div>
    `;
    section.appendChild(header);

    const pathEl = document.createElement("div");
    pathEl.className = "dt-nodes-path";

    const offsets = (i % 2 === 0)
      ? ["dt-offset-left", "dt-offset-center", "dt-offset-right"]
      : ["dt-offset-right", "dt-offset-center", "dt-offset-left"];

    const nodesDef = [
      {
        key: "learn",
        icon: "👀",
        label: "1. Découvrir & Écrire",
        done: ps.learnDone,
        unlocked: step1Unlocked,
        isCurrent: Boolean(frontier && frontier.packIndex === i && frontier.step === "learn"),
        lockMsg: i > 0 ? `Termine d'abord le Paquet ${i} (Lettres en vrac) !` : "Étape verrouillée.",
        onClick: () => startLearn({ packIndex: i })
      },
      {
        key: "quiz",
        icon: "🎯",
        label: ps.quizBest > 0 ? `2. Quiz (${ps.quizBest}%)` : "2. Quiz des pièges",
        done: ps.quizDone,
        unlocked: step2Unlocked,
        isCurrent: Boolean(frontier && frontier.packIndex === i && frontier.step === "quiz"),
        lockMsg: `Termine d'abord l'étape 1 « Découvrir & Écrire » du Paquet ${i + 1} !`,
        onClick: () => startQuiz({ packIndex: i })
      },
      {
        key: "scramble",
        icon: "🧩",
        label: ps.scrambleBest > 0 ? `3. Lettres en vrac (${ps.scrambleBest}%)` : "3. Lettres en vrac",
        done: ps.scrambleDone,
        unlocked: step3Unlocked,
        isCurrent: Boolean(frontier && frontier.packIndex === i && frontier.step === "scramble"),
        lockMsg: `Réussis d'abord l'étape 2 « Quiz des pièges » (≥ 70 %) du Paquet ${i + 1} !`,
        onClick: () => startScramble({ packIndex: i })
      }
    ];

    nodesDef.forEach((node, nIdx) => {
      const wrap = document.createElement("div");
      wrap.className = `dt-node-wrap ${offsets[nIdx]}`;

      if (node.isCurrent) {
        const badge = document.createElement("span");
        badge.className = "dt-here-badge";
        badge.textContent = "ICI !";
        wrap.appendChild(badge);
      }

      const stateCls = node.done
        ? "is-done"
        : node.isCurrent
          ? "is-current"
          : node.unlocked
            ? "is-open"
            : "is-locked";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `dt-node-btn ${stateCls}`;
      btn.setAttribute("aria-label", `Paquet ${i + 1} — ${node.label}`);
      btn.textContent = !node.unlocked ? "🔒" : node.done ? "✅" : node.icon;
      btn.addEventListener("click", () => {
        if (!node.unlocked) {
          showDicteeTrailLockFeedback(btn, node.lockMsg);
          return;
        }
        sfx.tap();
        node.onClick();
      });
      wrap.appendChild(btn);

      const lbl = document.createElement("span");
      lbl.className = "dt-node-label";
      lbl.textContent = node.label;
      wrap.appendChild(lbl);

      pathEl.appendChild(wrap);
    });

    section.appendChild(pathEl);
    trailWrap.appendChild(section);
  });

  // 5) Finale Card: Grande Dictée du voyage
  if (isFullTierTrack && tierWords.length > 0) {
    const tierMistakeCount = tierWords.filter((w) => isWordPrioritized(w)).length;
    const finaleCleanDone = Boolean(finaleDone && tierMistakeCount === 0);
    const finaleCls = finaleCleanDone ? "is-done" : finaleUnlocked ? "is-ready" : "is-locked";
    const finaleCard = document.createElement("div");
    finaleCard.className = `dt-finale-card ${finaleCls}`;

    const bestTxt = tierProg.finaleBest > 0 ? ` · Record ${tierProg.finaleBest}%` : "";
    const prioPillHtml = tierMistakeCount > 0
      ? `<span class="priority-review-pill">🔁 À consolider (${tierMistakeCount})</span>`
      : "";
    const statusBadge = finaleDone && tierMistakeCount > 0
      ? `<span class="state-pill is-progress">🩹 ${tierMistakeCount} erreur${tierMistakeCount > 1 ? "s" : ""} à refaire${bestTxt}</span>`
      : finaleDone
        ? `<span class="state-pill is-done">✅ Validée${bestTxt}</span>`
        : finaleUnlocked
          ? `<span class="state-pill is-ready">🔓 Prête${bestTxt}</span>`
          : `<span class="state-pill is-new">🔒 Verrouillée</span>`;

    let actionHtml = "";
    if (!finaleUnlocked) {
      actionHtml = `
        <div class="dt-finale-unlock-note">Tu connais déjà les mots ? Débloque et lance directement la Grande Dictée !</div>
        <div class="dt-resume-row">
          <button type="button" class="btn btn-primary btn-sm js-dt-finale-unlock">🔓 Débloquer la Grande Dictée</button>
        </div>
      `;
    } else {
      const hasPaperSave = Boolean(savedFinale && savedFinale.save && savedFinale.save.paperMode);
      const hasKeyboardSave = Boolean(savedFinale && !hasPaperSave);
      const kbBtnLabel = finaleDone ? "🔁 Rejouer (⌨️ Clavier)" : "⌨️ Clavier";
      const kbResumeText = hasKeyboardSave && savedFinale.catchUpWords
        ? `🩹 Reprendre rattrapage (${savedFinale.catchUpWords.length} err.)`
        : hasKeyboardSave
          ? `⌨️ Clavier · Reprendre (${savedFinale.index}/${savedFinale.words.length})`
          : "";
      const keyboardColHtml = hasKeyboardSave
        ? `
          <div class="dt-resume-row">
            <button type="button" class="btn btn-primary btn-sm js-dt-finale-resume">${kbResumeText}</button>
            <button type="button" class="btn btn-soft btn-sm js-dt-finale-restart">Recommencer</button>
          </div>
        `
        : `<button type="button" class="btn btn-primary btn-sm js-dt-finale-start">${kbBtnLabel}</button>`;
      const paperColHtml = hasPaperSave
        ? `
          <div class="dt-resume-row">
            <button type="button" class="btn btn-paper-mode js-dt-finale-paper-resume">
              <span>📓 Sur mon cahier · Reprendre (${savedFinale.index}/${savedFinale.words.length})</span>
              <span class="paper-bonus-pill">🎁 BONUS ×2 + 💎</span>
            </button>
            <button type="button" class="btn btn-soft btn-sm js-dt-finale-paper-restart">Recommencer</button>
          </div>
        `
        : `
          <button type="button" class="btn btn-paper-mode js-dt-finale-paper">
            <span>📓 Sur mon cahier</span>
            <span class="paper-bonus-pill">🎁 BONUS ×2 + 💎</span>
          </button>
        `;
      const fixMistakesHtml = (finaleDone && tierMistakeCount > 0)
        ? `<div class="dt-resume-row"><button type="button" class="btn btn-warn btn-sm js-dt-finale-fix-mistakes">🩹 Refaire mes ${tierMistakeCount} erreur${tierMistakeCount > 1 ? "s" : ""}</button></div>`
        : "";
      actionHtml = `
        ${fixMistakesHtml}
        <div class="paper-mode-actions dt-finale-mode-actions">
          ${keyboardColHtml}
          ${paperColHtml}
        </div>
      `;
    }

    finaleCard.innerHTML = `
      <div class="dt-finale-head">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <h3 class="dt-finale-title">🏆 Grande Dictée du voyage</h3>
          ${prioPillHtml}
        </div>
        ${statusBadge}
      </div>
      <div class="subtle-note">
        ${tierWords.length} mots complets de ce niveau (mots ratés en premier, objectif ≥ 80 % sans indice)${bestTxt}.
      </div>
      ${actionHtml}
    `;

    const unlockFinaleBtn = finaleCard.querySelector(".js-dt-finale-unlock");
    if (unlockFinaleBtn) {
      unlockFinaleBtn.addEventListener("click", () => {
        sfx.tap();
        ensureDicteeTierProgress(listId, activeTier, true).manualFinaleUnlocked = true;
        saveState();
        startDictation({ isFinale: true, resume: false });
      });
    }
    const resumeBtn = finaleCard.querySelector(".js-dt-finale-resume");
    if (resumeBtn) {
      resumeBtn.addEventListener("click", () => {
        sfx.tap();
        startDictation({ isFinale: true, resume: true });
      });
    }
    const restartBtn = finaleCard.querySelector(".js-dt-finale-restart");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        sfx.tap();
        if (state.grandDicteeSave) delete state.grandDicteeSave[tierKey];
        saveState();
        startDictation({ isFinale: true, resume: false });
      });
    }
    const startBtn = finaleCard.querySelector(".js-dt-finale-start");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        sfx.tap();
        startDictation({ isFinale: true, resume: false });
      });
    }
    const paperBtn = finaleCard.querySelector(".js-dt-finale-paper");
    if (paperBtn) {
      paperBtn.addEventListener("click", () => {
        sfx.tap();
        if (state.grandDicteeSave) delete state.grandDicteeSave[tierKey];
        saveState();
        startPaperDictation(listId, sortWordsWithMistakePriority(tierWords), {
          isFinale: true,
          resume: false,
          tier: activeTier
        });
      });
    }
    const paperResumeBtn = finaleCard.querySelector(".js-dt-finale-paper-resume");
    if (paperResumeBtn) {
      paperResumeBtn.addEventListener("click", () => {
        sfx.tap();
        startPaperDictation(listId, savedFinale ? savedFinale.words : sortWordsWithMistakePriority(tierWords), {
          isFinale: true,
          resume: true,
          saveData: savedFinale,
          tier: activeTier
        });
      });
    }
    const fixMistakesBtn = finaleCard.querySelector(".js-dt-finale-fix-mistakes");
    if (fixMistakesBtn) {
      fixMistakesBtn.addEventListener("click", () => {
        sfx.tap();
        startReviewMistakesMode(listId);
      });
    }
    const paperRestartBtn = finaleCard.querySelector(".js-dt-finale-paper-restart");
    if (paperRestartBtn) {
      paperRestartBtn.addEventListener("click", () => {
        sfx.tap();
        if (state.grandDicteeSave) delete state.grandDicteeSave[tierKey];
        saveState();
        startPaperDictation(listId, sortWordsWithMistakePriority(tierWords), {
          isFinale: true,
          resume: false,
          tier: activeTier
        });
      });
    }

    trailWrap.appendChild(finaleCard);
  }
}

function pickSessionWords(pool, respectLen = true) {
  const arr = Array.isArray(pool) ? pool : [];
  const prioritized = sortWordsWithMistakePriority(arr.filter((w) => isWordPrioritized(w)));
  const remaining = shuffleArr(arr.filter((w) => !isWordPrioritized(w)));
  const combined = prioritized.concat(remaining);
  if (respectLen && state.sessionLen === "10" && combined.length > 10) return combined.slice(0, 10);
  return combined;
}

/* STEP 1: LEARN (LOOK -> HIDE -> WRITE) */
let learnWords = [];
let learnIdx = 0;
let learnHidden = false;
let learnSession = {
  listId: null,
  tier: 3,
  packIndex: 0,
  packCount: 1,
  queue: [],
  completedWordIds: new Set(),
  isFullTierTrack: false,
  phase: "observe"
};

function buildStepJourneyMiniHtml(states = {}) {
  const steps = [
    { key: "learn", title: "1. Apprendre les mots", doneSub: "Fait !", nextSub: "Observe et écris chaque mot", openSub: "Accès libre", lockSub: "À venir" },
    { key: "quiz", title: "2. Quiz des pièges", doneSub: "Validé !", nextSub: "Choisis la bonne orthographe", openSub: "Choisis la bonne orthographe", lockSub: "Choisis la bonne orthographe" },
    { key: "scramble", title: "3. Lettres en vrac", doneSub: "Validé !", nextSub: "Remets les lettres dans l'ordre", openSub: "Remets les lettres dans l'ordre", lockSub: "Remets les lettres dans l'ordre" },
    { key: "finale", title: "4. Grande Dictée", doneSub: "Validée !", nextSub: "Écris tous les mots sans aide", openSub: "Écris tous les mots sans aide", lockSub: "Écris tous les mots sans aide" }
  ];
  return steps.map((s) => {
    const st = states[s.key] || "locked";
    const cls = st === "done" ? "is-done" : st === "next" ? "is-next" : "is-locked";
    const icon = st === "done" ? "✅" : st === "next" ? "👉" : st === "open" ? "🔓" : "🔒";
    const sub = st === "done"
      ? (states[`${s.key}Sub`] || s.doneSub)
      : st === "next"
        ? (states[`${s.key}Sub`] || s.nextSub)
        : st === "open"
          ? (states[`${s.key}Sub`] || s.openSub || s.lockSub)
          : (states[`${s.key}Sub`] || s.lockSub);
    return `<div class="sjm-step ${cls}"><div class="sjm-title">${icon} ${escHtml(s.title)}</div><div class="sjm-sub">${escHtml(sub)}</div></div>`;
  }).join("");
}

function renderLearnDotsAndCount() {
  const total = learnWords.length;
  const doneCount = learnWords.filter((lw) => learnSession.completedWordIds && learnSession.completedWordIds.has(lw.id)).length;
  const countEl = document.getElementById("fc-written-count");
  if (countEl) countEl.textContent = `Écrits : ${doneCount} / ${total}`;

  const dotsEl = document.getElementById("fc-word-dots");
  if (!dotsEl) return;
  dotsEl.innerHTML = "";
  learnWords.forEach((lw, idx) => {
    const isDone = Boolean(learnSession.completedWordIds && learnSession.completedWordIds.has(lw.id));
    const isCurrent = idx === learnIdx;
    const isMistake = isWordPrioritized(lw);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `fc-dot ${isDone ? "is-done" : isCurrent ? "is-current" : "is-pending"}${isCurrent && isDone ? " is-current" : ""}${isMistake ? " is-mistake" : ""}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(isCurrent));
    btn.setAttribute("aria-label", `Mot ${idx + 1} sur ${total} : ${lw.word}${isDone ? " (écrit)" : ""}`);
    btn.title = `${lw.det || ""}${lw.word}`;
    btn.textContent = isDone ? "✅" : isCurrent ? "●" : "○";
    btn.addEventListener("click", () => {
      sfx.tap();
      cancelExerciseAutoAdvance();
      learnIdx = idx;
      enterLearnObservePhase(true);
      renderLearnCard(true, false);
    });
    dotsEl.appendChild(btn);
  });
}

function getWordListSourceInfo(wordObj) {
  if (!wordObj) return { isCustom: false, label: "📋 Fiche école", cls: "source-pill charivari" };
  const customIds = new Set((state.customLists || []).map((c) => c.id));
  let list = activeListId && !isGlobalReviewMode ? getListById(activeListId) : null;
  if (!list) {
    list = allLists().find((l) => (l.words || []).some((w) => w.id === wordObj.id)) || null;
  }
  const isCustom = Boolean((list && list.custom) || (list && customIds.has(list.id)) || String(wordObj.id || "").startsWith("custom-"));
  return isCustom
    ? { isCustom: true, label: "✨ Liste perso", cls: "source-pill generated" }
    : { isCustom: false, label: "📋 Fiche école", cls: "source-pill charivari" };
}

function startLearn(arg = false) {
  cancelExerciseAutoAdvance();
  const opts = (typeof arg === "object" && arg !== null) ? arg : { openSheet: Boolean(arg) };
  const openSheet = Boolean(opts.openSheet);
  if (opts.listId) {
    activeListId = opts.listId;
    isGlobalReviewMode = false;
  }
  const targetListId = activeListId;
  const words = getFilteredWords(targetListId);
  const fallbackWords = getListById(targetListId)?.words || [];
  const sourcePool = words.length ? words : fallbackWords;
  const packs = splitWordsIntoPacks(sourcePool);
  const hasPackIdx = typeof opts.packIndex === "number" && opts.packIndex >= 0 && opts.packIndex < packs.length;
  const packIndex = hasPackIdx ? opts.packIndex : 0;
  const queue = (packs[packIndex] || sourcePool).slice();
  const activeTier = Number(state.tierFilter || 3);
  const isFullTierTrack = Boolean(targetListId && !isGlobalReviewMode && activeCat === "all" && words.length > 0);
  const completedSet = new Set();
  if (isFullTierTrack) {
    const tp = ensureDicteeTierProgress(targetListId, activeTier, false);
    const pk = tp.packs?.[String(packIndex)];
    if (pk && !pk.learnDone && Array.isArray(pk.learnedWordIds)) {
      pk.learnedWordIds.forEach((wid) => completedSet.add(wid));
    }
  }
  learnSession = {
    listId: targetListId,
    tier: activeTier,
    packIndex,
    packCount: Math.max(1, packs.length),
    queue,
    completedWordIds: completedSet,
    isFullTierTrack,
    phase: "observe"
  };
  learnWords = queue;
  learnIdx = (typeof opts.wordIndex === "number" && opts.wordIndex >= 0 && opts.wordIndex < queue.length)
    ? opts.wordIndex
    : 0;
  learnHidden = false;
  const tabsBar = document.querySelector("#screen-learn .tabs-bar");
  if (tabsBar) tabsBar.classList.remove("hidden");
  const completePane = document.getElementById("fc-pack-complete-pane");
  if (completePane) {
    completePane.classList.add("hidden");
    completePane.innerHTML = "";
  }
  showScreen("screen-learn");
  renderFullSheet();
  switchLearnTab(openSheet ? "sheet" : "flashcards");
}

function switchLearnTab(tab) {
  const isCards = tab === "flashcards";
  const tabsBar = document.querySelector("#screen-learn .tabs-bar");
  if (tabsBar) tabsBar.classList.remove("hidden");
  const completePane = document.getElementById("fc-pack-complete-pane");
  if (completePane) completePane.classList.add("hidden");
  document.getElementById("tab-flashcards").classList.toggle("active", isCards);
  document.getElementById("tab-sheet").classList.toggle("active", !isCards);
  document.getElementById("learn-flashcards-pane").classList.toggle("hidden", !isCards);
  document.getElementById("learn-sheet-pane").classList.toggle("hidden", isCards);
  if (typeof stopSpeech === "function") stopSpeech();
  if (!isCards) {
    learnHidden = false;
    learnSession.phase = "observe";
    const pane = document.getElementById("learn-flashcards-pane");
    if (pane) pane.classList.remove("is-write-phase");
    const wf = document.getElementById("fc-write-form");
    if (wf) wf.classList.add("hidden");
    hideAzertyKeyboard();
  } else {
    renderLearnCard();
  }
}

function showLearnFeedback(msg, tone = "good") {
  const fb = document.getElementById("fc-feedback");
  if (!fb) return;
  fb.className = `feedback-box ${tone}`;
  fb.textContent = msg;
  fb.classList.remove("hidden");
}

function renderLearnWordBoxObserved(w) {
  const box = document.getElementById("fc-word-box");
  if (!box || !w) return;
  box.classList.remove("is-masked", "hidden-word");
  const detHtml = w.det ? `<span class="det-muted">${escHtml(w.det)}</span>` : "";
  const mainHtml = highlightTrapsHtml(w.word, w.traps);
  const femHtml = w.fem ? `<span class="det-muted"> / </span><span class="word-main">${highlightTrapsHtml(w.fem, w.traps)}</span>` : "";
  const noteHtml = w.note ? `<div class="subtle-note" style="margin-top:4px;">${escHtml(w.note)}</div>` : "";
  box.innerHTML = `${detHtml}<span class="word-main">${mainHtml}</span>${femHtml}${noteHtml}`;
}

function enterLearnObservePhase(preserveFeedback = false) {
  learnHidden = false;
  learnSession.phase = "observe";
  const w = learnWords[learnIdx];
  const pane = document.getElementById("learn-flashcards-pane");
  if (pane) pane.classList.remove("is-write-phase");
  if (w) {
    renderLearnWordBoxObserved(w);
    const tipEl = document.getElementById("fc-tip");
    if (tipEl) {
      tipEl.classList.remove("hidden");
      tipEl.innerHTML = `💡 <strong>Astuce :</strong> ${escHtml(w.tip)}`;
    }
    const sentEl = document.getElementById("fc-sentence");
    if (sentEl) {
      sentEl.innerHTML = `💬 ${escHtml(w.sentence).replace("___", `<strong>${escHtml(w.word)}</strong>`)}`;
    }
  }
  const hideWriteBtn = document.getElementById("fc-hide-write-btn");
  if (hideWriteBtn) hideWriteBtn.classList.remove("hidden");
  const writeForm = document.getElementById("fc-write-form");
  if (writeForm) writeForm.classList.add("hidden");
  if (!preserveFeedback) {
    const fb = document.getElementById("fc-feedback");
    if (fb) {
      fb.classList.add("hidden");
      fb.innerHTML = "";
    }
  }
  hideAzertyKeyboard();
}

function enterLearnWritePhase(shouldSpeak = true) {
  const w = learnWords[learnIdx];
  if (!w) return;
  learnHidden = true;
  learnSession.phase = "write";
  const pane = document.getElementById("learn-flashcards-pane");
  if (pane) pane.classList.add("is-write-phase");

  const box = document.getElementById("fc-word-box");
  if (box) {
    box.classList.add("is-masked");
    const lenMain = Math.max(3, Array.from(w.word || "").length);
    const dotMain = "•".repeat(lenMain);
    const dotFem = w.fem ? ` / ${"•".repeat(Math.max(3, Array.from(w.fem).length))}` : "";
    const detPrefix = w.det ? `<span class="det-muted">${escHtml(w.det)}</span>` : "";
    box.innerHTML = `${detPrefix}<span class="word-main">🙈 ${dotMain}${dotFem}</span><div class="subtle-note">(${lenMain} lettres${w.fem ? " + féminin" : ""})</div>`;
  }

  const tipEl = document.getElementById("fc-tip");
  if (tipEl) tipEl.classList.add("hidden");
  const sentEl = document.getElementById("fc-sentence");
  if (sentEl) sentEl.innerHTML = `💬 ${escHtml(redactWordInText(w.sentence, w))}`;

  const hideWriteBtn = document.getElementById("fc-hide-write-btn");
  if (hideWriteBtn) hideWriteBtn.classList.add("hidden");
  const writeForm = document.getElementById("fc-write-form");
  if (writeForm) writeForm.classList.remove("hidden");

  const detEl = document.getElementById("fc-write-det");
  if (detEl) {
    if (w.det) {
      detEl.textContent = w.det.trim();
      detEl.classList.remove("hidden");
    } else {
      detEl.classList.add("hidden");
    }
  }
  const femWrap = document.getElementById("fc-write-fem-wrap");
  if (femWrap) femWrap.classList.toggle("hidden", !w.fem);

  const mainIn = document.getElementById("fc-write-input");
  const femIn = document.getElementById("fc-write-fem");
  if (mainIn) {
    mainIn.value = "";
    mainIn.disabled = false;
    mainIn.className = "dict-input";
    configureSpellingInput(mainIn);
  }
  if (femIn) {
    femIn.value = "";
    femIn.disabled = false;
    femIn.className = "dict-input";
    configureSpellingInput(femIn);
  }

  const fb = document.getElementById("fc-feedback");
  if (fb) {
    fb.classList.add("hidden");
    fb.innerHTML = "";
  }

  if (mainIn) {
    activeInputEl = mainIn;
    azertyTargetInputEl = mainIn;
    showAzertyKeyboard(mainIn, { label: "✍️ Clavier Azuria · Écriture", submitLabel: "✓ Vérifier" });
    setTimeout(() => {
      try { mainIn.focus({ preventScroll: true }); } catch (err) { mainIn.focus(); }
    }, 45);
  }
  if (shouldSpeak && typeof speakWordObj === "function") {
    speakWordObj(w, false);
  }
}

function findNextUncompletedLearnIndex() {
  if (!learnWords.length) return -1;
  for (let i = learnIdx + 1; i < learnWords.length; i++) {
    if (!learnSession.completedWordIds.has(learnWords[i].id)) return i;
  }
  for (let i = 0; i < learnIdx; i++) {
    if (!learnSession.completedWordIds.has(learnWords[i].id)) return i;
  }
  return -1;
}

function completeLearnPack() {
  const pane = document.getElementById("learn-flashcards-pane");
  if (pane) pane.classList.remove("is-write-phase");
  const hideWriteBtn = document.getElementById("fc-hide-write-btn");
  if (hideWriteBtn) hideWriteBtn.classList.add("hidden");
  const writeForm = document.getElementById("fc-write-form");
  if (writeForm) writeForm.classList.add("hidden");
  hideAzertyKeyboard();

  if (learnSession.isFullTierTrack && learnSession.listId) {
    const tp = ensureDicteeTierProgress(learnSession.listId, learnSession.tier, true);
    const pk = ensureDicteePackEntry(tp, learnSession.packIndex);
    pk.learnDone = true;
    pk.learnedWordIds = learnSession.queue.map((qw) => qw.id);
    syncListStepsFromPacks(learnSession.listId);
  }

  awardCoinsGems(8, 0);
  addXp(15);
  addWeeklySessionProgress(1);
  checkBadges();
  saveState();
  updateTopbar();
  sfx.win();
  launchConfetti();

  const tabsBar = document.querySelector("#screen-learn .tabs-bar");
  const sheetPane = document.getElementById("learn-sheet-pane");
  const completePane = document.getElementById("fc-pack-complete-pane");
  if (tabsBar) tabsBar.classList.add("hidden");
  if (pane) pane.classList.add("hidden");
  if (sheetPane) sheetPane.classList.add("hidden");

  if (completePane) {
    const pNum = learnSession.packIndex + 1;
    const pTotal = learnSession.packCount;
    const tp = (learnSession.isFullTierTrack && learnSession.listId)
      ? ensureDicteeTierProgress(learnSession.listId, learnSession.tier, false)
      : null;
    const pk = tp?.packs?.[String(learnSession.packIndex)] || {};
    const journeyHtml = buildStepJourneyMiniHtml({
      learn: "done",
      quiz: pk.quizDone ? "done" : "next",
      scramble: pk.scrambleDone ? "done" : "open",
      finale: tp?.finaleDone ? "done" : "open"
    });
    completePane.classList.remove("hidden");
    completePane.innerHTML = `
      <div class="stars-big" aria-hidden="true">🎉</div>
      <h2 style="margin:0; font-size:1.38rem; font-weight:900;">Paquet ${pNum}/${pTotal} mémorisé !</h2>
      <p class="subtle-note" style="margin:0; font-weight:800;">
        ${learnWords.length} mots écrits sans erreur · +8 🪙 · +15 XP
      </p>
      <div class="step-journey-mini">${journeyHtml}</div>
      <div class="chips-row" style="justify-content:center; width:100%; margin-top:4px;">
        <button type="button" class="btn btn-primary js-fc-go-quiz">🎯 Continuer : Quiz des pièges →</button>
        <button type="button" class="btn btn-soft js-fc-back-trail">Voir le plan de la liste</button>
      </div>
    `;
    const quizBtn = completePane.querySelector(".js-fc-go-quiz");
    if (quizBtn) {
      quizBtn.addEventListener("click", () => {
        sfx.tap();
        if (learnSession.isFullTierTrack) startQuiz({ packIndex: learnSession.packIndex });
        else startQuiz(learnSession.queue.slice());
      });
    }
    const backBtn = completePane.querySelector(".js-fc-back-trail");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        sfx.tap();
        renderListHub(activeListId);
        showScreen("screen-list");
      });
    }
  }
}

function checkLearnWriteAnswer(e) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();
  if (!learnWords.length) return;
  const w = learnWords[learnIdx];
  const mainIn = document.getElementById("fc-write-input");
  const femIn = document.getElementById("fc-write-fem");
  const valMain = stripAccidentalDet(mainIn.value, w.det);
  const valFem = w.fem ? normalizeSpaces(femIn.value) : "";

  if (!valMain) {
    try { mainIn.focus({ preventScroll: true }); } catch (err) { mainIn.focus(); }
    return;
  }
  if (w.fem && !valFem) {
    activeInputEl = femIn;
    azertyTargetInputEl = femIn;
    try { femIn.focus({ preventScroll: true }); } catch (err) { femIn.focus(); }
    return;
  }

  if (w.proper && valMain.toLowerCase() === w.word.toLowerCase() && valMain !== w.word) {
    mainIn.className = "dict-input state-warn";
    showLearnFeedback("✨ Presque ! C'est un nom propre : ajoute la majuscule au début et revalide !", "warn");
    sfx.tap();
    try { mainIn.focus({ preventScroll: true }); } catch (err) { mainIn.focus(); }
    return;
  }

  const mainAltMatched = Array.isArray(w.alt) && w.alt.includes(valMain);
  const mainOk = valMain === w.word || mainAltMatched;
  const femOk = !w.fem || valFem === w.fem;
  const allOk = mainOk && femOk;

  if (allOk) {
    learnSession.completedWordIds.add(w.id);
    state.seen[w.id] = true;
    if (learnSession.isFullTierTrack && learnSession.listId) {
      const tp = ensureDicteeTierProgress(learnSession.listId, learnSession.tier, true);
      const pk = ensureDicteePackEntry(tp, learnSession.packIndex);
      pk.learnedWordIds = Array.from(learnSession.completedWordIds);
    }
    addXp(5);
    addQuestProgress(1);
    saveState();
    updateTopbar();
    sfx.ok();

    renderLearnDotsAndCount();
    const badgesEl = document.getElementById("fc-badges");
    if (badgesEl) {
      badgesEl.innerHTML = `
        <span class="cat-pill cat-${w.cat}">${CAT_LABELS[w.cat] || w.cat}</span>
        <span class="tier-pill tier-${w.tier || 1}">${TIER_LABELS[w.tier || 1]}</span>
        ${isWordPrioritized(w) ? '<span class="priority-review-pill">🔁 À consolider</span>' : ""}
        <span class="step-badge done">✍️ Écrit</span>
        ${state.mastered[w.id] ? '<span class="step-badge done">🌟 Maîtrisé</span>' : ""}
      `;
    }

    enterLearnObservePhase(true);
    const hideWriteBtn = document.getElementById("fc-hide-write-btn");
    if (hideWriteBtn) hideWriteBtn.classList.add("hidden");

    const nextIdx = findNextUncompletedLearnIndex();
    if (nextIdx === -1) {
      completeLearnPack();
    } else {
      showLearnFeedback(`✅ Bravo ! « ${w.det || ""}${w.word}${w.fem ? " / " + w.fem : ""} » bien écrit de mémoire !`, "good");
      scheduleExerciseAutoAdvance(
        "screen-learn",
        "✅ Bien écrit ! · Mot suivant →",
        900,
        () => {
          learnIdx = nextIdx;
          learnHidden = false;
          renderLearnCard(true, false);
        },
        document.getElementById("learn-flashcards-pane")
      );
    }
    return;
  }

  // Wrong answer: record mistake, re-reveal word box & diagnostic diff without advancing
  recordWordMistake(w.id);
  sfx.ko();
  enterLearnObservePhase(true);
  renderLearnDotsAndCount();

  const fb = document.getElementById("fc-feedback");
  if (fb) {
    let diffHtml = "";
    if (!mainOk) {
      const d = renderLcsDiff(w.word, valMain);
      diffHtml += `<div class="diff-panel"><div class="diff-line"><span class="diff-label">Ce que tu as écrit :</span><span>${d.actHtml}</span></div><div class="diff-line"><span class="diff-label">Bonne orthographe :</span><span>${d.expHtml}</span></div></div>`;
    }
    if (w.fem && !femOk) {
      const df = renderLcsDiff(w.fem, valFem);
      diffHtml += `<div class="diff-panel"><div class="diff-line"><span class="diff-label">Féminin écrit :</span><span>${df.actHtml}</span></div><div class="diff-line"><span class="diff-label">Féminin attendu :</span><span>${df.expHtml}</span></div></div>`;
    }
    const exp = typeof explainSpellingError === "function"
      ? explainSpellingError(w, !mainOk ? valMain : valFem, !mainOk ? w.word : w.fem)
      : null;
    const explainBoxHtml = exp ? `
      <div class="error-explain-box">
        <div class="error-explain-head">👩‍🏫 <strong>${escHtml(exp.headline || "Regardons ce piège :")}</strong></div>
        <div class="error-explain-reason">${escHtml(exp.reason || w.tip)}</div>
        <div class="chips-row">
          <button type="button" class="btn btn-soft btn-sm js-listen-explain">🔊 Écouter l'explication</button>
          <button type="button" class="btn btn-soft btn-sm js-listen-tip">💡 Écouter l'astuce</button>
        </div>
      </div>
    ` : "";
    fb.className = "feedback-box bad";
    fb.classList.remove("hidden");
    fb.innerHTML = `
      <strong>❌ Observe bien le piège : ${escHtml(w.det || "")}${highlightTrapsHtml(w.word, w.traps)}${w.fem ? " / " + highlightTrapsHtml(w.fem, w.traps) : ""}</strong>
      ${diffHtml}
      ${explainBoxHtml}
      <div>💡 ${escHtml(w.tip)}</div>
      <div class="subtle-note">Clique sur « 🙈 Masquer le mot &amp; Écrire » en bas pour réessayer !</div>
    `;
    const listenBtn = fb.querySelector(".js-listen-explain");
    if (listenBtn) {
      listenBtn.addEventListener("click", () => {
        if (typeof speakTipText === "function") speakTipText(exp?.speakable || w.tip, false);
      });
    }
    const tipBtn = fb.querySelector(".js-listen-tip");
    if (tipBtn) {
      tipBtn.addEventListener("click", () => {
        if (typeof speakWordTip === "function") speakWordTip(w, false);
        else if (typeof speakTipText === "function") speakTipText(w.tip, false);
      });
    }
  }
}

function renderLearnCard(autoSpeak = true, preserveFeedback = false) {
  if (!learnWords.length) return;
  const tabsBar = document.querySelector("#screen-learn .tabs-bar");
  if (tabsBar) tabsBar.classList.remove("hidden");
  const completePane = document.getElementById("fc-pack-complete-pane");
  if (completePane) completePane.classList.add("hidden");
  const pane = document.getElementById("learn-flashcards-pane");
  if (pane) pane.classList.remove("hidden");

  const w = learnWords[learnIdx];
  state.seen[w.id] = true;
  saveState();
  updateVoiceToggleUI();

  const packPill = document.getElementById("fc-pack-pill");
  if (packPill) {
    packPill.textContent = `Paquet ${learnSession.packIndex + 1}/${learnSession.packCount}`;
  }
  renderLearnDotsAndCount();
  const isWritten = Boolean(learnSession.completedWordIds && learnSession.completedWordIds.has(w.id));
  document.getElementById("fc-badges").innerHTML = `
    <span class="cat-pill cat-${w.cat}">${CAT_LABELS[w.cat] || w.cat}</span>
    <span class="tier-pill tier-${w.tier || 1}">${TIER_LABELS[w.tier || 1]}</span>
    ${isWordPrioritized(w) ? '<span class="priority-review-pill">🔁 À consolider</span>' : ""}
    ${isWritten ? '<span class="step-badge done">✍️ Écrit</span>' : ""}
    ${state.mastered[w.id] ? '<span class="step-badge done">🌟 Maîtrisé</span>' : ""}
  `;
  document.getElementById("fc-clue").innerHTML = `🔎 <strong>Sens :</strong> ${escHtml(w.clue)}`;

  if (learnHidden) {
    enterLearnWritePhase(false);
  } else {
    enterLearnObservePhase(preserveFeedback);
  }

  const prevBtn = document.getElementById("fc-prev");
  const nextBtn = document.getElementById("fc-next");
  if (prevBtn) prevBtn.disabled = learnIdx <= 0;
  if (nextBtn) {
    const isLast = learnIdx >= learnWords.length - 1;
    const allDone = learnWords.every((lw) => learnSession.completedWordIds.has(lw.id));
    nextBtn.textContent = (isLast && allDone) ? "Terminer ✅" : isLast ? "Mot restant ›" : "Suivant ›";
    nextBtn.className = "btn btn-soft btn-sm fc-nav-btn";
  }

  if (autoSpeak) {
    if (typeof speakLearnCardSequence === "function") {
      speakLearnCardSequence(w);
    } else if (typeof speakWordObj === "function") {
      speakWordObj(w);
    }
  }
}

function renderFullSheet() {
  const l = getListById(activeListId);
  if (!l) return;
  const container = document.getElementById("sheet-rows");
  const detail = document.getElementById("sheet-detail-card");
  detail.classList.add("hidden");
  container.innerHTML = "";
  ["nom", "verbe", "adjectif", "invariable"].forEach((cat) => {
    const list = l.words.filter((w) => w.cat === cat);
    if (!list.length) return;
    const row = document.createElement("div");
    row.className = "sheet-row";
    row.innerHTML = `<span class="cat-pill cat-${cat}" style="align-self:flex-start;">${CAT_LABELS[cat]}s</span>`;
    const wrap = document.createElement("div");
    wrap.className = "sheet-words";
    list.forEach((w) => {
      const btn = document.createElement("button");
      btn.className = `sheet-word-btn w-tier-${w.tier || 1} ${state.mastered[w.id] ? "is-mastered" : state.reviewQueue[w.id] ? "is-review" : ""}`;
      btn.textContent = `${w.det || ""}${w.word}${w.fem ? " / " + w.fem : ""}${w.note ? " " + w.note : ""}`;
      btn.addEventListener("click", () => {
        sfx.tap();
        if (typeof speakLearnCardSequence === "function") {
          speakLearnCardSequence(w);
        } else if (typeof speakWordObj === "function") {
          speakWordObj(w);
        }
        detail.classList.remove("hidden");
        detail.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
            <div style="font-size:1.1rem; font-weight:900;">
              ${escHtml(w.det || "")}${highlightTrapsHtml(w.word, w.traps)}${w.fem ? " / " + highlightTrapsHtml(w.fem, w.traps) : ""}
            </div>
            <button type="button" class="btn btn-soft btn-sm js-sheet-speak-tip">🔊 Lire l'astuce</button>
          </div>
          <div>💡 ${escHtml(w.tip)}</div>
        `;
        const tipBtn = detail.querySelector(".js-sheet-speak-tip");
        if (tipBtn) {
          tipBtn.addEventListener("click", () => {
            if (typeof speakWordTip === "function") speakWordTip(w, false);
            else if (typeof speakTipText === "function") speakTipText(w.tip, false);
          });
        }
      });
      wrap.appendChild(btn);
    });
    row.appendChild(wrap);
    container.appendChild(row);
  });
}

/* STEP 2: QUIZ */
let qzItems = [], qzIdx = 0, qzScore = 0, qzCombo = 0, qzMaxCombo = 0, qzAnswered = false, qzRecap = [], qzPoolCache = [];
let qzSessionMeta = { listId: null, tier: 3, packIndex: -1, isFullTierTrack: false, isSubsetRetry: false, preservedNext: null };

function startQuiz(arg = null) {
  cancelExerciseAutoAdvance();
  let poolOverride = null;
  let packIndex = -1;
  let isSubsetRetry = false;
  let preservedNext = null;
  if (Array.isArray(arg)) {
    poolOverride = arg;
  } else if (arg && typeof arg === "object") {
    if (Array.isArray(arg.pool)) poolOverride = arg.pool;
    if (typeof arg.packIndex === "number") packIndex = arg.packIndex;
    isSubsetRetry = Boolean(arg.isSubsetRetry);
    preservedNext = arg.preservedNext || null;
    if (arg.listId) {
      activeListId = arg.listId;
      isGlobalReviewMode = false;
    }
  }

  const activeTier = Number(state.tierFilter || 3);
  const allSel = getFilteredWords(activeListId);
  let isFullTierTrack = false;
  if (poolOverride) {
    qzPoolCache = poolOverride.slice();
  } else if (packIndex >= 0) {
    const packs = splitWordsIntoPacks(allSel);
    if (packs[packIndex]) {
      qzPoolCache = packs[packIndex].slice();
      isFullTierTrack = Boolean(activeListId && !isGlobalReviewMode && activeCat === "all");
    } else {
      qzPoolCache = allSel;
    }
  } else {
    qzPoolCache = allSel;
  }
  if (!qzPoolCache.length) return;

  qzSessionMeta = { listId: activeListId, tier: activeTier, packIndex, isFullTierTrack, isSubsetRetry, preservedNext };
  const chosen = pickSessionWords(qzPoolCache, packIndex < 0 && !isSubsetRetry);
  qzItems = chosen.map((w, idx) => ({
    wordObj: w,
    type: Boolean(w.gap && w.gap.choices && w.gap.choices.length >= 3 && (idx % 2 === 1)) ? "gap" : "ortho"
  }));
  qzIdx = 0; qzScore = 0; qzCombo = 0; qzMaxCombo = 0; qzRecap = [];
  renderQuizQuestion();
  showScreen("screen-quiz");
}

function renderQuizQuestion() {
  cancelExerciseAutoAdvance();
  qzAnswered = false;
  const item = qzItems[qzIdx];
  const w = item.wordObj;
  const srcInfo = getWordListSourceInfo(w);
  const srcBadge = document.getElementById("qz-source-badge");
  srcBadge.className = srcInfo.cls;
  srcBadge.textContent = srcInfo.label;

  const qzCard = document.querySelector("#screen-quiz .card");
  if (qzCard) qzCard.classList.remove("is-flash-good");

  document.getElementById("qz-counter").textContent = `Q ${qzIdx + 1} / ${qzItems.length}`;
  document.getElementById("qz-combo").textContent = `🔥 ${qzCombo}`;
  document.getElementById("qz-progress").style.width = `${Math.round((qzIdx / qzItems.length) * 100)}%`;
  document.getElementById("qz-badges").innerHTML = `<span class="cat-pill cat-${w.cat}">${CAT_LABELS[w.cat]}</span><span class="tier-pill tier-${w.tier || 1}">${TIER_LABELS[w.tier || 1]}</span>${isWordPrioritized(w) ? '<span class="priority-review-pill">🔁 À consolider</span>' : ""}`;
  document.getElementById("qz-clue").innerHTML = `🔎 ${escHtml(w.clue)}`;
  document.getElementById("qz-sentence").innerHTML = `💬 ${escHtml(w.sentence)}`;
  const fb = document.getElementById("qz-feedback");
  fb.classList.add("hidden");
  fb.innerHTML = "";
  const qzFooter = document.getElementById("qz-sticky-footer");
  if (qzFooter) qzFooter.classList.add("hidden");
  document.getElementById("qz-next").classList.add("hidden");

  const gapBox = document.getElementById("qz-gap");
  const optsBox = document.getElementById("qz-options");
  optsBox.className = "options-grid is-compact-2col";
  optsBox.innerHTML = "";
  if (item.type === "gap") {
    document.getElementById("qz-prompt").textContent = "Complète le piège dans le mot :";
    gapBox.classList.remove("hidden");
    gapBox.innerHTML = `${escHtml(w.det || "")}${escHtml(w.gap.before)}<span class="gap-slot">___</span>${escHtml(w.gap.after)}`;
    shuffleArr(w.gap.choices).forEach((ch) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.textContent = ch;
      btn.addEventListener("click", () => handleQuizAnswer(ch === w.gap.answer, btn, w.gap.answer, w));
      optsBox.appendChild(btn);
    });
  } else {
    document.getElementById("qz-prompt").textContent = "Trouve la bonne orthographe :";
    gapBox.classList.add("hidden");
    shuffleArr([w.word].concat((w.distractors || []).slice(0, 3))).forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.textContent = (w.det || "") + opt;
      btn.addEventListener("click", () => handleQuizAnswer(opt === w.word, btn, w.word, w));
      optsBox.appendChild(btn);
    });
  }
  if (typeof speakWordObj === "function") speakWordObj(w);
}

function handleQuizAnswer(isOk, clickedBtn, rightAns, w) {
  if (qzAnswered) return;
  qzAnswered = true;
  state.seen[w.id] = true;
  document.querySelectorAll("#qz-options .option-btn").forEach((b) => {
    b.disabled = true;
    const txt = b.textContent.trim();
    const matchText = qzItems[qzIdx].type === "gap" ? rightAns : ((w.det || "") + rightAns).trim();
    if (txt === matchText) b.classList.add("correct");
  });
  const fb = document.getElementById("qz-feedback");
  const qzFooter = document.getElementById("qz-sticky-footer");
  const nextBtn = document.getElementById("qz-next");
  if (isOk) {
    clickedBtn.classList.add("correct");
    qzScore++; qzCombo++;
    qzMaxCombo = Math.max(qzMaxCombo, qzCombo);
    state.bestStreak = Math.max(state.bestStreak, qzCombo);
    addXp(10);
    awardCoinsGems(2, 0);
    addQuestProgress(1);
    sfx.ok();
    fb.classList.add("hidden");
    fb.innerHTML = "";
    if (qzFooter) qzFooter.classList.add("hidden");
    nextBtn.classList.add("hidden");
  } else {
    clickedBtn.classList.add("wrong");
    qzCombo = 0;
    recordWordMistake(w.id);
    sfx.ko();
    const chosenTxt = clickedBtn.textContent.trim();
    const userVal = qzItems[qzIdx].type === "gap"
      ? `${w.gap?.before || ""}${chosenTxt}${w.gap?.after || ""}`
      : stripAccidentalDet(chosenTxt, w.det);
    const exp = typeof explainSpellingError === "function" ? explainSpellingError(w, userVal, w.word) : null;
    const explainBoxHtml = exp ? `
      <div class="error-explain-box">
        <div class="error-explain-head">👩‍🏫 <strong>${escHtml(exp.headline || "Regardons ce piège :")}</strong></div>
        <div class="error-explain-reason">${escHtml(exp.reason || w.tip)}</div>
        <div class="chips-row">
          <button type="button" class="btn btn-soft btn-sm js-listen-explain">🔊 Écouter l'explication</button>
          <button type="button" class="btn btn-soft btn-sm js-listen-tip">💡 Écouter l'astuce</button>
        </div>
      </div>
    ` : "";
    fb.className = "feedback-box bad";
    fb.classList.remove("hidden");
    fb.innerHTML = `
      <strong>❌ Presque ! La bonne orthographe est : ${escHtml(w.det || "")}${highlightTrapsHtml(w.word, w.traps)}</strong>
      ${explainBoxHtml}
      <div>💡 ${escHtml(w.tip)}</div>
    `;
    const listenBtn = fb.querySelector(".js-listen-explain");
    if (listenBtn) {
      listenBtn.addEventListener("click", () => {
        if (typeof speakTipText === "function") speakTipText(exp?.speakable || w.tip, false);
      });
    }
    const tipBtn = fb.querySelector(".js-listen-tip");
    if (tipBtn) {
      tipBtn.addEventListener("click", () => {
        if (typeof speakWordTip === "function") speakWordTip(w, false);
        else if (typeof speakTipText === "function") speakTipText(w.tip, false);
      });
    }
  }
  document.getElementById("qz-combo").textContent = `🔥 ${qzCombo}`;
  qzRecap.push({ wordObj: w, ok: isOk, note: `${w.det || ""}${w.word}` });
  checkBadges();
  updateTopbar();
  saveState();

  if (isOk) {
    scheduleExerciseAutoAdvance(
      "screen-quiz",
      "✅ Bravo ! +2 🪙  ·  Suite →",
      900,
      () => {
        if (qzIdx < qzItems.length - 1) { qzIdx++; renderQuizQuestion(); }
        else finishSession("quiz", qzScore, qzItems.length, qzMaxCombo, qzRecap);
      },
      document.querySelector("#screen-quiz .card")
    );
  } else {
    cancelExerciseAutoAdvance();
    if (qzFooter) qzFooter.classList.remove("hidden");
    nextBtn.classList.remove("hidden");
    nextBtn.textContent = qzIdx === qzItems.length - 1 ? "Voir mes résultats 🎉" : "Continuer →";
  }
}

/* STEP 3: SCRAMBLE */
let scItems = [], scIdx = 0, scScore = 0, scCombo = 0, scMaxCombo = 0, scRecap = [], scTargetWord = "", scSlots = [], scTiles = [], scHadMistake = false, scDoneCurrent = false;
let scSessionMeta = { listId: null, tier: 3, packIndex: -1, isFullTierTrack: false, isSubsetRetry: false, preservedNext: null };

function isLetterChar(ch) { return /[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]/.test(ch); }

function startScramble(arg = null) {
  cancelExerciseAutoAdvance();
  let poolOverride = null;
  let packIndex = -1;
  let isSubsetRetry = false;
  let preservedNext = null;
  if (Array.isArray(arg)) {
    poolOverride = arg;
  } else if (arg && typeof arg === "object") {
    if (Array.isArray(arg.pool)) poolOverride = arg.pool;
    if (typeof arg.packIndex === "number") packIndex = arg.packIndex;
    isSubsetRetry = Boolean(arg.isSubsetRetry);
    preservedNext = arg.preservedNext || null;
    if (arg.listId) {
      activeListId = arg.listId;
      isGlobalReviewMode = false;
    }
  }

  const activeTier = Number(state.tierFilter || 3);
  const allSel = getFilteredWords(activeListId);
  let pool = [];
  let isFullTierTrack = false;
  if (poolOverride) {
    pool = poolOverride.slice();
  } else if (packIndex >= 0) {
    const packs = splitWordsIntoPacks(allSel);
    if (packs[packIndex]) {
      pool = packs[packIndex].slice();
      isFullTierTrack = Boolean(activeListId && !isGlobalReviewMode && activeCat === "all");
    } else {
      pool = allSel;
    }
  } else {
    pool = allSel;
  }
  if (!pool.length) return;

  scSessionMeta = { listId: activeListId, tier: activeTier, packIndex, isFullTierTrack, isSubsetRetry, preservedNext };
  scItems = [];
  pickSessionWords(pool, packIndex < 0 && !isSubsetRetry).forEach((w) => {
    if (w.fem) {
      scItems.push({ wordObj: w, target: w.word, formLabel: "Forme au masculin" });
      scItems.push({ wordObj: w, target: w.fem, formLabel: "Forme au féminin" });
    } else {
      scItems.push({ wordObj: w, target: w.word, formLabel: "" });
    }
  });
  scIdx = 0; scScore = 0; scCombo = 0; scMaxCombo = 0; scRecap = [];
  renderScrambleItem();
  showScreen("screen-scramble");
}

function renderScrambleItem() {
  cancelExerciseAutoAdvance();
  scHadMistake = false; scDoneCurrent = false;
  const item = scItems[scIdx];
  const w = item.wordObj;
  scTargetWord = item.target;
  const srcInfo = getWordListSourceInfo(w);
  const srcBadge = document.getElementById("sc-source-badge");
  srcBadge.className = srcInfo.cls;
  srcBadge.textContent = srcInfo.label;

  const scCard = document.querySelector("#screen-scramble .card");
  if (scCard) scCard.classList.remove("is-flash-good");

  document.getElementById("sc-counter").textContent = `Mot ${scIdx + 1} / ${scItems.length}`;
  document.getElementById("sc-combo").textContent = `🔥 ${scCombo}`;
  document.getElementById("sc-progress").style.width = `${Math.round((scIdx / scItems.length) * 100)}%`;
  const fBadge = document.getElementById("sc-form-badge");
  if (item.formLabel) { fBadge.textContent = item.formLabel; fBadge.classList.remove("hidden"); }
  else fBadge.classList.add("hidden");
  document.getElementById("sc-badges").innerHTML = `<span class="cat-pill cat-${w.cat}">${CAT_LABELS[w.cat]}</span><span class="tier-pill tier-${w.tier || 1}">${TIER_LABELS[w.tier || 1]}</span>${isWordPrioritized(w) ? '<span class="priority-review-pill">🔁 À consolider</span>' : ""}`;
  document.getElementById("sc-clue").innerHTML = `🔎 ${escHtml(w.clue)}`;
  document.getElementById("sc-sentence").innerHTML = `💬 ${escHtml(w.sentence)}`;
  const detPill = document.getElementById("sc-det");
  if (w.det) { detPill.textContent = w.det.trim(); detPill.classList.remove("hidden"); }
  else detPill.classList.add("hidden");

  const chars = Array.from(scTargetWord);
  scSlots = chars.map((ch) => ({ char: isLetterChar(ch) ? "" : ch, fixed: !isLetterChar(ch), tileIdx: -1 }));
  scTiles = shuffleArr(chars.filter(isLetterChar)).map((ch) => ({ char: ch, used: false }));
  const scFb = document.getElementById("sc-feedback");
  scFb.classList.add("hidden");
  scFb.innerHTML = "";
  const scFooter = document.getElementById("sc-sticky-footer");
  if (scFooter) scFooter.classList.add("hidden");
  document.getElementById("sc-next").classList.add("hidden");
  drawScrambleBoard();
  if (typeof speakWordObj === "function") speakWordObj(w);
}

function drawScrambleBoard(validationMode = null) {
  const slotsEl = document.getElementById("sc-slots");
  slotsEl.innerHTML = "";
  const targetChars = Array.from(scTargetWord);
  scSlots.forEach((s, idx) => {
    const div = document.createElement("div");
    div.className = "letter-slot";
    if (s.fixed) {
      div.classList.add("fixed");
      div.textContent = s.char === " " ? "␣" : s.char;
    } else {
      if (s.char) div.classList.add("filled");
      if (validationMode === "ok") div.classList.add("slot-ok");
      else if (validationMode === "check" && s.char) div.classList.add(s.char === targetChars[idx] ? "slot-ok" : "slot-ko");
      div.textContent = s.char;
      div.addEventListener("click", () => {
        if (scDoneCurrent || !s.char) return;
        sfx.tap();
        if (s.tileIdx >= 0 && scTiles[s.tileIdx]) scTiles[s.tileIdx].used = false;
        s.char = ""; s.tileIdx = -1;
        drawScrambleBoard();
      });
    }
    slotsEl.appendChild(div);
  });
  const tilesEl = document.getElementById("sc-tiles");
  tilesEl.innerHTML = "";
  scTiles.forEach((t, idx) => {
    const btn = document.createElement("button");
    btn.className = `letter-tile ${t.used ? "used" : ""}`;
    btn.textContent = t.char;
    btn.disabled = t.used || scDoneCurrent;
    btn.addEventListener("click", () => placeTile(idx));
    tilesEl.appendChild(btn);
  });
}

function placeTile(tileIdx) {
  if (scDoneCurrent || scTiles[tileIdx].used) return;
  const emptyIdx = scSlots.findIndex((s) => !s.fixed && !s.char);
  if (emptyIdx === -1) return;
  sfx.tap();
  scTiles[tileIdx].used = true;
  scSlots[emptyIdx].char = scTiles[tileIdx].char;
  scSlots[emptyIdx].tileIdx = tileIdx;
  drawScrambleBoard();
  if (scSlots.every((s) => s.fixed || s.char)) validateScramble();
}

function validateScramble() {
  if (scDoneCurrent) return;
  const built = scSlots.map((s) => s.char).join("");
  const w = scItems[scIdx].wordObj;
  const fb = document.getElementById("sc-feedback");
  const scFooter = document.getElementById("sc-sticky-footer");
  const nxt = document.getElementById("sc-next");
  if (built === scTargetWord) {
    scDoneCurrent = true;
    state.seen[w.id] = true;
    if (!scHadMistake) {
      scScore++; scCombo++;
      scMaxCombo = Math.max(scMaxCombo, scCombo);
      state.bestStreak = Math.max(state.bestStreak, scCombo);
      addXp(10);
      awardCoinsGems(3, 0);
      addQuestProgress(1);
    } else scCombo = 0;
    sfx.ok();
    drawScrambleBoard("ok");
    fb.classList.add("hidden");
    fb.innerHTML = "";
    if (scFooter) scFooter.classList.add("hidden");
    nxt.classList.add("hidden");
    scRecap.push({ wordObj: w, ok: !scHadMistake, note: scTargetWord });
    checkBadges();
    updateTopbar();
    saveState();
    document.getElementById("sc-combo").textContent = `🔥 ${scCombo}`;
    const toastMsg = scHadMistake ? "✅ Mot reconstitué !  ·  Suite →" : "✅ Parfait ! +3 🪙  ·  Suite →";
    scheduleExerciseAutoAdvance(
      "screen-scramble",
      toastMsg,
      900,
      () => {
        if (scIdx < scItems.length - 1) { scIdx++; renderScrambleItem(); }
        else finishSession("scramble", scScore, scItems.length, scMaxCombo, scRecap);
      },
      document.querySelector("#screen-scramble .card")
    );
  } else {
    scHadMistake = true; scCombo = 0;
    recordWordMistake(w.id);
    sfx.ko();
    drawScrambleBoard("check");
    fb.className = "feedback-box warn";
    fb.classList.remove("hidden");
    fb.innerHTML = `<strong>🤔 Pas tout à fait ! Regarde les cases rouges et corrige en cliquant sur une lettre.</strong>`;
    document.getElementById("sc-combo").textContent = `🔥 0`;
  }
}

/* STEP 4: DICTATION (KEYBOARD + PAPER MODE) */
let dcItems = [], dcIdx = 0, dcScore = 0, dcCombo = 0, dcMaxCombo = 0, dcRecap = [], dcHintLevel = 0, dcResolved = false, dcFirstTry = true, activeInputEl = null;
let dcSessionMeta = { isFinale: false, isMistakeReview: false, isSubsetRetry: false, isPaperMode: false, preservedNext: null, listId: null, tier: 3, tierKey: null };
let dcCatchUp = {
  active: false,
  queue: [],
  totalInitial: 0,
  completedCount: 0,
  firstPassScore: 0,
  firstPassTotal: 0,
  firstPassMaxCombo: 0,
  firstPassRecap: []
};
function resetDcCatchUp() {
  dcCatchUp = {
    active: false,
    queue: [],
    totalInitial: 0,
    completedCount: 0,
    firstPassScore: 0,
    firstPassTotal: 0,
    firstPassMaxCombo: 0,
    firstPassRecap: []
  };
}
let paperState = {
  listId: null,
  words: [],
  index: 0,
  phase: "dictate",
  aiRows: null,
  results: []
};

function setPaperKeyboardVisibility(isPaper) {
  const showPaper = Boolean(isPaper);
  const paperPane = document.getElementById("dc-paper-pane");
  if (paperPane) paperPane.classList.toggle("hidden", !showPaper);

  const dcForm = document.getElementById("dc-form");
  if (dcForm) dcForm.classList.toggle("hidden", showPaper);

  const dcClue = document.getElementById("dc-clue");
  if (dcClue) dcClue.classList.toggle("hidden", showPaper);

  const dcSentence = document.getElementById("dc-sentence");
  if (dcSentence) dcSentence.classList.toggle("hidden", showPaper);

  const dcSpeak = document.getElementById("dc-speak");
  if (dcSpeak) dcSpeak.classList.toggle("hidden", showPaper);

  const dcBadges = document.getElementById("dc-badges");
  if (dcBadges) dcBadges.classList.toggle("hidden", showPaper);

  const dcComboEl = document.getElementById("dc-combo");
  if (dcComboEl) dcComboEl.classList.toggle("hidden", showPaper);

  if (showPaper) {
    const cuBanner = document.getElementById("dc-catchup-banner");
    if (cuBanner) {
      cuBanner.classList.add("hidden");
      cuBanner.innerHTML = "";
    }
    const dcFb = document.getElementById("dc-feedback");
    if (dcFb) {
      dcFb.classList.add("hidden");
      dcFb.innerHTML = "";
    }
    const dcFooter = document.getElementById("dc-sticky-footer");
    if (dcFooter) dcFooter.classList.add("hidden");
    const dcTtsNote = document.getElementById("dc-tts-note");
    if (dcTtsNote) dcTtsNote.classList.add("hidden");
  }
}

function savePaperGrandDicteeSnapshot() {
  if (!dcSessionMeta.isFinale || !dcSessionMeta.tierKey || !paperState.words.length) return;
  if (paperState.index <= 0) return;
  state.grandDicteeSave = state.grandDicteeSave || {};
  state.grandDicteeSave[dcSessionMeta.tierKey] = {
    wordIds: paperState.words.map((w) => w.id),
    index: Math.max(0, Math.min(paperState.index, paperState.words.length - 1)),
    results: [],
    score: 0,
    paperMode: true,
    updatedAt: Date.now()
  };
  saveState();
}

function speakPaperWord(wObj, forceSlow = false) {
  if (!wObj) return false;
  try {
    if (typeof speakWordObj === "function") {
      return Boolean(speakWordObj(wObj, forceSlow));
    }
    if (typeof speakText === "function") {
      return Boolean(speakText((wObj.det || "") + wObj.word, forceSlow));
    }
  } catch (e) {}
  return false;
}

function renderPaperDictateWord(autoSpeak = true) {
  if (!paperState.words.length) return;
  const total = paperState.words.length;
  const i = Math.max(0, Math.min(paperState.index, total - 1));
  paperState.index = i;
  const w = paperState.words[i];

  const srcInfo = getWordListSourceInfo(w);
  const srcBadge = document.getElementById("dc-source-badge");
  if (srcBadge) {
    srcBadge.className = srcInfo.cls;
    srcBadge.textContent = srcInfo.label;
  }

  const counterPrefix = dcSessionMeta.isMistakeReview
    ? "🩹 Cahier · À consolider"
    : dcSessionMeta.isFinale
      ? "🏆 Grande Dictée (Cahier)"
      : "📓 Dictée Cahier";
  const counterEl = document.getElementById("dc-counter");
  if (counterEl) counterEl.textContent = `${counterPrefix} ${i + 1} / ${total}`;
  const progEl = document.getElementById("dc-progress");
  if (progEl) progEl.style.width = `${Math.round(((i + 1) / total) * 100)}%`;

  const stepLbl = document.getElementById("dc-paper-step-label");
  if (stepLbl) stepLbl.textContent = `Mot N°${i + 1} / ${total}`;

  const ctxEl = document.getElementById("dc-paper-context");
  if (ctxEl) {
    const detBadge = w.det ? `<span class="tier-pill">Article : <strong>${escHtml(w.det.trim())}</strong></span>` : "";
    const femBadge = w.fem ? `<span class="tier-pill">⚥ Masculin + Féminin</span>` : "";
    const prioBadge = isWordPrioritized(w) ? `<span class="priority-review-pill">🔁 À consolider</span>` : "";
    const clueTxt = redactWordInText(w.clue, w);
    const sentTxt = redactWordInText(w.sentence, w);
    const voiceOffNote = state.voiceEnabled === false
      ? `<div class="subtle-note">🔇 Voix coupée : utilise l'indice ci-dessus ou réactive 🔊 en haut.</div>`
      : "";
    ctxEl.innerHTML = `
      <div class="meta-badges">
        <span class="cat-pill cat-${w.cat}">${CAT_LABELS[w.cat]}</span>
        <span class="tier-pill tier-${w.tier || 1}">${TIER_LABELS[w.tier || 1]}</span>
        ${detBadge}${femBadge}${prioBadge}
      </div>
      <div class="clue-box">🔎 <strong>Indice :</strong> ${escHtml(clueTxt)}</div>
      <div class="sentence-box">💬 ${escHtml(sentTxt)}</div>
      ${voiceOffNote}
    `;
  }

  const hintTip = document.getElementById("dc-paper-hint-tip");
  if (hintTip) {
    hintTip.classList.add("hidden");
    hintTip.innerHTML = "";
  }

  const prevBtn = document.getElementById("dc-paper-prev");
  if (prevBtn) prevBtn.disabled = i === 0;
  const nextBtn = document.getElementById("dc-paper-next");
  if (nextBtn) nextBtn.classList.toggle("hidden", i >= total - 1);

  if (autoSpeak) speakPaperWord(w, false);
}

function refreshPaperAiControlsUI() {
  const hasKey = Boolean(String(state.geminiApiKey || "").trim());
  const noKeyBox = document.getElementById("dc-paper-no-key-box");
  if (noKeyBox) noKeyBox.classList.toggle("hidden", hasKey);

  const aiStatus = document.getElementById("dc-paper-ai-status");
  if (aiStatus) {
    aiStatus.textContent = hasKey
      ? "✨ IA photo prête ! Prends une photo claire du cahier ou choisis une image dans ta galerie."
      : "🔑 Clé Gemini non configurée : ajoute une clé dans les Réglages pour l'analyse photo IA, ou corrige directement hors-ligne ci-dessous.";
  }
}

function enterPaperGradePhase() {
  if (typeof stopSpeech === "function") stopSpeech();
  paperState.phase = "grade";

  const dictPane = document.getElementById("dc-paper-dictate");
  if (dictPane) dictPane.classList.add("hidden");
  const gradePane = document.getElementById("dc-paper-grade");
  if (gradePane) gradePane.classList.remove("hidden");

  const counterEl = document.getElementById("dc-counter");
  if (counterEl) counterEl.textContent = `📝 Correction sur cahier (${paperState.words.length} mots)`;
  const progEl = document.getElementById("dc-progress");
  if (progEl) progEl.style.width = "100%";

  const loadingEl = document.getElementById("dc-paper-photo-loading");
  if (loadingEl) loadingEl.classList.add("hidden");
  const errEl = document.getElementById("dc-paper-photo-error");
  if (errEl) {
    errEl.classList.add("hidden");
    errEl.textContent = "";
  }

  refreshPaperAiControlsUI();
}

function resizePaperImageToJpeg(file, maxDim = 1600, quality = 0.85) {
  const resizeExecutor = (resolve, reject) => {
    if (!file) {
      reject(new Error("Aucun fichier image sélectionné."));
      return;
    }
    const reader = new window.FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire le fichier image."));
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new window.Image();
      img.onerror = () => reject(new Error("Image illisible ou format non supporté."));
      img.onload = () => {
        try {
          let w = img.naturalWidth || img.width || 1;
          let h = img.naturalHeight || img.height || 1;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.max(1, Math.round((h * maxDim) / w));
              w = maxDim;
            } else {
              w = Math.max(1, Math.round((w * maxDim) / h));
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Traitement d'image indisponible sur cet appareil."));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const jpegDataUrl = canvas.toDataURL("image/jpeg", quality);
          const base64Jpeg = jpegDataUrl.split(",")[1] || "";
          resolve({ dataUrl: jpegDataUrl, base64Jpeg });
        } catch (err) {
          reject(err);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };
  return new Promise(resizeExecutor);
}

function extractGeminiOutputsText(data) {
  if (!data || typeof data !== "object") return "";
  if (typeof data.output_text === "string" && data.output_text.trim()) return data.output_text.trim();

  const collectParts = (list, outArr) => {
    if (!Array.isArray(list)) return;
    list.forEach((part) => {
      if (!part) return;
      if (typeof part === "string" && part.trim()) outArr.push(part);
      else if (typeof part.text === "string" && part.text.trim()) outArr.push(part.text);
    });
  };

  // Interactions API primary response shape: steps[] -> model_output -> content[]
  const steps = Array.isArray(data.steps) ? data.steps : [];
  if (steps.length) {
    const modelChunks = [];
    const fallbackChunks = [];
    steps.forEach((st) => {
      if (!st || typeof st !== "object") return;
      const target = (!st.type || st.type === "model_output") ? modelChunks : fallbackChunks;
      if (typeof st.text === "string" && st.text.trim()) target.push(st.text);
      collectParts(st.content, target);
      collectParts(st.parts, target);
    });
    if (modelChunks.length) return modelChunks.join("\n").trim();
    if (fallbackChunks.length) return fallbackChunks.join("\n").trim();
  }

  // Alternate / legacy Interactions outputs[] shape
  const outputs = Array.isArray(data.outputs) ? data.outputs : [];
  const chunks = [];
  outputs.forEach((out) => {
    if (!out) return;
    if (typeof out === "string" && out.trim()) {
      chunks.push(out);
    } else if (typeof out.text === "string" && out.text.trim()) {
      chunks.push(out.text);
    } else {
      collectParts(out.content, chunks);
      collectParts(out.parts, chunks);
    }
  });
  if (chunks.length) return chunks.join("\n").trim();

  // generateContent candidates[] fallback shape
  const candidates = Array.isArray(data.candidates) ? data.candidates : [];
  candidates.forEach((cand) => {
    if (!cand || typeof cand !== "object") return;
    collectParts(cand.content?.parts, chunks);
    collectParts(cand.content, chunks);
  });
  return chunks.join("\n").trim();
}

function extractGeminiApiError(data, status) {
  const errObj = Array.isArray(data)
    ? (data.find((entry) => entry && entry.error)?.error || null)
    : (data && typeof data === "object" ? data.error : null);
  const message = String(errObj?.message || (status ? `HTTP ${status}` : "Erreur inconnue")).trim();
  const details = Array.isArray(errObj?.details) ? errObj.details : [];
  const reasonEntry = details.find((d) => d && typeof d.reason === "string" && d.reason);
  const reason = String(reasonEntry?.reason || errObj?.status || "").trim();
  return { message, reason };
}

function parseGeminiTranscriptionJson(rawText) {
  try {
    let txt = String(rawText || "").trim();
    if (!txt) {
      throw new Error("Réponse vide de l'IA.");
    }
    const fenceMatch = txt.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch && fenceMatch[1]) {
      txt = fenceMatch[1].trim();
    }
    const firstBrace = txt.indexOf("{");
    const lastBrace = txt.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      txt = txt.slice(firstBrace, lastBrace + 1);
    }
    const parsed = JSON.parse(txt);
    if (!parsed || !Array.isArray(parsed.transcriptions)) {
      throw new Error("Réponse JSON Gemini sans tableau transcriptions.");
    }
    return parsed.transcriptions;
  } catch (err) {
    if (err && typeof err === "object") err.isParseError = true;
    throw err;
  }
}

function isPaperWordMatch(wObj, rawHandwritten) {
  const cleaned = stripAccidentalDet(rawHandwritten, wObj.det);
  if (!cleaned) return { ok: false, cleaned };
  const mainMatch = cleaned === wObj.word || (Array.isArray(wObj.alt) && wObj.alt.includes(cleaned));
  if (mainMatch) return { ok: true, cleaned };
  if (wObj.fem) {
    const pairCandidates = [
      `${wObj.word} / ${wObj.fem}`,
      `${wObj.word}, ${wObj.fem}`,
      `${wObj.word} ${wObj.fem}`,
      `${wObj.word}-${wObj.fem}`
    ];
    if (pairCandidates.includes(cleaned)) {
      return { ok: true, cleaned };
    }
  }
  return { ok: false, cleaned };
}

function updatePaperChecklistSummary() {
  const total = paperState.words.length;
  const okCount = paperState.results.filter((val) => val === true).length;
  const scoreEl = document.getElementById("dc-paper-score-live");
  if (scoreEl) scoreEl.textContent = `${okCount} / ${total} réussis`;

  const rowsWrap = document.getElementById("dc-paper-check-rows");
  if (!rowsWrap) return;
  rowsWrap.querySelectorAll("[data-paper-row]").forEach((row) => {
    const idx = Number(row.dataset.paperRow);
    const val = paperState.results[idx];
    row.classList.toggle("is-ok", val === true);
    row.classList.toggle("is-ko", val === false);
    const okBtn = row.querySelector(".paper-btn-ok");
    const koBtn = row.querySelector(".paper-btn-ko");
    if (okBtn) {
      okBtn.classList.toggle("is-selected", val === true);
      okBtn.classList.toggle("is-active", val === true);
    }
    if (koBtn) {
      koBtn.classList.toggle("is-selected", val === false);
      koBtn.classList.toggle("is-active", val === false);
    }
  });
}

function openPaperChecklist(aiRows = null) {
  const checklistEl = document.getElementById("dc-paper-checklist");
  const rowsWrap = document.getElementById("dc-paper-check-rows");
  if (!checklistEl || !rowsWrap) return;

  paperState.aiRows = Array.isArray(aiRows) ? aiRows : null;
  paperState.results = paperState.words.map((_, idx) => {
    if (paperState.aiRows && paperState.aiRows[idx]) {
      return Boolean(paperState.aiRows[idx].matched);
    }
    return null;
  });

  rowsWrap.innerHTML = "";
  paperState.words.forEach((w, idx) => {
    const aiInfo = paperState.aiRows ? paperState.aiRows[idx] : null;
    const val = paperState.results[idx];
    const rowCls = val === true ? "is-ok" : val === false ? "is-ko" : "";
    let diffBlockHtml = "";
    if (aiInfo) {
      if (!aiInfo.handwritten) {
        diffBlockHtml = `<div class="paper-check-diff"><span class="subtle-note">📷 Non repéré sur la photo — vérifie sur ton cahier !</span></div>`;
      } else if (!aiInfo.matched) {
        const diff = renderLcsDiff(w.word, aiInfo.handwritten);
        diffBlockHtml = `<div class="paper-check-diff"><div class="diff-panel"><div class="diff-line"><span class="diff-label">Lu sur cahier :</span><span>${diff.actHtml}</span></div><div class="diff-line"><span class="diff-label">Attendu :</span><span>${diff.expHtml}</span></div></div></div>`;
      } else {
        diffBlockHtml = `<div class="paper-check-diff"><span class="subtle-note">📷 Lu : « ${escHtml(aiInfo.handwritten)} » ✓</span></div>`;
      }
    } else {
      diffBlockHtml = `<div class="paper-check-diff"><span class="subtle-note">💡 ${escHtml(w.tip)}</span></div>`;
    }

    const row = document.createElement("div");
    row.className = `paper-check-row ${rowCls}`;
    row.dataset.paperRow = String(idx);
    row.innerHTML = `
      <span class="paper-check-num">${idx + 1}</span>
      <div class="paper-check-word">
        <div class="paper-check-expected">${escHtml(w.det || "")}${highlightTrapsHtml(w.word, w.traps)}${w.fem ? " / " + highlightTrapsHtml(w.fem, w.traps) : ""}</div>
      </div>
      <div class="paper-check-btns">
        <button type="button" class="paper-btn-ok ${val === true ? "is-selected is-active" : ""}" data-paper-idx="${idx}" data-paper-val="1">✅ Réussi</button>
        <button type="button" class="paper-btn-ko ${val === false ? "is-selected is-active" : ""}" data-paper-idx="${idx}" data-paper-val="0">❌ À revoir</button>
      </div>
      ${diffBlockHtml}
    `;
    const okBtn = row.querySelector(".paper-btn-ok");
    const koBtn = row.querySelector(".paper-btn-ko");
    if (okBtn) {
      okBtn.addEventListener("click", () => {
        sfx.tap();
        paperState.results[idx] = true;
        updatePaperChecklistSummary();
      });
    }
    if (koBtn) {
      koBtn.addEventListener("click", () => {
        sfx.tap();
        paperState.results[idx] = false;
        updatePaperChecklistSummary();
      });
    }
    rowsWrap.appendChild(row);
  });

  checklistEl.classList.remove("hidden");
  updatePaperChecklistSummary();
}

async function handlePaperPhotoSelected(file) {
  if (!file) return;
  const loadingEl = document.getElementById("dc-paper-photo-loading");
  const previewEl = document.getElementById("dc-paper-photo-preview");
  const errEl = document.getElementById("dc-paper-photo-error");

  if (errEl) {
    errEl.classList.add("hidden");
    errEl.textContent = "";
  }

  const apiKey = String(state.geminiApiKey || "").trim();
  if (!apiKey) {
    refreshPaperAiControlsUI();
    if (errEl) {
      errEl.textContent = "🔑 Clé API Gemini absente : configure ta clé dans ⚙️ Réglages ou clique sur « 👀 Corriger moi-même (hors-ligne) » ci-dessous.";
      errEl.classList.remove("hidden");
    }
    return;
  }

  if (loadingEl) {
    loadingEl.textContent = "🔍 Lecture du cahier en cours...";
    loadingEl.classList.remove("hidden");
  }
  try {
    const imgData = await resizePaperImageToJpeg(file, 1600, 0.85);
    if (previewEl && imgData.dataUrl) {
      previewEl.src = imgData.dataUrl;
      previewEl.classList.remove("hidden");
    }

    const expectedList = paperState.words.map((w, idx) => {
      const full = `${w.det || ""}${w.word}${w.fem ? " / " + w.fem : ""}`;
      return `${idx + 1}. "${w.word}" (attendu : "${full}")`;
    }).join("\n");

    const promptText = [
      "Tu es un lecteur OCR strict d'une dictée écrite à la main par un enfant sur un cahier.",
      "CONSIGNE CRITIQUE : Transcris STRICTEMENT VERBATIM, lettre pour lettre, exactement ce que l'enfant a écrit (accents, majuscules, consonnes doubles/simples, terminaisons et fautes d'orthographe incluses).",
      "NE CORRIGE JAMAIS les fautes de l'enfant. S'il manque un mot ou s'il est illisible, mets \"\".",
      "Retourne UNIQUEMENT un objet JSON valide au format exact :",
      '{"transcriptions":[{"index":1,"expected":"...","handwritten":"..."}]}',
      "",
      "Mots dictés :",
      expectedList
    ].join("\n");

    const GEMINI_INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
    const candidateModels = ["gemini-4-hydrogen", "gemini-3.6-flash", "gemini-2.5-flash"];
    let lastRetryDone = false;
    let data = null;
    for (let mIdx = 0; mIdx < candidateModels.length; ) {
      const modelName = candidateModels[mIdx];
      const resp = await window.fetch(GEMINI_INTERACTIONS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          model: modelName,
          store: false,
          input: [
            { type: "image", data: imgData.base64Jpeg, mime_type: "image/jpeg" },
            { type: "text", text: promptText }
          ],
          generation_config: { temperature: 0.1 }
        })
      });

      const respData = await resp.json().catch(() => null);
      if (resp.ok) {
        data = respData;
        break;
      }

      const apiErr = extractGeminiApiError(respData, resp.status);
      const lowMsg = `${apiErr.reason} ${apiErr.message}`.toLowerCase();
      const isModelIssue = resp.status === 404
        || (resp.status === 400 && (
          lowMsg.includes("model")
          || lowMsg.includes("not found")
          || lowMsg.includes("not supported")
          || lowMsg.includes("unsupported")
        ));
      const isTransientBusy = resp.status === 503 || resp.status === 500 || resp.status === 502 || resp.status === 504 || resp.status === 429;
      const hasNextModel = mIdx < candidateModels.length - 1;

      if (isModelIssue && hasNextModel) {
        mIdx++;
        continue;
      }
      if (isTransientBusy && hasNextModel) {
        if (loadingEl) loadingEl.textContent = "🔍 Serveur occupé, essai d'un autre modèle Gemini...";
        await new Promise((r) => setTimeout(r, 450));
        mIdx++;
        continue;
      }
      if (resp.status === 503 && !lastRetryDone) {
        lastRetryDone = true;
        if (loadingEl) loadingEl.textContent = "🔍 Serveur occupé, nouvelle tentative automatique...";
        await new Promise((r) => setTimeout(r, 1200));
        continue;
      }

      const httpErr = new Error(apiErr.message);
      httpErr.status = resp.status;
      httpErr.reason = apiErr.reason;
      throw httpErr;
    }

    const rawText = extractGeminiOutputsText(data);
    const transcriptions = parseGeminiTranscriptionJson(rawText);
    const aiRows = paperState.words.map((w, idx) => {
      const entry = transcriptions.find((t) => Number(t?.index) === idx + 1) || transcriptions[idx] || null;
      const rawHand = entry && typeof entry.handwritten === "string" ? normalizeSpaces(entry.handwritten) : "";
      const matchRes = isPaperWordMatch(w, rawHand);
      return {
        expected: w.word,
        handwritten: matchRes.cleaned || rawHand,
        matched: matchRes.ok
      };
    });
    openPaperChecklist(aiRows);
  } catch (err) {
    const shortDetail = String(err?.message || "").replace(/\s+/g, " ").trim().slice(0, 140);
    const isInvalidKey400 = Boolean(
      err && err.status === 400 && (
        /api.?key/i.test(String(err.reason || ""))
        || /api key/i.test(String(err.message || ""))
      )
    );
    let msg = "";
    if (err && (err.status === 401 || err.status === 403 || isInvalidKey400)) {
      msg = `🔑 Clé API Gemini invalide ou refusée (HTTP ${err.status}). Vérifie que ta clé AIza... est complète dans ⚙️ Réglages, ou utilise la grille hors-ligne ci-dessous.`;
    } else if (err && err.status === 429) {
      msg = "⏳ Quota Gemini atteint (HTTP 429). Réessaie dans un moment ou utilise la grille hors-ligne ci-dessous.";
    } else if (err && err.status === 503) {
      msg = "⏳ Serveurs Gemini temporairement surchargés (HTTP 503). Réessaie dans quelques secondes ou utilise la grille hors-ligne ci-dessous.";
    } else if (err && err.status) {
      msg = `⚠️ Erreur Gemini (HTTP ${err.status}) : ${shortDetail || "Erreur API"} — tu peux utiliser la grille hors-ligne ci-dessous.`;
    } else if (err && err.isParseError) {
      msg = `⚠️ Réponse IA illisible : ${shortDetail || "Format inattendu"} — tu peux utiliser la grille hors-ligne ci-dessous.`;
    } else {
      msg = `📡 Connexion impossible (hors-ligne ou réseau bloqué)${shortDetail ? ` : ${shortDetail}` : ""} — tu peux corriger hors-ligne ci-dessous.`;
    }
    if (errEl) {
      errEl.textContent = msg;
      errEl.classList.remove("hidden");
    }
    openPaperChecklist(null);
  } finally {
    if (loadingEl) loadingEl.classList.add("hidden");
  }
}

function validateAndFinishPaperDictation() {
  if (!paperState.words.length) return;
  let score = 0;
  const recap = [];
  paperState.words.forEach((w, idx) => {
    const ok = paperState.results[idx] === true;
    state.seen[w.id] = true;
    if (ok) {
      score++;
      clearWordMistake(w.id);
    } else {
      recordWordMistake(w.id);
    }
    const aiRead = paperState.aiRows && paperState.aiRows[idx] ? paperState.aiRows[idx].handwritten : "";
    const note = ok
      ? "📓 Cahier · Réussi"
      : (aiRead ? `📓 Cahier · Lu : ${aiRead} → ${w.word}` : "📓 Cahier · À revoir");
    recap.push({ wordObj: w, ok, note });
  });

  if (dcSessionMeta.isFinale && dcSessionMeta.tierKey && state.grandDicteeSave?.[dcSessionMeta.tierKey]) {
    delete state.grandDicteeSave[dcSessionMeta.tierKey];
  }
  if (score > 0) addQuestProgress(score);
  dcSessionMeta.isPaperMode = true;
  saveState();
  finishSession("dictation", score, paperState.words.length, score, recap);
}

function startPaperDictation(listId, queueWords = null, opts = {}) {
  cancelExerciseAutoAdvance();
  const options = (opts && typeof opts === "object") ? opts : {};
  const targetListId = listId || activeListId;
  if (targetListId) activeListId = targetListId;
  const activeTier = Number(options.tier || state.tierFilter || 3);
  const tierKey = targetListId ? getDicteeTierKey(targetListId, activeTier) : null;

  let words = Array.isArray(queueWords) ? queueWords.filter(Boolean) : [];
  let startIndex = 0;

  if (options.isFinale && targetListId) {
    const l = getListById(targetListId);
    const tierWords = getListWordsForTier(l, activeTier);
    if (!words.length) words = sortWordsWithMistakePriority(tierWords);
    if (options.resume) {
      const svData = options.saveData || getValidGrandDicteeSave(targetListId, activeTier);
      if (svData && svData.save && svData.save.paperMode && svData.words.length) {
        words = svData.words;
        startIndex = Math.max(0, Math.min(svData.index, words.length - 1));
      }
    } else if (tierKey && state.grandDicteeSave?.[tierKey]) {
      delete state.grandDicteeSave[tierKey];
      saveState();
    }
  } else if (options.isMistakeReview && targetListId) {
    if (!words.length) words = getListMistakeWords(targetListId);
  } else if (!words.length && targetListId) {
    words = pickSessionWords(getFilteredWords(targetListId), !options.isSubsetRetry);
  }

  if (!words.length) {
    if (targetListId) renderListHub(targetListId);
    return;
  }

  resetDcCatchUp();
  dcSessionMeta = {
    isFinale: Boolean(options.isFinale),
    isMistakeReview: Boolean(options.isMistakeReview),
    isSubsetRetry: Boolean(options.isSubsetRetry),
    isPaperMode: true,
    preservedNext: options.preservedNext || null,
    listId: targetListId,
    tier: activeTier,
    tierKey: options.isFinale ? tierKey : null
  };

  paperState = {
    listId: targetListId,
    words: words.slice(),
    index: startIndex,
    phase: "dictate",
    aiRows: null,
    results: []
  };

  setPaperKeyboardVisibility(true);
  const dictPane = document.getElementById("dc-paper-dictate");
  if (dictPane) dictPane.classList.remove("hidden");
  const gradePane = document.getElementById("dc-paper-grade");
  if (gradePane) gradePane.classList.add("hidden");
  const checklistEl = document.getElementById("dc-paper-checklist");
  if (checklistEl) checklistEl.classList.add("hidden");
  const previewEl = document.getElementById("dc-paper-photo-preview");
  if (previewEl) {
    previewEl.classList.add("hidden");
    previewEl.removeAttribute("src");
  }
  const errEl = document.getElementById("dc-paper-photo-error");
  if (errEl) {
    errEl.classList.add("hidden");
    errEl.textContent = "";
  }
  const loadEl = document.getElementById("dc-paper-photo-loading");
  if (loadEl) loadEl.classList.add("hidden");
  const camIn = document.getElementById("dc-paper-camera");
  if (camIn) camIn.value = "";
  const galIn = document.getElementById("dc-paper-gallery");
  if (galIn) galIn.value = "";

  hideAzertyKeyboard();
  showScreen("screen-dictation");
  renderPaperDictateWord(true);
}

function startDictation(arg = null) {
  cancelExerciseAutoAdvance();
  resetDcCatchUp();
  let poolOverride = null;
  let isFinale = false;
  let resume = false;
  let isMistakeReview = false;
  let isSubsetRetry = false;
  let preservedNext = null;
  let targetListId = activeListId;

  if (Array.isArray(arg)) {
    poolOverride = arg;
  } else if (arg && typeof arg === "object") {
    if (Array.isArray(arg.pool)) poolOverride = arg.pool;
    isFinale = Boolean(arg.isFinale);
    resume = Boolean(arg.resume);
    isMistakeReview = Boolean(arg.isMistakeReview);
    isSubsetRetry = Boolean(arg.isSubsetRetry);
    preservedNext = arg.preservedNext || null;
    if (arg.listId) targetListId = arg.listId;
  }

  const activeTier = Number(state.tierFilter || 3);
  const tierKey = targetListId ? getDicteeTierKey(targetListId, activeTier) : null;

  if (isFinale && targetListId) {
    const l = getListById(targetListId);
    const tierWords = getListWordsForTier(l, activeTier);
    if (!tierWords.length) return;
    dcSessionMeta = { isFinale: true, isMistakeReview: false, isSubsetRetry: false, isPaperMode: false, preservedNext: null, listId: targetListId, tier: activeTier, tierKey };

    const svData = resume ? getValidGrandDicteeSave(targetListId, activeTier) : null;
    if (svData && !svData.save?.paperMode) {
      const restoredRecap = (svData.save.results || []).map((r) => {
        const wObj = (r && r.id) ? (tierWords.find((tw) => tw.id === r.id) || findWordById(r.id)) : null;
        return wObj ? { wordObj: wObj, ok: Boolean(r.ok), note: r.note || `${wObj.det || ""}${wObj.word}` } : null;
      }).filter(Boolean);
      if (svData.catchUpWords && svData.catchUpWords.length > 0) {
        dcCatchUp = {
          active: true,
          queue: svData.catchUpWords.slice(),
          totalInitial: Math.max(svData.catchUpWords.length, Number(svData.save.catchUp?.totalInitial || 0) || 0),
          completedCount: Math.max(0, Number(svData.save.catchUp?.completedCount || 0) || 0),
          firstPassScore: Math.max(0, Number(svData.save.score || 0) || 0),
          firstPassTotal: svData.words.length,
          firstPassMaxCombo: Math.max(0, Number(svData.save.maxCombo || 0) || 0),
          firstPassRecap: restoredRecap
        };
        dcItems = dcCatchUp.queue;
        dcIdx = 0;
        dcScore = dcCatchUp.firstPassScore;
        dcCombo = 0;
        dcMaxCombo = dcCatchUp.firstPassMaxCombo;
        dcRecap = restoredRecap.slice();
      } else {
        dcItems = svData.words;
        dcIdx = svData.index;
        dcScore = svData.save.score;
        dcCombo = 0;
        dcMaxCombo = Math.max(0, Number(svData.save.maxCombo || 0) || 0);
        dcRecap = restoredRecap;
      }
    } else {
      if (tierKey && state.grandDicteeSave?.[tierKey]) {
        delete state.grandDicteeSave[tierKey];
        saveState();
      }
      dcItems = sortWordsWithMistakePriority(tierWords);
      dcIdx = 0; dcScore = 0; dcCombo = 0; dcMaxCombo = 0; dcRecap = [];
    }
  } else if (isMistakeReview) {
    const pool = Array.isArray(poolOverride) ? poolOverride.slice() : getListMistakeWords(targetListId);
    if (!pool.length) return;
    dcSessionMeta = { isFinale: false, isMistakeReview: true, isSubsetRetry, isPaperMode: false, preservedNext, listId: targetListId, tier: activeTier, tierKey: null };
    dcItems = sortWordsWithMistakePriority(pool);
    dcIdx = 0; dcScore = 0; dcCombo = 0; dcMaxCombo = 0; dcRecap = [];
  } else {
    const pool = poolOverride || getFilteredWords(targetListId);
    if (!pool.length) return;
    dcSessionMeta = { isFinale: false, isMistakeReview: false, isSubsetRetry, isPaperMode: false, preservedNext, listId: targetListId, tier: activeTier, tierKey: null };
    dcItems = pickSessionWords(pool, !isSubsetRetry);
    dcIdx = 0; dcScore = 0; dcCombo = 0; dcMaxCombo = 0; dcRecap = [];
  }

  setPaperKeyboardVisibility(false);
  const dcFooter = document.getElementById("dc-sticky-footer");
  if (dcFooter) dcFooter.classList.remove("hidden");
  showScreen("screen-dictation");
  renderDictationItem();
}

function startReviewMistakesMode(listId) {
  const l = getListById(listId);
  if (!l) return;
  const mistakes = getListMistakeWords(listId);
  if (!mistakes.length) {
    renderListHub(listId);
    return;
  }
  isGlobalReviewMode = false;
  activeListId = l.id;
  startDictation({ isMistakeReview: true, listId: l.id, pool: mistakes });
}

function renderDictationItem() {
  cancelExerciseAutoAdvance();
  dcHintLevel = 0; dcResolved = false; dcFirstTry = true;
  const w = dcItems[dcIdx];
  const srcInfo = getWordListSourceInfo(w);
  const srcBadge = document.getElementById("dc-source-badge");
  srcBadge.className = srcInfo.cls;
  srcBadge.textContent = srcInfo.label;

  const dcCard = document.querySelector("#screen-dictation .card");
  if (dcCard) dcCard.classList.remove("is-flash-good");

  const catchupBanner = document.getElementById("dc-catchup-banner");
  if (dcCatchUp.active) {
    const cuStep = Math.min(dcCatchUp.totalInitial, dcCatchUp.completedCount + 1);
    const cuPct = dcCatchUp.totalInitial ? Math.round((dcCatchUp.completedCount / dcCatchUp.totalInitial) * 100) : 0;
    document.getElementById("dc-counter").textContent = `🩹 Rattrapage (${cuStep}/${dcCatchUp.totalInitial})`;
    document.getElementById("dc-progress").style.width = `${cuPct}%`;
    if (catchupBanner) {
      const firstPct = dcCatchUp.firstPassTotal
        ? Math.round((dcCatchUp.firstPassScore / dcCatchUp.firstPassTotal) * 100)
        : 0;
      const remCount = dcCatchUp.queue.length;
      const msg = firstPct >= 80
        ? `Bravo, ${firstPct} % sur la dictée ! Maintenant, refais ${remCount > 1 ? `tes ${remCount} mots ratés` : "ton mot raté"} sans faute pour les graver définitivement !`
        : `Rattrapage obligatoire : réussis ${remCount > 1 ? `ces ${remCount} mots` : "ce mot"} sans faute ni indice pour consolider ta dictée !`;
      catchupBanner.innerHTML = `
        <div class="catchup-banner-head">
          <strong>🩹 Rattrapage de tes ${dcCatchUp.totalInitial} erreur${dcCatchUp.totalInitial > 1 ? "s" : ""}</strong>
          <span class="q-counter">${cuStep} / ${dcCatchUp.totalInitial}</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${cuPct}%"></div></div>
        <div class="subtle-note">${escHtml(msg)}</div>
      `;
      catchupBanner.classList.remove("hidden");
    }
  } else {
    const counterPrefix = dcSessionMeta.isMistakeReview
      ? "🩹 À consolider"
      : dcSessionMeta.isFinale
        ? "🏆 Grande Dictée"
        : "Dictée";
    document.getElementById("dc-counter").textContent = `${counterPrefix} ${dcIdx + 1} / ${dcItems.length}`;
    document.getElementById("dc-progress").style.width = `${Math.round((dcIdx / dcItems.length) * 100)}%`;
    if (catchupBanner) {
      catchupBanner.innerHTML = "";
      catchupBanner.classList.add("hidden");
    }
  }
  document.getElementById("dc-combo").textContent = `🔥 ${dcCombo}`;
  document.getElementById("dc-badges").innerHTML = `<span class="cat-pill cat-${w.cat}">${CAT_LABELS[w.cat]}</span><span class="tier-pill tier-${w.tier || 1}">${TIER_LABELS[w.tier || 1]}</span>${isWordPrioritized(w) ? '<span class="priority-review-pill">🔁 À consolider</span>' : ""}${w.note ? `<span class="tier-pill">${escHtml(w.note)}</span>` : ""}`;
  document.getElementById("dc-clue").innerHTML = `🔎 <strong>Indice :</strong> ${escHtml(w.clue)}`;
  document.getElementById("dc-sentence").innerHTML = `💬 ${escHtml(w.sentence)}`;

  const detEl = document.getElementById("dc-det");
  if (w.det) { detEl.textContent = w.det.trim(); detEl.classList.remove("hidden"); }
  else detEl.classList.add("hidden");

  const mainIn = document.getElementById("dc-input-main");
  const femIn = document.getElementById("dc-input-fem");
  mainIn.value = ""; mainIn.disabled = false; mainIn.className = "dict-input";
  femIn.value = ""; femIn.disabled = false; femIn.className = "dict-input";
  document.getElementById("dc-label-main").classList.toggle("hidden", !w.fem);
  document.getElementById("dc-fem-wrap").classList.toggle("hidden", !w.fem);

  document.getElementById("dc-hint-tip").classList.add("hidden");
  document.getElementById("dc-hint-sil").classList.add("hidden");
  document.getElementById("dc-hint-btn").disabled = false;
  document.getElementById("dc-submit-btn").disabled = false;
  const dcFb = document.getElementById("dc-feedback");
  dcFb.classList.add("hidden");
  dcFb.innerHTML = "";
  const dcFooter = document.getElementById("dc-sticky-footer");
  if (dcFooter) dcFooter.classList.add("hidden");
  document.getElementById("dc-next").classList.add("hidden");

  activeInputEl = mainIn;
  azertyTargetInputEl = mainIn;
  configureSpellingInput(mainIn);
  configureSpellingInput(femIn);
  showAzertyKeyboard(mainIn, { label: "✍️ Clavier Azuria · Dictée", submitLabel: "✓ Valider" });

  const spoke = typeof speakWordObj === "function" ? speakWordObj(w) : false;
  const ttsNote = document.getElementById("dc-tts-note");
  if (!spoke) {
    ttsNote.textContent = state.voiceEnabled === false
      ? "🔇 Voix coupée manuellement : utilise la définition ci-dessous ou réactive 🔊 en haut !"
      : "🔇 Synthèse vocale indisponible : utilise la définition et la phrase ci-dessous !";
    ttsNote.classList.remove("hidden");
  } else ttsNote.classList.add("hidden");
  setTimeout(() => {
    try { mainIn.focus({ preventScroll: true }); } catch (e) { mainIn.focus(); }
  }, 60);
}

const AZERTY_ACCENTS_LOWER = ["é", "è", "ê", "ë", "à", "â", "ç", "ù", "û", "ô", "î", "ï", "œ"];
const AZERTY_ACCENTS_UPPER = ["É", "È", "Ê", "Ë", "À", "Â", "Ç", "Ù", "Û", "Ô", "Î", "Ï", "Œ"];
const AZERTY_ROW1 = ["a", "z", "e", "r", "t", "y", "u", "i", "o", "p"];
const AZERTY_ROW2 = ["q", "s", "d", "f", "g", "h", "j", "k", "l", "m"];
const AZERTY_ROW3 = ["w", "x", "c", "v", "b", "n", "'", "-"];

let azertyPreferSystem = false;
let azertyShiftActive = false;
let azertyBuilt = false;
let azertyTargetInputEl = null;
let azertyCurrentOpts = {};
let azertyBackDelayTimer = null;
let azertyBackRepeatTimer = null;

function isAzertyModeActive() {
  if (azertyPreferSystem) return false;
  const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  const touchPts = (typeof navigator !== "undefined" && Number(navigator.maxTouchPoints || 0)) > 0;
  return Boolean(coarse || touchPts || window.innerWidth <= 960);
}

function clearAzertyBackspaceTimers() {
  if (azertyBackDelayTimer) {
    clearTimeout(azertyBackDelayTimer);
    azertyBackDelayTimer = null;
  }
  if (azertyBackRepeatTimer) {
    clearInterval(azertyBackRepeatTimer);
    azertyBackRepeatTimer = null;
  }
}

function isAzertyForbiddenInput(inputEl) {
  if (!inputEl) return false;
  return Boolean(
    inputEl.id === "cloud-email" ||
    inputEl.id === "cloud-password" ||
    inputEl.id === "dc-paper-camera" ||
    inputEl.id === "dc-paper-gallery" ||
    inputEl.id === "settings-gemini-key" ||
    (typeof inputEl.closest === "function" && (
      inputEl.closest("#modal-settings") ||
      inputEl.closest("#dc-paper-pane") ||
      inputEl.closest("#modal-vocab-custom")
    ))
  );
}

function azertyGetActiveInput() {
  const candidate = azertyTargetInputEl || activeInputEl;
  const activeScreenEl = document.getElementById(currentScreen);
  if (
    candidate &&
    !isAzertyForbiddenInput(candidate) &&
    !candidate.disabled &&
    document.contains(candidate) &&
    (!activeScreenEl || activeScreenEl.contains(candidate)) &&
    !candidate.closest(".hidden")
  ) {
    return candidate;
  }
  if (currentScreen === "screen-learn") {
    const pane = document.getElementById("learn-flashcards-pane");
    const writeForm = document.getElementById("fc-write-form");
    if (pane && !pane.classList.contains("hidden") && writeForm && !writeForm.classList.contains("hidden")) {
      const femWrap = document.getElementById("fc-write-fem-wrap");
      const femIn = document.getElementById("fc-write-fem");
      const mainIn = document.getElementById("fc-write-input");
      if (activeInputEl === femIn && femWrap && !femWrap.classList.contains("hidden") && femIn && !femIn.disabled) return femIn;
      if (mainIn && !mainIn.disabled) return mainIn;
    }
    return null;
  }
  if (currentScreen === "screen-dictation") {
    const paperPane = document.getElementById("dc-paper-pane");
    if (dcSessionMeta.isPaperMode || (paperPane && !paperPane.classList.contains("hidden"))) {
      return null;
    }
    const retype = document.getElementById("dc-retype-input");
    if (retype && !retype.disabled) return retype;
    const mainIn = document.getElementById("dc-input-main");
    if (mainIn && !mainIn.disabled) return mainIn;
  }
  if (currentScreen === "screen-belt-play") {
    const conjIn = document.getElementById("bp-conj-input");
    if (conjIn && !conjIn.disabled) return conjIn;
  }
  return null;
}

function configureSpellingInput(inputEl) {
  if (!inputEl) return;
  inputEl.setAttribute("autocomplete", "off");
  inputEl.setAttribute("autocorrect", "off");
  inputEl.setAttribute("autocapitalize", "none");
  inputEl.setAttribute("spellcheck", "false");
  inputEl.setAttribute("data-gramm", "false");
  inputEl.setAttribute("inputmode", isAzertyModeActive() ? "none" : "text");
  if (!inputEl.dataset.azBound) {
    inputEl.dataset.azBound = "1";
    inputEl.addEventListener("paste", (e) => {
      e.preventDefault();
    });
    inputEl.addEventListener("drop", (e) => {
      e.preventDefault();
    });
    inputEl.addEventListener("focus", (e) => {
      activeInputEl = e.target;
      azertyTargetInputEl = e.target;
      if (isAzertyModeActive() && !e.target.disabled) {
        showAzertyKeyboard(e.target, azertyCurrentOpts);
      } else if (!isAzertyModeActive()) {
        setTimeout(() => { try { e.target.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (err) {} }, 220);
      }
    });
  }
}

function updateAzertyShiftKeys() {
  const kbd = document.getElementById("azerty-kbd");
  if (!kbd) return;
  kbd.querySelectorAll("[data-az-char]").forEach((btn) => {
    const ch = azertyShiftActive ? (btn.dataset.azUpper || btn.dataset.azLower) : btn.dataset.azLower;
    if (ch) btn.textContent = ch;
  });
  const shiftBtn = kbd.querySelector('[data-az-act="shift"]');
  if (shiftBtn) shiftBtn.classList.toggle("is-shifted", azertyShiftActive);
}

function azertyInsertText(text) {
  const target = azertyGetActiveInput();
  if (!target || target.disabled) return;
  const start = target.selectionStart ?? target.value.length;
  const end = target.selectionEnd ?? target.value.length;
  target.value = target.value.slice(0, start) + text + target.value.slice(end);
  const pos = start + text.length;
  try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
  try { target.setSelectionRange(pos, pos); } catch (err) {}
  target.dispatchEvent(new Event("input", { bubbles: true }));
}

function azertyBackspaceAtCursor() {
  const target = azertyGetActiveInput();
  if (!target || target.disabled) return;
  const start = target.selectionStart ?? target.value.length;
  const end = target.selectionEnd ?? target.value.length;
  if (start === 0 && end === 0) return;
  let nextPos = start;
  if (end > start) {
    target.value = target.value.slice(0, start) + target.value.slice(end);
    nextPos = start;
  } else {
    const chars = Array.from(target.value.slice(0, start));
    const removed = chars.pop() || "";
    target.value = chars.join("") + target.value.slice(end);
    nextPos = Math.max(0, start - removed.length);
  }
  try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
  try { target.setSelectionRange(nextPos, nextPos); } catch (err) {}
  target.dispatchEvent(new Event("input", { bubbles: true }));
}

function handleAzertySubmitAction() {
  const target = azertyGetActiveInput();
  if (currentScreen === "screen-learn") {
    const mainIn = document.getElementById("fc-write-input");
    const femWrap = document.getElementById("fc-write-fem-wrap");
    const femIn = document.getElementById("fc-write-fem");
    if (femWrap && !femWrap.classList.contains("hidden") && femIn && !femIn.disabled && !femIn.value.trim() && target === mainIn) {
      activeInputEl = femIn;
      azertyTargetInputEl = femIn;
      sfx.tap();
      try { femIn.focus({ preventScroll: true }); } catch (err) { femIn.focus(); }
      return;
    }
  }
  if (currentScreen === "screen-dictation") {
    const paperPane = document.getElementById("dc-paper-pane");
    if (dcSessionMeta.isPaperMode || (paperPane && !paperPane.classList.contains("hidden"))) {
      return;
    }
    const mainIn = document.getElementById("dc-input-main");
    const femWrap = document.getElementById("dc-fem-wrap");
    const femIn = document.getElementById("dc-input-fem");
    if (!dcResolved && femWrap && !femWrap.classList.contains("hidden") && femIn && !femIn.disabled && !femIn.value.trim() && target === mainIn) {
      activeInputEl = femIn;
      azertyTargetInputEl = femIn;
      sfx.tap();
      try { femIn.focus({ preventScroll: true }); } catch (err) { femIn.focus(); }
      return;
    }
  }
  if (target && target.id === "dc-retype-input") {
    target.dispatchEvent(new Event("input", { bubbles: true }));
    if (target.disabled && exerciseAutoAdvanceFn) {
      flushExerciseAutoAdvance();
    } else {
      target.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true }));
    }
    return;
  }
  if (azertyCurrentOpts && typeof azertyCurrentOpts.onSubmit === "function") {
    azertyCurrentOpts.onSubmit();
    return;
  }
  const form = target
    ? (target.form || target.closest("form"))
    : (currentScreen === "screen-learn"
      ? document.getElementById("fc-write-form")
      : currentScreen === "screen-dictation"
        ? document.getElementById("dc-form")
        : document.querySelector("#bp-stage form"));
  if (form) {
    if (typeof form.requestSubmit === "function") form.requestSubmit();
    else form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
  }
}

function createAzertyCharButton(lowerCh, upperCh, extraClass = "") {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `azerty-key${extraClass ? " " + extraClass : ""}`;
  btn.dataset.azChar = "1";
  btn.dataset.azLower = lowerCh;
  btn.dataset.azUpper = upperCh || lowerCh;
  btn.textContent = lowerCh;
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const out = azertyShiftActive ? btn.dataset.azUpper : btn.dataset.azLower;
    sfx.tap();
    azertyInsertText(out);
    if (azertyShiftActive && btn.dataset.azUpper !== btn.dataset.azLower) {
      azertyShiftActive = false;
      updateAzertyShiftKeys();
    }
  });
  btn.addEventListener("click", (e) => e.preventDefault());
  return btn;
}

function ensureAzertyKeyboardBuilt() {
  if (azertyBuilt) return;
  const kbd = document.getElementById("azerty-kbd");
  if (!kbd) return;
  azertyBuilt = true;

  const accRow = kbd.querySelector('[data-az-row="accents"]');
  const r1 = kbd.querySelector('[data-az-row="row1"]');
  const r2 = kbd.querySelector('[data-az-row="row2"]');
  const r3 = kbd.querySelector('[data-az-row="row3"]');

  if (accRow) {
    AZERTY_ACCENTS_LOWER.forEach((ch, idx) => {
      accRow.appendChild(createAzertyCharButton(ch, AZERTY_ACCENTS_UPPER[idx], "azerty-key-accent"));
    });
  }
  if (r1) {
    AZERTY_ROW1.forEach((ch) => r1.appendChild(createAzertyCharButton(ch, ch.toUpperCase())));
  }
  if (r2) {
    AZERTY_ROW2.forEach((ch) => r2.appendChild(createAzertyCharButton(ch, ch.toUpperCase())));
  }
  if (r3) {
    const shiftBtn = document.createElement("button");
    shiftBtn.type = "button";
    shiftBtn.className = "azerty-key azerty-key-fn";
    shiftBtn.dataset.azAct = "shift";
    shiftBtn.setAttribute("aria-label", "Majuscule");
    shiftBtn.textContent = "⇧";
    shiftBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      sfx.tap();
      azertyShiftActive = !azertyShiftActive;
      updateAzertyShiftKeys();
    });
    shiftBtn.addEventListener("click", (e) => e.preventDefault());
    r3.appendChild(shiftBtn);

    AZERTY_ROW3.forEach((ch) => {
      const up = /[a-z]/.test(ch) ? ch.toUpperCase() : ch;
      r3.appendChild(createAzertyCharButton(ch, up));
    });

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "azerty-key azerty-key-fn";
    backBtn.dataset.azAct = "backspace";
    backBtn.setAttribute("aria-label", "Effacer");
    backBtn.textContent = "⌫";
    backBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      clearAzertyBackspaceTimers();
      sfx.tap();
      azertyBackspaceAtCursor();
      azertyBackDelayTimer = setTimeout(() => {
        azertyBackRepeatTimer = setInterval(() => {
          azertyBackspaceAtCursor();
        }, 65);
      }, 380);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((evtName) => {
      backBtn.addEventListener(evtName, clearAzertyBackspaceTimers);
    });
    backBtn.addEventListener("click", (e) => e.preventDefault());
    r3.appendChild(backBtn);
  }

  const spaceBtn = kbd.querySelector('[data-az-act="space"]');
  if (spaceBtn) {
    spaceBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      sfx.tap();
      azertyInsertText(" ");
    });
    spaceBtn.addEventListener("click", (e) => e.preventDefault());
  }

  const submitBtn = document.getElementById("azerty-kbd-submit");
  if (submitBtn) {
    submitBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
    }, { passive: false });
    submitBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      handleAzertySubmitAction();
    });
    submitBtn.addEventListener("click", (e) => e.preventDefault());
  }

  const sysBtn = document.getElementById("azerty-sys-toggle");
  if (sysBtn) {
    sysBtn.addEventListener("click", () => {
      sfx.tap();
      azertyPreferSystem = true;
      const t = azertyGetActiveInput();
      document.querySelectorAll("#fc-write-input, #fc-write-fem, #dc-input-main, #dc-input-fem, #dc-retype-input, #bp-conj-input").forEach((el) => {
        configureSpellingInput(el);
      });
      hideAzertyKeyboard();
      const restoreBtn = document.getElementById("azerty-restore-btn");
      if (restoreBtn && t && !t.disabled) restoreBtn.classList.remove("hidden");
      if (t && !t.disabled) {
        try { t.focus(); } catch (err) {}
      }
    });
  }

  const restoreBtn = document.getElementById("azerty-restore-btn");
  if (restoreBtn) {
    restoreBtn.addEventListener("click", () => {
      sfx.tap();
      azertyPreferSystem = false;
      restoreBtn.classList.add("hidden");
      syncAzertyKeyboardForActiveScreen();
      const t = azertyGetActiveInput();
      if (t && !t.disabled) {
        try { t.focus({ preventScroll: true }); } catch (err) { t.focus(); }
      }
    });
  }
}

function showAzertyKeyboard(inputEl, opts = {}) {
  if (isAzertyForbiddenInput(inputEl)) {
    hideAzertyKeyboard();
    return false;
  }
  ensureAzertyKeyboardBuilt();
  azertyCurrentOpts = opts || {};
  if (inputEl) {
    activeInputEl = inputEl;
    azertyTargetInputEl = inputEl;
    configureSpellingInput(inputEl);
  }
  const kbd = document.getElementById("azerty-kbd");
  const restoreBtn = document.getElementById("azerty-restore-btn");
  const isActiveInput = Boolean(inputEl && !inputEl.disabled);
  if (!isAzertyModeActive() || !isActiveInput) {
    if (kbd) kbd.classList.add("hidden");
    document.body.classList.remove("has-azerty-kbd");
    if (restoreBtn) restoreBtn.classList.toggle("hidden", !(azertyPreferSystem && isActiveInput));
    return false;
  }

  const lblEl = document.getElementById("azerty-kbd-label");
  if (lblEl) lblEl.textContent = azertyCurrentOpts.label || "✍️ Clavier Azuria";
  const subEl = document.getElementById("azerty-kbd-submit");
  if (subEl) subEl.textContent = azertyCurrentOpts.submitLabel || "✓ Valider";
  azertyShiftActive = false;
  updateAzertyShiftKeys();
  if (kbd) kbd.classList.remove("hidden");
  document.body.classList.add("has-azerty-kbd");
  if (restoreBtn) restoreBtn.classList.add("hidden");
  return true;
}

function hideAzertyKeyboard() {
  clearAzertyBackspaceTimers();
  azertyShiftActive = false;
  const kbd = document.getElementById("azerty-kbd");
  if (kbd) kbd.classList.add("hidden");
  document.body.classList.remove("has-azerty-kbd");
  const restoreBtn = document.getElementById("azerty-restore-btn");
  if (restoreBtn) restoreBtn.classList.add("hidden");
}

function syncAzertyKeyboardForActiveScreen() {
  if (currentScreen === "screen-learn") {
    const pane = document.getElementById("learn-flashcards-pane");
    const writeForm = document.getElementById("fc-write-form");
    if (pane && !pane.classList.contains("hidden") && writeForm && !writeForm.classList.contains("hidden") && learnSession.phase === "write") {
      const mainIn = document.getElementById("fc-write-input");
      const femIn = document.getElementById("fc-write-fem");
      const femWrap = document.getElementById("fc-write-fem-wrap");
      const preferFem = activeInputEl === femIn && femWrap && !femWrap.classList.contains("hidden") && femIn && !femIn.disabled;
      const target = preferFem ? femIn : mainIn;
      if (mainIn) configureSpellingInput(mainIn);
      if (femIn) configureSpellingInput(femIn);
      if (target && !target.disabled) {
        showAzertyKeyboard(target, { label: "✍️ Clavier Azuria · Écriture", submitLabel: "✓ Vérifier" });
        return;
      }
    }
    hideAzertyKeyboard();
    return;
  }
  if (currentScreen === "screen-dictation") {
    const paperPane = document.getElementById("dc-paper-pane");
    if (dcSessionMeta.isPaperMode || (paperPane && !paperPane.classList.contains("hidden"))) {
      hideAzertyKeyboard();
      return;
    }
    const retypeIn = document.getElementById("dc-retype-input");
    if (retypeIn && !retypeIn.disabled) {
      configureSpellingInput(retypeIn);
      showAzertyKeyboard(retypeIn, { label: "✍️ Recopie le mot juste", submitLabel: "✓ Valider" });
      return;
    }
    if (!dcResolved) {
      const mainIn = document.getElementById("dc-input-main");
      const femIn = document.getElementById("dc-input-fem");
      const femWrap = document.getElementById("dc-fem-wrap");
      const preferFem = activeInputEl === femIn && femWrap && !femWrap.classList.contains("hidden") && femIn && !femIn.disabled;
      const target = preferFem ? femIn : mainIn;
      if (mainIn) configureSpellingInput(mainIn);
      if (femIn) configureSpellingInput(femIn);
      if (target && !target.disabled) {
        showAzertyKeyboard(target, { label: "✍️ Clavier Azuria · Dictée", submitLabel: "✓ Valider" });
        return;
      }
    }
    hideAzertyKeyboard();
    return;
  }
  if (currentScreen === "screen-belt-play") {
    const conjIn = document.getElementById("bp-conj-input");
    if (conjIn && !conjIn.disabled) {
      configureSpellingInput(conjIn);
      showAzertyKeyboard(conjIn, { label: "✍️ Clavier Azuria · Conjugaison", submitLabel: "✓ Valider" });
      return;
    }
    hideAzertyKeyboard();
    return;
  }
  hideAzertyKeyboard();
}

function stripAccidentalDet(raw, det) {
  let s = normalizeSpaces(raw);
  if (det) {
    const d = det.trim().toLowerCase();
    if (d.endsWith("'")) { if (s.toLowerCase().startsWith(d)) s = s.slice(d.length).trim(); }
    else if (s.toLowerCase().startsWith(d + " ")) s = s.slice(d.length + 1).trim();
  }
  return s;
}

function insertCharAtCursor(ch) {
  azertyInsertText(ch);
}

function collectKeyboardCatchUpWords(recapList, mistakeReviewMode) {
  const seen = new Set();
  const list = [];
  (Array.isArray(recapList) ? recapList : []).forEach((r) => {
    if (!r || !r.wordObj) return;
    const needs = !r.ok || (Boolean(mistakeReviewMode) && Boolean(r.usedHint));
    if (needs && !seen.has(r.wordObj.id)) {
      seen.add(r.wordObj.id);
      list.push(r.wordObj);
    }
  });
  return list;
}

function saveGrandDicteeProgressSnapshot() {
  if (!dcSessionMeta.isFinale || !dcSessionMeta.tierKey) return;
  if (dcCatchUp.active) {
    if (!dcCatchUp.queue.length) return;
    state.grandDicteeSave = state.grandDicteeSave || {};
    state.grandDicteeSave[dcSessionMeta.tierKey] = {
      wordIds: dcCatchUp.firstPassRecap.map((r) => r.wordObj.id),
      index: dcCatchUp.firstPassTotal,
      results: dcCatchUp.firstPassRecap.map((r) => ({ id: r.wordObj.id, ok: Boolean(r.ok), note: r.note || "" })),
      score: dcCatchUp.firstPassScore,
      maxCombo: dcCatchUp.firstPassMaxCombo,
      paperMode: false,
      catchUp: {
        queueIds: dcCatchUp.queue.map((w) => w.id),
        totalInitial: dcCatchUp.totalInitial,
        completedCount: dcCatchUp.completedCount
      },
      updatedAt: Date.now()
    };
    saveState();
    return;
  }
  const nextIndex = dcIdx + 1;
  if (nextIndex >= dcItems.length) {
    const pendingMissed = collectKeyboardCatchUpWords(dcRecap, dcSessionMeta.isMistakeReview);
    if (!pendingMissed.length) return;
    state.grandDicteeSave = state.grandDicteeSave || {};
    state.grandDicteeSave[dcSessionMeta.tierKey] = {
      wordIds: dcItems.map((it) => it.id),
      index: dcItems.length,
      results: dcRecap.map((r) => ({ id: r.wordObj.id, ok: Boolean(r.ok), note: r.note || "" })),
      score: dcScore,
      maxCombo: dcMaxCombo,
      paperMode: false,
      catchUp: {
        queueIds: pendingMissed.map((w) => w.id),
        totalInitial: pendingMissed.length,
        completedCount: 0
      },
      updatedAt: Date.now()
    };
    saveState();
    return;
  }
  state.grandDicteeSave = state.grandDicteeSave || {};
  state.grandDicteeSave[dcSessionMeta.tierKey] = {
    wordIds: dcItems.map((it) => it.id),
    index: nextIndex,
    results: dcRecap.map((r) => ({ id: r.wordObj.id, ok: Boolean(r.ok), note: r.note || "" })),
    score: dcScore,
    maxCombo: dcMaxCombo,
    paperMode: false,
    updatedAt: Date.now()
  };
  saveState();
}

function advanceKeyboardDictationAfterWord() {
  if (dcCatchUp.active) {
    if (dcCatchUp.queue.length === 0) {
      const fixedCount = dcCatchUp.totalInitial;
      const s = dcCatchUp.firstPassScore;
      const t = dcCatchUp.firstPassTotal;
      const mc = dcCatchUp.firstPassMaxCombo;
      const rec = dcCatchUp.firstPassRecap.slice();
      resetDcCatchUp();
      finishSession("dictation", s, t, mc, rec, { catchUpFixedCount: fixedCount });
      return;
    }
    dcItems = dcCatchUp.queue;
    dcIdx = 0;
    renderDictationItem();
    return;
  }

  if (dcIdx < dcItems.length - 1) {
    dcIdx++;
    renderDictationItem();
    return;
  }

  const missed = collectKeyboardCatchUpWords(dcRecap, dcSessionMeta.isMistakeReview);
  if (!missed.length) {
    finishSession("dictation", dcScore, dcItems.length, dcMaxCombo, dcRecap);
    return;
  }

  dcCatchUp = {
    active: true,
    queue: missed.slice(),
    totalInitial: missed.length,
    completedCount: 0,
    firstPassScore: dcScore,
    firstPassTotal: dcItems.length,
    firstPassMaxCombo: dcMaxCombo,
    firstPassRecap: dcRecap.slice()
  };
  dcItems = dcCatchUp.queue;
  dcIdx = 0;
  saveGrandDicteeProgressSnapshot();
  renderDictationItem();
}

function checkDictationAnswer(e) {
  e.preventDefault();
  if (dcResolved) return;
  const w = dcItems[dcIdx];
  const mainIn = document.getElementById("dc-input-main");
  const femIn = document.getElementById("dc-input-fem");
  const valMain = stripAccidentalDet(mainIn.value, w.det);
  const valFem = w.fem ? normalizeSpaces(femIn.value) : "";
  if (!valMain || (w.fem && !valFem)) { mainIn.focus(); return; }

  if (w.proper && valMain.toLowerCase() === w.word.toLowerCase() && valMain !== w.word) {
    dcFirstTry = false;
    mainIn.className = "dict-input state-warn";
    const fb = document.getElementById("dc-feedback");
    fb.className = "feedback-box warn";
    fb.classList.remove("hidden");
    fb.innerHTML = `<strong>✨ Presque ! C'est un nom propre : ajoute la majuscule au début et revalide !</strong>`;
    sfx.tap();
    mainIn.focus();
    return;
  }

  const mainAltMatched = Array.isArray(w.alt) && w.alt.includes(valMain);
  const mainOk = valMain === w.word || mainAltMatched;
  const femOk = !w.fem || valFem === w.fem;
  const allOk = mainOk && femOk;

  const fb = document.getElementById("dc-feedback");
  const dcFooter = document.getElementById("dc-sticky-footer");
  dcResolved = true;
  state.seen[w.id] = true;
  mainIn.disabled = true; femIn.disabled = true;
  document.getElementById("dc-submit-btn").disabled = true;
  document.getElementById("dc-hint-btn").disabled = true;

  if (allOk) {
    hideAzertyKeyboard();
    mainIn.className = "dict-input state-good";
    if (w.fem) femIn.className = "dict-input state-good";
    let coinsEarned = 0;
    let toastMsg = "✅ Bravo !  ·  Suite →";
    if (dcCatchUp.active) {
      const cleanCatchUpOk = dcHintLevel === 0 && dcFirstTry;
      if (cleanCatchUpOk) {
        clearWordMistake(w.id);
        dcCombo++;
        dcMaxCombo = Math.max(dcMaxCombo, dcCombo);
        state.bestStreak = Math.max(state.bestStreak, dcCombo);
        addXp(12);
        coinsEarned = 3;
        awardCoinsGems(3, 0);
        addQuestProgress(1);
        dcCatchUp.queue.shift();
        dcCatchUp.completedCount++;
        toastMsg = "🩹 Mot corrigé sans faute ! +3 🪙  ·  Suite →";
      } else {
        recordWordMistake(w.id);
        dcCombo = 0;
        const movedWord = dcCatchUp.queue.shift();
        if (movedWord) dcCatchUp.queue.push(movedWord);
        toastMsg = "🔁 Réussi avec aide : ce mot revient à la fin sans indice !  ·  Suite →";
      }
      sfx.ok();
      fb.classList.add("hidden");
      fb.innerHTML = "";
      if (dcFooter) dcFooter.classList.add("hidden");
      document.getElementById("dc-next").classList.add("hidden");
      saveGrandDicteeProgressSnapshot();
      document.getElementById("dc-combo").textContent = `🔥 ${dcCombo}`;
      checkBadges();
      updateTopbar();
      saveState();
      scheduleExerciseAutoAdvance(
        "screen-dictation",
        toastMsg,
        dcHintLevel === 0 && dcFirstTry ? 900 : 1200,
        () => advanceKeyboardDictationAfterWord(),
        document.querySelector("#screen-dictation .card")
      );
      return;
    }

    if (dcSessionMeta.isMistakeReview) {
      if (dcHintLevel === 0) {
        clearWordMistake(w.id);
        dcScore++; dcCombo++;
        dcMaxCombo = Math.max(dcMaxCombo, dcCombo);
        state.bestStreak = Math.max(state.bestStreak, dcCombo);
        addXp(18);
        state.stars += 1;
        coinsEarned = 5;
        awardCoinsGems(5, 0);
        addQuestProgress(1);
      } else {
        recordWordMistake(w.id);
        dcCombo = 0;
        addXp(8);
        coinsEarned = 2;
        awardCoinsGems(2, 0);
      }
    } else if (dcFirstTry && dcHintLevel === 0) {
      clearWordMistake(w.id);
      dcScore++; dcCombo++;
      dcMaxCombo = Math.max(dcMaxCombo, dcCombo);
      state.bestStreak = Math.max(state.bestStreak, dcCombo);
      addXp(18);
      state.stars += 1;
      coinsEarned = 5;
      awardCoinsGems(5, 0);
      addQuestProgress(1);
    } else if (dcFirstTry) {
      dcScore++;
      addXp(10);
      coinsEarned = 3;
      awardCoinsGems(3, 0);
      addQuestProgress(1);
    }
    sfx.ok();
    fb.classList.add("hidden");
    fb.innerHTML = "";
    if (dcFooter) dcFooter.classList.add("hidden");
    document.getElementById("dc-next").classList.add("hidden");
    dcRecap.push({ wordObj: w, ok: true, usedHint: dcHintLevel > 0, note: `${w.det || ""}${w.word}` });
    saveGrandDicteeProgressSnapshot();
    document.getElementById("dc-combo").textContent = `🔥 ${dcCombo}`;
    checkBadges();
    updateTopbar();
    saveState();

    toastMsg = dcSessionMeta.isMistakeReview && dcHintLevel === 0
      ? `🩹 Mot consolidé ! +${coinsEarned} 🪙  ·  Suite →`
      : dcSessionMeta.isMistakeReview
        ? `💡 Réussi avec indice (reste à revoir)  ·  Suite →`
        : coinsEarned > 0
          ? (dcHintLevel > 0 ? `✅ Réussi (+${coinsEarned} 🪙, avec indice)  ·  Suite →` : `🌟 Bravo ! +${coinsEarned} 🪙  ·  Suite →`)
          : "✅ Bravo !  ·  Suite →";
    scheduleExerciseAutoAdvance(
      "screen-dictation",
      toastMsg,
      dcHintLevel === 0 && dcFirstTry ? 900 : 1050,
      () => advanceKeyboardDictationAfterWord(),
      document.querySelector("#screen-dictation .card")
    );
    return;
  } else {
    mainIn.className = mainOk ? "dict-input state-good" : "dict-input state-bad";
    if (w.fem) femIn.className = femOk ? "dict-input state-good" : "dict-input state-bad";
    dcCombo = 0; recordWordMistake(w.id); sfx.ko();
    if (dcCatchUp.active) {
      const movedWord = dcCatchUp.queue.shift();
      if (movedWord) dcCatchUp.queue.push(movedWord);
    } else {
      dcRecap.push({ wordObj: w, ok: false, usedHint: dcHintLevel > 0, note: `Écrit : ${valMain}${w.fem ? " / " + valFem : ""} → ${w.word}${w.fem ? " / " + w.fem : ""}` });
    }
    fb.classList.remove("hidden");
    let diffHtml = "";
    if (!mainOk) {
      const d = renderLcsDiff(w.word, valMain);
      diffHtml += `<div class="diff-panel"><div class="diff-line"><span class="diff-label">Ce que tu as écrit :</span><span>${d.actHtml}</span></div><div class="diff-line"><span class="diff-label">Bonne orthographe :</span><span>${d.expHtml}</span></div></div>`;
    }
    if (w.fem && !femOk) {
      const df = renderLcsDiff(w.fem, valFem);
      diffHtml += `<div class="diff-panel"><div class="diff-line"><span class="diff-label">Féminin écrit :</span><span>${df.actHtml}</span></div><div class="diff-line"><span class="diff-label">Féminin attendu :</span><span>${df.expHtml}</span></div></div>`;
    }
    const exp = typeof explainSpellingError === "function"
      ? explainSpellingError(w, !mainOk ? valMain : valFem, !mainOk ? w.word : w.fem)
      : null;
    const explainBoxHtml = exp ? `
      <div class="error-explain-box">
        <div class="error-explain-head">👩‍🏫 <strong>${escHtml(exp.headline || "Regardons ce piège :")}</strong></div>
        <div class="error-explain-reason">${escHtml(exp.reason || w.tip)}</div>
        <div class="chips-row">
          <button type="button" class="btn btn-soft btn-sm js-listen-explain">🔊 Écouter l'explication</button>
          <button type="button" class="btn btn-soft btn-sm js-listen-tip">💡 Écouter l'astuce</button>
        </div>
      </div>
    ` : "";
    const catchUpNoteHtml = dcCatchUp.active
      ? `<div class="subtle-note"><strong>🔁 Rattrapage :</strong> ce mot reviendra à la fin jusqu'à réussite sans faute ni indice !</div>`
      : "";
    const expectedCopy = w.fem && !femOk ? (mainOk ? w.fem : `${w.word} / ${w.fem}`) : w.word;
    fb.className = "feedback-box bad";
    fb.innerHTML = `
      <strong>❌ Regarde bien le piège : ${escHtml(w.det || "")}${highlightTrapsHtml(w.word, w.traps)}${w.fem ? " / " + highlightTrapsHtml(w.fem, w.traps) : ""}</strong>
      ${diffHtml}
      ${explainBoxHtml}
      <div>💡 ${escHtml(w.tip)}</div>
      ${catchUpNoteHtml}
      <div class="retype-box">
        <label for="dc-retype-input" style="font-weight:850; font-size:0.9rem; color:#7F1D1D;">✍️ Optionnel : recopie « <strong>${escHtml(expectedCopy)}</strong> » pour le graver :</label>
        <div class="input-row">
          <input id="dc-retype-input" class="dict-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" data-gramm="false" placeholder="Recopie exactement ici...">
        </div>
      </div>
    `;
    const listenBtn = fb.querySelector(".js-listen-explain");
    if (listenBtn) {
      listenBtn.addEventListener("click", () => {
        if (typeof speakTipText === "function") speakTipText(exp?.speakable || w.tip, false);
      });
    }
    const tipBtn = fb.querySelector(".js-listen-tip");
    if (tipBtn) {
      tipBtn.addEventListener("click", () => {
        if (typeof speakWordTip === "function") speakWordTip(w, false);
        else if (typeof speakTipText === "function") speakTipText(w.tip, false);
      });
    }
    const retypeIn = document.getElementById("dc-retype-input");
    activeInputEl = retypeIn;
    azertyTargetInputEl = retypeIn;
    configureSpellingInput(retypeIn);
    const checkRetypeMatch = () => {
      const v = stripAccidentalDet(retypeIn.value, w.det);
      if (v === normalizeSpaces(expectedCopy) || (expectedCopy === w.word && Array.isArray(w.alt) && w.alt.includes(v))) {
        retypeIn.className = "dict-input state-good";
        retypeIn.disabled = true;
        hideAzertyKeyboard();
        sfx.ok();
        scheduleExerciseAutoAdvance(
          "screen-dictation",
          "✅ Bien gravé !  ·  Suite →",
          650,
          () => advanceKeyboardDictationAfterWord(),
          document.querySelector("#screen-dictation .card")
        );
        return true;
      }
      return false;
    };
    retypeIn.addEventListener("input", () => {
      retypeIn.classList.remove("state-warn");
      checkRetypeMatch();
    });
    retypeIn.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        if (!checkRetypeMatch()) {
          retypeIn.classList.add("state-warn");
          sfx.ko();
        }
      }
    });
    showAzertyKeyboard(retypeIn, { label: "✍️ Recopie le mot juste", submitLabel: "✓ Valider" });
    showDictationNext();
    saveGrandDicteeProgressSnapshot();
  }
  document.getElementById("dc-combo").textContent = `🔥 ${dcCombo}`;
  checkBadges();
  updateTopbar();
  saveState();
}

function showDictationNext() {
  const dcFooter = document.getElementById("dc-sticky-footer");
  if (dcFooter) dcFooter.classList.remove("hidden");
  const nxt = document.getElementById("dc-next");
  nxt.classList.remove("hidden");
  if (dcCatchUp.active) {
    nxt.textContent = dcCatchUp.queue.length === 0 ? "Terminer le rattrapage 🎉" : "Continuer le rattrapage →";
  } else {
    nxt.textContent = dcIdx === dcItems.length - 1 ? "Terminer la dictée 🎉" : "Continuer →";
  }
}

/* DICTÉES RESULTS */
let lastMode = "quiz", lastRecap = [];
let lastResultsMeta = {
  nextActionMode: null,
  nextActionPack: -1,
  nextActionIsFinale: false,
  nextActionLabel: "",
  journeyStates: null,
  wasPaperMode: false
};

function finishSession(mode, score, total, maxCombo, recap, opts = {}) {
  hideAzertyKeyboard();
  lastMode = mode; lastRecap = recap;
  const sessionOpts = (opts && typeof opts === "object") ? opts : {};
  const catchUpFixedCount = Math.max(0, Number(sessionOpts.catchUpFixedCount || 0) || 0);
  const pct = total ? Math.round((score / total) * 100) : 0;
  let listMasteredNow = false;
  let unlockedDicteeTrophy = null;
  let nextActionMode = null;
  let nextActionPack = -1;
  let nextActionIsFinale = false;
  let nextActionLabel = "➡️ Étape suivante";
  let thresholdMsg = "";
  let hideRetryErrors = false;
  let journeyStates = null;

  const activeSessionMeta = mode === "quiz"
    ? qzSessionMeta
    : mode === "scramble"
      ? scSessionMeta
      : dcSessionMeta;
  const isSubsetRetry = Boolean(activeSessionMeta && activeSessionMeta.isSubsetRetry);
  const missed = Array.from(new Map(recap.filter((r) => !r.ok && r.wordObj).map((r) => [r.wordObj.id, r.wordObj])).values());
  const hasRemainingListMistakes = mode === "dictation" && (
    (missed.length > 0 && catchUpFixedCount === 0)
    || (Boolean(activeListId) && getListMistakeWords(activeListId).length > 0)
  );

  const claimDicteeCompletionReward = (markMastered) => {
    if (hasRemainingListMistakes || !activeListId) return;
    if (markMastered) listMasteredNow = true;
    const tObj = typeof getDicteeTrophy === "function" ? getDicteeTrophy(activeListId) : null;
    if (tObj && !state.unlockedTrophies?.[tObj.id]) {
      unlockedDicteeTrophy = typeof unlockTrophy === "function" ? (unlockTrophy(tObj.id) || tObj) : tObj;
    }
  };

  if (!isGlobalReviewMode && activeListId && !isSubsetRetry && !(mode === "dictation" && dcSessionMeta.isMistakeReview)) {
    state.listSteps[activeListId] = state.listSteps[activeListId] || {};
    state.listStepBest = state.listStepBest || {};
    state.listStepBest[activeListId] = state.listStepBest[activeListId] || {};

    if (mode === "quiz") {
      if (qzSessionMeta.isFullTierTrack && qzSessionMeta.packIndex >= 0) {
        const tp = ensureDicteeTierProgress(activeListId, qzSessionMeta.tier, true);
        const pk = ensureDicteePackEntry(tp, qzSessionMeta.packIndex);
        pk.quizBest = Math.max(pk.quizBest || 0, pct);
        const passed = pct >= 70;
        if (passed) pk.quizDone = true;
        syncListStepsFromPacks(activeListId);
        if (passed) {
          nextActionMode = "scramble";
          nextActionPack = qzSessionMeta.packIndex;
          nextActionLabel = "🧩 Continuer : Lettres en vrac →";
          journeyStates = {
            learn: pk.learnDone ? "done" : "open",
            quiz: "done",
            scramble: pk.scrambleDone ? "done" : "next",
            finale: tp.finaleDone ? "done" : "open"
          };
        } else {
          thresholdMsg = `🎯 Objectif 70 % pour débloquer l'étape suivante — tu as fait ${pct} %. Retente cette étape : tes mots ratés passeront en premier !`;
          nextActionMode = "quiz";
          nextActionPack = qzSessionMeta.packIndex;
          nextActionLabel = "🔁 Retenter cette étape (erreurs en premier)";
          hideRetryErrors = true;
          journeyStates = {
            learn: pk.learnDone ? "done" : "open",
            quiz: "next",
            scramble: pk.scrambleDone ? "done" : "open",
            finale: tp.finaleDone ? "done" : "open"
          };
        }
      } else {
        state.listStepBest[activeListId].quiz = Math.max(state.listStepBest[activeListId].quiz || 0, pct);
        if (pct >= 70) state.listSteps[activeListId].quiz = true;
        nextActionMode = "scramble";
      }
    } else if (mode === "scramble") {
      if (scSessionMeta.isFullTierTrack && scSessionMeta.packIndex >= 0) {
        const tp = ensureDicteeTierProgress(activeListId, scSessionMeta.tier, true);
        const pk = ensureDicteePackEntry(tp, scSessionMeta.packIndex);
        pk.scrambleBest = Math.max(pk.scrambleBest || 0, pct);
        const passed = pct >= 70;
        if (passed) pk.scrambleDone = true;
        syncListStepsFromPacks(activeListId);
        const tWords = getListWordsForTier(getListById(activeListId), scSessionMeta.tier);
        const packs = splitWordsIntoPacks(tWords);
        if (passed) {
          if (scSessionMeta.packIndex + 1 < packs.length) {
            nextActionMode = "learn";
            nextActionPack = scSessionMeta.packIndex + 1;
            nextActionLabel = `➡️ Paquet ${scSessionMeta.packIndex + 2}/${packs.length}`;
          } else {
            nextActionMode = "dictation";
            nextActionIsFinale = true;
            nextActionLabel = "🏆 Continuer : Grande Dictée →";
          }
          journeyStates = {
            learn: pk.learnDone ? "done" : "open",
            quiz: pk.quizDone ? "done" : "open",
            scramble: "done",
            finale: tp.finaleDone ? "done" : (scSessionMeta.packIndex + 1 >= packs.length ? "next" : "open")
          };
        } else {
          thresholdMsg = `🎯 Objectif 70 % pour débloquer l'étape suivante — tu as fait ${pct} %. Retente cette étape : tes mots ratés passeront en premier !`;
          nextActionMode = "scramble";
          nextActionPack = scSessionMeta.packIndex;
          nextActionLabel = "🔁 Retenter cette étape (erreurs en premier)";
          hideRetryErrors = true;
          journeyStates = {
            learn: pk.learnDone ? "done" : "open",
            quiz: pk.quizDone ? "done" : "open",
            scramble: "next",
            finale: tp.finaleDone ? "done" : "open"
          };
        }
      } else {
        state.listStepBest[activeListId].scramble = Math.max(state.listStepBest[activeListId].scramble || 0, pct);
        if (pct >= 70) state.listSteps[activeListId].scramble = true;
        nextActionMode = "dictation";
      }
    } else if (mode === "dictation") {
      if (dcSessionMeta.isFinale) {
        if (dcSessionMeta.tierKey && state.grandDicteeSave?.[dcSessionMeta.tierKey]) {
          delete state.grandDicteeSave[dcSessionMeta.tierKey];
        }
        const tp = ensureDicteeTierProgress(activeListId, dcSessionMeta.tier, true);
        const wasDict = Boolean(state.listSteps[activeListId].dictation);
        tp.finaleBest = Math.max(tp.finaleBest || 0, pct);
        const tWords = getListWordsForTier(getListById(activeListId), dcSessionMeta.tier);
        const packs = splitWordsIntoPacks(tWords);
        const allLearnDone = packs.length > 0 && packs.every((_, idx) => Boolean(tp.packs?.[String(idx)]?.learnDone));
        const allQuizDone = packs.length > 0 && packs.every((_, idx) => Boolean(tp.packs?.[String(idx)]?.quizDone));
        const allScrambleDone = packs.length > 0 && packs.every((_, idx) => Boolean(tp.packs?.[String(idx)]?.scrambleDone));
        const passed = pct >= 80;
        if (passed) {
          tp.finaleDone = true;
          state.listSteps[activeListId].dictation = true;
          claimDicteeCompletionReward(!wasDict);
          journeyStates = {
            learn: allLearnDone ? "done" : "open",
            quiz: allQuizDone ? "done" : "open",
            scramble: allScrambleDone ? "done" : "open",
            finale: "done"
          };
        } else {
          thresholdMsg = `🎯 Objectif 80 % sans indice pour valider la Grande Dictée — tu as fait ${pct} %. Retente la Grande Dictée : tes mots ratés passeront en premier !`;
          nextActionMode = "dictation";
          nextActionIsFinale = true;
          nextActionLabel = "🔁 Retenter la Grande Dictée (erreurs en premier)";
          journeyStates = {
            learn: allLearnDone ? "done" : "open",
            quiz: allQuizDone ? "done" : "open",
            scramble: allScrambleDone ? "done" : "open",
            finale: "next"
          };
        }
        syncListStepsFromPacks(activeListId);
      } else {
        state.listStepBest[activeListId].dictation = Math.max(state.listStepBest[activeListId].dictation || 0, pct);
        const wasDict = Boolean(state.listSteps[activeListId].dictation);
        if (pct >= 80) {
          state.listSteps[activeListId].dictation = true;
          claimDicteeCompletionReward(!wasDict);
        }
      }
    }
  } else {
    if (isSubsetRetry && activeSessionMeta.preservedNext) {
      const pn = activeSessionMeta.preservedNext;
      nextActionMode = pn.nextActionMode || null;
      nextActionPack = typeof pn.nextActionPack === "number" ? pn.nextActionPack : -1;
      nextActionIsFinale = Boolean(pn.nextActionIsFinale);
      nextActionLabel = pn.nextActionLabel || "➡️ Étape suivante";
      journeyStates = pn.journeyStates || null;
    }
    if (!isGlobalReviewMode && activeListId && mode === "dictation" && state.listSteps?.[activeListId]?.dictation) {
      const prevUnlocked = Boolean(
        typeof getDicteeTrophy === "function"
        && getDicteeTrophy(activeListId)
        && state.unlockedTrophies?.[getDicteeTrophy(activeListId).id]
      );
      claimDicteeCompletionReward(!prevUnlocked);
    }
  }

  const isPaperBonus = Boolean(mode === "dictation" && dcSessionMeta.isPaperMode);

  lastResultsMeta = {
    nextActionMode,
    nextActionPack,
    nextActionIsFinale,
    nextActionLabel,
    journeyStates,
    wasPaperMode: isPaperBonus
  };

  state.unlockedBadges["first-step"] = state.unlockedBadges["first-step"] || new Date().toISOString();
  if (pct === 100 && total >= 3) state.unlockedBadges["perfect-run"] = state.unlockedBadges["perfect-run"] || new Date().toISOString();

  const earnedStars = pct >= 90 ? 3 : pct >= 65 ? 2 : pct >= 35 ? 1 : 0;
  state.stars += earnedStars;
  const bonusCoins = earnedStars * 6 + 5;
  const finalCoins = isPaperBonus ? (bonusCoins * 2 + 50) : bonusCoins;
  const paperGems = isPaperBonus ? (pct >= 80 ? 2 : score > 0 ? 1 : 0) : 0;
  const paperExtraXp = isPaperBonus ? 40 : 0;
  awardCoinsGems(finalCoins, paperGems);
  addXp(earnedStars * 10 + 10 + paperExtraXp);
  addWeeklySessionProgress(1);
  checkBadges();
  saveState();
  updateTopbar();

  document.getElementById("res-stars").textContent = "⭐".repeat(earnedStars) + "☆".repeat(3 - earnedStars);
  document.getElementById("res-title").textContent = pct >= 90 ? "Extraordinaire ! 🏆" : pct >= 65 ? "Super travail ! 🌟" : "Bel entraînement ! 💪";
  document.getElementById("res-summary").textContent = `Tu as réussi ${score} sur ${total} (${pct}%).`;
  const paperBonusBox = document.getElementById("res-paper-bonus");
  if (paperBonusBox) {
    if (isPaperBonus) {
      const gemDetail = paperGems > 0 ? ` + ${paperGems} 💎` : "";
      paperBonusBox.innerHTML = `<strong>📓 Bonus Cahier réel :</strong> Pièces ×2 + 50 🪙 (${finalCoins} 🪙)${gemDetail} + 40 XP !`;
      paperBonusBox.classList.remove("hidden");
    } else {
      paperBonusBox.innerHTML = "";
      paperBonusBox.classList.add("hidden");
    }
  }
  document.getElementById("res-xp").textContent = isPaperBonus
    ? `+${finalCoins} 🪙${paperGems > 0 ? ` • +${paperGems} 💎` : ""} • +${earnedStars} ⭐`
    : `+${finalCoins} 🪙 • +${earnedStars} ⭐`;
  document.getElementById("res-combo").textContent = `🔥 Série max : ${maxCombo}`;

  const journeyBox = document.getElementById("res-journey-mini");
  if (journeyBox) {
    if (journeyStates) {
      journeyBox.innerHTML = buildStepJourneyMiniHtml(journeyStates);
      journeyBox.classList.remove("hidden");
    } else {
      journeyBox.innerHTML = "";
      journeyBox.classList.add("hidden");
    }
  }

  if (typeof renderWishlistBanner === "function") {
    renderWishlistBanner("res-wishlist");
  }

  const showRetryButtons = !hideRetryErrors && missed.length > 0 && catchUpFixedCount === 0;
  const isPaperWithErrors = Boolean(isPaperBonus && showRetryButtons);

  if (isPaperWithErrors && pct >= 80 && !thresholdMsg) {
    thresholdMsg = `Bravo, ${pct} % : la dictée est réussie ! Il reste ${missed.length} erreur${missed.length > 1 ? "s" : ""} à refaire sans faute pour valider définitivement toute la liste.`;
  }
  const thresholdBox = document.getElementById("res-threshold-box");
  if (thresholdBox) {
    if (thresholdMsg) {
      thresholdBox.textContent = thresholdMsg;
      thresholdBox.classList.remove("hidden");
    } else {
      thresholdBox.textContent = "";
      thresholdBox.classList.add("hidden");
    }
  }

  const catchupBadgeEl = document.getElementById("res-catchup-badge");
  if (catchupBadgeEl) {
    if (catchUpFixedCount > 0) {
      catchupBadgeEl.textContent = catchUpFixedCount === 1
        ? "✅ Ton erreur a été refaite sans faute et corrigée !"
        : `✅ Toutes tes ${catchUpFixedCount} erreurs ont été refaites sans faute et corrigées !`;
      catchupBadgeEl.classList.remove("hidden");
    } else {
      catchupBadgeEl.textContent = "";
      catchupBadgeEl.classList.add("hidden");
    }
  }

  const retryErrBtn = document.getElementById("res-retry-errors");
  if (retryErrBtn) {
    retryErrBtn.classList.toggle("hidden", !showRetryButtons);
    retryErrBtn.classList.toggle("btn-primary", isPaperWithErrors);
    retryErrBtn.classList.toggle("btn-warn", !isPaperWithErrors);
    retryErrBtn.textContent = mode === "dictation"
      ? `🩹 Refaire mes ${missed.length} erreur${missed.length > 1 ? "s" : ""} maintenant`
      : "🔁 Retravailler mes erreurs";
  }
  const retryErrPaperBtn = document.getElementById("res-retry-errors-paper");
  if (retryErrPaperBtn) {
    retryErrPaperBtn.classList.toggle("hidden", !isPaperWithErrors);
  }
  const nextStepBtn = document.getElementById("res-next-step");
  nextStepBtn.classList.toggle("hidden", !nextActionMode);
  nextStepBtn.classList.toggle("btn-primary", !isPaperWithErrors);
  nextStepBtn.classList.toggle("btn-soft", isPaperWithErrors);
  nextStepBtn.dataset.nextMode = nextActionMode || "";
  nextStepBtn.dataset.packIndex = nextActionPack >= 0 ? String(nextActionPack) : "";
  nextStepBtn.dataset.isFinale = nextActionIsFinale ? "1" : "";
  nextStepBtn.textContent = nextActionLabel;

  const backListBtn = document.getElementById("res-back-list");
  if (backListBtn) {
    backListBtn.textContent = isGlobalReviewMode ? "← Révision" : "Voir le plan de la liste";
  }

  const recapEl = document.getElementById("res-recap");
  recapEl.innerHTML = "";
  recap.forEach((r) => {
    const item = document.createElement("div");
    item.className = `recap-item ${r.ok ? "ok" : "ko"}`;
    item.innerHTML = `<div><strong>${r.ok ? "✅" : "❌"} ${escHtml(r.wordObj.det || "")}${highlightTrapsHtml(r.wordObj.word, r.wordObj.traps)}</strong> <span class="subtle-note">(${escHtml(r.note)})</span></div><div class="subtle-note">💡 ${escHtml(r.wordObj.tip)}</div>`;
    recapEl.appendChild(item);
  });

  showScreen("screen-results");
  if (listMasteredNow || unlockedDicteeTrophy) {
    sfx.win(); launchConfetti();
    setTimeout(() => {
      openTreasureChest(
        "Coffre Voyageur ! 🌟",
        "Tu as brillamment maîtrisé cette dictée ! Ouvre ton coffre au trésor :",
        60,
        2,
        unlockedDicteeTrophy
      );
    }, 400);
  } else if (pct >= 70 || (isPaperBonus && score > 0)) {
    sfx.win(); launchConfetti();
  }
}

/* MODALS & BOOTSTRAP */
function openModal(id) {
  document.getElementById(id).classList.add("open");
  syncMobileNavState();
}
function closeModal(id) {
  document.getElementById(id).classList.remove("open");
  syncMobileNavState();
}

function populateVoiceSelector() {
  const sel = document.getElementById("voice-select");
  if (!sel) return;
  const voices = typeof getAvailableFrenchVoices === "function" ? getAvailableFrenchVoices() : [];
  const current = state.preferredVoiceName || "";
  sel.innerHTML = "";
  const autoOpt = document.createElement("option");
  autoOpt.value = "";
  autoOpt.textContent = "✨ Automatique (meilleure voix française)";
  sel.appendChild(autoOpt);
  voices.forEach((v) => {
    const opt = document.createElement("option");
    opt.value = v.name;
    opt.textContent = `${v.name} (${v.lang})`;
    sel.appendChild(opt);
  });
  sel.value = voices.some((v) => v.name === current) ? current : "";
}

let activeCloudAuthMode = "signin";

function syncCloudAccountUI(msgOverride = null, isError = false) {
  const status = (typeof CloudSync !== "undefined" && typeof CloudSync.getStatus === "function")
    ? CloudSync.getStatus()
    : {
        configured: false,
        signedIn: false,
        state: "unconfigured",
        email: "",
        lastSyncedAt: 0,
        message: "Double sauvegarde locale active (navigateur + IndexedDB)."
      };

  const pill = document.getElementById("cloud-status-pill");
  if (pill) {
    const cls = status.state === "online"
      ? "is-online"
      : status.state === "syncing"
        ? "is-syncing"
        : "is-offline";
    pill.className = `cloud-status-pill ${cls}`;
    if (status.state === "online") pill.textContent = "☁️ Synchronisé";
    else if (status.state === "syncing") pill.textContent = "🔄 Synchro...";
    else if (status.state === "offline") pill.textContent = "📡 Hors ligne";
    else if (status.state === "error") pill.textContent = "⚠️ En attente";
    else if (status.state === "signed_out") pill.textContent = "☁️ Non connecté";
    else pill.textContent = "💾 Local sécurisé";
  }

  const infoEl = document.getElementById("cloud-info-note");
  if (infoEl) infoEl.textContent = status.message || "";

  const authWrap = document.getElementById("cloud-auth-wrap");
  const userRow = document.getElementById("cloud-user-row");
  if (authWrap) authWrap.classList.toggle("hidden", Boolean(status.signedIn));
  if (userRow) userRow.classList.toggle("hidden", !status.signedIn);

  const tabSignIn = document.getElementById("cloud-tab-signin");
  const tabSignUp = document.getElementById("cloud-tab-signup");
  if (tabSignIn) tabSignIn.classList.toggle("active", activeCloudAuthMode === "signin");
  if (tabSignUp) tabSignUp.classList.toggle("active", activeCloudAuthMode === "signup");

  const passIn = document.getElementById("cloud-password");
  if (passIn) passIn.setAttribute("autocomplete", activeCloudAuthMode === "signup" ? "new-password" : "current-password");
  const submitBtn = document.getElementById("cloud-auth-submit");
  if (submitBtn) submitBtn.textContent = activeCloudAuthMode === "signup" ? "✨ Créer mon compte" : "☁️ Se connecter";

  const userEmailEl = document.getElementById("cloud-user-email");
  if (userEmailEl) userEmailEl.textContent = status.email || "";
  const lastSyncEl = document.getElementById("cloud-last-sync");
  if (lastSyncEl) {
    if (status.lastSyncedAt) {
      const t = new Date(status.lastSyncedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
      lastSyncEl.textContent = `Dernière synchro à ${t}`;
    } else {
      lastSyncEl.textContent = "Synchronisation prête";
    }
  }

  const msgEl = document.getElementById("cloud-msg");
  if (msgEl && msgOverride !== null) {
    if (msgOverride) {
      msgEl.textContent = msgOverride;
      msgEl.style.color = isError ? "#B91C1C" : "var(--primary-dark)";
      msgEl.classList.remove("hidden");
    } else {
      msgEl.textContent = "";
      msgEl.classList.add("hidden");
    }
  }
}

function syncGeminiKeyUI(savedFeedback = "") {
  const keyIn = document.getElementById("settings-gemini-key");
  const statusEl = document.getElementById("settings-gemini-status");
  const key = String(state.geminiApiKey || "").trim();
  if (keyIn) keyIn.value = key;
  if (statusEl) {
    statusEl.classList.toggle("is-ok", Boolean(key));
    if (savedFeedback) {
      statusEl.textContent = savedFeedback;
      statusEl.style.color = key ? "var(--good)" : "var(--ink-muted)";
    } else if (key) {
      const masked = key.length > 8 ? `${key.slice(0, 4)}••••${key.slice(-4)}` : "••••";
      statusEl.textContent = `✅ Clé Gemini enregistrée (${masked}).`;
      statusEl.style.color = "var(--good)";
    } else {
      statusEl.textContent = "ℹ️ Aucune clé configurée (la correction guidée hors-ligne marche toujours sans clé).";
      statusEl.style.color = "var(--ink-muted)";
    }
  }
}

function applyCloudMergedState(merged, opts = {}) {
  if (!merged || typeof merged !== "object") return;
  state = normalizeLoadedState(merged);
  if (opts.touchUpdatedAt) state.updatedAt = Date.now();
  reconcileStreakState(true);
  saveState({ touchUpdatedAt: Boolean(opts.touchUpdatedAt), skipCloudPush: Boolean(opts.skipSavePush) });
  renderQuestMap();
  populateVoiceSelector();
  syncQuestsDot();
  const welcomeOverlay = document.getElementById("welcome-guide-overlay");
  if (welcomeOverlay && (state.seenWelcome || (state.xp || 0) > 0)) {
    welcomeOverlay.classList.add("hidden");
  }
  if (typeof renderHouseScreen === "function" && typeof World25D !== "undefined" && typeof World25D.getSceneMode === "function" && World25D.getSceneMode() === "house") {
    renderHouseScreen();
  }
  if (typeof World25D !== "undefined") {
    if (typeof World25D.refreshAvatarAndPet === "function") World25D.refreshAvatarAndPet();
    if (typeof World25D.refreshWorldState === "function") World25D.refreshWorldState();
  }
  if (currentScreen === "screen-dictees") renderDicteesHome();
  else if (currentScreen === "screen-list" && activeListId) renderListHub(activeListId);
  else if (currentScreen === "screen-defis") renderDefisScreen();
  else if (currentScreen === "screen-lessons") renderLessonsScreen();
  else if (currentScreen === "screen-dojo") renderDojoScreen();
  else if (currentScreen === "screen-avatar" && typeof renderAvatarScreen === "function") renderAvatarScreen();
  syncCloudAccountUI();
  syncGeminiKeyUI();
  refreshPaperAiControlsUI();
}

function initApp() {
  const bar = document.getElementById("dc-accent-bar");
  ACCENTS.forEach((ch) => {
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "accent-key"; btn.textContent = ch;
    btn.addEventListener("pointerdown", (e) => { e.preventDefault(); insertCharAtCursor(ch); });
    btn.addEventListener("click", (e) => e.preventDefault());
    bar.appendChild(btn);
  });

  ensureAzertyKeyboardBuilt();
  configureSpellingInput(document.getElementById("fc-write-input"));
  configureSpellingInput(document.getElementById("fc-write-fem"));
  configureSpellingInput(document.getElementById("dc-input-main"));
  configureSpellingInput(document.getElementById("dc-input-fem"));
  window.addEventListener("blur", clearAzertyBackspaceTimers);
  window.addEventListener("resize", () => {
    if (currentScreen === "screen-learn" || currentScreen === "screen-dictation" || currentScreen === "screen-belt-play") {
      syncAzertyKeyboardForActiveScreen();
    }
  });

  // Navigation, Topbar & World 2.5D HUD
  reconcileStreakState();
  const topStreakPill = document.getElementById("top-streak-pill");
  if (topStreakPill) {
    topStreakPill.addEventListener("click", () => {
      sfx.tap();
      openDefisScreen();
    });
  }
  document.getElementById("btn-back").addEventListener("click", () => { sfx.tap(); handleBack(); });
  document.getElementById("btn-topbar-avatar").addEventListener("click", () => {
    sfx.tap(); enterLandmark("avatar");
  });
  document.getElementById("map-hero-avatar").addEventListener("click", () => {
    sfx.tap(); enterLandmark("avatar");
  });
  document.getElementById("btn-hud-quests").addEventListener("click", () => {
    sfx.tap();
    if (typeof switchParcoursTab === "function") switchParcoursTab("todo");
    renderQuestMap();
    openModal("modal-quests");
  });
  const syncCoachCollapsedUI = () => {
    const collapsed = Boolean(state.coachCollapsed);
    const pill = document.getElementById("hud-coach-pill");
    const fab = document.getElementById("hud-coach-toggle");
    if (pill) pill.classList.toggle("hidden", collapsed);
    if (fab) fab.classList.toggle("hidden", !collapsed);
  };
  const coachGoBtn = document.getElementById("hud-coach-go");
  if (coachGoBtn) {
    coachGoBtn.addEventListener("click", () => {
      sfx.tap();
      if (typeof runNextPedagogicalAction === "function") {
        runNextPedagogicalAction();
      } else if (typeof World25D !== "undefined" && typeof World25D.getRecommendedLandmarkId === "function" && typeof World25D.walkToLandmark === "function") {
        World25D.walkToLandmark(World25D.getRecommendedLandmarkId());
      } else {
        renderQuestMap(); openModal("modal-quests");
      }
    });
  }
  const coachCloseBtn = document.getElementById("hud-coach-close");
  if (coachCloseBtn) {
    coachCloseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      sfx.tap();
      state.coachCollapsed = true;
      saveState();
      syncCoachCollapsedUI();
    });
  }
  const coachToggleBtn = document.getElementById("hud-coach-toggle");
  if (coachToggleBtn) {
    coachToggleBtn.addEventListener("click", () => {
      sfx.tap();
      state.coachCollapsed = false;
      saveState();
      syncCoachCollapsedUI();
    });
  }
  document.getElementById("hud-wishlist-mini").addEventListener("click", () => {
    sfx.tap();
    const wishIt = state.wishlistItemId && typeof getAnyCatalogItem === "function" ? getAnyCatalogItem(state.wishlistItemId) : null;
    if (wishIt && (state.coins || 0) >= (wishIt.coins || 0) && (state.gems || 0) >= (wishIt.gems || 0) && typeof goToWishlistTarget === "function") {
      goToWishlistTarget(wishIt);
    } else {
      renderQuestMap();
      openModal("modal-quests");
    }
  });
  document.getElementById("btn-hud-compass").addEventListener("click", () => {
    sfx.tap(); renderQuestMap(); openModal("modal-compass");
  });
  document.querySelectorAll("#map-region-bar [data-region]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.tap();
      if (typeof World25D !== "undefined" && typeof World25D.focusRegion === "function") {
        World25D.focusRegion(btn.dataset.region);
      }
      syncMobileNavState();
    });
  });
  document.querySelectorAll("#mobile-bottom-nav [data-mbn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.tap();
      const target = btn.dataset.mbn;
      document.querySelectorAll(".modal-backdrop.open").forEach((m) => closeModal(m.id));
      if (target !== "house" && typeof World25D !== "undefined" && typeof World25D.getSceneMode === "function" && World25D.getSceneMode() === "house" && typeof World25D.setSceneMode === "function") {
        World25D.setSceneMode("world");
      }
      if (target === "map") {
        closeOverlayToWorld();
      } else if (target === "belts") {
        const disc = (typeof activeDiscipline !== "undefined" && activeDiscipline) ? activeDiscipline : "grammaire";
        openBeltMap(disc);
      } else if (target === "defis") {
        openDefisScreen();
      } else if (target === "lessons") {
        openLessonsScreen();
      } else if (target === "vocab") {
        if (typeof openVocabScreen === "function") openVocabScreen();
      } else if (target === "house") {
        enterLandmark("house");
      }
    });
  });
  const defisAvBtn = document.getElementById("defis-avatar-btn");
  if (defisAvBtn) {
    defisAvBtn.addEventListener("click", () => {
      sfx.tap();
      subScreenOrigin = "screen-defis";
      enterLandmark("avatar");
    });
  }
  const defisBadgesBtn = document.getElementById("defis-badges-btn");
  if (defisBadgesBtn) {
    defisBadgesBtn.addEventListener("click", () => {
      sfx.tap();
      subScreenOrigin = "screen-defis";
      enterLandmark("dojo");
    });
  }
  const welcomeOverlay = document.getElementById("welcome-guide-overlay");
  const welcomeStartBtn = document.getElementById("btn-welcome-start");
  if (welcomeStartBtn) {
    welcomeStartBtn.addEventListener("click", () => {
      state.seenWelcome = true;
      saveState();
      if (welcomeOverlay) welcomeOverlay.classList.add("hidden");
      sfx.ok();
    });
  }
  const fsBtn = document.getElementById("btn-toggle-fullscreen");
  if (fsBtn) {
    const syncFsBtn = () => {
      updateSettingsTilesUI();
    };
    fsBtn.addEventListener("click", () => {
      sfx.tap();
      if (!document.fullscreenElement) {
        const req = document.documentElement.requestFullscreen
          ? document.documentElement.requestFullscreen()
          : Promise.reject();
        Promise.resolve(req).catch(() => {});
      } else if (typeof document.exitFullscreen === "function") {
        document.exitFullscreen().catch(() => {});
      }
    });
    document.addEventListener("fullscreenchange", syncFsBtn);
    syncFsBtn();
  }
  document.getElementById("ld-back").addEventListener("click", () => { sfx.tap(); openLessonsScreen(null); });
  document.querySelectorAll("#lessons-tabs [data-domain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.tap();
      activeLessonDomain = btn.dataset.domain || "all";
      renderLessonsScreen();
    });
  });
  document.getElementById("ld-speak").addEventListener("click", () => {
    const les = getLessonById(activeLessonId);
    if (!les) return;
    if (typeof speakLessonObj === "function") {
      speakLessonObj(les, false);
      return;
    }
    const textToRead = [
      `${les.code || les.id}. ${les.title || ""}.`,
      les.summary || "",
      ...(Array.isArray(les.points) ? les.points : []),
      les.tip ? `Astuce : ${les.tip}` : ""
    ].filter(Boolean).join(" ");
    if (typeof speakTipText === "function") speakTipText(textToRead, false);
  });
  document.getElementById("ld-link-btn").addEventListener("click", (e) => {
    const action = e.currentTarget.dataset.action;
    const target = e.currentTarget.dataset.target;
    if (!action || !target) return;
    sfx.tap();
    if (action === "list") openDicteeList(target);
    else if (action === "disc") openBeltMap(target);
  });
  const linkedLessonBtn = document.getElementById("btn-open-linked-lesson");
  if (linkedLessonBtn) {
    linkedLessonBtn.addEventListener("click", () => {
      const lid = linkedLessonBtn.dataset.lessonId;
      if (!lid) return;
      sfx.tap();
      openLessonsScreen(lid);
    });
  }

  document.getElementById("btn-toggle-voice").addEventListener("click", toggleVoiceEnabled);
  const settingsVoiceBtn = document.getElementById("settings-voice-btn");
  if (settingsVoiceBtn) settingsVoiceBtn.addEventListener("click", toggleVoiceEnabled);
  document.getElementById("btn-toggle-fx").addEventListener("click", () => {
    state.soundFx = !state.soundFx; saveState(); updateTopbar(); sfx.tap();
  });
  document.getElementById("btn-toggle-speed").addEventListener("click", () => {
    state.speechSlow = !state.speechSlow; saveState(); updateTopbar(); sfx.tap();
  });

  // Daily & Weekly Quest Claims
  document.getElementById("dq-claim-btn").addEventListener("click", () => {
    openTreasureChest("daily");
  });
  document.getElementById("wq-claim-btn").addEventListener("click", () => {
    openTreasureChest("weekly");
  });

  // Treasure Chest Modal
  document.getElementById("btn-open-chest").addEventListener("click", () => {
    if (chestOpened) return;
    chestOpened = true;
    awardCoinsGems(pendingChestReward.coins, pendingChestReward.gems);
    let grantedFreezes = 0;
    let freezeBonusCoins = 0;
    const chestFreezes = Math.max(0, Number(pendingChestReward.freezes || 0));
    if (chestFreezes > 0) {
      const sd = ensureStreakState();
      for (let i = 0; i < chestFreezes; i++) {
        if ((sd.freezes || 0) < STREAK_FREEZE_MAX) {
          sd.freezes = (sd.freezes || 0) + 1;
          grantedFreezes++;
        } else {
          freezeBonusCoins += 20;
        }
      }
      if (freezeBonusCoins > 0) {
        awardCoinsGems(freezeBonusCoins, 0);
      } else {
        saveState();
      }
    }
    document.getElementById("btn-open-chest").textContent = "✨";
    document.getElementById("btn-open-chest").disabled = true;
    const rew = document.getElementById("chest-rewards");
    rew.classList.remove("hidden");
    const rewParts = [];
    if (pendingChestReward.coins) rewParts.push(`+${pendingChestReward.coins} 🪙`);
    if (pendingChestReward.gems) rewParts.push(`+${pendingChestReward.gems} 💎`);
    if (grantedFreezes > 0) rewParts.push(`+${grantedFreezes} ❄️ Gel de série`);
    if (freezeBonusCoins > 0) rewParts.push(`+${freezeBonusCoins} 🪙 (Gels max 2/2)`);
    const tObj = pendingChestReward.trophyObj;
    const trophyHtml = tObj ? `
      <div class="chest-trophy-card">
        <div style="font-size:2.4rem;">${escHtml(tObj.emoji || "🏆")}</div>
        <strong>🏆 Trophée débloqué : ${escHtml(tObj.title)}</strong>
        <span class="subtle-note">${escHtml(tObj.originLabel || "Exposé dans Ma Maison !")}</span>
      </div>
    ` : "";
    rew.innerHTML = `<strong style="font-size:1.3rem; color:#B45309;">${rewParts.join(" &nbsp; ")}</strong>${trophyHtml}`;
    document.getElementById("chest-close-btn").classList.remove("hidden");
    sfx.win(); launchConfetti(); updateTopbar();
    if (typeof World25D !== "undefined" && typeof World25D.refreshWorldState === "function") World25D.refreshWorldState();
    if (currentScreen === "screen-map") {
      renderQuestMap();
      if (typeof renderHouseScreen === "function" && typeof World25D !== "undefined" && typeof World25D.getSceneMode === "function" && World25D.getSceneMode() === "house") {
        renderHouseScreen();
      }
    } else if (currentScreen === "screen-defis") {
      renderDefisScreen();
    } else if (currentScreen === "screen-dojo") {
      renderDojoScreen();
    }
  });
  document.getElementById("chest-close-btn").addEventListener("click", () => {
    closeModal("modal-chest");
    syncQuestsDot();
    if (currentScreen === "screen-map") renderQuestMap();
    else if (currentScreen === "screen-defis") renderDefisScreen();
    else if (currentScreen === "screen-dojo") renderDojoScreen();
  });

  // Dictées Review buttons
  document.getElementById("btn-home-review-quiz").addEventListener("click", () => {
    const words = sortWordsWithMistakePriority(Object.keys(state.reviewQueue).map(findWordById).filter(Boolean));
    if (!words.length) return;
    isGlobalReviewMode = true; startQuiz(words);
  });
  document.getElementById("btn-home-review-dict").addEventListener("click", () => {
    const words = sortWordsWithMistakePriority(Object.keys(state.reviewQueue).map(findWordById).filter(Boolean));
    if (!words.length) return;
    isGlobalReviewMode = true; startDictation(words);
  });

  // List Hub
  document.querySelectorAll("#tier-chips .chip-btn").forEach((b) => {
    b.addEventListener("click", () => { sfx.tap(); state.tierFilter = Number(b.dataset.tier); saveState(); renderListHub(activeListId); });
  });
  document.querySelectorAll("[data-slen]").forEach((b) => {
    b.addEventListener("click", () => { sfx.tap(); state.sessionLen = b.dataset.slen; saveState(); renderListHub(activeListId); });
  });
  document.getElementById("btn-open-sheet").addEventListener("click", () => { sfx.tap(); startLearn(true); });
  document.getElementById("btn-delete-custom").addEventListener("click", () => {
    if (!confirm("Supprimer cette liste personnalisée ?")) return;
    state.customLists = state.customLists.filter((c) => c.id !== activeListId);
    saveState(); renderDicteesHome(); showScreen("screen-dictees");
  });

  // Learn (Look -> Hide -> Write)
  document.getElementById("tab-flashcards").addEventListener("click", () => switchLearnTab("flashcards"));
  document.getElementById("tab-sheet").addEventListener("click", () => switchLearnTab("sheet"));
  document.getElementById("fc-speak").addEventListener("click", () => {
    if (typeof speakWordObj === "function") speakWordObj(learnWords[learnIdx], false);
  });
  document.getElementById("fc-speak-tip").addEventListener("click", () => {
    const w = learnWords[learnIdx];
    if (typeof speakWordTip === "function") speakWordTip(w, false);
    else if (typeof speakTipText === "function") speakTipText(w?.tip, false);
  });
  document.getElementById("fc-voice-toggle").addEventListener("click", toggleVoiceEnabled);
  document.getElementById("fc-hide-write-btn").addEventListener("click", () => {
    sfx.tap();
    enterLearnWritePhase(true);
  });
  document.getElementById("fc-peek-btn").addEventListener("click", () => {
    sfx.tap();
    enterLearnObservePhase(false);
    renderLearnCard(false, false);
  });
  document.getElementById("fc-write-form").addEventListener("submit", checkLearnWriteAnswer);
  document.getElementById("fc-prev").addEventListener("click", () => {
    if (learnIdx <= 0) return;
    sfx.tap();
    learnIdx--;
    learnHidden = false;
    renderLearnCard();
  });
  document.getElementById("fc-next").addEventListener("click", () => {
    if (learnIdx >= learnWords.length - 1) {
      const allCompleted = learnWords.length > 0 && learnWords.every((lw) => learnSession.completedWordIds.has(lw.id));
      if (allCompleted) {
        sfx.ok();
        renderListHub(activeListId);
        showScreen("screen-list");
        return;
      }
      const nextUnwritten = findNextUncompletedLearnIndex();
      sfx.tap();
      if (nextUnwritten !== -1) {
        learnIdx = nextUnwritten;
        learnHidden = false;
        renderLearnCard(true, true);
        showLearnFeedback("🙈 Clique sur « Masquer le mot & Écrire » pour valider ce mot de mémoire !", "warn");
      } else {
        learnHidden = false;
        enterLearnObservePhase(true);
        showLearnFeedback("🙈 Écris ce dernier mot de mémoire en cliquant sur « Masquer le mot & Écrire » !", "warn");
      }
      return;
    }
    sfx.tap();
    learnIdx++;
    learnHidden = false;
    renderLearnCard();
  });

  // Quiz
  const okToastBtn = document.getElementById("exercise-ok-toast");
  if (okToastBtn) {
    okToastBtn.addEventListener("click", () => {
      sfx.tap();
      if (exerciseAutoAdvanceFn) {
        flushExerciseAutoAdvance();
      } else {
        clearStreakCelebrationToast();
      }
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && exerciseAutoAdvanceFn && (Date.now() - exerciseAutoAdvanceAt > 150)) {
      e.preventDefault();
      flushExerciseAutoAdvance();
    }
  });
  document.getElementById("qz-speak").addEventListener("click", () => {
    if (typeof speakWordObj === "function") speakWordObj(qzItems[qzIdx]?.wordObj);
  });
  document.getElementById("qz-next").addEventListener("click", () => {
    cancelExerciseAutoAdvance();
    if (qzIdx < qzItems.length - 1) { qzIdx++; renderQuizQuestion(); }
    else finishSession("quiz", qzScore, qzItems.length, qzMaxCombo, qzRecap);
  });

  // Scramble
  document.getElementById("sc-speak").addEventListener("click", () => speakWordObj(scItems[scIdx]?.wordObj, false));
  document.getElementById("sc-backspace").addEventListener("click", () => {
    if (scDoneCurrent) return;
    for (let i = scSlots.length - 1; i >= 0; i--) {
      if (!scSlots[i].fixed && scSlots[i].char) {
        if (scSlots[i].tileIdx >= 0 && scTiles[scSlots[i].tileIdx]) scTiles[scSlots[i].tileIdx].used = false;
        scSlots[i].char = ""; scSlots[i].tileIdx = -1; drawScrambleBoard(); break;
      }
    }
  });
  document.getElementById("sc-shuffle").addEventListener("click", () => {
    if (scDoneCurrent) return; sfx.tap();
    const mixed = shuffleArr(scTiles.filter((t) => !t.used).map((t) => t.char));
    let k = 0; scTiles.forEach((t) => { if (!t.used) t.char = mixed[k++]; });
    drawScrambleBoard();
  });
  document.getElementById("sc-hint-letter").addEventListener("click", () => {
    if (scDoneCurrent) return;
    const emptyIdx = scSlots.findIndex((s) => !s.fixed && !s.char);
    if (emptyIdx === -1) return;
    const needed = Array.from(scTargetWord)[emptyIdx];
    const tIdx = scTiles.findIndex((t) => !t.used && t.char === needed);
    if (tIdx !== -1) { scHadMistake = true; placeTile(tIdx); }
  });
  document.getElementById("sc-check").addEventListener("click", validateScramble);
  document.getElementById("sc-next").addEventListener("click", () => {
    cancelExerciseAutoAdvance();
    if (scIdx < scItems.length - 1) { scIdx++; renderScrambleItem(); }
    else finishSession("scramble", scScore, scItems.length, scMaxCombo, scRecap);
  });
  document.addEventListener("keydown", (e) => {
    if (currentScreen !== "screen-scramble" || scDoneCurrent) return;
    if (e.key === "Backspace") { e.preventDefault(); document.getElementById("sc-backspace").click(); }
    else if (e.key === "Enter") { if (scDoneCurrent) document.getElementById("sc-next").click(); else validateScramble(); }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      const tIdx = scTiles.findIndex((t) => !t.used && t.char.toLowerCase() === e.key.toLowerCase());
      if (tIdx !== -1) placeTile(tIdx);
    }
  });

  // Dictation
  document.getElementById("dc-speak").addEventListener("click", () => speakWordObj(dcItems[dcIdx], false));
  document.getElementById("dc-hint-btn").addEventListener("click", () => {
    if (dcResolved) return;
    const w = dcItems[dcIdx]; dcHintLevel++; sfx.tap();
    if (dcHintLevel === 1) {
      const tipBox = document.getElementById("dc-hint-tip");
      tipBox.innerHTML = `💡 <strong>Astuce :</strong> ${escHtml(redactWordInText(w.tip, w))}`;
      tipBox.classList.remove("hidden");
    } else {
      const silBox = document.getElementById("dc-hint-sil");
      silBox.textContent = w.fem ? `${buildSilhouette(w.word)}  /  ${buildSilhouette(w.fem)}` : buildSilhouette(w.word);
      silBox.classList.remove("hidden");
      document.getElementById("dc-hint-btn").disabled = true;
    }
  });
  document.getElementById("dc-form").addEventListener("submit", checkDictationAnswer);
  document.getElementById("dc-next").addEventListener("click", () => {
    cancelExerciseAutoAdvance();
    advanceKeyboardDictationAfterWord();
  });

  // Paper Dictation
  const paperListenBtn = document.getElementById("dc-paper-listen");
  if (paperListenBtn) {
    paperListenBtn.addEventListener("click", () => {
      speakPaperWord(paperState.words[paperState.index], false);
    });
  }
  const paperHintBtn = document.getElementById("dc-paper-hint-btn");
  if (paperHintBtn) {
    paperHintBtn.addEventListener("click", () => {
      const w = paperState.words[paperState.index];
      const tipBox = document.getElementById("dc-paper-hint-tip");
      if (!w || !tipBox) return;
      sfx.tap();
      tipBox.innerHTML = `💡 <strong>Astuce :</strong> ${escHtml(redactWordInText(w.tip, w))}`;
      tipBox.classList.remove("hidden");
    });
  }
  const paperPrevBtn = document.getElementById("dc-paper-prev");
  if (paperPrevBtn) {
    paperPrevBtn.addEventListener("click", () => {
      if (paperState.index <= 0) return;
      sfx.tap();
      paperState.index--;
      savePaperGrandDicteeSnapshot();
      renderPaperDictateWord(true);
    });
  }
  const paperNextBtn = document.getElementById("dc-paper-next");
  if (paperNextBtn) {
    paperNextBtn.addEventListener("click", () => {
      if (paperState.index >= paperState.words.length - 1) return;
      sfx.tap();
      paperState.index++;
      savePaperGrandDicteeSnapshot();
      renderPaperDictateWord(true);
    });
  }
  const paperFinishDictateBtn = document.getElementById("dc-paper-finish-dictate");
  if (paperFinishDictateBtn) {
    paperFinishDictateBtn.addEventListener("click", () => {
      sfx.tap();
      enterPaperGradePhase();
    });
  }
  const paperPhotoBtn = document.getElementById("dc-paper-photo-btn");
  if (paperPhotoBtn) {
    paperPhotoBtn.addEventListener("click", () => {
      sfx.tap();
      if (!String(state.geminiApiKey || "").trim()) {
        refreshPaperAiControlsUI();
        const errEl = document.getElementById("dc-paper-photo-error");
        if (errEl) {
          errEl.textContent = "🔑 Ajoute d'abord une clé Gemini dans ⚙️ Réglages ou clique sur « 👀 Corriger moi-même (hors-ligne) ».";
          errEl.classList.remove("hidden");
        }
        return;
      }
      const camIn = document.getElementById("dc-paper-camera");
      if (camIn) camIn.click();
    });
  }
  const paperGalleryBtn = document.getElementById("dc-paper-gallery-btn");
  if (paperGalleryBtn) {
    paperGalleryBtn.addEventListener("click", () => {
      sfx.tap();
      if (!String(state.geminiApiKey || "").trim()) {
        refreshPaperAiControlsUI();
        const errEl = document.getElementById("dc-paper-photo-error");
        if (errEl) {
          errEl.textContent = "🔑 Ajoute d'abord une clé Gemini dans ⚙️ Réglages ou clique sur « 👀 Corriger moi-même (hors-ligne) ».";
          errEl.classList.remove("hidden");
        }
        return;
      }
      const galIn = document.getElementById("dc-paper-gallery");
      if (galIn) galIn.click();
    });
  }
  const paperCamInput = document.getElementById("dc-paper-camera");
  if (paperCamInput) {
    paperCamInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) handlePaperPhotoSelected(file);
    });
  }
  const paperGalInput = document.getElementById("dc-paper-gallery");
  if (paperGalInput) {
    paperGalInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) handlePaperPhotoSelected(file);
    });
  }
  const paperOpenSettingsBtn = document.getElementById("dc-paper-open-settings-btn");
  if (paperOpenSettingsBtn) {
    paperOpenSettingsBtn.addEventListener("click", () => {
      sfx.tap();
      openBackup();
      setTimeout(() => {
        const keyIn = document.getElementById("settings-gemini-key");
        if (keyIn) {
          try { keyIn.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (err) {}
          keyIn.focus();
        }
      }, 80);
    });
  }
  const paperSelfCheckBtn = document.getElementById("dc-paper-selfcheck-btn");
  if (paperSelfCheckBtn) {
    paperSelfCheckBtn.addEventListener("click", () => {
      sfx.tap();
      openPaperChecklist(null);
    });
  }
  const paperMarkAllBtn = document.getElementById("dc-paper-mark-all-ok");
  if (paperMarkAllBtn) {
    paperMarkAllBtn.addEventListener("click", () => {
      sfx.ok();
      paperState.results = paperState.words.map(() => true);
      updatePaperChecklistSummary();
    });
  }
  const paperValidateBtn = document.getElementById("dc-paper-validate-btn");
  if (paperValidateBtn) {
    paperValidateBtn.addEventListener("click", () => {
      sfx.tap();
      validateAndFinishPaperDictation();
    });
  }
  const paperBackDictateBtn = document.getElementById("dc-paper-back-dictate");
  if (paperBackDictateBtn) {
    paperBackDictateBtn.addEventListener("click", () => {
      sfx.tap();
      paperState.phase = "dictate";
      const gradePane = document.getElementById("dc-paper-grade");
      if (gradePane) gradePane.classList.add("hidden");
      const dictPane = document.getElementById("dc-paper-dictate");
      if (dictPane) dictPane.classList.remove("hidden");
      renderPaperDictateWord(true);
    });
  }

  // Results
  document.getElementById("res-retry-errors").addEventListener("click", () => {
    const missed = Array.from(new Map(lastRecap.filter((r) => !r.ok && r.wordObj).map((r) => [r.wordObj.id, r.wordObj])).values());
    if (!missed.length) return;
    const preservedNext = {
      nextActionMode: lastResultsMeta.nextActionMode,
      nextActionPack: lastResultsMeta.nextActionPack,
      nextActionIsFinale: lastResultsMeta.nextActionIsFinale,
      nextActionLabel: lastResultsMeta.nextActionLabel,
      journeyStates: lastResultsMeta.journeyStates
    };
    if (lastMode === "quiz") startQuiz({ pool: missed, isSubsetRetry: true, preservedNext });
    else if (lastMode === "scramble") startScramble({ pool: missed, isSubsetRetry: true, preservedNext });
    else startDictation({ isMistakeReview: true, isSubsetRetry: true, listId: activeListId, pool: missed, preservedNext });
  });
  const resRetryPaperBtn = document.getElementById("res-retry-errors-paper");
  if (resRetryPaperBtn) {
    resRetryPaperBtn.addEventListener("click", () => {
      const missed = Array.from(new Map(lastRecap.filter((r) => !r.ok && r.wordObj).map((r) => [r.wordObj.id, r.wordObj])).values());
      if (!missed.length) return;
      const preservedNext = {
        nextActionMode: lastResultsMeta.nextActionMode,
        nextActionPack: lastResultsMeta.nextActionPack,
        nextActionIsFinale: lastResultsMeta.nextActionIsFinale,
        nextActionLabel: lastResultsMeta.nextActionLabel,
        journeyStates: lastResultsMeta.journeyStates
      };
      startPaperDictation(activeListId, missed, { isMistakeReview: true, isSubsetRetry: true, preservedNext });
    });
  }
  document.getElementById("res-next-step").addEventListener("click", (e) => {
    const ds = e.currentTarget.dataset;
    const m = ds.nextMode;
    const hasPack = ds.packIndex !== undefined && ds.packIndex !== "";
    const pIdx = hasPack ? Number(ds.packIndex) : -1;
    if (m === "learn") startLearn({ packIndex: pIdx >= 0 ? pIdx : 0 });
    else if (m === "quiz") startQuiz(pIdx >= 0 ? { packIndex: pIdx } : null);
    else if (m === "scramble") startScramble(pIdx >= 0 ? { packIndex: pIdx } : null);
    else if (m === "dictation") {
      if (ds.isFinale === "1" && lastResultsMeta.wasPaperMode) {
        startPaperDictation(activeListId, null, { isFinale: true, resume: false });
      } else {
        startDictation(ds.isFinale === "1" ? { isFinale: true, resume: false } : null);
      }
    }
  });
  document.getElementById("res-back-list").addEventListener("click", () => {
    if (isGlobalReviewMode) { isGlobalReviewMode = false; renderDicteesHome(); showScreen("screen-dictees"); }
    else { renderListHub(activeListId); showScreen("screen-list"); }
  });

  // Modals
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => {
      if (e.target !== bd) return;
      if (bd.id === "modal-chest" && !chestOpened) return;
      bd.classList.remove("open");
    });
  });

  document.getElementById("btn-open-custom").addEventListener("click", () => openModal("modal-custom"));
  document.getElementById("custom-list-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = normalizeSpaces(document.getElementById("cl-title").value);
    if (!title) return;
    const country = normalizeSpaces(document.getElementById("cl-country").value) || "Liste perso";
    const lid = "custom-" + Date.now();
    const words = [];
    [{ id: "cl-noms", cat: "nom" }, { id: "cl-verbes", cat: "verbe" }, { id: "cl-adjectifs", cat: "adjectif" }, { id: "cl-invariables", cat: "invariable" }].forEach((f) => {
      document.getElementById(f.id).value.split(/[\n,;]+/).map((s) => normalizeSpaces(s)).filter(Boolean).forEach((entry) => {
        words.push(analyzeFrenchWord(entry, f.cat, lid, words.length + 1));
      });
    });
    if (!words.length) { alert("Ajoute au moins un mot dans une des catégories !"); return; }
    state.customLists.push({
      id: lid, num: allLists().length + 1, custom: true, title, country,
      theme: "custom", emoji: "🧭", description: `Liste personnalisée (${words.length} mots).`, words
    });
    saveState(); e.target.reset(); closeModal("modal-custom"); renderDicteesHome();
  });

  const getCurrentAppVersion = () => (
    typeof APP_VERSION === "string" && APP_VERSION && !APP_VERSION.includes("__APP_VERSION__")
      ? APP_VERSION.trim()
      : "1.0.15"
  );
  const compareVersions = (a, b) => {
    const pa = String(a || "0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b || "0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i += 1) {
      const va = pa[i] || 0;
      const vb = pb[i] || 0;
      if (va > vb) return 1;
      if (va < vb) return -1;
    }
    return 0;
  };
  let latestUpdateInfo = null;
  const syncUpdateUI = (manualStatus = "") => {
    const verLabel = document.getElementById("settings-version-label");
    const statusEl = document.getElementById("settings-update-status");
    const dlBtn = document.getElementById("btn-download-update");
    const hudDot = document.getElementById("hud-settings-dot");
    const currentVer = getCurrentAppVersion();
    if (verLabel) verLabel.textContent = `📱 Version installée : v${currentVer}`;
    if (latestUpdateInfo && latestUpdateInfo.hasUpdate) {
      if (hudDot) {
        hudDot.hidden = false;
        hudDot.classList.remove("hidden");
      }
      if (statusEl) statusEl.textContent = `🆕 Version v${latestUpdateInfo.version} disponible !`;
      if (dlBtn) {
        dlBtn.hidden = false;
        dlBtn.classList.remove("hidden");
        dlBtn.setAttribute("href", latestUpdateInfo.url);
        dlBtn.dataset.url = latestUpdateInfo.url;
      }
    } else {
      if (hudDot) {
        hudDot.hidden = true;
        hudDot.classList.add("hidden");
      }
      if (dlBtn) {
        dlBtn.hidden = true;
        dlBtn.classList.add("hidden");
      }
      if (manualStatus && statusEl) statusEl.textContent = manualStatus;
    }
  };
  const checkForAppUpdate = async (manual = false) => {
    const statusEl = document.getElementById("settings-update-status");
    const checkBtn = document.getElementById("btn-check-update");
    const currentVer = getCurrentAppVersion();
    if (manual) {
      if (statusEl) statusEl.textContent = "🔍 Vérification en cours...";
      if (checkBtn) checkBtn.disabled = true;
    }
    try {
      const resp = await window.fetch("https://api.github.com/repos/louisianef/ortho-monde/releases/latest", { cache: "no-store" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      const remoteVer = String(data?.tag_name || "").replace(/^v/i, "").trim();
      const assets = Array.isArray(data?.assets) ? data.assets : [];
      const apkAsset = assets.find((a) => String(a?.name || "").toLowerCase().endsWith(".apk"));
      const downloadUrl = apkAsset?.browser_download_url || data?.html_url || "https://github.com/louisianef/ortho-monde/releases/latest";
      const hasUpdate = Boolean(remoteVer) && compareVersions(remoteVer, currentVer) > 0;
      latestUpdateInfo = { hasUpdate, version: remoteVer || currentVer, url: downloadUrl };
      syncUpdateUI(manual && !hasUpdate ? `✅ Azuria est déjà à jour (v${currentVer}).` : "");
    } catch (err) {
      if (manual) {
        syncUpdateUI("🌐 Impossible de vérifier (hors ligne ou réseau indisponible).");
      }
    } finally {
      if (checkBtn) checkBtn.disabled = false;
    }
  };

  const openBackup = () => {
    document.getElementById("backup-msg").textContent = "";
    populateVoiceSelector();
    updateSettingsTilesUI();
    syncUpdateUI();
    syncCloudAccountUI("", false);
    syncGeminiKeyUI();
    openModal("modal-settings");
  };

  const saveGeminiKeyFromSettings = () => {
    const keyIn = document.getElementById("settings-gemini-key");
    const nextKey = keyIn ? String(keyIn.value || "").trim() : "";
    state.geminiApiKey = nextKey;
    saveState();
    const masked = nextKey.length > 8 ? `${nextKey.slice(0, 4)}••••${nextKey.slice(-4)}` : "••••";
    syncGeminiKeyUI(
      nextKey
        ? `✅ Clé Gemini enregistrée (${masked}) !`
        : "🗑️ Clé Gemini effacée. La correction hors-ligne reste active."
    );
    refreshPaperAiControlsUI();
    if (currentScreen === "screen-dictation" && paperState.phase === "grade") {
      const errEl = document.getElementById("dc-paper-photo-error");
      if (errEl && nextKey) {
        errEl.classList.add("hidden");
        errEl.textContent = "";
      }
    }
  };

  const saveGeminiBtn = document.getElementById("btn-save-gemini-key");
  if (saveGeminiBtn) {
    saveGeminiBtn.addEventListener("click", () => {
      sfx.tap();
      saveGeminiKeyFromSettings();
    });
  }
  const geminiKeyInput = document.getElementById("settings-gemini-key");
  if (geminiKeyInput) {
    geminiKeyInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sfx.tap();
        saveGeminiKeyFromSettings();
      }
    });
  }

  document.querySelectorAll("[data-cloud-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.tap();
      activeCloudAuthMode = btn.dataset.cloudMode === "signup" ? "signup" : "signin";
      syncCloudAccountUI("", false);
    });
  });

  const cloudForm = document.getElementById("cloud-auth-form");
  if (cloudForm) {
    cloudForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (typeof CloudSync === "undefined") return;
      const email = document.getElementById("cloud-email")?.value || "";
      const password = document.getElementById("cloud-password")?.value || "";
      const submitBtn = document.getElementById("cloud-auth-submit");
      if (submitBtn) submitBtn.disabled = true;
      syncCloudAccountUI("⏳ Connexion en cours...", false);
      try {
        const res = activeCloudAuthMode === "signup"
          ? await CloudSync.signUp(email, password)
          : await CloudSync.signIn(email, password);
        if (res && res.ok) {
          const passEl = document.getElementById("cloud-password");
          if (passEl) passEl.value = "";
          syncCloudAccountUI("✅ Compte connecté et progression synchronisée !", false);
        } else {
          syncCloudAccountUI(res?.error || "Impossible de se connecter.", !res?.unconfigured);
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  const cloudResetBtn = document.getElementById("cloud-reset-btn");
  if (cloudResetBtn) {
    cloudResetBtn.addEventListener("click", async () => {
      sfx.tap();
      if (typeof CloudSync === "undefined") return;
      const email = document.getElementById("cloud-email")?.value || "";
      const res = await CloudSync.resetPassword(email);
      if (res && res.ok) syncCloudAccountUI(res.message, false);
      else syncCloudAccountUI(res?.error || "Impossible d'envoyer l'e-mail.", !res?.unconfigured);
    });
  }

  const cloudSyncBtn = document.getElementById("cloud-sync-now-btn");
  if (cloudSyncBtn) {
    cloudSyncBtn.addEventListener("click", async () => {
      sfx.tap();
      if (typeof CloudSync === "undefined") return;
      cloudSyncBtn.disabled = true;
      try {
        const res = await CloudSync.syncNow({ forcePush: false });
        if (res && res.ok) syncCloudAccountUI("✅ Synchronisation terminée !", false);
        else syncCloudAccountUI(res?.error || res?.message || "Synchronisation en attente.", Boolean(res?.error));
      } finally {
        cloudSyncBtn.disabled = false;
      }
    });
  }

  const cloudSignOutBtn = document.getElementById("cloud-signout-btn");
  if (cloudSignOutBtn) {
    cloudSignOutBtn.addEventListener("click", async () => {
      sfx.tap();
      if (typeof CloudSync === "undefined") return;
      await CloudSync.signOut();
      syncCloudAccountUI("Déconnecté — tes progrès restent sauvegardés localement.", false);
    });
  }
  const checkUpdateBtn = document.getElementById("btn-check-update");
  if (checkUpdateBtn) {
    checkUpdateBtn.addEventListener("click", () => { sfx.tap(); checkForAppUpdate(true); });
  }
  const downloadUpdateBtn = document.getElementById("btn-download-update");
  if (downloadUpdateBtn) {
    downloadUpdateBtn.addEventListener("click", (e) => {
      const url = downloadUpdateBtn.dataset.url || downloadUpdateBtn.getAttribute("href");
      if (url && downloadUpdateBtn.tagName !== "A") {
        e.preventDefault();
        window.open(url, "_blank", "noopener");
      }
    });
  }
  syncUpdateUI();
  document.getElementById("btn-open-backup").addEventListener("click", () => { sfx.tap(); openBackup(); });
  const hudSettingsBtn = document.getElementById("btn-hud-settings");
  if (hudSettingsBtn) {
    hudSettingsBtn.addEventListener("click", () => { sfx.tap(); openBackup(); });
  }

  document.getElementById("voice-select").addEventListener("change", (e) => {
    state.preferredVoiceName = e.target.value || "";
    saveState();
    if (typeof resolveFrenchVoice === "function") resolveFrenchVoice();
    if (state.voiceEnabled !== false && typeof speakText === "function") {
      speakText("Bonjour ! Voici ma voix pour t'aider en français.", false);
    }
  });

  document.getElementById("btn-export-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `azuria-sauvegarde-${todayIso()}.json`; a.click();
    URL.revokeObjectURL(url);
    document.getElementById("backup-msg").textContent = "✅ Sauvegarde téléchargée !";
  });
  document.getElementById("input-import-json").addEventListener("change", (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        state = normalizeLoadedState(imported);
        reconcileStreakState();
        saveState(); renderQuestMap(); populateVoiceSelector();
        if (typeof renderHouseScreen === "function" && typeof World25D !== "undefined" && typeof World25D.getSceneMode === "function" && World25D.getSceneMode() === "house") {
          renderHouseScreen();
        }
        if (typeof World25D !== "undefined") {
          if (typeof World25D.refreshAvatarAndPet === "function") World25D.refreshAvatarAndPet();
          if (typeof World25D.refreshWorldState === "function") World25D.refreshWorldState();
        }
        document.getElementById("backup-msg").textContent = "✅ Sauvegarde restaurée avec succès !";
      } catch (err) {
        document.getElementById("backup-msg").textContent = "❌ Fichier JSON invalide.";
      }
    };
    reader.readAsText(file, "utf-8");
  });
  document.getElementById("btn-reset-progress").addEventListener("click", async () => {
    const cloudSigned = Boolean(typeof CloudSync !== "undefined" && CloudSync.isSignedIn());
    const firstMsg = cloudSigned
      ? "Effacer les progrès sur cet appareil ? (Ton compte Cloud sera déconnecté avant pour protéger la sauvegarde en ligne.)"
      : "Effacer tous les progrès, ceintures et objets sur cet appareil ?";
    if (!confirm(firstMsg)) return;
    if (!confirm("Es-tu bien sûr(e) ? Cette action efface la partie locale de façon définitive.")) return;
    const typed = prompt("Sécurité parent : pour confirmer l'effacement définitif, tape le mot EFFACER :");
    if (String(typed || "").trim().toUpperCase() !== "EFFACER") return;
    if (cloudSigned) {
      await CloudSync.signOut();
    }
    const keptCustom = state.customLists;
    const keptCustomVocab = state.customVocabThemes;
    state = defaultState(); state.customLists = keptCustom; state.customVocabThemes = keptCustomVocab;
    saveState(); renderQuestMap(); populateVoiceSelector(); syncCloudAccountUI(); syncGeminiKeyUI(); closeModal("modal-settings");
    if (typeof World25D !== "undefined") {
      if (typeof World25D.setSceneMode === "function") World25D.setSceneMode("world");
      if (typeof World25D.refreshAvatarAndPet === "function") World25D.refreshAvatarAndPet();
      if (typeof World25D.refreshWorldState === "function") World25D.refreshWorldState();
    }
    if (typeof renderHouseBarVisibility === "function") renderHouseBarVisibility();
    showScreen("screen-map");
  });

  initAvatarModule();
  if (typeof initHouseModule === "function") initHouseModule();
  initBeltsModule();
  if (typeof initVocabModule === "function") initVocabModule();
  populateVoiceSelector();
  if ("speechSynthesis" in window && typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener("voiceschanged", populateVoiceSelector);
  }
  if (typeof World25D !== "undefined" && typeof World25D.init === "function") {
    World25D.init("world-25d-stage");
  }
  renderQuestMap();
  syncCoachCollapsedUI();
  if (typeof renderHouseBarVisibility === "function") renderHouseBarVisibility();
  showScreen("screen-map");
  syncMobileNavState();
  if (welcomeOverlay) {
    const shouldShowWelcome = !state.seenWelcome && (state.xp || 0) === 0 && currentScreen === "screen-map";
    welcomeOverlay.classList.toggle("hidden", !shouldShowWelcome);
  }
  if (typeof AzuriaLocalVault !== "undefined" && typeof AzuriaLocalVault.recoverLocalStorageIfEmpty === "function") {
    AzuriaLocalVault.recoverLocalStorageIfEmpty(STORAGE_KEY).then((res) => {
      bootRecoveryPending = false;
      if (res && res.recovered && res.state) {
        const isFresh = (state.xp || 0) === 0
          && Object.keys(state.mastered || {}).length === 0
          && Object.keys(state.beltsProgress || {}).length === 0
          && Object.keys(state.dicteePackProgress || {}).length === 0;
        if (isFresh) {
          applyCloudMergedState(res.state, { skipSavePush: true });
        }
      } else if ((state.xp || 0) > 0 || Object.keys(state.mastered || {}).length > 0 || Object.keys(state.dicteePackProgress || {}).length > 0) {
        AzuriaLocalVault.saveSnapshot(state);
      }
    }).catch(() => {
      bootRecoveryPending = false;
    });
  } else {
    bootRecoveryPending = false;
  }
  if (typeof CloudSync !== "undefined" && typeof CloudSync.init === "function") {
    CloudSync.init({
      getState: () => state,
      getVersion: () => getCurrentAppVersion(),
      onMergedState: (merged) => applyCloudMergedState(merged, { skipSavePush: true }),
      onStatusChange: () => syncCloudAccountUI()
    });
  } else {
    syncCloudAccountUI();
  }
  setTimeout(() => { checkForAppUpdate(false); }, 3500);
}

initApp();
