/* =========================================================================
   AZURIA LOCAL INDEXEDDB VAULT + LOSSLESS STATE MERGE + FIREBASE CLOUD SYNC
   - Dual local persistence: IndexedDB ("azuria_backup_db" / "snapshots")
     mirrors localStorage and recovers automatically if localStorage is cleared.
   - Lossless smart merge across devices/updates (progress, packs, belts,
     mistakes, streaks, house, pets, avatar, custom lists).
   - Ready Firebase Auth REST + Firestore REST ("users/{uid}/azuria/state")
     with offline queue, automatic retry, and zero-error fallback when
     FIREBASE_CONFIG.enabled !== true.
   ========================================================================= */

const AZURIA_VAULT_DB_NAME = "azuria_backup_db";
const AZURIA_VAULT_STORE = "snapshots";
const AZURIA_CLOUD_AUTH_LS_KEY = "azuria_cloud_auth_v1";
const AZURIA_CLOUD_PENDING_LS_KEY = "azuria_cloud_pending_v1";
const AZURIA_DEVICE_ID_LS_KEY = "azuria_device_id_v1";

const AzuriaLocalVault = (() => {
  const SNAPSHOT_KEY = "primary_state";
  const AUTH_KEY = "auth_session";
  const DEVICE_KEY = "device_id";
  let _dbPromise = null;
  let _cachedDeviceId = "";

  function _cloneJson(obj) {
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch (e) {
      return null;
    }
  }

  function _generateRandomId() {
    try {
      if (typeof window !== "undefined" && window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
      }
    } catch (e) {}
    return "az-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function getCachedDeviceId() {
    if (_cachedDeviceId) return _cachedDeviceId;
    try {
      const existing = localStorage.getItem(AZURIA_DEVICE_ID_LS_KEY);
      if (existing && typeof existing === "string" && existing.trim()) {
        _cachedDeviceId = existing.trim();
        return _cachedDeviceId;
      }
    } catch (e) {}
    const created = _generateRandomId();
    _cachedDeviceId = created;
    try {
      localStorage.setItem(AZURIA_DEVICE_ID_LS_KEY, created);
    } catch (e) {}
    _putRecord(DEVICE_KEY, { id: DEVICE_KEY, deviceId: created, updatedAt: Date.now() }).catch(() => {});
    return created;
  }

  function _openDb() {
    if (_dbPromise) return _dbPromise;
    if (typeof window === "undefined" || !window.indexedDB) {
      return Promise.resolve(null);
    }
    const openExecutor = (resolve) => {
      try {
        const req = window.indexedDB.open(AZURIA_VAULT_DB_NAME, 1);
        req.onupgradeneeded = (ev) => {
          try {
            const db = ev.target.result;
            if (db && !db.objectStoreNames.contains(AZURIA_VAULT_STORE)) {
              db.createObjectStore(AZURIA_VAULT_STORE, { keyPath: "id" });
            }
          } catch (e) {}
        };
        req.onsuccess = (ev) => {
          const db = ev.target.result;
          if (db) {
            db.onversionchange = () => {
              try { db.close(); } catch (e) {}
              _dbPromise = null;
            };
          }
          resolve(db || null);
        };
        req.onerror = () => {
          _dbPromise = null;
          resolve(null);
        };
        req.onblocked = () => {
          resolve(null);
        };
      } catch (e) {
        _dbPromise = null;
        resolve(null);
      }
    };
    _dbPromise = new Promise(openExecutor);
    return _dbPromise;
  }

  function _putRecord(key, record) {
    return _openDb().then((db) => {
      if (!db) return false;
      const putExecutor = (resolve) => {
        try {
          const tx = db.transaction(AZURIA_VAULT_STORE, "readwrite");
          const store = tx.objectStore(AZURIA_VAULT_STORE);
          const payload = Object.assign({}, record, { id: key });
          const req = store.put(payload);
          req.onsuccess = () => resolve(true);
          req.onerror = () => resolve(false);
          tx.onerror = () => resolve(false);
        } catch (e) {
          resolve(false);
        }
      };
      return new Promise(putExecutor);
    });
  }

  function _getRecord(key) {
    return _openDb().then((db) => {
      if (!db) return null;
      const getExecutor = (resolve) => {
        try {
          const tx = db.transaction(AZURIA_VAULT_STORE, "readonly");
          const store = tx.objectStore(AZURIA_VAULT_STORE);
          const req = store.get(key);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
          tx.onerror = () => resolve(null);
        } catch (e) {
          resolve(null);
        }
      };
      return new Promise(getExecutor);
    });
  }

  function _deleteRecord(key) {
    return _openDb().then((db) => {
      if (!db) return false;
      const delExecutor = (resolve) => {
        try {
          const tx = db.transaction(AZURIA_VAULT_STORE, "readwrite");
          const store = tx.objectStore(AZURIA_VAULT_STORE);
          const req = store.delete(key);
          req.onsuccess = () => resolve(true);
          req.onerror = () => resolve(false);
          tx.onerror = () => resolve(false);
        } catch (e) {
          resolve(false);
        }
      };
      return new Promise(delExecutor);
    });
  }

  function saveSnapshot(st) {
    if (!st || typeof st !== "object") return Promise.resolve(false);
    const cloned = _cloneJson(st);
    if (!cloned) return Promise.resolve(false);
    const ts = Number(cloned.updatedAt || Date.now()) || Date.now();
    return _putRecord(SNAPSHOT_KEY, {
      id: SNAPSHOT_KEY,
      state: cloned,
      updatedAt: ts
    });
  }

  function loadSnapshot() {
    return _getRecord(SNAPSHOT_KEY).then((rec) => {
      if (rec && rec.state && typeof rec.state === "object") {
        return rec.state;
      }
      return null;
    });
  }

  function recoverLocalStorageIfEmpty(storageKey = "orthomonde_state_v1") {
    let raw = null;
    let validLocal = false;
    try {
      raw = localStorage.getItem(storageKey);
      if (raw && raw.trim()) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
          validLocal = true;
        }
      }
    } catch (e) {
      validLocal = false;
    }
    if (validLocal) {
      return Promise.resolve({ recovered: false, state: null });
    }
    return loadSnapshot().then((snap) => {
      if (!snap || typeof snap !== "object") {
        return { recovered: false, state: null };
      }
      try {
        localStorage.setItem(storageKey, JSON.stringify(snap));
      } catch (e) {}
      return { recovered: true, state: snap };
    });
  }

  function saveAuthSession(session) {
    if (!session || typeof session !== "object") return Promise.resolve(false);
    const cloned = _cloneJson(session);
    if (!cloned) return Promise.resolve(false);
    try {
      localStorage.setItem(AZURIA_CLOUD_AUTH_LS_KEY, JSON.stringify(cloned));
    } catch (e) {}
    return _putRecord(AUTH_KEY, {
      id: AUTH_KEY,
      session: cloned,
      updatedAt: Date.now()
    });
  }

  function loadAuthSession() {
    try {
      const raw = localStorage.getItem(AZURIA_CLOUD_AUTH_LS_KEY);
      if (raw && raw.trim()) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && parsed.uid) {
          return Promise.resolve(parsed);
        }
      }
    } catch (e) {}
    return _getRecord(AUTH_KEY).then((rec) => {
      if (rec && rec.session && typeof rec.session === "object" && rec.session.uid) {
        try {
          localStorage.setItem(AZURIA_CLOUD_AUTH_LS_KEY, JSON.stringify(rec.session));
        } catch (e) {}
        return rec.session;
      }
      return null;
    });
  }

  function clearAuthSession() {
    try {
      localStorage.removeItem(AZURIA_CLOUD_AUTH_LS_KEY);
    } catch (e) {}
    return _deleteRecord(AUTH_KEY);
  }

  return {
    getCachedDeviceId,
    saveSnapshot,
    loadSnapshot,
    recoverLocalStorageIfEmpty,
    saveAuthSession,
    loadAuthSession,
    clearAuthSession
  };
})();

function _csCloneSafe(val) {
  try {
    return JSON.parse(JSON.stringify(val));
  } catch (e) {
    return val;
  }
}

function _csMergeTruthyMap(a, b) {
  const out = {};
  const srcA = a && typeof a === "object" ? a : {};
  const srcB = b && typeof b === "object" ? b : {};
  Object.keys(srcA).forEach((k) => {
    if (srcA[k]) out[k] = srcA[k];
  });
  Object.keys(srcB).forEach((k) => {
    if (srcB[k] && !out[k]) out[k] = srcB[k];
  });
  return out;
}

function mergeAzuriaStates(localRaw, remoteRaw) {
  const L = (localRaw && typeof localRaw === "object") ? _csCloneSafe(localRaw) : {};
  const R = (remoteRaw && typeof remoteRaw === "object") ? _csCloneSafe(remoteRaw) : {};
  const lTs = Math.max(0, Number(L.updatedAt || 0) || 0);
  const rTs = Math.max(0, Number(R.updatedAt || 0) || 0);
  const remoteIsNewer = rTs > lTs;
  const newer = remoteIsNewer ? R : L;
  const older = remoteIsNewer ? L : R;

  const merged = Object.assign({}, older, newer);

  // Identity & preferences
  const nName = typeof newer.heroName === "string" ? newer.heroName.trim() : "";
  const oName = typeof older.heroName === "string" ? older.heroName.trim() : "";
  if ((!nName || nName === "Exploratrice") && oName && oName !== "Exploratrice") {
    merged.heroName = oName;
  } else {
    merged.heroName = nName || oName || "Exploratrice";
  }

  const nGeminiKey = typeof newer.geminiApiKey === "string" ? newer.geminiApiKey.trim() : "";
  const oGeminiKey = typeof older.geminiApiKey === "string" ? older.geminiApiKey.trim() : "";
  merged.geminiApiKey = nGeminiKey || oGeminiKey || "";

  const pickPref = (key, fallbackVal) => (
    newer[key] !== undefined ? newer[key] : (older[key] !== undefined ? older[key] : fallbackVal)
  );
  merged.soundFx = Boolean(pickPref("soundFx", true));
  merged.voiceEnabled = Boolean(pickPref("voiceEnabled", true));
  merged.autoReadTip = Boolean(pickPref("autoReadTip", true));
  merged.speechSlow = Boolean(pickPref("speechSlow", false));
  merged.preferredVoiceName = String(pickPref("preferredVoiceName", "") || "");
  merged.coachCollapsed = Boolean(pickPref("coachCollapsed", false));
  merged.wishlistItemId = pickPref("wishlistItemId", null);
  merged.sessionLen = String(pickPref("sessionLen", "10") || "10");

  const candTier = Number(pickPref("tierFilter", 3));
  merged.tierFilter = [1, 2, 3].includes(candTier) ? candTier : 3;
  merged.tierDefaultMigratedV110 = Boolean(L.tierDefaultMigratedV110 || R.tierDefaultMigratedV110);

  // Numeric progression & wallet (never regress)
  merged.xp = Math.max(0, Number(L.xp || 0) || 0, Number(R.xp || 0) || 0);
  merged.stars = Math.max(0, Number(L.stars || 0) || 0, Number(R.stars || 0) || 0);
  merged.coins = Math.max(0, Number(L.coins || 0) || 0, Number(R.coins || 0) || 0);
  merged.gems = Math.max(0, Number(L.gems || 0) || 0, Number(R.gems || 0) || 0);
  merged.bestStreak = Math.max(0, Number(L.bestStreak || 0) || 0, Number(R.bestStreak || 0) || 0);
  merged.seenWelcome = Boolean(L.seenWelcome || R.seenWelcome || merged.xp > 0);

  // Avatar, pets, house (take latest visual setup while merging unlocks)
  merged.avatar = Object.assign({}, older.avatar || {}, newer.avatar || {});
  const mergedPets = {};
  const lPets = (L.petCustoms && typeof L.petCustoms === "object") ? L.petCustoms : {};
  const rPets = (R.petCustoms && typeof R.petCustoms === "object") ? R.petCustoms : {};
  const oPets = remoteIsNewer ? lPets : rPets;
  const nPets = remoteIsNewer ? rPets : lPets;
  Array.from(new Set(Object.keys(oPets).concat(Object.keys(nPets)))).forEach((sp) => {
    mergedPets[sp] = Object.assign({}, oPets[sp] || {}, nPets[sp] || {});
  });
  merged.petCustoms = mergedPets;

  const oHouse = (older.house && typeof older.house === "object") ? older.house : {};
  const nHouse = (newer.house && typeof newer.house === "object") ? newer.house : {};
  const mergedRoomSlots = {};
  const oRooms = (oHouse.roomSlots && typeof oHouse.roomSlots === "object") ? oHouse.roomSlots : {};
  const nRooms = (nHouse.roomSlots && typeof nHouse.roomSlots === "object") ? nHouse.roomSlots : {};
  Array.from(new Set(Object.keys(oRooms).concat(Object.keys(nRooms)))).forEach((rm) => {
    mergedRoomSlots[rm] = Object.assign({}, oRooms[rm] || {}, nRooms[rm] || {});
  });
  merged.house = Object.assign({}, oHouse, nHouse, {
    roomSlots: mergedRoomSlots,
    flips: Object.assign({}, oHouse.flips || {}, nHouse.flips || {})
  });

  // Unlock & seen maps (lossless union)
  merged.ownedItems = _csMergeTruthyMap(L.ownedItems, R.ownedItems);
  merged.ownedPetStyles = _csMergeTruthyMap(L.ownedPetStyles, R.ownedPetStyles);
  merged.ownedHouseItems = _csMergeTruthyMap(L.ownedHouseItems, R.ownedHouseItems);
  merged.unlockedTrophies = _csMergeTruthyMap(L.unlockedTrophies, R.unlockedTrophies);
  merged.unlockedBadges = _csMergeTruthyMap(L.unlockedBadges, R.unlockedBadges);
  merged.seen = _csMergeTruthyMap(L.seen, R.seen);
  merged.openedLessons = _csMergeTruthyMap(L.openedLessons, R.openedLessons);

  // Completed lessons (union + best score)
  const mergedLessons = {};
  const lLes = (L.completedLessons && typeof L.completedLessons === "object") ? L.completedLessons : {};
  const rLes = (R.completedLessons && typeof R.completedLessons === "object") ? R.completedLessons : {};
  Array.from(new Set(Object.keys(lLes).concat(Object.keys(rLes)))).forEach((lid) => {
    const lv = lLes[lid];
    const rv = rLes[lid];
    if (!lv && !rv) return;
    if (typeof lv === "object" || typeof rv === "object") {
      const lo = (lv && typeof lv === "object") ? lv : { score: lv ? 3 : 0, total: 3 };
      const ro = (rv && typeof rv === "object") ? rv : { score: rv ? 3 : 0, total: 3 };
      mergedLessons[lid] = {
        date: (remoteIsNewer ? ro.date : lo.date) || lo.date || ro.date || "",
        score: Math.max(Number(lo.score || 0) || 0, Number(ro.score || 0) || 0),
        total: Math.max(Number(lo.total || 3) || 3, Number(ro.total || 3) || 3)
      };
    } else {
      mergedLessons[lid] = true;
    }
  });
  merged.completedLessons = mergedLessons;

  // Mastered vs reviewQueue / wordMistakes
  merged.mastered = _csMergeTruthyMap(L.mastered, R.mastered);
  const mergedReview = {};
  const mergedMistakes = {};
  const lRev = (L.reviewQueue && typeof L.reviewQueue === "object") ? L.reviewQueue : {};
  const rRev = (R.reviewQueue && typeof R.reviewQueue === "object") ? R.reviewQueue : {};
  const lMis = (L.wordMistakes && typeof L.wordMistakes === "object") ? L.wordMistakes : {};
  const rMis = (R.wordMistakes && typeof R.wordMistakes === "object") ? R.wordMistakes : {};
  const oRev = remoteIsNewer ? lRev : rRev;
  const nRev = remoteIsNewer ? rRev : lRev;
  const oMast = (older.mastered && typeof older.mastered === "object") ? older.mastered : {};
  const nMast = (newer.mastered && typeof newer.mastered === "object") ? newer.mastered : {};
  const allMistakeWordIds = new Set(
    Object.keys(lRev).concat(Object.keys(rRev), Object.keys(lMis), Object.keys(rMis))
  );
  allMistakeWordIds.forEach((wid) => {
    const clearedOnNewer = Boolean(nMast[wid] && !nRev[wid] && !oMast[wid] && oRev[wid]);
    if (clearedOnNewer) return;
    if (lRev[wid] || rRev[wid]) {
      mergedReview[wid] = true;
    }
    const maxMis = Math.max(
      Math.max(0, Math.floor(Number(lMis[wid] || 0) || 0)),
      Math.max(0, Math.floor(Number(rMis[wid] || 0) || 0))
    );
    if (maxMis > 0) mergedMistakes[wid] = maxMis;
  });
  merged.reviewQueue = mergedReview;
  merged.wordMistakes = mergedMistakes;

  // dicteePackProgress (lossless union across packs, written words & finale)
  const mergedPacks = {};
  const lDpp = (L.dicteePackProgress && typeof L.dicteePackProgress === "object") ? L.dicteePackProgress : {};
  const rDpp = (R.dicteePackProgress && typeof R.dicteePackProgress === "object") ? R.dicteePackProgress : {};
  Array.from(new Set(Object.keys(lDpp).concat(Object.keys(rDpp)))).forEach((tKey) => {
    const lt = (lDpp[tKey] && typeof lDpp[tKey] === "object") ? lDpp[tKey] : {};
    const rt = (rDpp[tKey] && typeof rDpp[tKey] === "object") ? rDpp[tKey] : {};
    const lpMap = (lt.packs && typeof lt.packs === "object") ? lt.packs : {};
    const rpMap = (rt.packs && typeof rt.packs === "object") ? rt.packs : {};
    const combinedPacks = {};
    Array.from(new Set(Object.keys(lpMap).concat(Object.keys(rpMap)))).forEach((pIdx) => {
      const lp = (lpMap[pIdx] && typeof lpMap[pIdx] === "object") ? lpMap[pIdx] : {};
      const rp = (rpMap[pIdx] && typeof rpMap[pIdx] === "object") ? rpMap[pIdx] : {};
      const learnedSet = new Set(
        (Array.isArray(lp.learnedWordIds) ? lp.learnedWordIds : []).map(String)
          .concat((Array.isArray(rp.learnedWordIds) ? rp.learnedWordIds : []).map(String))
      );
      combinedPacks[pIdx] = {
        learnDone: Boolean(lp.learnDone || rp.learnDone),
        quizDone: Boolean(lp.quizDone || rp.quizDone),
        scrambleDone: Boolean(lp.scrambleDone || rp.scrambleDone),
        quizBest: Math.max(Number(lp.quizBest || 0) || 0, Number(rp.quizBest || 0) || 0),
        scrambleBest: Math.max(Number(lp.scrambleBest || 0) || 0, Number(rp.scrambleBest || 0) || 0),
        learnedWordIds: Array.from(learnedSet),
        manualUnlocked: Boolean(lp.manualUnlocked || rp.manualUnlocked)
      };
    });
    mergedPacks[tKey] = {
      packSize: Math.max(1, Number((remoteIsNewer ? rt.packSize : lt.packSize) || lt.packSize || rt.packSize || 8) || 8),
      packs: combinedPacks,
      finaleDone: Boolean(lt.finaleDone || rt.finaleDone),
      finaleBest: Math.max(Number(lt.finaleBest || 0) || 0, Number(rt.finaleBest || 0) || 0),
      legacyFinaleUnlocked: Boolean(lt.legacyFinaleUnlocked || rt.legacyFinaleUnlocked),
      manualFinaleUnlocked: Boolean(lt.manualFinaleUnlocked || rt.manualFinaleUnlocked)
    };
  });
  merged.dicteePackProgress = mergedPacks;

  // grandDicteeSave
  const mergedSaves = {};
  const lGds = (L.grandDicteeSave && typeof L.grandDicteeSave === "object") ? L.grandDicteeSave : {};
  const rGds = (R.grandDicteeSave && typeof R.grandDicteeSave === "object") ? R.grandDicteeSave : {};
  Array.from(new Set(Object.keys(lGds).concat(Object.keys(rGds)))).forEach((tKey) => {
    const ls = lGds[tKey];
    const rs = rGds[tKey];
    let chosenSave = null;
    if (ls && rs) {
      const lu = Number(ls.updatedAt || 0) || 0;
      const ru = Number(rs.updatedAt || 0) || 0;
      if (ru > lu || (ru === lu && (rs.index || 0) > (ls.index || 0))) {
        chosenSave = _csCloneSafe(rs);
      } else {
        chosenSave = _csCloneSafe(ls);
      }
    } else {
      const only = ls || rs;
      const otherIsRemote = Boolean(ls && !rs);
      const otherTs = otherIsRemote ? rTs : lTs;
      const otherFinaleDone = Boolean((otherIsRemote ? rDpp[tKey] : lDpp[tKey])?.finaleDone);
      if (only && !(otherFinaleDone && otherTs > (Number(only.updatedAt || 0) || 0))) {
        chosenSave = _csCloneSafe(only);
      }
    }
    if (chosenSave && typeof chosenSave === "object") {
      chosenSave.paperMode = Boolean(chosenSave.paperMode);
      mergedSaves[tKey] = chosenSave;
    }
  });
  merged.grandDicteeSave = mergedSaves;

  // listSteps & listStepBest
  const mergedListSteps = {};
  const lLs = (L.listSteps && typeof L.listSteps === "object") ? L.listSteps : {};
  const rLs = (R.listSteps && typeof R.listSteps === "object") ? R.listSteps : {};
  Array.from(new Set(Object.keys(lLs).concat(Object.keys(rLs)))).forEach((lid) => {
    const a = lLs[lid] || {};
    const b = rLs[lid] || {};
    mergedListSteps[lid] = {
      learn: Boolean(a.learn || b.learn),
      quiz: Boolean(a.quiz || b.quiz),
      scramble: Boolean(a.scramble || b.scramble),
      dictation: Boolean(a.dictation || b.dictation)
    };
  });
  merged.listSteps = mergedListSteps;

  const mergedListBest = {};
  const lLb = (L.listStepBest && typeof L.listStepBest === "object") ? L.listStepBest : {};
  const rLb = (R.listStepBest && typeof R.listStepBest === "object") ? R.listStepBest : {};
  Array.from(new Set(Object.keys(lLb).concat(Object.keys(rLb)))).forEach((lid) => {
    const a = lLb[lid] || {};
    const b = rLb[lid] || {};
    mergedListBest[lid] = {
      quiz: Math.max(Number(a.quiz || 0) || 0, Number(b.quiz || 0) || 0),
      scramble: Math.max(Number(a.scramble || 0) || 0, Number(b.scramble || 0) || 0),
      dictation: Math.max(Number(a.dictation || 0) || 0, Number(b.dictation || 0) || 0)
    };
  });
  merged.listStepBest = mergedListBest;

  // beltsProgress
  const mergedBelts = {};
  const lBp = (L.beltsProgress && typeof L.beltsProgress === "object") ? L.beltsProgress : {};
  const rBp = (R.beltsProgress && typeof R.beltsProgress === "object") ? R.beltsProgress : {};
  Array.from(new Set(Object.keys(lBp).concat(Object.keys(rBp)))).forEach((bid) => {
    const lb = (lBp[bid] && typeof lBp[bid] === "object") ? lBp[bid] : {};
    const rb = (rBp[bid] && typeof rBp[bid] === "object") ? rBp[bid] : {};
    const cardsSet = new Set(
      (Array.isArray(lb.completedCardNums) ? lb.completedCardNums : [])
        .concat(Array.isArray(rb.completedCardNums) ? rb.completedCardNums : [])
    );
    const seenSet = new Set(
      (Array.isArray(lb.seenKeys) ? lb.seenKeys : []).map(String)
        .concat((Array.isArray(rb.seenKeys) ? rb.seenKeys : []).map(String))
    );
    const missedSet = new Set(
      (Array.isArray(lb.missedKeys) ? lb.missedKeys : []).map(String)
        .concat((Array.isArray(rb.missedKeys) ? rb.missedKeys : []).map(String))
    );
    const passed = Boolean(lb.passed || rb.passed);
    mergedBelts[bid] = {
      lessonDone: Boolean(passed || lb.lessonDone || rb.lessonDone),
      manualUnlocked: Boolean(lb.manualUnlocked || rb.manualUnlocked),
      perfectCards: Math.max(
        passed ? 3 : 0,
        Number(lb.perfectCards || 0) || 0,
        Number(rb.perfectCards || 0) || 0
      ),
      completedCardNums: Array.from(cardsSet),
      seenKeys: Array.from(seenSet),
      missedKeys: Array.from(missedSet),
      trained: Boolean(passed || lb.trained || rb.trained),
      trainedPassed: Boolean(passed || lb.trainedPassed || rb.trainedPassed),
      trainBestPct: Math.max(Number(lb.trainBestPct || 0) || 0, Number(rb.trainBestPct || 0) || 0),
      practiced: Boolean(passed || lb.practiced || rb.practiced),
      practicePassed: Boolean(passed || lb.practicePassed || rb.practicePassed),
      practiceBestPct: Math.max(Number(lb.practiceBestPct || 0) || 0, Number(rb.practiceBestPct || 0) || 0),
      passed,
      bestPct: Math.max(Number(lb.bestPct || 0) || 0, Number(rb.bestPct || 0) || 0)
    };
  });
  merged.beltsProgress = mergedBelts;

  // streakDays
  const lSd = (L.streakDays && typeof L.streakDays === "object") ? L.streakDays : {};
  const rSd = (R.streakDays && typeof R.streakDays === "object") ? R.streakDays : {};
  const mergedHistory = {};
  [lSd.history, rSd.history].forEach((hist) => {
    if (!hist || typeof hist !== "object") return;
    Object.keys(hist).forEach((iso) => {
      const v = hist[iso];
      if (v === "done" || (v === "frozen" && mergedHistory[iso] !== "done")) {
        mergedHistory[iso] = v;
      }
    });
  });
  const lLast = typeof lSd.lastDate === "string" ? lSd.lastDate : "";
  const rLast = typeof rSd.lastDate === "string" ? rSd.lastDate : "";
  const maxLast = rLast > lLast ? rLast : lLast;
  let mergedCount = 0;
  if (lLast && rLast && lLast === rLast) {
    mergedCount = Math.max(Number(lSd.count || 0) || 0, Number(rSd.count || 0) || 0);
  } else if (rLast > lLast) {
    mergedCount = Math.max(0, Number(rSd.count || 0) || 0);
  } else if (lLast > rLast) {
    mergedCount = Math.max(0, Number(lSd.count || 0) || 0);
  } else {
    mergedCount = Math.max(Number(lSd.count || 0) || 0, Number(rSd.count || 0) || 0);
  }
  const mergedBestDays = Math.max(
    mergedCount,
    Number(lSd.best || 0) || 0,
    Number(rSd.best || 0) || 0
  );
  const nSd = remoteIsNewer ? rSd : lSd;
  const oSd = remoteIsNewer ? lSd : rSd;
  const freezesVal = nSd.freezes !== undefined ? nSd.freezes : oSd.freezes;
  merged.streakDays = {
    count: mergedCount,
    best: mergedBestDays,
    lastDate: maxLast,
    freezes: freezesVal === undefined ? 1 : Math.max(0, Math.min(2, Math.floor(Number(freezesVal) || 0))),
    maxFreezes: 2,
    history: mergedHistory,
    claimedMilestones: _csMergeTruthyMap(lSd.claimedMilestones, rSd.claimedMilestones),
    pendingFreezeNotice: nSd.pendingFreezeNotice || null
  };

  // dailyGoals & dailyQuest
  const lDg = (L.dailyGoals && typeof L.dailyGoals === "object") ? L.dailyGoals : {};
  const rDg = (R.dailyGoals && typeof R.dailyGoals === "object") ? R.dailyGoals : {};
  const lDate = typeof lDg.date === "string" ? lDg.date : "";
  const rDate = typeof rDg.date === "string" ? rDg.date : "";
  if (lDate && rDate && lDate === rDate) {
    const lCl = lDg.claimed || {};
    const rCl = rDg.claimed || {};
    merged.dailyGoals = {
      date: lDate,
      correctCount: Math.max(Number(lDg.correctCount || 0) || 0, Number(rDg.correctCount || 0) || 0),
      sessionsCount: Math.max(Number(lDg.sessionsCount || 0) || 0, Number(rDg.sessionsCount || 0) || 0),
      claimed: {
        flame: Boolean(lCl.flame || rCl.flame),
        momentum: Boolean(lCl.momentum || rCl.momentum),
        chest: Boolean(lCl.chest || rCl.chest)
      }
    };
  } else if (rDate > lDate) {
    merged.dailyGoals = _csCloneSafe(rDg);
  } else if (lDate) {
    merged.dailyGoals = _csCloneSafe(lDg);
  }
  if (merged.dailyGoals && merged.dailyGoals.date) {
    merged.dailyQuest = {
      date: merged.dailyGoals.date,
      target: 15,
      progress: Math.min(15, Number(merged.dailyGoals.correctCount || 0) || 0),
      claimed: Boolean(merged.dailyGoals.claimed && merged.dailyGoals.claimed.chest)
    };
  }

  // weeklyQuest
  const lWq = (L.weeklyQuest && typeof L.weeklyQuest === "object") ? L.weeklyQuest : {};
  const rWq = (R.weeklyQuest && typeof R.weeklyQuest === "object") ? R.weeklyQuest : {};
  const lWk = typeof lWq.weekKey === "string" ? lWq.weekKey : "";
  const rWk = typeof rWq.weekKey === "string" ? rWq.weekKey : "";
  if (lWk && rWk && lWk === rWk) {
    merged.weeklyQuest = {
      weekKey: lWk,
      target: Math.max(1, Number(lWq.target || rWq.target || 5) || 5),
      progress: Math.max(Number(lWq.progress || 0) || 0, Number(rWq.progress || 0) || 0),
      claimed: Boolean(lWq.claimed || rWq.claimed)
    };
  } else if (rWk > lWk) {
    merged.weeklyQuest = _csCloneSafe(rWq);
  } else if (lWk) {
    merged.weeklyQuest = _csCloneSafe(lWq);
  }

  // worldStars
  const lWs = (L.worldStars && typeof L.worldStars === "object") ? L.worldStars : {};
  const rWs = (R.worldStars && typeof R.worldStars === "object") ? R.worldStars : {};
  if (lWs.date && rWs.date && lWs.date === rWs.date) {
    merged.worldStars = {
      date: lWs.date,
      collected: Array.from(new Set(
        (Array.isArray(lWs.collected) ? lWs.collected : []).concat(Array.isArray(rWs.collected) ? rWs.collected : [])
      ))
    };
  } else if ((rWs.date || "") > (lWs.date || "")) {
    merged.worldStars = _csCloneSafe(rWs);
  } else if (lWs.date) {
    merged.worldStars = _csCloneSafe(lWs);
  }

  // customLists (union by id, prefer newer)
  const customMap = {};
  const oCustom = Array.isArray(older.customLists) ? older.customLists : [];
  const nCustom = Array.isArray(newer.customLists) ? newer.customLists : [];
  oCustom.forEach((c) => {
    if (c && c.id) customMap[c.id] = _csCloneSafe(c);
  });
  nCustom.forEach((c) => {
    if (c && c.id) customMap[c.id] = _csCloneSafe(c);
  });
  merged.customLists = Object.values(customMap);

  // Vocabulaire & Imagier (v1.0.18)
  merged.vocabMastered = _csMergeTruthyMap(L.vocabMastered, R.vocabMastered);
  merged.vocabSeen = _csMergeTruthyMap(L.vocabSeen, R.vocabSeen);
  const mergedVocabReview = {};
  const lVRev = (L.vocabReviewQueue && typeof L.vocabReviewQueue === "object") ? L.vocabReviewQueue : {};
  const rVRev = (R.vocabReviewQueue && typeof R.vocabReviewQueue === "object") ? R.vocabReviewQueue : {};
  const oVRev = remoteIsNewer ? lVRev : rVRev;
  const nVRev = remoteIsNewer ? rVRev : lVRev;
  const oVMast = (older.vocabMastered && typeof older.vocabMastered === "object") ? older.vocabMastered : {};
  const nVMast = (newer.vocabMastered && typeof newer.vocabMastered === "object") ? newer.vocabMastered : {};
  new Set(Object.keys(lVRev).concat(Object.keys(rVRev))).forEach((vid) => {
    const clearedOnNewer = Boolean(nVMast[vid] && !nVRev[vid] && !oVMast[vid] && oVRev[vid]);
    if (clearedOnNewer) return;
    if (lVRev[vid] || rVRev[vid]) mergedVocabReview[vid] = true;
  });
  merged.vocabReviewQueue = mergedVocabReview;

  const mergedVocabProg = {};
  const lVP = (L.vocabThemeProgress && typeof L.vocabThemeProgress === "object") ? L.vocabThemeProgress : {};
  const rVP = (R.vocabThemeProgress && typeof R.vocabThemeProgress === "object") ? R.vocabThemeProgress : {};
  new Set(Object.keys(lVP).concat(Object.keys(rVP))).forEach((tid) => {
    const lp = (lVP[tid] && typeof lVP[tid] === "object") ? lVP[tid] : {};
    const rp = (rVP[tid] && typeof rVP[tid] === "object") ? rVP[tid] : {};
    mergedVocabProg[tid] = {
      flashcardsDone: Boolean(lp.flashcardsDone || rp.flashcardsDone),
      quizBestPct: Math.max(
        Math.max(0, Math.min(100, Number(lp.quizBestPct || 0) || 0)),
        Math.max(0, Math.min(100, Number(rp.quizBestPct || 0) || 0))
      ),
      matchDone: Boolean(lp.matchDone || rp.matchDone),
      challengePassed: Boolean(lp.challengePassed || rp.challengePassed),
      challengeBestPct: Math.max(
        Math.max(0, Math.min(100, Number(lp.challengeBestPct || 0) || 0)),
        Math.max(0, Math.min(100, Number(rp.challengeBestPct || 0) || 0))
      )
    };
  });
  merged.vocabThemeProgress = mergedVocabProg;

  const customVocabMap = {};
  const oCV = Array.isArray(older.customVocabThemes) ? older.customVocabThemes : [];
  const nCV = Array.isArray(newer.customVocabThemes) ? newer.customVocabThemes : [];
  oCV.forEach((t) => {
    if (t && t.id) customVocabMap[t.id] = _csCloneSafe(t);
  });
  nCV.forEach((t) => {
    if (t && t.id) customVocabMap[t.id] = _csCloneSafe(t);
  });
  merged.customVocabThemes = Object.values(customVocabMap);

  merged.updatedAt = Math.max(lTs, rTs);
  if (typeof L.deviceId === "string" && L.deviceId) merged.deviceId = L.deviceId;
  else if (typeof R.deviceId === "string" && R.deviceId) merged.deviceId = R.deviceId;

  return merged;
}

const CloudSync = (() => {
  let _callbacks = {
    getState: null,
    getVersion: () => "1.0.18",
    onMergedState: null,
    onStatusChange: null
  };
  let _session = null;
  let _statusState = "unconfigured"; // "unconfigured" | "signed_out" | "online" | "syncing" | "offline" | "error"
  let _lastError = "";
  let _lastSyncedAt = 0;
  let _pendingPush = false;
  let _debounceTimer = null;
  let _syncInFlight = null;
  let _listenersBound = false;

  function _getFirebaseConfig() {
    if (typeof FIREBASE_CONFIG !== "undefined" && FIREBASE_CONFIG && typeof FIREBASE_CONFIG === "object") {
      return FIREBASE_CONFIG;
    }
    return null;
  }

  function isConfigured() {
    const cfg = _getFirebaseConfig();
    return Boolean(cfg && cfg.enabled === true && String(cfg.apiKey || "").trim() && String(cfg.projectId || "").trim());
  }

  function _isOffline() {
    return typeof navigator !== "undefined" && navigator.onLine === false;
  }

  function _setPendingFlag(flag) {
    _pendingPush = Boolean(flag);
    try {
      if (_pendingPush) localStorage.setItem(AZURIA_CLOUD_PENDING_LS_KEY, "1");
      else localStorage.removeItem(AZURIA_CLOUD_PENDING_LS_KEY);
    } catch (e) {}
  }

  function _emitStatus(nextState, errorMsg = "") {
    if (nextState) _statusState = nextState;
    _lastError = errorMsg || "";
    if (typeof _callbacks.onStatusChange === "function") {
      try {
        _callbacks.onStatusChange(getStatus());
      } catch (e) {}
    }
  }

  function _mapFirebaseError(rawCode) {
    const code = String(rawCode || "").replace(/^auth\//i, "").split(":")[0].trim().toUpperCase();
    const map = {
      EMAIL_EXISTS: "Un compte existe déjà avec cet e-mail. Essaie « Se connecter ».",
      EMAIL_NOT_FOUND: "Aucun compte trouvé avec cet e-mail.",
      USER_NOT_FOUND: "Aucun compte trouvé avec cet e-mail.",
      INVALID_PASSWORD: "Mot de passe incorrect.",
      INVALID_LOGIN_CREDENTIALS: "E-mail ou mot de passe incorrect.",
      INVALID_EMAIL: "Adresse e-mail invalide.",
      MISSING_EMAIL: "Saisis une adresse e-mail.",
      MISSING_PASSWORD: "Saisis un mot de passe.",
      WEAK_PASSWORD: "Le mot de passe doit contenir au moins 6 caractères.",
      USER_DISABLED: "Ce compte a été désactivé.",
      TOO_MANY_ATTEMPTS_TRY_LATER: "Trop d'essais : réessaie dans quelques minutes.",
      OPERATION_NOT_ALLOWED: "La connexion par e-mail n'est pas activée sur Firebase.",
      TOKEN_EXPIRED: "Session expirée — reconnecte-toi pour reprendre la synchro.",
      INVALID_ID_TOKEN: "Session expirée — reconnecte-toi pour reprendre la synchro.",
      INVALID_REFRESH_TOKEN: "Session expirée — reconnecte-toi pour reprendre la synchro."
    };
    if (map[code]) return map[code];
    if (_isOffline()) return "Hors ligne — tes progrès restent sauvegardés sur cet appareil.";
    return "Connexion Cloud momentanément indisponible. Tes progrès restent sauvés localement.";
  }

  function _getFirestoreDocUrl(cfg, uid) {
    const dbId = (cfg.databaseId && String(cfg.databaseId).trim()) ? String(cfg.databaseId).trim() : "(default)";
    return (
      "https://firestore.googleapis.com/v1/projects/" +
      encodeURIComponent(String(cfg.projectId).trim()) +
      "/databases/" +
      encodeURIComponent(dbId) +
      "/documents/users/" +
      encodeURIComponent(String(uid)) +
      "/azuria/state"
    );
  }

  function _authRequest(endpoint, bodyObj) {
    const cfg = _getFirebaseConfig();
    if (!cfg || !cfg.apiKey) {
      return Promise.reject(new Error("UNCONFIGURED"));
    }
    const url = `https://identitytoolkit.googleapis.com/v1/${endpoint}?key=${encodeURIComponent(String(cfg.apiKey).trim())}`;
    return window.fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bodyObj)
    }).then(async (resp) => {
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        const msg = data?.error?.message || `HTTP_${resp.status}`;
        const err = new Error(msg);
        err.code = msg;
        throw err;
      }
      return data;
    });
  }

  function _sessionFromAuthResponse(data, fallbackEmail = "") {
    const expiresSec = Math.max(60, parseInt(data.expiresIn || data.expires_in || "3600", 10) || 3600);
    return {
      uid: String(data.localId || data.user_id || ""),
      email: String(data.email || fallbackEmail || ""),
      idToken: String(data.idToken || data.id_token || ""),
      refreshToken: String(data.refreshToken || data.refresh_token || ""),
      expiresAt: Date.now() + expiresSec * 1000 - 45000
    };
  }

  async function _ensureFreshToken(forceRefresh = false) {
    const cfg = _getFirebaseConfig();
    if (!cfg || !cfg.apiKey || !_session || !_session.uid) return null;
    if (!forceRefresh && _session.idToken && Date.now() < Number(_session.expiresAt || 0)) {
      return _session.idToken;
    }
    if (!_session.refreshToken) {
      throw new Error("TOKEN_EXPIRED");
    }
    const url = `https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(String(cfg.apiKey).trim())}`;
    const form = new window.URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: _session.refreshToken
    });
    const resp = await window.fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString()
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const code = data?.error?.message || `HTTP_${resp.status}`;
      const err = new Error(code);
      err.code = code;
      throw err;
    }
    _session = Object.assign({}, _session, _sessionFromAuthResponse(data, _session.email));
    await AzuriaLocalVault.saveAuthSession(_session);
    return _session.idToken;
  }

  async function _firestoreGetState() {
    const cfg = _getFirebaseConfig();
    const token = await _ensureFreshToken(false);
    if (!token || !cfg || !_session) return null;
    const url = _getFirestoreDocUrl(cfg, _session.uid);
    let resp = await window.fetch(url, {
      method: "GET",
      headers: { "Authorization": `Bearer ${token}` },
      cache: "no-store"
    });
    if (resp.status === 401) {
      const retryToken = await _ensureFreshToken(true);
      resp = await window.fetch(url, {
        method: "GET",
        headers: { "Authorization": `Bearer ${retryToken}` },
        cache: "no-store"
      });
    }
    if (resp.status === 404) return null;
    if (!resp.ok) {
      const errBody = await resp.json().catch(() => ({}));
      const err = new Error(errBody?.error?.message || `HTTP_${resp.status}`);
      err.status = resp.status;
      throw err;
    }
    const doc = await resp.json().catch(() => null);
    const fields = doc && doc.fields && typeof doc.fields === "object" ? doc.fields : null;
    if (!fields) return null;
    if (fields.payloadJson && typeof fields.payloadJson.stringValue === "string") {
      try {
        return JSON.parse(fields.payloadJson.stringValue);
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  async function _firestorePutState(stateObj) {
    const cfg = _getFirebaseConfig();
    const token = await _ensureFreshToken(false);
    if (!token || !cfg || !_session) return false;
    const url = _getFirestoreDocUrl(cfg, _session.uid);
    const ver = (typeof _callbacks.getVersion === "function" ? String(_callbacks.getVersion() || "1.0.18") : "1.0.18").slice(0, 24);
    const ts = Math.max(1, Math.floor(Number(stateObj.updatedAt || Date.now()) || Date.now()));
    const heroName = String(stateObj.heroName || "").slice(0, 60);
    const xpVal = Math.max(0, Math.min(10000000, Math.floor(Number(stateObj.xp || 0) || 0)));
    const devId = String(stateObj.deviceId || AzuriaLocalVault.getCachedDeviceId() || "").slice(0, 64);
    const body = {
      fields: {
        schemaVersion: { integerValue: "1" },
        appVersion: { stringValue: ver },
        updatedAt: { integerValue: String(ts) },
        deviceId: { stringValue: devId },
        heroName: { stringValue: heroName },
        xp: { integerValue: String(xpVal) },
        payloadJson: { stringValue: JSON.stringify(stateObj) }
      }
    };
    let resp = await window.fetch(url, {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    if (resp.status === 401) {
      const retryToken = await _ensureFreshToken(true);
      resp = await window.fetch(url, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${retryToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
    }
    if (!resp.ok) {
      const errBody = await resp.json().catch(() => ({}));
      const err = new Error(errBody?.error?.message || `HTTP_${resp.status}`);
      err.status = resp.status;
      throw err;
    }
    return true;
  }

  async function syncNow(opts = {}) {
    if (!isConfigured()) {
      _emitStatus("unconfigured", "");
      return { ok: false, unconfigured: true, message: "Synchronisation Cloud prête (Firebase à configurer dans data/firebase_config.json)." };
    }
    if (!_session || !_session.uid) {
      _emitStatus("signed_out", "");
      return { ok: false, signedOut: true, message: "Non connecté." };
    }
    if (_isOffline()) {
      _emitStatus("offline", "Hors ligne — synchro automatique dès le retour du réseau.");
      return { ok: false, offline: true, error: "Hors ligne" };
    }
    if (_syncInFlight) return _syncInFlight;

    _syncInFlight = (async () => {
      _emitStatus("syncing", "");
      try {
        const localState = typeof _callbacks.getState === "function" ? _csCloneSafe(_callbacks.getState()) : null;
        const remoteState = await _firestoreGetState();

        let stateToPush = localState;
        let shouldPush = Boolean(opts.forcePush || _pendingPush || !remoteState);

        if (remoteState && typeof remoteState === "object") {
          const merged = localState ? mergeAzuriaStates(localState, remoteState) : remoteState;
          if (typeof _callbacks.onMergedState === "function") {
            _callbacks.onMergedState(merged);
          }
          stateToPush = typeof _callbacks.getState === "function" ? _csCloneSafe(_callbacks.getState()) : merged;
          const remoteBaseline = JSON.stringify(mergeAzuriaStates(remoteState, remoteState));
          const mergedNorm = JSON.stringify(mergeAzuriaStates(merged, merged));
          if (remoteBaseline !== mergedNorm) {
            shouldPush = true;
          }
        }

        if (shouldPush && stateToPush) {
          if (!stateToPush.updatedAt) stateToPush.updatedAt = Date.now();
          if (!stateToPush.deviceId) stateToPush.deviceId = AzuriaLocalVault.getCachedDeviceId();
          await _firestorePutState(stateToPush);
        }

        _setPendingFlag(false);
        _lastSyncedAt = Date.now();
        _emitStatus("online", "");
        return { ok: true, syncedAt: _lastSyncedAt };
      } catch (err) {
        const rawMsg = err?.code || err?.message || "";
        const upper = String(rawMsg).toUpperCase();
        if (upper.includes("TOKEN_EXPIRED") || upper.includes("INVALID_REFRESH_TOKEN") || upper.includes("INVALID_ID_TOKEN") || err?.status === 401) {
          _session = null;
          await AzuriaLocalVault.clearAuthSession();
          const msg = _mapFirebaseError(rawMsg);
          _emitStatus("signed_out", msg);
          return { ok: false, authExpired: true, error: msg };
        }
        const friendly = _mapFirebaseError(rawMsg);
        _emitStatus(_isOffline() ? "offline" : "error", friendly);
        return { ok: false, error: friendly };
      } finally {
        _syncInFlight = null;
      }
    })();

    return _syncInFlight;
  }

  function schedulePush(delayMs = 1800) {
    _setPendingFlag(true);
    if (!isConfigured() || !_session || !_session.uid) return;
    if (_debounceTimer) {
      clearTimeout(_debounceTimer);
      _debounceTimer = null;
    }
    _debounceTimer = setTimeout(() => {
      _debounceTimer = null;
      if (_isOffline()) {
        _emitStatus("offline", "En attente de réseau — enregistrement local sécurisé.");
        return;
      }
      syncNow({ silent: true });
    }, Math.max(300, Number(delayMs) || 1800));
  }

  async function signUp(email, password) {
    if (!isConfigured()) {
      return {
        ok: false,
        unconfigured: true,
        error: "Synchronisation Cloud prête mais pas encore activée (Firebase à configurer dans data/firebase_config.json). Double sauvegarde locale active !"
      };
    }
    const cleanEmail = String(email || "").trim();
    const cleanPass = String(password || "");
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return { ok: false, error: "Saisis une adresse e-mail valide." };
    }
    if (cleanPass.length < 6) {
      return { ok: false, error: "Le mot de passe doit contenir au moins 6 caractères." };
    }
    _emitStatus("syncing", "");
    try {
      const data = await _authRequest("accounts:signUp", {
        email: cleanEmail,
        password: cleanPass,
        returnSecureToken: true
      });
      _session = _sessionFromAuthResponse(data, cleanEmail);
      await AzuriaLocalVault.saveAuthSession(_session);
      _setPendingFlag(true);
      const syncRes = await syncNow({ forcePush: true });
      return { ok: true, email: _session.email, syncOk: Boolean(syncRes && syncRes.ok) };
    } catch (err) {
      const friendly = _mapFirebaseError(err?.code || err?.message);
      _emitStatus(_session ? "error" : "signed_out", friendly);
      return { ok: false, error: friendly };
    }
  }

  async function signIn(email, password) {
    if (!isConfigured()) {
      return {
        ok: false,
        unconfigured: true,
        error: "Synchronisation Cloud prête mais pas encore activée (Firebase à configurer dans data/firebase_config.json). Double sauvegarde locale active !"
      };
    }
    const cleanEmail = String(email || "").trim();
    const cleanPass = String(password || "");
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return { ok: false, error: "Saisis une adresse e-mail valide." };
    }
    if (!cleanPass) {
      return { ok: false, error: "Saisis ton mot de passe." };
    }
    _emitStatus("syncing", "");
    try {
      const data = await _authRequest("accounts:signInWithPassword", {
        email: cleanEmail,
        password: cleanPass,
        returnSecureToken: true
      });
      _session = _sessionFromAuthResponse(data, cleanEmail);
      await AzuriaLocalVault.saveAuthSession(_session);
      const syncRes = await syncNow({ forcePush: false });
      return { ok: true, email: _session.email, syncOk: Boolean(syncRes && syncRes.ok) };
    } catch (err) {
      const friendly = _mapFirebaseError(err?.code || err?.message);
      _emitStatus("signed_out", friendly);
      return { ok: false, error: friendly };
    }
  }

  async function resetPassword(email) {
    if (!isConfigured()) {
      return {
        ok: false,
        unconfigured: true,
        error: "Compte Cloud non activé sur cette version (Firebase à configurer dans data/firebase_config.json)."
      };
    }
    const cleanEmail = String(email || "").trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return { ok: false, error: "Saisis d'abord ton adresse e-mail ci-dessus." };
    }
    try {
      await _authRequest("accounts:sendOobCode", {
        requestType: "PASSWORD_RESET",
        email: cleanEmail
      });
      return { ok: true, message: "E-mail de réinitialisation envoyé ! Vérifie ta boîte mail (ou les spams)." };
    } catch (err) {
      return { ok: false, error: _mapFirebaseError(err?.code || err?.message) };
    }
  }

  async function signOut() {
    if (_debounceTimer) {
      clearTimeout(_debounceTimer);
      _debounceTimer = null;
    }
    _setPendingFlag(false);
    _session = null;
    _lastSyncedAt = 0;
    await AzuriaLocalVault.clearAuthSession();
    _emitStatus(isConfigured() ? "signed_out" : "unconfigured", "");
    return { ok: true };
  }

  function getStatus() {
    const configured = isConfigured();
    const signedIn = Boolean(configured && _session && _session.uid);
    const offline = _isOffline();
    let stateName = _statusState;
    if (!configured) stateName = "unconfigured";
    else if (!signedIn) stateName = "signed_out";
    else if (offline && stateName !== "syncing") stateName = "offline";

    let message = "Double sauvegarde locale active (navigateur + IndexedDB).";
    if (!configured) {
      message = "Sauvegarde locale double active (navigateur + IndexedDB). Le compte Cloud est prêt à être activé via data/firebase_config.json.";
    } else if (!signedIn) {
      message = _lastError || "Connecte un compte pour retrouver tes progrès sur ordinateur, tablette et téléphone.";
    } else if (stateName === "syncing") {
      message = "Synchronisation en cours...";
    } else if (stateName === "offline") {
      message = "Hors ligne — sauvegarde locale active, envoi automatique au retour du réseau.";
    } else if (stateName === "error") {
      message = _lastError || "Synchronisation en attente — tes progrès restent sauvés localement.";
    } else {
      message = _lastSyncedAt
        ? "Compte synchronisé avec le Cloud !"
        : "Connecté au Cloud Azuria.";
    }

    return {
      configured,
      signedIn,
      state: stateName,
      email: signedIn ? (_session.email || "") : "",
      uid: signedIn ? _session.uid : "",
      lastSyncedAt: _lastSyncedAt,
      pendingPush: _pendingPush,
      offline,
      lastError: _lastError,
      message
    };
  }

  function init(callbacks = {}) {
    if (callbacks && typeof callbacks === "object") {
      _callbacks = Object.assign({}, _callbacks, callbacks);
    }
    try {
      _pendingPush = localStorage.getItem(AZURIA_CLOUD_PENDING_LS_KEY) === "1";
    } catch (e) {}

    if (!_listenersBound && typeof window !== "undefined") {
      _listenersBound = true;
      window.addEventListener("online", () => {
        if (isConfigured() && _session && _session.uid) {
          syncNow({ silent: true });
        } else {
          _emitStatus(isConfigured() ? "signed_out" : "unconfigured", "");
        }
      });
      window.addEventListener("offline", () => {
        if (isConfigured() && _session && _session.uid) {
          _emitStatus("offline", "");
        }
      });
      if (typeof document !== "undefined") {
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible" && isConfigured() && _session && _session.uid) {
            if (_pendingPush || Date.now() - _lastSyncedAt > 120000) {
              syncNow({ silent: true });
            }
          }
        });
      }
    }

    return AzuriaLocalVault.loadAuthSession().then((sess) => {
      _session = sess;
      if (!isConfigured()) {
        _emitStatus("unconfigured", "");
        return getStatus();
      }
      if (_session && _session.uid) {
        _emitStatus(_isOffline() ? "offline" : "online", "");
        if (!_isOffline()) {
          syncNow({ silent: true });
        }
      } else {
        _emitStatus("signed_out", "");
      }
      return getStatus();
    });
  }

  return {
    init,
    isConfigured,
    getStatus,
    signUp,
    signIn,
    signOut,
    resetPassword,
    syncNow,
    schedulePush
  };
})();
