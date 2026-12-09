/* =========================================================================
   AZURIA 60FPS NAVIGABLE 2D PLANISPHERE & AIRBNB VOYAGES SHEET
   ========================================================================= */
const World25D = (() => {
  const WORLD_X = 0;
  const WORLD_Y = 0;
  const WORLD_W = 1220;
  const WORLD_H = 640;
  const MIN_CAM_W = 240;
  const MAX_CAM_W = 1480;
  const WIDE_BREAKPOINT = 960;

  const SNAP_PCT = {
    low: 18,
    mid: 47,
    high: 84
  };

  const REGIONS_META = {
    all: {
      id: "all",
      label: "🌍 Tous les voyages",
      pillLabel: "🌍 Planisphère"
    },
    recommended: {
      id: "recommended",
      label: "🌍 Tous les voyages",
      pillLabel: "🌍 Planisphère"
    },
    active: {
      id: "active",
      label: "⏳ Voyages en cours",
      pillLabel: "⏳ En cours"
    },
    asiaoceania: {
      id: "asiaoceania",
      label: "🏯 Asie & Océanie",
      pillLabel: "🏯 Asie"
    },
    euraf: {
      id: "euraf",
      label: "🌍 Europe & Afrique",
      pillLabel: "🦁 Afrique"
    },
    americas: {
      id: "americas",
      label: "🗽 Amériques",
      pillLabel: "🗽 Amériques"
    }
  };

  const PAN_BOXES = {
    all: { cx: 610, cy: 318, spanW: 1180, spanH: 600 },
    recommended: { cx: 610, cy: 318, spanW: 1180, spanH: 600 },
    active: { cx: 790, cy: 295, spanW: 680, spanH: 380 },
    euraf: { cx: 626, cy: 344, spanW: 360, spanH: 310 },
    asiaoceania: { cx: 952, cy: 288, spanW: 460, spanH: 400 },
    americas: { cx: 286, cy: 342, spanW: 440, spanH: 540 }
  };

  const PAN_CHIPS = [
    { key: "all", label: "🌍 Tout" },
    { key: "euraf", label: "🦁 Afrique" },
    { key: "asiaoceania", label: "🏯 Asie" },
    { key: "americas", label: "🗽 Amériques" }
  ];

  const DICTEE_COORDS = {
    "conte-griots": { x: 522, y: 378, shortCountry: "Sénégal", region: "euraf" },
    "palais-fes": { x: 566, y: 286, shortCountry: "Maroc", region: "euraf" },
    "masque-dogon": { x: 624, y: 372, shortCountry: "Mali", region: "euraf" },
    "sphinx-gizeh": { x: 708, y: 304, shortCountry: "Égypte", region: "euraf" },
    "burj-khalifa": { x: 796, y: 282, shortCountry: "Émirats", region: "asiaoceania" },
    "taj-mahal": { x: 874, y: 336, shortCountry: "Inde", region: "asiaoceania" },
    "princesse-grenouille": { x: 884, y: 146, shortCountry: "Russie", region: "asiaoceania" },
    "grande-muraille": { x: 984, y: 224, shortCountry: "Chine", region: "asiaoceania" },
    "wayang-kulit": { x: 976, y: 412, shortCountry: "Indonésie", region: "asiaoceania" },
    "voisin-totoro": { x: 1102, y: 260, shortCountry: "Japon", region: "asiaoceania" }
  };

  const DICTEE_ICON_FALLBACK = {
    "grande-muraille": "🧱",
    "princesse-grenouille": "🐸",
    "taj-mahal": "🪷",
    "wayang-kulit": "🏮",
    "voisin-totoro": "🌿",
    "burj-khalifa": "🏙️",
    "masque-dogon": "🎭",
    "palais-fes": "🕌",
    "conte-griots": "🥁",
    "sphinx-gizeh": "🦁"
  };

  const LANDMARK_REGIONS = {
    house: "euraf",
    lessons: "euraf",
    dictees: "all",
    homophones: "asiaoceania",
    grammaire: "asiaoceania",
    conjugaison: "americas",
    avatar: "americas"
  };

  const DAILY_STARS = [
    { id: "star-arctique", x: 602, y: 66, oceanName: "Océan Arctique", fact: "L'Océan Arctique entoure le pôle Nord, sous les aurores boréales et la banquise !" },
    { id: "star-atlantique", x: 452, y: 326, oceanName: "Océan Atlantique", fact: "L'Océan Atlantique sépare les Amériques de l'Europe et de l'Afrique !" },
    { id: "star-pacifique", x: 146, y: 342, oceanName: "Océan Pacifique", fact: "L'Océan Pacifique est le plus grand et le plus profond océan de la Terre !" },
    { id: "star-indien", x: 830, y: 468, oceanName: "Océan Indien", fact: "L'Océan Indien baigne l'Afrique orientale, l'Inde et l'Australie !" },
    { id: "star-austral", x: 646, y: 584, oceanName: "Océan Austral", fact: "L'Océan Austral encercle le continent glacé de l'Antarctique !" }
  ];

  const CONTINENTS_DATA = [
    {
      id: "amerique-nord",
      region: "americas",
      name: "Amérique du Nord",
      fact: "L'Amérique du Nord réunit les montagnes Rocheuses, les Grands Lacs et de vastes forêts boréales !",
      fill: "url(#w25-land-green)",
      labelPos: { x: 256, y: 214, text: "Amérique du Nord" },
      paths: [
        "M 105 142 C 122 118, 165 104, 215 104 C 258 104, 290 88, 336 96 C 362 102, 376 122, 366 146 C 354 168, 336 174, 344 192 C 356 206, 368 220, 348 242 C 330 262, 318 280, 316 298 C 314 310, 304 306, 300 292 C 292 276, 274 282, 268 302 C 266 318, 286 334, 312 350 C 324 358, 336 368, 332 376 C 324 382, 304 372, 282 354 C 256 334, 224 316, 206 284 C 194 260, 178 244, 174 216 C 170 190, 148 182, 124 186 C 102 188, 92 166, 105 142 Z",
        "M 384 86 C 406 74, 444 76, 458 96 C 464 116, 442 138, 412 142 C 388 144, 372 114, 384 86 Z",
        "M 326 318 Q 348 312 366 322 Q 346 330 326 318 Z"
      ],
      relief: '<path d="M162 188 L173 168 L184 188 M178 192 L189 173 L200 192" stroke="#3F7A28" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>'
    },
    {
      id: "amerique-sud",
      region: "americas",
      name: "Amérique du Sud",
      fact: "L'Amérique du Sud abrite la forêt d'Amazonie, le plus grand fleuve du monde et la cordillère des Andes !",
      fill: "url(#w25-land-green)",
      labelPos: { x: 392, y: 472, text: "Amérique du Sud" },
      paths: [
        "M 332 378 C 356 368, 398 374, 434 398 C 466 420, 478 446, 466 476 C 452 508, 424 532, 404 568 C 388 596, 386 620, 370 624 C 356 626, 348 602, 348 566 C 348 526, 336 490, 322 456 C 310 424, 314 392, 332 378 Z"
      ],
      relief: '<path d="M352 406 C382 404 410 412 436 420" stroke="#1F88B8" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.55"/>'
    },
    {
      id: "europe",
      region: "euraf",
      name: "Europe",
      fact: "L'Europe s'étend de l'Atlantique jusqu'aux monts Oural, entre fjords du Nord et mer Méditerranée !",
      fill: "url(#w25-land-green)",
      labelPos: { x: 658, y: 174, text: "Europe" },
      paths: [
        "M 554 242 C 554 226, 578 216, 594 202 C 608 188, 622 174, 632 144 C 640 114, 668 94, 704 98 C 734 102, 756 122, 762 162 C 768 196, 758 232, 740 250 C 722 264, 702 264, 690 250 C 678 236, 666 236, 670 256 C 672 266, 662 270, 654 258 C 646 242, 632 242, 614 250 C 594 258, 578 268, 560 266 C 550 264, 548 254, 554 242 Z",
        "M 552 180 C 560 168, 574 174, 574 196 C 574 212, 560 216, 552 206 C 546 196, 546 188, 552 180 Z"
      ],
      relief: '<path d="M645 214 L654 198 L663 214 M660 216 L669 201 L678 216" stroke="#3F7A28" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>'
    },
    {
      id: "afrique",
      region: "euraf",
      name: "Afrique",
      fact: "L'Afrique abrite le grand Sahara, le fleuve Nil, et de riches cultures au Sénégal, au Mali, au Maroc et en Égypte !",
      fill: "url(#w25-land-savanna)",
      labelPos: { x: 676, y: 458, text: "Afrique" },
      paths: [
        "M 548 292 C 562 272, 600 274, 636 282 C 674 290, 706 286, 728 298 C 736 314, 742 338, 766 364 C 774 378, 758 402, 740 426 C 728 456, 720 492, 702 524 C 688 542, 668 546, 652 536 C 636 526, 630 496, 624 462 C 618 432, 604 420, 578 418 C 546 416, 514 406, 504 382 C 498 360, 514 338, 530 322 C 540 310, 542 300, 548 292 Z",
        "M 746 468 C 758 458, 770 470, 766 496 C 762 518, 746 524, 740 506 C 736 490, 740 476, 746 468 Z"
      ],
      relief: '<path d="M694 316 Q698 348 692 376" stroke="#1F88B8" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.55"/>'
    },
    {
      id: "asie",
      region: "asiaoceania",
      name: "Asie",
      fact: "L'Asie est le plus grand continent du monde, des tours de Dubaï et de l'Inde jusqu'aux îles du Japon !",
      fill: "url(#w25-land-green)",
      labelPos: { x: 1022, y: 148, text: "Asie" },
      paths: [
        "M 756 128 C 818 94, 924 86, 1028 96 C 1112 104, 1176 118, 1170 144 C 1164 164, 1120 172, 1086 192 C 1054 212, 1046 248, 1026 280 C 1004 312, 976 322, 966 358 C 954 382, 938 380, 928 352 C 918 326, 906 330, 892 368 C 878 396, 858 394, 846 356 C 836 324, 822 308, 808 324 C 792 342, 760 342, 748 316 C 740 294, 756 276, 746 256 C 738 238, 748 224, 760 212 C 766 192, 752 158, 756 128 Z",
        "M 1086 232 C 1100 216, 1118 220, 1122 242 C 1124 268, 1106 288, 1088 282 C 1076 276, 1076 248, 1086 232 Z",
        "M 936 394 C 954 388, 976 402, 982 418 C 966 426, 944 410, 936 394 Z",
        "M 984 418 C 1002 414, 1020 420, 1018 430 C 1000 434, 982 428, 984 418 Z",
        "M 992 384 C 1012 378, 1030 390, 1024 406 C 1008 412, 990 400, 992 384 Z"
      ],
      relief: '<path d="M916 266 L928 246 L940 266 M936 270 L948 248 L960 270" stroke="#3F7A28" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>'
    },
    {
      id: "oceanie",
      region: "asiaoceania",
      name: "Océanie",
      fact: "L'Océanie rassemble l'Australie, la Nouvelle-Zélande et des milliers d'îles coralliennes du Pacifique !",
      fill: "url(#w25-land-ochre)",
      labelPos: { x: 1058, y: 514, text: "Océanie" },
      paths: [
        "M 986 484 C 990 456, 1022 446, 1048 454 C 1068 460, 1080 446, 1100 454 C 1124 462, 1138 492, 1130 524 C 1120 554, 1092 568, 1064 560 C 1040 552, 1020 556, 998 544 C 980 532, 980 504, 986 484 Z",
        "M 1164 524 C 1176 518, 1184 532, 1174 548 C 1164 554, 1158 536, 1164 524 Z"
      ],
      relief: '<ellipse cx="1050" cy="512" rx="22" ry="12" fill="#E68A3E" opacity="0.3"/>'
    }
  ];

  const OCEANS_DATA = [
    {
      id: "ocean-atlantique",
      name: "Océan Atlantique",
      fact: "L'Océan Atlantique sépare les Amériques de l'Europe et de l'Afrique par de grands courants marins !",
      hits: ['<rect x="350" y="90" width="210" height="490" fill="transparent"/>'],
      labels: [{ x: 458, y: 222, text: "Océan Atlantique" }]
    },
    {
      id: "ocean-pacifique",
      name: "Océan Pacifique",
      fact: "L'Océan Pacifique est le plus immense et le plus profond océan de toute la Terre !",
      hits: [
        '<rect x="-60" y="90" width="380" height="490" fill="transparent"/>',
        '<rect x="1080" y="90" width="200" height="490" fill="transparent"/>'
      ],
      labels: [
        { x: 158, y: 428, text: "Océan Pacifique" },
        { x: 1146, y: 386, text: "Pacifique" }
      ]
    },
    {
      id: "ocean-indien",
      name: "Océan Indien",
      fact: "L'Océan Indien baigne l'Afrique orientale, l'Arabie, l'Inde et les côtes de l'Australie !",
      hits: ['<rect x="720" y="340" width="290" height="250" fill="transparent"/>'],
      labels: [{ x: 836, y: 522, text: "Océan Indien" }]
    }
  ];

  let _stageEl = null;
  let _mapPaneEl = null;
  let _sheetEl = null;
  let _sheetHandleEl = null;
  let _sheetSummaryEl = null;
  let _sheetSnapBtnEl = null;
  let _regionBarEl = null;
  let _cardsPaneEl = null;
  let _backMapBtnEl = null;
  let _svgEl = null;

  let _sceneMode = "world";
  let _paused = false;
  let _activeRegion = "all";
  let _activePanKey = "all";
  let _selectedDicteeId = null;
  let _sheetSnap = "mid";

  let _geoToastTimer = 0;
  let _eventsBound = false;
  let _rafId = 0;
  let _rafLast = 0;
  let _suppressMapClickUntil = 0;
  let _suppressSheetClickUntil = 0;
  let _resizeObserver = null;

  let _sheetMetrics = {
    stageH: 600,
    sheetH: 504,
    snapOffsets: {
      high: 0,
      mid: 222,
      low: 396
    }
  };
  let _sheetCurrentY = 0;
  let _sheetDragRafId = 0;
  let _sheetPendingY = null;

  const _sheetDrag = {
    active: false,
    dragging: false,
    zone: "",
    sourceEl: null,
    pointerId: undefined,
    startX: 0,
    startY: 0,
    lastY: 0,
    prevY: 0,
    startT: 0,
    lastT: 0,
    prevT: 0,
    sheetStartY: 0,
    startScrollTop: 0,
    gestureLockedOut: false
  };

  const _cam = {
    x: WORLD_X,
    y: WORLD_Y,
    w: WORLD_W,
    h: WORLD_H,
    targetX: WORLD_X,
    targetY: WORLD_Y,
    targetW: WORLD_W,
    targetH: WORLD_H,
    vx: 0,
    vy: 0
  };

  function _esc(str) {
    if (typeof escHtml === "function") return escHtml(str);
    return String(str || "").replace(/[&<>"']/g, (ch) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[ch]
    ));
  }

  function _isWideViewport() {
    const w = window.innerWidth || 1024;
    const h = window.innerHeight || 768;
    return w >= WIDE_BREAKPOINT || (h <= 520 && w >= 640);
  }

  function _clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function _todayKey() {
    if (typeof todayIso === "function") return todayIso();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function _ensureWorldStarsState() {
    const today = _todayKey();
    if (typeof state === "undefined" || !state) return { date: today, collected: [] };
    if (!state.worldStars || state.worldStars.date !== today || !Array.isArray(state.worldStars.collected)) {
      state.worldStars = { date: today, collected: [] };
    }
    return state.worldStars;
  }

  function _showGeoToast(title, fact) {
    if (_geoToastTimer) {
      clearTimeout(_geoToastTimer);
      _geoToastTimer = 0;
    }
    const hudToast = document.getElementById("hud-geo-toast");
    if (!hudToast) return;
    hudToast.innerHTML = `<div class="hud-geo-title">🧭 ${_esc(title)}</div><div class="hud-geo-body">${_esc(fact)}</div>`;
    hudToast.classList.remove("hidden");
    _geoToastTimer = setTimeout(() => {
      const el = document.getElementById("hud-geo-toast");
      if (el) el.classList.add("hidden");
      _geoToastTimer = 0;
    }, 4200);
  }

  function _getDicteeNodes(includeCustom = true) {
    const baseLists = (typeof WORDS_DATA !== "undefined" && WORDS_DATA && Array.isArray(WORDS_DATA.lists))
      ? WORDS_DATA.lists
      : [];
    const customLists = includeCustom && typeof state !== "undefined" && state && Array.isArray(state.customLists)
      ? state.customLists
      : [];
    const rawLists = includeCustom && typeof allLists === "function"
      ? allLists()
      : baseLists.concat(customLists);

    const st = (typeof state !== "undefined" && state) ? state : {};
    const masteredMap = st.mastered || {};
    const seenMap = st.seen || {};
    const listStepsMap = st.listSteps || {};

    return rawLists.filter((l) => l && l.id).map((l, idx) => {
      const words = Array.isArray(l.words) ? l.words : [];
      const total = words.length;
      const reviewMap = st.reviewQueue || {};
      let mastered = 0;
      let seenCount = 0;
      let fallbackMistakeCount = 0;
      for (let w = 0; w < total; w++) {
        const wid = words[w].id;
        if (masteredMap[wid]) mastered++;
        if (seenMap[wid]) seenCount++;
        if (reviewMap[wid]) fallbackMistakeCount++;
      }
      const steps = listStepsMap[l.id] || {};
      const stepMeta = typeof getListNextStepMeta === "function"
        ? getListNextStepMeta(l, st)
        : (typeof computeListRealProgress === "function" ? computeListRealProgress(l, st) : null);
      const listMistakeCount = (stepMeta && typeof stepMeta.listMistakeCount === "number")
        ? stepMeta.listMistakeCount
        : fallbackMistakeCount;
      const tierMistakeCount = (stepMeta && typeof stepMeta.tierMistakeCount === "number")
        ? stepMeta.tierMistakeCount
        : listMistakeCount;
      const isComplete = listMistakeCount === 0 && (stepMeta ? Boolean(stepMeta.listComplete) : (total > 0 && mastered >= total));
      const isStarted = !isComplete && (
        (stepMeta
          ? Boolean(stepMeta.isStarted)
          : (mastered > 0 || seenCount > 0 || Boolean(steps.learn || steps.quiz || steps.scramble || steps.dictation)))
        || listMistakeCount > 0
      );
      const writtenCount = stepMeta && typeof stepMeta.writtenCount === "number"
        ? stepMeta.writtenCount
        : mastered;
      let pct = stepMeta && typeof stepMeta.realPct === "number"
        ? stepMeta.realPct
        : (isComplete
          ? 100
          : (total > 0
            ? (isStarted ? Math.max(1, Math.min(99, Math.round((mastered / total) * 100))) : 0)
            : 0));
      if (!isComplete && pct >= 100) pct = 99;
      if (!isComplete && listMistakeCount > 0 && pct <= 0) pct = 1;

      const coordMeta = DICTEE_COORDS[l.id] || null;
      const region = coordMeta
        ? coordMeta.region
        : l.continent === "Afrique"
          ? "euraf"
          : l.continent === "Asie"
            ? "asiaoceania"
            : l.continent && l.continent.includes("Amérique")
              ? "americas"
              : "euraf";

      const artSrc = (typeof ARTWORKS_DATA !== "undefined" && ARTWORKS_DATA && ARTWORKS_DATA[l.id])
        ? ARTWORKS_DATA[l.id]
        : null;

      return {
        id: l.id,
        num: l.num || (idx + 1),
        code: l.code || `O${idx + 1}`,
        lessonId: l.lessonId || "",
        title: l.title || l.code || `Voyage ${idx + 1}`,
        description: l.description || "",
        country: l.country || "",
        shortCountry: coordMeta ? coordMeta.shortCountry : (l.country || "Perso"),
        region,
        custom: Boolean(l.custom),
        icon: DICTEE_ICON_FALLBACK[l.id] || l.emoji || "📖",
        artSrc,
        mapX: coordMeta ? coordMeta.x : (l.mapCoord && typeof l.mapCoord.x === "number" ? l.mapCoord.x : null),
        mapY: coordMeta ? coordMeta.y : (l.mapCoord && typeof l.mapCoord.y === "number" ? l.mapCoord.y : null),
        total,
        mastered,
        writtenCount,
        seenCount,
        steps,
        stepMeta,
        listMistakeCount,
        tierMistakeCount,
        pct,
        isComplete,
        isStarted
      };
    });
  }

  function _getRecommendedDictee(dicteesList = null) {
    const dictees = dicteesList || _getDicteeNodes(true);
    if (!dictees.length) return null;
    if (typeof getNextPedagogicalAction === "function") {
      const act = getNextPedagogicalAction();
      if (act && act.listId) {
        const match = dictees.find((d) => d.id === act.listId);
        if (match) return match;
      }
    }
    return dictees.find((d) => d.isStarted && !d.isComplete)
      || dictees.find((d) => !d.isComplete)
      || dictees[0];
  }

  function getRecommendedLandmarkId() {
    if (typeof getNextPedagogicalAction === "function") {
      const act = getNextPedagogicalAction();
      if (act && act.landmarkId) return act.landmarkId;
    }

    const st = (typeof state !== "undefined" && state) ? state : {};
    const beltsProg = st.beltsProgress || {};
    const packs = [
      { key: "homophones", pack: typeof HOMOPHONES_DATA !== "undefined" ? HOMOPHONES_DATA : null },
      { key: "conjugaison", pack: typeof CONJUGAISON_DATA !== "undefined" ? CONJUGAISON_DATA : null },
      { key: "grammaire", pack: typeof GRAMMAIRE_DATA !== "undefined" ? GRAMMAIRE_DATA : null }
    ];
    for (let i = 0; i < packs.length; i++) {
      const d = packs[i];
      const belts = (d.pack && d.pack.belts) || [];
      for (let j = 0; j < belts.length; j++) {
        const bp = beltsProg[belts[j].id];
        if (bp && ((bp.practicePassed && !bp.passed) || (bp.trainedPassed && !bp.practicePassed && !bp.passed))) {
          return d.key;
        }
      }
    }

    const revCount = Object.keys(st.reviewQueue || {}).length;
    if (revCount >= 3) return "dictees";

    const hasPet = st.avatar && st.avatar.pet && st.avatar.pet !== "pet-none";
    if (!hasPet && (st.coins || 0) >= 45) return "avatar";

    const hBelts = typeof countEarnedBelts === "function" ? countEarnedBelts("homophones") : 0;
    const cBelts = typeof countEarnedBelts === "function" ? countEarnedBelts("conjugaison") : 0;
    const gBelts = typeof countEarnedBelts === "function" ? countEarnedBelts("grammaire") : 0;
    const totalWords = Object.keys(st.seen || {}).length;
    const doneLessons = Object.keys(st.completedLessons || {}).length;
    if (totalWords === 0 && hBelts === 0 && cBelts === 0 && gBelts === 0) {
      return doneLessons === 0 ? "lessons" : "dictees";
    }

    const totalLessons = (typeof LESSONS_DATA !== "undefined" && LESSONS_DATA && Array.isArray(LESSONS_DATA.lessons))
      ? LESSONS_DATA.lessons.length
      : 24;
    if (doneLessons === 0 && totalLessons > 0) return "lessons";

    const sorted = [
      { key: "homophones", n: hBelts },
      { key: "conjugaison", n: cBelts },
      { key: "grammaire", n: gBelts }
    ].sort((a, b) => a.n - b.n);
    return sorted[0].key;
  }

  /* -------------------------------------------------------------------------
     2D CAMERA & 60FPS VIEWBOX LOOP
     ------------------------------------------------------------------------- */
  function _getPaneMetrics() {
    const rect = _mapPaneEl ? _mapPaneEl.getBoundingClientRect() : null;
    const pw = rect && rect.width > 20
      ? rect.width
      : (_mapPaneEl && _mapPaneEl.clientWidth > 20 ? _mapPaneEl.clientWidth : 900);
    const ph = rect && rect.height > 20
      ? rect.height
      : (_mapPaneEl && _mapPaneEl.clientHeight > 20 ? _mapPaneEl.clientHeight : 480);
    const paneAspect = pw / Math.max(1, ph);

    let occPx = 0;
    if (!_isWideViewport() && _sheetEl && !_sheetEl.classList.contains("hidden")) {
      const cs = getComputedStyle(_sheetEl);
      if (cs.position === "absolute" || cs.position === "fixed") {
        const stageH = (_stageEl && _stageEl.clientHeight > 20) ? _stageEl.clientHeight : ph;
        occPx = Math.max(0, stageH * ((SNAP_PCT[_sheetSnap] || 47) / 100));
      }
    }
    const visPh = Math.max(120, ph - Math.min(ph * 0.78, occPx));
    const visAspect = pw / visPh;
    const visCenterFrac = (visPh * 0.5) / Math.max(1, ph);

    return { pw, ph, paneAspect, occPx, visPh, visAspect, visCenterFrac };
  }

  function _clampCameraRect(rx, ry, rw, rh) {
    const metrics = _getPaneMetrics();
    const w = _clamp(rw, MIN_CAM_W, MAX_CAM_W);
    const h = w / Math.max(0.25, metrics.paneAspect);
    const occWorldH = (metrics.occPx / Math.max(1, metrics.ph)) * h;

    const minX = -160;
    const maxX = WORLD_W + 160;
    const minY = -120;
    const maxY = WORLD_H + 120 + occWorldH;

    let cx = rx + w * 0.5;
    let cy = ry + h * 0.5;
    cx = _clamp(cx, Math.min(WORLD_W * 0.5, minX + w * 0.25), Math.max(WORLD_W * 0.5, maxX - w * 0.25));
    cy = _clamp(cy, Math.min(WORLD_H * 0.5, minY + h * 0.25), Math.max(WORLD_H * 0.5, maxY - h * 0.25));

    return {
      x: cx - w * 0.5,
      y: cy - h * 0.5,
      w,
      h
    };
  }

  function _applyViewBox() {
    if (!_svgEl) _svgEl = _mapPaneEl ? _mapPaneEl.querySelector("#w25-svg") : null;
    if (!_svgEl) return;
    _svgEl.setAttribute(
      "viewBox",
      `${_cam.x.toFixed(2)} ${_cam.y.toFixed(2)} ${_cam.w.toFixed(2)} ${_cam.h.toFixed(2)}`
    );
  }

  function _fitBox(cx, cy, spanW, spanH, immediate = false) {
    const m = _getPaneMetrics();
    let visW;
    if (spanW / Math.max(1, spanH) > m.visAspect) {
      visW = spanW;
    } else {
      visW = spanH * m.visAspect;
    }
    const targetW = _clamp(visW, MIN_CAM_W, MAX_CAM_W);
    const targetH = targetW / Math.max(0.25, m.paneAspect);
    const rawX = cx - targetW * 0.5;
    const rawY = cy - targetH * m.visCenterFrac;
    const clamped = _clampCameraRect(rawX, rawY, targetW, targetH);

    _cam.vx = 0;
    _cam.vy = 0;
    _cam.targetX = clamped.x;
    _cam.targetY = clamped.y;
    _cam.targetW = clamped.w;
    _cam.targetH = clamped.h;

    if (immediate) {
      _cam.x = clamped.x;
      _cam.y = clamped.y;
      _cam.w = clamped.w;
      _cam.h = clamped.h;
      _applyViewBox();
    } else {
      _ensureRaf();
    }
  }

  function _panToRegion(regionKey, immediate = false) {
    const box = PAN_BOXES[regionKey] || PAN_BOXES.all;
    _fitBox(box.cx, box.cy, box.spanW, box.spanH, immediate);
  }

  function _panToDictee(d, immediate = false) {
    if (!d || typeof d.mapX !== "number" || typeof d.mapY !== "number") return;
    const zoomSpanW = Math.min(_cam.targetW, 340);
    const zoomSpanH = Math.min(_cam.targetH, 230);
    _fitBox(d.mapX, d.mapY + 8, zoomSpanW, zoomSpanH, immediate);
  }

  function _syncAspectOnResize() {
    if (!_mapPaneEl || !_svgEl) return;
    const m = _getPaneMetrics();
    const aspect = Math.max(0.25, m.paneAspect);
    const curTargetCx = _cam.targetX + _cam.targetW * 0.5;
    const curTargetCy = _cam.targetY + _cam.targetH * 0.5;
    const newTargetH = _cam.targetW / aspect;
    const clampedTarget = _clampCameraRect(curTargetCx - _cam.targetW * 0.5, curTargetCy - newTargetH * 0.5, _cam.targetW, newTargetH);
    _cam.targetX = clampedTarget.x;
    _cam.targetY = clampedTarget.y;
    _cam.targetW = clampedTarget.w;
    _cam.targetH = clampedTarget.h;

    if (_rafId) {
      const curCx = _cam.x + _cam.w * 0.5;
      const curCy = _cam.y + _cam.h * 0.5;
      const newH = _cam.w / aspect;
      const clampedCur = _clampCameraRect(curCx - _cam.w * 0.5, curCy - newH * 0.5, _cam.w, newH);
      _cam.x = clampedCur.x;
      _cam.y = clampedCur.y;
      _cam.w = clampedCur.w;
      _cam.h = clampedCur.h;
    } else {
      _cam.x = clampedTarget.x;
      _cam.y = clampedTarget.y;
      _cam.w = clampedTarget.w;
      _cam.h = clampedTarget.h;
    }
    _applyViewBox();
  }

  function _stopRaf() {
    if (_rafId) {
      cancelAnimationFrame(_rafId);
      _rafId = 0;
    }
  }

  function _tickCam(now) {
    _rafId = 0;
    if (_paused || _sceneMode !== "world" || !_svgEl) return;

    const dt = _rafLast ? Math.min(0.05, Math.max(0.004, (now - _rafLast) / 1000)) : 0.016;
    _rafLast = now;

    let moving = false;
    const speed = Math.hypot(_cam.vx, _cam.vy);
    if (speed > 1.2) {
      _cam.targetX += _cam.vx * dt;
      _cam.targetY += _cam.vy * dt;
      const damp = Math.pow(0.004, dt);
      _cam.vx *= damp;
      _cam.vy *= damp;
      const clamped = _clampCameraRect(_cam.targetX, _cam.targetY, _cam.targetW, _cam.targetH);
      if (Math.abs(clamped.x - _cam.targetX) > 0.5) _cam.vx *= 0.4;
      if (Math.abs(clamped.y - _cam.targetY) > 0.5) _cam.vy *= 0.4;
      _cam.targetX = clamped.x;
      _cam.targetY = clamped.y;
      moving = true;
    } else {
      _cam.vx = 0;
      _cam.vy = 0;
    }

    const ease = 1 - Math.pow(0.00018, dt);
    const dx = _cam.targetX - _cam.x;
    const dy = _cam.targetY - _cam.y;
    const dw = _cam.targetW - _cam.w;
    const dh = _cam.targetH - _cam.h;

    if (Math.abs(dx) > 0.12 || Math.abs(dy) > 0.12 || Math.abs(dw) > 0.12 || Math.abs(dh) > 0.12) {
      _cam.x += dx * ease;
      _cam.y += dy * ease;
      _cam.w += dw * ease;
      _cam.h += dh * ease;
      moving = true;
    } else {
      _cam.x = _cam.targetX;
      _cam.y = _cam.targetY;
      _cam.w = _cam.targetW;
      _cam.h = _cam.targetH;
    }

    _applyViewBox();

    if (moving) {
      _rafId = requestAnimationFrame(_tickCam);
    } else {
      _rafLast = 0;
    }
  }

  function _ensureRaf() {
    if (_rafId || _paused || _sceneMode !== "world") return;
    _rafLast = 0;
    _rafId = requestAnimationFrame(_tickCam);
  }

  function _zoomAtScreenPoint(scaleMult, clientX = null, clientY = null) {
    if (!_svgEl) return;
    const rect = _svgEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const m = _getPaneMetrics();
    const rx = clientX !== null ? _clamp((clientX - rect.left) / rect.width, 0, 1) : 0.5;
    const ry = clientY !== null ? _clamp((clientY - rect.top) / rect.height, 0, 1) : m.visCenterFrac;

    const worldAnchorX = _cam.targetX + rx * _cam.targetW;
    const worldAnchorY = _cam.targetY + ry * _cam.targetH;

    const newW = _clamp(_cam.targetW * scaleMult, MIN_CAM_W, MAX_CAM_W);
    const newH = newW / Math.max(0.25, m.paneAspect);
    const rawX = worldAnchorX - rx * newW;
    const rawY = worldAnchorY - ry * newH;
    const clamped = _clampCameraRect(rawX, rawY, newW, newH);

    _cam.vx = 0;
    _cam.vy = 0;
    _cam.targetX = clamped.x;
    _cam.targetY = clamped.y;
    _cam.targetW = clamped.w;
    _cam.targetH = clamped.h;
    _ensureRaf();
  }

  /* -------------------------------------------------------------------------
     SVG PLANISPHERE RENDERING (NO REBUILD DURING DRAG/ZOOM)
     ------------------------------------------------------------------------- */
  function _buildHeroPetMarkup(selectedDictee) {
    const avCfg = (typeof state !== "undefined" && state && state.avatar) ? state.avatar : {};
    const heroInner = typeof renderAvatarCharacterSvg === "function"
      ? renderAvatarCharacterSvg(avCfg)
      : "";
    const pid = avCfg.pet;
    const hasPet = pid && pid !== "pet-none" && typeof renderPetInnerSvg === "function" && typeof getPetCustom === "function";
    const petInner = hasPet ? renderPetInnerSvg(pid, getPetCustom(pid)) : "";

    let hx = 648;
    let hy = 232;
    let px = 610;
    let py = 238;
    if (selectedDictee && typeof selectedDictee.mapX === "number" && typeof selectedDictee.mapY === "number") {
      hx = selectedDictee.mapX - 42;
      hy = selectedDictee.mapY + 6;
      px = selectedDictee.mapX - 72;
      py = selectedDictee.mapY + 12;
    }

    return `
      <g id="w25-pet-group" transform="translate(${px}, ${py}) scale(0.68)" pointer-events="none" ${hasPet ? "" : 'visibility="hidden"'}>
        <ellipse cx="0" cy="4" rx="18" ry="6" fill="rgba(16, 58, 70, 0.24)"/>
        <svg x="-26" y="-50" width="52" height="52" viewBox="0 0 100 100">${petInner}</svg>
      </g>
      <g id="w25-hero-group" transform="translate(${hx}, ${hy}) scale(0.7)" pointer-events="none">
        <ellipse cx="0" cy="5" rx="24" ry="8" fill="rgba(16, 58, 70, 0.28)"/>
        <svg x="-38" y="-74" width="76" height="78" viewBox="0 0 200 200">${heroInner}</svg>
      </g>
    `;
  }

  function _buildMedallionsMarkup(dictees, recDicteeId) {
    const circ = (2 * Math.PI * 27.5).toFixed(2);
    return dictees.filter((d) => typeof d.mapX === "number" && typeof d.mapY === "number").map((d) => {
      const isSelected = d.id === _selectedDicteeId;
      const isRec = !d.isComplete && d.id === recDicteeId;
      const pct = d.isComplete ? 100 : (d.pct > 0 ? d.pct : (d.isStarted ? 1 : 0));
      const dashOff = (Number(circ) * (1 - pct / 100)).toFixed(2);
      const ringColor = d.isComplete ? "#58CC02" : (isSelected ? "#FFC800" : (d.isStarted ? "#FF9600" : "#1CB0F6"));
      const pillW = Math.max(54, Math.round(d.shortCountry.length * 7.6 + 18));
      const pillBg = isSelected ? "#FFC800" : (d.isComplete ? "#58CC02" : "#FFFFFF");
      const pillStroke = isSelected ? "#FFFFFF" : (d.isComplete ? "#FFFFFF" : "#14667B");
      const pillText = isSelected ? "#452700" : (d.isComplete ? "#FFFFFF" : "#0F3D4A");

      const artMarkup = d.artSrc
        ? `<image href="${d.artSrc}" x="-25" y="-25" width="50" height="50" preserveAspectRatio="xMidYMid slice" clip-path="url(#w25-art-${_esc(d.id)})"/>`
        : `<circle cx="0" cy="0" r="24" fill="#E8F6FC"/><text x="0" y="8" text-anchor="middle" font-size="24">${_esc(d.icon)}</text>`;

      const statusBadge = d.isComplete
        ? `<g transform="translate(20, -20)"><circle cx="0" cy="0" r="9.5" fill="#58CC02" stroke="#FFFFFF" stroke-width="2"/><text x="0" y="3.5" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="900" fill="#FFFFFF">✓</text></g>`
        : isRec
          ? `<g transform="translate(20, -20)"><circle cx="0" cy="0" r="9.5" fill="#FFC800" stroke="#FFFFFF" stroke-width="2"/><text x="0" y="3.5" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="900" fill="#5A3300">★</text></g>`
          : "";

      return `
        <g class="w25-medallion ${isSelected ? "is-selected" : ""} ${d.isComplete ? "is-done" : ""}" data-dictee-id="${_esc(d.id)}" transform="translate(${d.mapX}, ${d.mapY})" style="cursor:pointer;">
          <circle cx="0" cy="4" r="39" fill="transparent"/>
          <ellipse cx="0" cy="27" rx="22" ry="6" fill="rgba(12, 56, 74, 0.28)"/>
          <g data-w25-sel-halo="1" style="display:${isSelected ? "inline" : "none"};">
            <circle cx="0" cy="0" r="37" fill="rgba(255, 200, 0, 0.34)" stroke="#FFC800" stroke-width="2.5"/>
            <circle cx="0" cy="0" r="32.5" fill="none" stroke="#FFFBEB" stroke-width="2"/>
          </g>
          <circle cx="0" cy="0" r="27.5" fill="#FFFFFF"/>
          ${artMarkup}
          <circle cx="0" cy="0" r="24.5" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>
          <circle cx="0" cy="0" r="27.5" fill="none" stroke="rgba(19, 78, 65, 0.2)" stroke-width="4"/>
          ${pct > 0 ? `<circle data-w25-ring="1" cx="0" cy="0" r="27.5" fill="none" stroke="${ringColor}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${dashOff}" transform="rotate(-90)"/>` : ""}
          ${statusBadge}
          <g transform="translate(0, 39)">
            <rect data-w25-pill-bg="1" x="${-pillW / 2}" y="-9.5" width="${pillW}" height="19" rx="9.5" fill="${pillBg}" stroke="${pillStroke}" stroke-width="2"/>
            <text data-w25-pill-txt="1" x="0" y="4" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="800" fill="${pillText}">${_esc(d.shortCountry)}</text>
          </g>
        </g>
      `;
    }).join("");
  }

  function _buildStarsMarkup() {
    const st = _ensureWorldStarsState();
    const collectedSet = new Set(st.collected || []);
    return DAILY_STARS.map((star) => {
      const done = collectedSet.has(star.id);
      if (done) return "";
      return `
        <g class="w25-ocean-star" data-w25-star="${_esc(star.id)}" transform="translate(${star.x}, ${star.y})" style="cursor:pointer;">
          <circle cx="0" cy="0" r="26" fill="transparent"/>
          <circle cx="0" cy="0" r="17" fill="rgba(255, 224, 102, 0.32)" stroke="#FFFBEB" stroke-width="1.5"/>
          <polygon points="0,-13 3.9,-4.5 13,-3.6 6.2,2.6 8,11.6 0,7 -8,11.6 -6.2,2.6 -13,-3.6 -3.9,-4.5" fill="#FFC800" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>
          <g transform="translate(15, 13)">
            <rect x="-12" y="-7" width="24" height="14" rx="7" fill="#FFFBEB" stroke="#D97706" stroke-width="1.4"/>
            <text x="0" y="3.5" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9" font-weight="900" fill="#92400E">+3</text>
          </g>
        </g>
      `;
    }).join("");
  }

  function _buildSvgMarkup() {
    const dictees = _getDicteeNodes(false);
    const recD = _getRecommendedDictee(dictees);
    const recId = recD ? recD.id : null;
    const selectedD = _selectedDicteeId ? dictees.find((x) => x.id === _selectedDicteeId) : null;

    const clipDefs = dictees.filter((d) => typeof d.mapX === "number" && typeof d.mapY === "number").map((d) => (
      `<clipPath id="w25-art-${_esc(d.id)}"><circle cx="0" cy="0" r="24"/></clipPath>`
    )).join("");

    let graticuleHtml = '<g stroke="#FFFFFF" stroke-width="1" stroke-dasharray="6 8" opacity="0.22" pointer-events="none">';
    [180, 380, 580, 780, 980, 1140].forEach((gx) => {
      graticuleHtml += `<line x1="${gx}" y1="-160" x2="${gx}" y2="820"/>`;
    });
    [150, 270, 510].forEach((gy) => {
      graticuleHtml += `<line x1="-220" y1="${gy}" x2="1440" y2="${gy}"/>`;
    });
    graticuleHtml += '<line x1="-220" y1="385" x2="1440" y2="385" stroke="#FFF4B8" stroke-width="1.6" stroke-dasharray="10 6" opacity="0.48"/>';
    graticuleHtml += "</g>";

    const wavesHtml = '<g stroke="#BAE6FD" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.34" pointer-events="none">' +
      '<path d="M 110 280 Q 126 272 142 280 T 174 280"/>' +
      '<path d="M 412 184 Q 428 176 444 184 T 476 184"/>' +
      '<path d="M 432 518 Q 448 510 464 518 T 496 518"/>' +
      '<path d="M 792 414 Q 808 406 824 414 T 856 414"/>' +
      '<path d="M 1106 418 Q 1122 410 1138 418 T 1170 418"/>' +
      "</g>";

    const oceansHtml = OCEANS_DATA.map((oc) => {
      const labelsSvg = oc.labels.map((lb) => (
        `<text x="${lb.x}" y="${lb.y}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="20" font-weight="bold" fill="#F8FAFC" stroke="#0C5D82" stroke-width="4" paint-order="stroke" opacity="0.88">${_esc(lb.text)}</text>`
      )).join("");
      return `
        <g class="atlas-ocean-hit" data-geo-kind="ocean" data-geo-name="${_esc(oc.name)}" data-geo-fact="${_esc(oc.fact)}" style="cursor:pointer;">
          ${oc.hits.join("")}
          ${labelsSvg}
        </g>
      `;
    }).join("");

    const continentsHtml = CONTINENTS_DATA.map((ct) => {
      const isHi = _activeRegion === ct.region || _activePanKey === ct.region;
      const halo = ct.paths.map((d) => `<path d="${d}" fill="none" stroke="${isHi ? "#FFE066" : "#80E5FF"}" stroke-width="${isHi ? 12 : 9}" stroke-linejoin="round" opacity="${isHi ? "0.75" : "0.45"}"/>`).join("");
      const cliff = ct.paths.map((d) => `<path d="${d}" fill="#1E5F3E" transform="translate(0, 4.5)" opacity="0.34"/>`).join("");
      const body = ct.paths.map((d) => `<path d="${d}" fill="${ct.fill}" stroke="${isHi ? "#FFFBEB" : "#F3FFE8"}" stroke-width="${isHi ? 3.2 : 2.4}" stroke-linejoin="round"/>`).join("");
      const label = ct.labelPos
        ? `<text x="${ct.labelPos.x}" y="${ct.labelPos.y}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#134E2B" stroke="#FFFFFF" stroke-width="3.5" paint-order="stroke" opacity="0.86" pointer-events="none">${_esc(ct.labelPos.text)}</text>`
        : "";
      return `
        <g class="atlas-region-group ${isHi ? "is-active" : ""}" data-geo-kind="continent" data-geo-name="${_esc(ct.name)}" data-geo-fact="${_esc(ct.fact)}" data-continent-region="${_esc(ct.region)}" style="cursor:pointer;">
          ${halo}${cliff}${body}${ct.relief}${label}
        </g>
      `;
    }).join("");

    const compassHtml = `
      <g transform="translate(106, 562)" pointer-events="none" opacity="0.92">
        <circle cx="0" cy="0" r="30" fill="rgba(12, 86, 122, 0.55)" stroke="#FFE066" stroke-width="2.2"/>
        <polygon points="0,-24 5.5,-5.5 0,0" fill="#FFFFFF"/>
        <polygon points="0,-24 -5.5,-5.5 0,0" fill="#FFC800"/>
        <polygon points="0,24 5.5,5.5 0,0" fill="#FFC800"/>
        <polygon points="0,24 -5.5,5.5 0,0" fill="#FFFFFF"/>
        <polygon points="24,0 5.5,5.5 0,0" fill="#FFFFFF"/>
        <polygon points="-24,0 -5.5,-5.5 0,0" fill="#FFFFFF"/>
        <text x="0" y="-34" text-anchor="middle" font-family="Georgia, serif" font-size="14" font-weight="bold" fill="#FFFFFF" stroke="#0C5D82" stroke-width="2.5" paint-order="stroke">N</text>
      </g>
    `;

    return `
      <svg id="w25-svg" class="world-25d-svg atlas-map-svg" viewBox="${_cam.x.toFixed(2)} ${_cam.y.toFixed(2)} ${_cam.w.toFixed(2)} ${_cam.h.toFixed(2)}" preserveAspectRatio="xMidYMid meet" style="width:100%; height:100%; display:block; touch-action:none; user-select:none; -webkit-user-select:none;" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="w25-sea-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38C8FA"/>
            <stop offset="52%" stop-color="#1CB0F6"/>
            <stop offset="100%" stop-color="#138FD1"/>
          </linearGradient>
          <linearGradient id="w25-land-green" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#B0F57A"/>
            <stop offset="55%" stop-color="#6DD134"/>
            <stop offset="100%" stop-color="#4DAA1F"/>
          </linearGradient>
          <linearGradient id="w25-land-savanna" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFE98A"/>
            <stop offset="55%" stop-color="#F7C548"/>
            <stop offset="100%" stop-color="#DE9E26"/>
          </linearGradient>
          <linearGradient id="w25-land-ochre" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFD494"/>
            <stop offset="58%" stop-color="#F5A14D"/>
            <stop offset="100%" stop-color="#DB7B2C"/>
          </linearGradient>
          ${clipDefs}
        </defs>
        <rect x="-360" y="-360" width="1940" height="1360" fill="url(#w25-sea-grad)"/>
        ${graticuleHtml}
        ${wavesHtml}
        ${oceansHtml}
        ${continentsHtml}
        ${compassHtml}
        <g data-w25-layer="stars">${_buildStarsMarkup()}</g>
        <g data-w25-layer="hero">${_buildHeroPetMarkup(selectedD)}</g>
        <g data-w25-layer="medallions">${_buildMedallionsMarkup(dictees, recId)}</g>
      </svg>
    `;
  }

  function _buildFloatingOverlayHtml() {
    const panChipsHtml = PAN_CHIPS.map((c) => {
      const isAct = _activePanKey === c.key;
      const bg = isAct ? "#1CB0F6" : "rgba(255,255,255,0.95)";
      const col = isAct ? "#FFFFFF" : "#1E293B";
      const brd = isAct ? "#0E85C4" : "#CBD5E1";
      return `<button type="button" data-w25-pan="${_esc(c.key)}" style="pointer-events:auto; flex-shrink:0; border:1.5px solid ${brd}; border-bottom:3px solid ${brd}; background:${bg}; color:${col}; font-family:inherit; font-size:0.72rem; font-weight:800; padding:5px 8px; border-radius:999px; cursor:pointer; box-shadow:0 3px 10px rgba(15,23,42,0.14); white-space:nowrap;">${_esc(c.label)}</button>`;
    }).join("");

    const zoomBtnStyle = "pointer-events:auto; width:36px; height:36px; border:1.5px solid #CBD5E1; border-bottom:3px solid #94A3B8; border-radius:11px; background:rgba(255,255,255,0.95); color:#0F172A; font-family:inherit; font-size:1.05rem; font-weight:900; display:grid; place-items:center; cursor:pointer; box-shadow:0 4px 12px rgba(15,23,42,0.16); padding:0;";

    return `
      <div data-w25-pan-bar="1" style="position:absolute; top:10px; left:10px; right:54px; z-index:4; display:flex; gap:4px; flex-wrap:nowrap; overflow-x:auto; scrollbar-width:none; pointer-events:none; padding-bottom:2px;">
        ${panChipsHtml}
      </div>
      <div data-w25-zoom-bar="1" style="position:absolute; top:10px; right:10px; z-index:4; display:flex; flex-direction:column; gap:6px; pointer-events:none;">
        <button type="button" data-w25-zoom="in" title="Zoomer" aria-label="Zoomer" style="${zoomBtnStyle}">+</button>
        <button type="button" data-w25-zoom="out" title="Dézoomer" aria-label="Dézoomer" style="${zoomBtnStyle}">−</button>
        <button type="button" data-w25-zoom="reset" title="Recentrer la carte" aria-label="Recentrer la carte" style="${zoomBtnStyle}">◎</button>
      </div>
    `;
  }

  function _syncPanChipsUi() {
    if (!_mapPaneEl) return;
    _mapPaneEl.querySelectorAll("[data-w25-pan]").forEach((btn) => {
      const isAct = btn.getAttribute("data-w25-pan") === _activePanKey;
      btn.style.background = isAct ? "#1CB0F6" : "rgba(255,255,255,0.95)";
      btn.style.color = isAct ? "#FFFFFF" : "#1E293B";
      btn.style.borderColor = isAct ? "#0E85C4" : "#CBD5E1";
    });
  }

  function _syncSelectionOnSvg() {
    if (!_svgEl) return;
    const dictees = _getDicteeNodes(false);
    const dicteeMap = new Map(dictees.map((d) => [d.id, d]));

    _svgEl.querySelectorAll("[data-dictee-id]").forEach((g) => {
      const id = g.getAttribute("data-dictee-id");
      const d = dicteeMap.get(id);
      const isSelected = id === _selectedDicteeId;
      g.classList.toggle("is-selected", isSelected);

      const halo = g.querySelector("[data-w25-sel-halo]");
      if (halo) halo.style.display = isSelected ? "inline" : "none";

      const pillBg = g.querySelector("[data-w25-pill-bg]");
      const pillTxt = g.querySelector("[data-w25-pill-txt]");
      const isDone = Boolean(d && d.isComplete);
      if (pillBg) {
        pillBg.setAttribute("fill", isSelected ? "#FFC800" : (isDone ? "#58CC02" : "#FFFFFF"));
        pillBg.setAttribute("stroke", isSelected ? "#FFFFFF" : (isDone ? "#FFFFFF" : "#14667B"));
      }
      if (pillTxt) {
        pillTxt.setAttribute("fill", isSelected ? "#452700" : (isDone ? "#FFFFFF" : "#0F3D4A"));
      }
    });

    const heroLayer = _svgEl.querySelector("[data-w25-layer='hero']");
    if (heroLayer) {
      const selD = _selectedDicteeId ? dicteeMap.get(_selectedDicteeId) : null;
      heroLayer.innerHTML = _buildHeroPetMarkup(selD);
    }
  }

  function _mountMapSvg() {
    if (!_mapPaneEl) return;
    _mapPaneEl.style.position = "relative";
    _mapPaneEl.innerHTML = _buildSvgMarkup() + _buildFloatingOverlayHtml();
    _svgEl = _mapPaneEl.querySelector("#w25-svg");
    _bindSvgPointerEvents();
  }

  function _collectStar(starObj) {
    if (!starObj) return;
    const st = _ensureWorldStarsState();
    if (st.collected.includes(starObj.id)) return;
    st.collected.push(starObj.id);
    if (typeof awardCoinsGems === "function") {
      awardCoinsGems(3, 0);
    } else if (typeof state !== "undefined" && state) {
      state.coins = (state.coins || 0) + 3;
      if (typeof saveState === "function") saveState();
    }
    if (typeof addXp === "function") addXp(4);
    if (typeof sfx !== "undefined") sfx.ok();
    if (typeof updateTopbar === "function") updateTopbar();
    _showGeoToast(`⭐ ${starObj.oceanName}`, `${starObj.fact} (+3 🪙 et +4 XP !)`);

    if (_svgEl) {
      const starsLayer = _svgEl.querySelector("[data-w25-layer='stars']");
      if (starsLayer) starsLayer.innerHTML = _buildStarsMarkup();
    }
  }

  /* -------------------------------------------------------------------------
     PURE AIRBNB 3-SNAP BOTTOM SHEET & VOYAGES CONTENT
     ------------------------------------------------------------------------- */
  function _sortDicteesForDisplay(list) {
    return list.slice().sort((a, b) => {
      const rankA = a.isComplete ? 2 : (a.isStarted ? 0 : 1);
      const rankB = b.isComplete ? 2 : (b.isStarted ? 0 : 1);
      if (rankA !== rankB) return rankA - rankB;
      if (rankA === 0 && (b.pct || 0) !== (a.pct || 0)) {
        return (b.pct || 0) - (a.pct || 0);
      }
      return (a.num || 0) - (b.num || 0);
    });
  }

  function _getFilteredDictees(dictees) {
    const reg = _activeRegion;
    let filtered = dictees;
    if (reg === "active") {
      filtered = dictees.filter((d) => d.isStarted && !d.isComplete);
    } else if (reg === "asiaoceania") {
      filtered = dictees.filter((d) => d.region === "asiaoceania");
    } else if (reg === "euraf") {
      filtered = dictees.filter((d) => d.region === "euraf");
    } else if (reg === "americas") {
      filtered = dictees.filter((d) => d.region === "americas");
    }
    return _sortDicteesForDisplay(filtered);
  }

  function _computeSheetMetrics() {
    if (!_stageEl || !_sheetEl) return _sheetMetrics;
    const stageRect = _stageEl.getBoundingClientRect();
    const sheetRect = _sheetEl.getBoundingClientRect();
    const stageH = (stageRect && stageRect.height > 40) ? stageRect.height : _stageEl.clientHeight;
    const sheetH = (sheetRect && sheetRect.height > 40) ? sheetRect.height : _sheetEl.offsetHeight;
    if (stageH <= 40 || sheetH <= 40) {
      return _sheetMetrics;
    }
    const snapOffsets = {
      high: 0,
      mid: Math.max(0, sheetH - stageH * (SNAP_PCT.mid / 100)),
      low: Math.max(0, sheetH - stageH * (SNAP_PCT.low / 100))
    };
    _sheetMetrics = { stageH, sheetH, snapOffsets };
    return _sheetMetrics;
  }

  function _cancelSheetDragRaf() {
    if (_sheetDragRafId) {
      cancelAnimationFrame(_sheetDragRafId);
      _sheetDragRafId = 0;
    }
    _sheetPendingY = null;
  }

  function _flushSheetTransform() {
    _sheetDragRafId = 0;
    if (_sheetPendingY === null || !_sheetEl || _isWideViewport()) return;
    const y = _sheetPendingY;
    _sheetPendingY = null;
    _sheetCurrentY = y;
    _sheetEl.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
  }

  function _scheduleSheetTransform(y) {
    _sheetCurrentY = y;
    _sheetPendingY = y;
    if (!_sheetDragRafId) {
      _sheetDragRafId = requestAnimationFrame(_flushSheetTransform);
    }
  }

  function _syncSheetSnapsUi() {
    _cancelSheetDragRaf();
    const wide = _isWideViewport();
    const offsets = _sheetMetrics.snapOffsets || { high: 0, mid: 0, low: 0 };
    const snapY = wide ? 0 : (typeof offsets[_sheetSnap] === "number" ? offsets[_sheetSnap] : offsets.mid);
    _sheetCurrentY = snapY;

    if (_sheetEl) {
      _sheetEl.classList.remove("dragging");
      _sheetEl.dataset.snap = _sheetSnap;
      _sheetEl.classList.toggle("snap-low", _sheetSnap === "low");
      _sheetEl.classList.toggle("snap-mid", _sheetSnap === "mid");
      _sheetEl.classList.toggle("snap-high", _sheetSnap === "high");
      if (wide) {
        _sheetEl.style.transform = "";
      } else {
        _sheetEl.style.transform = `translate3d(0, ${snapY.toFixed(1)}px, 0)`;
      }
    }
    if (_cardsPaneEl) {
      if (wide) {
        _cardsPaneEl.style.paddingBottom = "";
      } else {
        _cardsPaneEl.style.paddingBottom = `${Math.max(24, Math.round(snapY) + 28)}px`;
      }
    }
    if (_backMapBtnEl) {
      _backMapBtnEl.classList.toggle("hidden", wide || _sheetSnap !== "high");
    }
    if (_sheetSnapBtnEl) {
      if (wide) {
        _sheetSnapBtnEl.classList.add("hidden");
      } else {
        _sheetSnapBtnEl.classList.remove("hidden");
        _sheetSnapBtnEl.textContent = _sheetSnap === "low" ? "↑ Liste" : (_sheetSnap === "mid" ? "⇕ Agrandir" : "↓ Réduire");
      }
    }
  }

  function _renderSheetHeaderSummary(dictees, filteredDictees) {
    if (!_sheetSummaryEl) return;

    if (_selectedDicteeId) {
      const d = dictees.find((x) => x.id === _selectedDicteeId);
      const label = d ? `📍 ${d.shortCountry}` : "📍 Voyage";
      _sheetSummaryEl.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%;">
          <button type="button" data-w25-clear-sel="1" style="border:1.5px solid #CBD5E1; border-bottom:3px solid #94A3B8; background:#FFFFFF; color:#0F172A; font-family:inherit; font-size:0.82rem; font-weight:800; padding:5px 11px; border-radius:999px; cursor:pointer; white-space:nowrap;">← Tous les voyages</button>
          <span style="font-size:0.84rem; font-weight:900; color:#0F3D4A; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${_esc(label)}</span>
        </div>
      `;
      return;
    }

    const recD = _getRecommendedDictee(dictees);
    const totalCount = dictees.length;
    const shownCount = filteredDictees.length;
    const countLabel = (_activeRegion === "all" || _activeRegion === "recommended")
      ? `${totalCount} voyage${totalCount > 1 ? "s" : ""}`
      : `${shownCount} / ${totalCount} voyage${totalCount > 1 ? "s" : ""}`;
    const hintSuffix = (!_isWideViewport() && _sheetSnap === "low") ? " · Glisse ↑" : "";

    const resumeBtn = recD
      ? `<button type="button" data-w25-play-dictee="${_esc(recD.id)}" title="Reprendre ${_esc(recD.shortCountry)}" style="flex-shrink:0; border:1.5px solid #46A302; border-bottom:3px solid #398702; background:#58CC02; color:#FFFFFF; font-family:inherit; font-size:0.78rem; font-weight:900; padding:5px 11px; border-radius:999px; cursor:pointer; white-space:nowrap; max-width:52%; overflow:hidden; text-overflow:ellipsis;">▶ ${_esc(recD.shortCountry)}</button>`
      : "";

    _sheetSummaryEl.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%; min-width:0;">
        <span style="font-size:0.86rem; font-weight:900; color:#0F3D4A; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">🌍 ${_esc(countLabel + hintSuffix)}</span>
        ${resumeBtn}
      </div>
    `;
  }

  function _normalizeDicteeCardState(d) {
    const mistakeCount = (d.stepMeta && typeof d.stepMeta.listMistakeCount === "number")
      ? d.stepMeta.listMistakeCount
      : (typeof d.listMistakeCount === "number" ? d.listMistakeCount : 0);
    const isComplete = Boolean(d.isComplete) && mistakeCount === 0;
    const isStarted = !isComplete && (Boolean(d.isStarted) || mistakeCount > 0);
    const pct = isComplete
      ? 100
      : (mistakeCount > 0 ? Math.max(1, Math.min(99, Number(d.pct || 0))) : Number(d.pct || 0));
    const errLabel = mistakeCount > 0
      ? `🩹 ${mistakeCount} erreur${mistakeCount > 1 ? "s" : ""} à refaire`
      : "";
    return { mistakeCount, isComplete, isStarted, pct, errLabel };
  }

  function _renderDicteeListCardHtml(d) {
    const thumbHtml = d.artSrc
      ? `<img src="${d.artSrc}" alt="${_esc(d.title)}" loading="lazy">`
      : `<span>${_esc(d.icon)}</span>`;

    const cleanTitle = d.artSrc
      ? `${_esc(d.code)} · ${_esc(d.title)}`
      : `${_esc(d.icon)} ${_esc(d.code)} · ${_esc(d.title)}`;

    const countryLabel = d.country || "Ma liste";
    const progWords = d.writtenCount || d.mastered || 0;
    const norm = _normalizeDicteeCardState(d);

    let badgeHtml = '<span class="atlas-badge-new">🆕</span>';
    let subText = `${countryLabel} · ${d.total} mots`;
    let ctaLabel = "Commencer";
    let playStyle = "background:#58CC02; border-color:#46A302; border-bottom:3px solid #398702; color:#FFFFFF;";

    if (norm.isComplete) {
      badgeHtml = '<span class="atlas-badge-done">✅</span>';
      subText = `${countryLabel} · 100% (${d.total}/${d.total} mots)`;
      ctaLabel = "Revoir";
      playStyle = "background:#1CB0F6; border-color:#0E85C4; border-bottom:3px solid #0B6DA1; color:#FFFFFF;";
    } else if (norm.isStarted) {
      badgeHtml = norm.mistakeCount > 0
        ? `<span class="atlas-badge-progress">${_esc(norm.errLabel)}</span>`
        : '<span class="atlas-badge-progress">🔥 En cours</span>';
      subText = `${countryLabel} · ${norm.pct}% (${progWords}/${d.total} mots)`;
      ctaLabel = "▶ Continuer";
      playStyle = "background:linear-gradient(180deg, #FFB020, #FF9600); border-color:#CC7700; border-bottom:3px solid #A65E00; color:#FFFFFF;";
    }

    return `
      <div class="atlas-card family-dictees ${norm.isComplete ? "is-done" : norm.isStarted ? "is-started" : ""}" role="button" tabindex="0" data-select-dictee="${_esc(d.id)}">
        <span class="atlas-card-thumb is-art">${thumbHtml}</span>
        <span class="atlas-card-body">
          <span class="atlas-card-head">
            <span class="atlas-card-title">${cleanTitle}</span>
            ${badgeHtml}
          </span>
          <span class="atlas-card-sub">${_esc(subText)}</span>
          <span class="atlas-card-prog"><span class="atlas-card-prog-fill" style="width:${norm.pct}%"></span></span>
        </span>
        <button type="button" class="atlas-card-cta" data-open-dictee="${_esc(d.id)}" style="${playStyle}">${_esc(ctaLabel)}</button>
      </div>
    `;
  }

  function _renderDetailCardHtml(d) {
    const coverHtml = d.artSrc
      ? `<img src="${d.artSrc}" alt="${_esc(d.title)}" style="width:100%; height:clamp(108px, 17vh, 152px); object-fit:cover; border-radius:14px; display:block; border:2px solid #E2E8F0;">`
      : `<div style="width:100%; height:112px; border-radius:14px; display:grid; place-items:center; font-size:3rem; background:linear-gradient(135deg,#E0F2FE,#BAE6FD);">${_esc(d.icon)}</div>`;

    const cleanTitle = d.artSrc
      ? `${_esc(d.code)} — ${_esc(d.title)}`
      : `${_esc(d.icon)} ${_esc(d.code)} — ${_esc(d.title)}`;

    const norm = _normalizeDicteeCardState(d);
    const steps = d.steps || {};
    const allPacksDone = Boolean(d.stepMeta && d.stepMeta.packCount > 0 && d.stepMeta.activePackIndex === -1);
    const rawNextStep = d.stepMeta && d.stepMeta.nextStep ? d.stepMeta.nextStep : null;
    const finaleReached = Boolean(
      steps.dictation
      || (d.stepMeta && d.stepMeta.finaleDone)
      || d.isComplete
      || (rawNextStep && rawNextStep.mode === "review")
    );
    const dictationWarn = norm.mistakeCount > 0 && finaleReached;
    const stepItems = [
      { key: "learn", label: "📖 Découvrir", done: Boolean(steps.learn || (d.stepMeta && d.stepMeta.learnDone)) },
      { key: "quiz", label: "❓ Quiz", done: Boolean(steps.quiz || allPacksDone) },
      { key: "scramble", label: "🔤 Lettres", done: Boolean(steps.scramble || allPacksDone) },
      {
        key: "dictation",
        label: dictationWarn ? norm.errLabel : "✍️ Dictée",
        done: norm.isComplete || (Boolean(steps.dictation) && norm.mistakeCount === 0),
        warn: dictationWarn
      }
    ];

    const badgesHtml = stepItems.map((st) => {
      const bg = st.done ? "#DCFCE7" : (st.warn ? "#FFF7ED" : "#F1F5F9");
      const brd = st.done ? "#86EFAC" : (st.warn ? "#FB923C" : "#CBD5E1");
      const col = st.done ? "#166534" : (st.warn ? "#B45309" : "#475569");
      const mark = st.done ? " ✓" : "";
      const wrapStyle = st.warn ? "white-space:normal; text-align:center; line-height:1.2;" : "white-space:nowrap;";
      return `<span style="display:inline-flex; align-items:center; justify-content:center; padding:6px 8px; border-radius:10px; border:1.5px solid ${brd}; background:${bg}; color:${col}; font-size:0.78rem; font-weight:850; ${wrapStyle}">${_esc(st.label + mark)}</span>`;
    }).join("");

    const nextHint = (norm.mistakeCount > 0 && (!rawNextStep || !rawNextStep.mode || rawNextStep.mode === "review" || finaleReached))
      ? norm.errLabel
      : (rawNextStep && rawNextStep.label ? rawNextStep.label : "Découvrir les mots");
    const progWords = d.writtenCount || d.mastered || 0;
    const coverStatsPill = norm.isComplete
      ? `100% · ${d.total}/${d.total} mots`
      : (norm.isStarted ? `${norm.pct}% · ${progWords}/${d.total} mots` : `${d.total} mots`);
    const statusText = norm.isComplete
      ? "✅ Terminée · 100%"
      : (norm.mistakeCount > 0
        ? norm.errLabel
        : (norm.isStarted ? `🔥 En cours · ${norm.pct}%` : "🆕 Pas commencée · 0%"));
    const statusHtml = (!norm.isComplete && norm.mistakeCount > 0)
      ? `<span class="atlas-badge-progress">${_esc(statusText)}</span>`
      : `<span>${_esc(statusText)}</span>`;
    const ctaText = norm.isComplete
      ? "🔁 REVOIR"
      : (norm.isStarted ? `▶ CONTINUER : ${nextHint}` : "▶ COMMENCER");
    const ctaBg = norm.isComplete
      ? "border-bottom:4px solid #0B6DA1; background:#1CB0F6; box-shadow:0 4px 12px rgba(28,176,246,0.28);"
      : (norm.isStarted
        ? "border-bottom:4px solid #A65E00; background:linear-gradient(180deg, #FFB020, #FF9600); box-shadow:0 4px 12px rgba(255,150,0,0.28);"
        : "border-bottom:4px solid #398702; background:#58CC02; box-shadow:0 4px 12px rgba(88,204,2,0.28);");

    return `
      <div class="atlas-card family-dictees is-detail ${norm.isComplete ? "is-done" : norm.isStarted ? "is-started" : ""}" style="display:flex; flex-direction:column; align-items:stretch; gap:10px; padding:12px; cursor:default; border-left:1.5px solid #CBD5E1; border-bottom:4px solid #CBD5E1;">
        <div style="position:relative;">
          ${coverHtml}
          <span style="position:absolute; left:10px; bottom:10px; padding:4px 10px; border-radius:999px; background:rgba(15,23,42,0.78); color:#FFFFFF; font-size:0.78rem; font-weight:850; backdrop-filter:blur(4px);">📍 ${_esc(d.country || "Voyage")}</span>
          <span style="position:absolute; right:10px; bottom:10px; padding:4px 10px; border-radius:999px; background:rgba(255,255,255,0.92); color:#0F3D4A; font-size:0.76rem; font-weight:900;">${_esc(coverStatsPill)}</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px;">
          <div style="font-size:1.08rem; font-weight:900; color:#0F172A; line-height:1.2;">${cleanTitle}</div>
          ${d.description ? `<div style="font-size:0.82rem; font-weight:650; color:#475569; line-height:1.35;">${_esc(d.description)}</div>` : ""}
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:0.76rem; font-weight:850; color:#334155; margin-top:2px;">
            ${statusHtml}
            <span>${norm.pct}%</span>
          </div>
          <div class="atlas-card-prog" style="margin-top:2px;"><span class="atlas-card-prog-fill" style="width:${norm.pct}%"></span></div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:6px;">
          ${badgesHtml}
        </div>
        <button type="button" data-open-dictee="${_esc(d.id)}" style="width:100%; border:none; border-radius:14px; ${ctaBg} color:#FFFFFF; font-family:inherit; font-size:0.95rem; font-weight:900; padding:12px 14px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px;">
          <span>${_esc(ctaText)}</span>
        </button>
        <div style="text-align:center; font-size:0.76rem; font-weight:800; color:#64748B;">Prochaine étape : ${_esc(nextHint)}</div>
      </div>
    `;
  }

  function _renderCards() {
    const dictees = _getDicteeNodes(true);
    const filtered = _getFilteredDictees(dictees);

    if (_regionBarEl) {
      _regionBarEl.classList.toggle("hidden", Boolean(_selectedDicteeId));
    }

    _syncSheetSnapsUi();
    _renderSheetHeaderSummary(dictees, filtered);

    if (!_cardsPaneEl) return;

    if (_selectedDicteeId) {
      const selD = dictees.find((d) => d.id === _selectedDicteeId);
      if (selD) {
        _cardsPaneEl.innerHTML = _renderDetailCardHtml(selD);
        return;
      }
      _selectedDicteeId = null;
      if (_regionBarEl) _regionBarEl.classList.remove("hidden");
      _renderSheetHeaderSummary(dictees, filtered);
    }

    if (_activeRegion === "americas") {
      let html = `
        <div class="atlas-card family-dictees" style="flex-direction:column; align-items:flex-start; gap:8px; cursor:default;">
          <strong style="font-size:0.96rem; color:#0F172A;">🗽 Bientôt de nouveaux voyages en Amérique !</strong>
          <span style="font-size:0.83rem; font-weight:700; color:#475569;">Découvre les continents américains sur la carte ou explore les 10 voyages disponibles.</span>
          <button type="button" data-w25-show-all="1" style="border:1.5px solid #0E85C4; border-bottom:3px solid #0B6DA1; background:#1CB0F6; color:#FFFFFF; font-family:inherit; font-size:0.82rem; font-weight:900; padding:7px 14px; border-radius:999px; cursor:pointer;">🌍 Voir les 10 voyages</button>
        </div>
      `;
      CONTINENTS_DATA.filter((c) => c.region === "americas").forEach((c) => {
        html += `
          <button type="button" class="atlas-card family-dictees" data-geo-title="${_esc(c.name)}" data-geo-fact="${_esc(c.fact)}">
            <span class="atlas-card-thumb">🌎</span>
            <span class="atlas-card-body">
              <span class="atlas-card-head"><span class="atlas-card-title">${_esc(c.name)}</span></span>
              <span class="atlas-card-sub">${_esc(c.fact)}</span>
            </span>
            <span class="atlas-card-cta">Lire →</span>
          </button>
        `;
      });
      _cardsPaneEl.innerHTML = html;
      return;
    }

    if (!filtered.length) {
      _cardsPaneEl.innerHTML = `
        <div class="atlas-card family-dictees" style="flex-direction:column; align-items:flex-start; gap:8px; cursor:default;">
          <strong style="font-size:0.96rem; color:#0F172A;">🧭 Aucun voyage commencé pour l'instant</strong>
          <span style="font-size:0.83rem; font-weight:700; color:#475569;">Choisis un pays sur le planisphère ou ouvre la liste complète des 10 voyages !</span>
          <button type="button" data-w25-show-all="1" style="border:1.5px solid #46A302; border-bottom:3px solid #398702; background:#58CC02; color:#FFFFFF; font-family:inherit; font-size:0.82rem; font-weight:900; padding:7px 14px; border-radius:999px; cursor:pointer;">🌍 Afficher tous les voyages</button>
        </div>
      `;
      return;
    }

    _cardsPaneEl.innerHTML = filtered.map(_renderDicteeListCardHtml).join("");
  }

  function _setActiveRegionChip(regionKey) {
    const normalized = regionKey === "recommended" ? "all" : regionKey;
    document.querySelectorAll("#map-region-bar .map-region-chip").forEach((btn) => {
      const r = btn.dataset.region;
      const isAct = r === regionKey || r === normalized;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });
  }

  /* -------------------------------------------------------------------------
     POINTER GESTURES ON #w25-svg & #atlas-sheet-handle
     ------------------------------------------------------------------------- */
  function _bindSvgPointerEvents() {
    if (!_svgEl) return;

    const ptrs = new Map();
    let dragMoved = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let lastPinchDist = 0;

    _svgEl.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      _cam.vx = 0;
      _cam.vy = 0;

      if (ptrs.size === 1) {
        dragMoved = false;
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = performance.now();
      } else if (ptrs.size === 2) {
        dragMoved = true;
        const pts = Array.from(ptrs.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (_svgEl.setPointerCapture) {
          try { _svgEl.setPointerCapture(e.pointerId); } catch (_err) {}
        }
      }
    });

    _svgEl.addEventListener("pointermove", (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const rect = _svgEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      if (ptrs.size === 2) {
        e.preventDefault();
        const pts = Array.from(ptrs.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist > 6 && dist > 6) {
          const midX = (pts[0].x + pts[1].x) * 0.5;
          const midY = (pts[0].y + pts[1].y) * 0.5;
          const ratio = lastPinchDist / dist;
          const rx = _clamp((midX - rect.left) / rect.width, 0, 1);
          const ry = _clamp((midY - rect.top) / rect.height, 0, 1);
          const wx = _cam.x + rx * _cam.w;
          const wy = _cam.y + ry * _cam.h;

          const m = _getPaneMetrics();
          const newW = _clamp(_cam.w * ratio, MIN_CAM_W, MAX_CAM_W);
          const newH = newW / Math.max(0.25, m.paneAspect);
          const clamped = _clampCameraRect(wx - rx * newW, wy - ry * newH, newW, newH);
          _cam.x = clamped.x;
          _cam.y = clamped.y;
          _cam.w = clamped.w;
          _cam.h = clamped.h;
          _cam.targetX = clamped.x;
          _cam.targetY = clamped.y;
          _cam.targetW = clamped.w;
          _cam.targetH = clamped.h;
          _applyViewBox();
        }
        lastPinchDist = dist;
        _suppressMapClickUntil = performance.now() + 240;
        return;
      }

      if (ptrs.size === 1) {
        if (!dragMoved && Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
          dragMoved = true;
          if (_svgEl.setPointerCapture) {
            try { _svgEl.setPointerCapture(e.pointerId); } catch (_err) {}
          }
        }
        if (!dragMoved) return;
        e.preventDefault();

        const now = performance.now();
        const dt = Math.max(0.004, (now - lastT) / 1000);
        const dxPx = e.clientX - lastX;
        const dyPx = e.clientY - lastY;
        const dxWorld = (-dxPx * _cam.w) / rect.width;
        const dyWorld = (-dyPx * _cam.h) / rect.height;

        const clamped = _clampCameraRect(_cam.x + dxWorld, _cam.y + dyWorld, _cam.w, _cam.h);
        _cam.x = clamped.x;
        _cam.y = clamped.y;
        _cam.targetX = clamped.x;
        _cam.targetY = clamped.y;
        _cam.targetW = _cam.w;
        _cam.targetH = _cam.h;

        const instVx = dxWorld / dt;
        const instVy = dyWorld / dt;
        _cam.vx = _cam.vx * 0.5 + instVx * 0.5;
        _cam.vy = _cam.vy * 0.5 + instVy * 0.5;

        lastX = e.clientX;
        lastY = e.clientY;
        lastT = now;
        _applyViewBox();
      }
    });

    const endPtr = (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.delete(e.pointerId);
      if (ptrs.size === 1) {
        const rem = Array.from(ptrs.values())[0];
        lastX = rem.x;
        lastY = rem.y;
        lastT = performance.now();
      }
      if (dragMoved) {
        _suppressMapClickUntil = performance.now() + 180;
        if (ptrs.size === 0 && Math.hypot(_cam.vx, _cam.vy) > 12) {
          _ensureRaf();
        } else {
          _cam.vx = 0;
          _cam.vy = 0;
        }
      }
      if (ptrs.size === 0) {
        dragMoved = false;
        lastPinchDist = 0;
      }
    };

    _svgEl.addEventListener("pointerup", endPtr);
    _svgEl.addEventListener("pointercancel", endPtr);

    _svgEl.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor = Math.exp(_clamp(e.deltaY, -180, 180) * 0.0018);
      _zoomAtScreenPoint(factor, e.clientX, e.clientY);
    }, { passive: false });
  }

  function _bindSheetDragEvents() {
    if (!_sheetEl) return;

    if (_regionBarEl) {
      _regionBarEl.style.touchAction = "pan-x";
    }

    const getMaxDragY = () => {
      const lowOff = (_sheetMetrics.snapOffsets && typeof _sheetMetrics.snapOffsets.low === "number")
        ? _sheetMetrics.snapOffsets.low
        : 0;
      const fallback = Math.max(0, (_sheetMetrics.sheetH || 0) - (_sheetMetrics.stageH || 0) * 0.12);
      return Math.max(lowOff, fallback);
    };

    const engageSheetDrag = (e) => {
      _sheetDrag.dragging = true;
      _sheetEl.classList.add("dragging");
      if (_sheetDrag.sourceEl && _sheetDrag.sourceEl.setPointerCapture && _sheetDrag.pointerId !== undefined) {
        try { _sheetDrag.sourceEl.setPointerCapture(_sheetDrag.pointerId); } catch (_err) {}
      }
      if (e && e.cancelable) {
        try { e.preventDefault(); } catch (_err) {}
      }
    };

    const startTrack = (e, zone, sourceEl) => {
      if (_isWideViewport()) return;
      if (e.button && e.button !== 0) return;
      if (_sheetDrag.active) {
        if (e.isPrimary === false || _sheetDrag.dragging) return;
      }
      if (zone === "handle" && e.target && e.target.closest && e.target.closest("button, a")) return;

      _computeSheetMetrics();
      const now = performance.now();
      _sheetDrag.active = true;
      _sheetDrag.dragging = false;
      _sheetDrag.zone = zone;
      _sheetDrag.sourceEl = sourceEl;
      _sheetDrag.pointerId = e.pointerId;
      _sheetDrag.startX = e.clientX;
      _sheetDrag.startY = e.clientY;
      _sheetDrag.lastY = e.clientY;
      _sheetDrag.prevY = e.clientY;
      _sheetDrag.startT = now;
      _sheetDrag.lastT = now;
      _sheetDrag.prevT = now;
      _sheetDrag.sheetStartY = _sheetCurrentY;
      _sheetDrag.startScrollTop = zone === "cardsPane" && _cardsPaneEl ? _cardsPaneEl.scrollTop : 0;
      _sheetDrag.gestureLockedOut = false;
    };

    if (_sheetHandleEl) {
      _sheetHandleEl.addEventListener("pointerdown", (e) => startTrack(e, "handle", _sheetHandleEl));
    }

    if (_regionBarEl) {
      _regionBarEl.addEventListener("pointerdown", (e) => startTrack(e, "regionBar", _regionBarEl));
      _regionBarEl.addEventListener("touchmove", (e) => {
        if (!_sheetDrag.active || _sheetDrag.zone !== "regionBar" || _sheetDrag.gestureLockedOut) return;
        if (!e.touches || e.touches.length !== 1) return;
        if (_sheetDrag.dragging) {
          if (e.cancelable) e.preventDefault();
          return;
        }
        const t = e.touches[0];
        const adx = Math.abs(t.clientX - _sheetDrag.startX);
        const ady = Math.abs(t.clientY - _sheetDrag.startY);
        if (ady > adx * 1.25 && ady > 4 && e.cancelable) {
          e.preventDefault();
        }
      }, { passive: false });
    }

    if (_cardsPaneEl) {
      _cardsPaneEl.addEventListener("pointerdown", (e) => startTrack(e, "cardsPane", _cardsPaneEl));
      _cardsPaneEl.addEventListener("touchmove", (e) => {
        if (!_sheetDrag.active || _sheetDrag.zone !== "cardsPane" || _sheetDrag.gestureLockedOut) return;
        if (!e.touches || e.touches.length !== 1) return;
        if (_sheetDrag.dragging) {
          if (e.cancelable) e.preventDefault();
          return;
        }
        const atTop = _cardsPaneEl.scrollTop < 1 && _sheetDrag.startScrollTop < 1;
        if (!atTop) return;
        const t = e.touches[0];
        const dy = t.clientY - _sheetDrag.startY;
        const adx = Math.abs(t.clientX - _sheetDrag.startX);
        if (dy > 4 && Math.abs(dy) > adx * 1.25 && e.cancelable) {
          e.preventDefault();
        }
      }, { passive: false });
    }

    window.addEventListener("pointermove", (e) => {
      if (!_sheetDrag.active) return;
      if (_sheetDrag.pointerId !== undefined && e.pointerId !== undefined && e.pointerId !== _sheetDrag.pointerId) return;
      if (_isWideViewport()) return;

      const dx = e.clientX - _sheetDrag.startX;
      const dy = e.clientY - _sheetDrag.startY;
      const adx = Math.abs(dx);
      const ady = Math.abs(dy);

      if (!_sheetDrag.dragging) {
        if (_sheetDrag.gestureLockedOut) return;
        if (_sheetDrag.zone === "handle") {
          if (ady > 6) {
            engageSheetDrag(e);
          } else {
            return;
          }
        } else if (_sheetDrag.zone === "regionBar") {
          if (ady > adx * 1.25 && ady > 8) {
            engageSheetDrag(e);
          } else {
            if (adx > 8) _sheetDrag.gestureLockedOut = true;
            return;
          }
        } else if (_sheetDrag.zone === "cardsPane") {
          const atTop = _cardsPaneEl && _cardsPaneEl.scrollTop < 1 && _sheetDrag.startScrollTop < 1;
          if (atTop && dy > 8 && ady > adx * 1.25) {
            engageSheetDrag(e);
          } else {
            if (!atTop || dy < -8 || adx > 8) _sheetDrag.gestureLockedOut = true;
            return;
          }
        }
      }

      if (e.cancelable) e.preventDefault();
      const now = performance.now();
      if (now - _sheetDrag.lastT >= 12) {
        _sheetDrag.prevY = _sheetDrag.lastY;
        _sheetDrag.prevT = _sheetDrag.lastT;
        _sheetDrag.lastY = e.clientY;
        _sheetDrag.lastT = now;
      }

      const maxDragY = getMaxDragY();
      const nextY = _clamp(_sheetDrag.sheetStartY + dy, 0, maxDragY);
      _scheduleSheetTransform(nextY);
    }, { passive: false });

    const finishSheetDrag = (e) => {
      if (!_sheetDrag.active) return;
      if (_sheetDrag.pointerId !== undefined && e.pointerId !== undefined && e.pointerId !== _sheetDrag.pointerId) return;

      const wasDragging = _sheetDrag.dragging;
      const zone = _sheetDrag.zone;
      const sourceEl = _sheetDrag.sourceEl;
      const startY = _sheetDrag.startY;
      const startT = _sheetDrag.startT;
      const prevY = _sheetDrag.prevY;
      const prevT = _sheetDrag.prevT;
      const lastY = _sheetDrag.lastY;

      _sheetDrag.active = false;
      _sheetDrag.dragging = false;
      _sheetDrag.zone = "";
      _sheetDrag.sourceEl = null;
      _sheetDrag.pointerId = undefined;
      _sheetDrag.gestureLockedOut = false;

      if (sourceEl && sourceEl.releasePointerCapture && e.pointerId !== undefined) {
        try {
          if (!sourceEl.hasPointerCapture || sourceEl.hasPointerCapture(e.pointerId)) {
            sourceEl.releasePointerCapture(e.pointerId);
          }
        } catch (_err) {}
      }

      _cancelSheetDragRaf();
      _sheetEl.classList.remove("dragging");

      if (_isWideViewport()) return;

      if (wasDragging) {
        _suppressSheetClickUntil = performance.now() + 220;

        const now = performance.now();
        const endClientY = typeof e.clientY === "number" ? e.clientY : lastY;
        const recentDt = now - prevT;
        let velDown = 0;
        if (recentDt > 8 && recentDt < 180) {
          velDown = (endClientY - prevY) / recentDt;
        } else {
          const totalDt = Math.max(16, now - startT);
          velDown = (endClientY - startY) / totalDt;
        }

        const offsets = _sheetMetrics.snapOffsets || { high: 0, mid: 0, low: 0 };
        let bestKey = "mid";
        let bestDiff = Infinity;
        ["high", "mid", "low"].forEach((k) => {
          const diff = Math.abs(_sheetCurrentY - offsets[k]);
          if (diff < bestDiff) {
            bestDiff = diff;
            bestKey = k;
          }
        });

        let targetKey = bestKey;
        if (e.type !== "pointercancel") {
          if (velDown < -0.42) {
            if (bestKey === "high" || _sheetCurrentY <= offsets.mid * 0.5) {
              targetKey = "high";
            } else {
              targetKey = (_sheetSnap === "low" && _sheetCurrentY > offsets.mid) ? "mid" : "high";
            }
          } else if (velDown > 0.42) {
            if (bestKey === "low" || _sheetCurrentY >= (offsets.mid + offsets.low) * 0.5) {
              targetKey = "low";
            } else {
              targetKey = (_sheetSnap === "high" && _sheetCurrentY < offsets.mid) ? "mid" : "low";
            }
          }
        }

        snapSheet(targetKey);
      } else if (
        zone === "handle" &&
        e.type === "pointerup" &&
        !(e.target && e.target.closest && e.target.closest("button, a"))
      ) {
        const nextSnap = _sheetSnap === "low" ? "mid" : (_sheetSnap === "mid" ? "high" : "mid");
        if (typeof sfx !== "undefined") sfx.tap();
        snapSheet(nextSnap);
      }
    };

    window.addEventListener("pointerup", finishSheetDrag);
    window.addEventListener("pointercancel", finishSheetDrag);

    const suppressPostDragClick = (e) => {
      if (performance.now() < _suppressSheetClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    if (_sheetHandleEl) _sheetHandleEl.addEventListener("click", suppressPostDragClick, true);
    if (_regionBarEl) _regionBarEl.addEventListener("click", suppressPostDragClick, true);
    if (_cardsPaneEl) _cardsPaneEl.addEventListener("click", suppressPostDragClick, true);
  }

  function _bindEvents() {
    if (_eventsBound) return;
    _eventsBound = true;

    if (_mapPaneEl) {
      _mapPaneEl.addEventListener("click", (e) => {
        const panBtn = e.target && e.target.closest ? e.target.closest("[data-w25-pan]") : null;
        if (panBtn) {
          const pk = panBtn.getAttribute("data-w25-pan");
          if (pk) {
            if (typeof sfx !== "undefined") sfx.tap();
            _activePanKey = pk;
            _syncPanChipsUi();
            _panToRegion(pk, false);
          }
          return;
        }

        const zoomBtn = e.target && e.target.closest ? e.target.closest("[data-w25-zoom]") : null;
        if (zoomBtn) {
          const zk = zoomBtn.getAttribute("data-w25-zoom");
          if (typeof sfx !== "undefined") sfx.tap();
          if (zk === "in") zoomBy(1.36);
          else if (zk === "out") zoomBy(0.73);
          else if (zk === "reset") resetView();
          return;
        }

        if (performance.now() < _suppressMapClickUntil) return;

        const medEl = e.target && e.target.closest ? e.target.closest("[data-dictee-id]") : null;
        if (medEl) {
          const dId = medEl.getAttribute("data-dictee-id");
          if (dId) {
            if (typeof sfx !== "undefined") sfx.tap();
            selectDictee(dId);
          }
          return;
        }

        const starEl = e.target && e.target.closest ? e.target.closest("[data-w25-star]") : null;
        if (starEl) {
          const sid = starEl.getAttribute("data-w25-star");
          const starObj = DAILY_STARS.find((s) => s.id === sid);
          if (starObj) _collectStar(starObj);
          return;
        }

        const geoEl = e.target && e.target.closest ? e.target.closest("[data-geo-kind]") : null;
        if (geoEl) {
          if (typeof sfx !== "undefined") sfx.tap();
          _showGeoToast(
            geoEl.getAttribute("data-geo-name") || "Découverte",
            geoEl.getAttribute("data-geo-fact") || ""
          );
        }
      });
    }

    _bindSheetDragEvents();

    if (_sheetSummaryEl) {
      _sheetSummaryEl.addEventListener("click", (e) => {
        if (performance.now() < _suppressSheetClickUntil) return;
        const backBtn = e.target && e.target.closest ? e.target.closest("[data-w25-clear-sel]") : null;
        if (backBtn) {
          e.stopPropagation();
          if (typeof sfx !== "undefined") sfx.tap();
          selectDictee(null);
          return;
        }
        const playBtn = e.target && e.target.closest ? e.target.closest("[data-w25-play-dictee]") : null;
        if (playBtn) {
          e.stopPropagation();
          const dId = playBtn.getAttribute("data-w25-play-dictee");
          if (typeof sfx !== "undefined") sfx.tap();
          if (dId && typeof openDicteeList === "function") openDicteeList(dId);
        }
      });
    }

    if (_sheetSnapBtnEl) {
      _sheetSnapBtnEl.addEventListener("click", (e) => {
        e.stopPropagation();
        if (typeof sfx !== "undefined") sfx.tap();
        const nextSnap = _sheetSnap === "low" ? "mid" : (_sheetSnap === "mid" ? "high" : "low");
        snapSheet(nextSnap);
      });
    }

    if (_backMapBtnEl) {
      _backMapBtnEl.addEventListener("click", () => {
        if (typeof sfx !== "undefined") sfx.tap();
        snapSheet("low");
      });
    }

    if (_cardsPaneEl) {
      _cardsPaneEl.addEventListener("click", (e) => {
        const playBtn = e.target && e.target.closest ? e.target.closest("[data-open-dictee]") : null;
        if (playBtn) {
          e.stopPropagation();
          const dId = playBtn.getAttribute("data-open-dictee");
          if (typeof sfx !== "undefined") sfx.tap();
          if (dId && typeof openDicteeList === "function") openDicteeList(dId);
          return;
        }
        const selCard = e.target && e.target.closest ? e.target.closest("[data-select-dictee]") : null;
        if (selCard) {
          const dId = selCard.getAttribute("data-select-dictee");
          if (typeof sfx !== "undefined") sfx.tap();
          if (dId) selectDictee(dId);
          return;
        }
        const showAllBtn = e.target && e.target.closest ? e.target.closest("[data-w25-show-all]") : null;
        if (showAllBtn) {
          if (typeof sfx !== "undefined") sfx.tap();
          focusRegion("all");
          return;
        }
        const geoBtn = e.target && e.target.closest ? e.target.closest("[data-geo-title]") : null;
        if (geoBtn) {
          if (typeof sfx !== "undefined") sfx.tap();
          _showGeoToast(
            geoBtn.getAttribute("data-geo-title") || "",
            geoBtn.getAttribute("data-geo-fact") || ""
          );
        }
      });

      _cardsPaneEl.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const selCard = e.target && e.target.closest ? e.target.closest("[data-select-dictee]") : null;
        if (selCard && !(e.target && e.target.closest && e.target.closest("button"))) {
          e.preventDefault();
          const dId = selCard.getAttribute("data-select-dictee");
          if (dId) selectDictee(dId);
        }
      });
    }

    window.addEventListener("resize", () => {
      _computeSheetMetrics();
      _syncSheetSnapsUi();
      _syncAspectOnResize();
    });

    if (typeof window.ResizeObserver === "function" && _mapPaneEl && !_resizeObserver) {
      _resizeObserver = new window.ResizeObserver(() => {
        if (!_paused && _sceneMode === "world" && !_sheetDrag.dragging) {
          _computeSheetMetrics();
          _syncSheetSnapsUi();
        }
        _syncAspectOnResize();
      });
      _resizeObserver.observe(_mapPaneEl);
    }
  }

  /* -------------------------------------------------------------------------
     PUBLIC API
     ------------------------------------------------------------------------- */
  function snapSheet(snapKey) {
    const next = (snapKey === "low" || snapKey === "high") ? snapKey : "mid";
    _sheetSnap = next;
    _syncSheetSnapsUi();

    const dictees = _getDicteeNodes(true);
    const filtered = _getFilteredDictees(dictees);
    _renderSheetHeaderSummary(dictees, filtered);

    if (_selectedDicteeId) {
      const selD = dictees.find((d) => d.id === _selectedDicteeId);
      if (selD) _panToDictee(selD, false);
    } else if (_activePanKey) {
      _panToRegion(_activePanKey, false);
    }
  }

  function selectDictee(dicteeId) {
    if (!dicteeId) {
      _selectedDicteeId = null;
      _syncSelectionOnSvg();
      _renderCards();
      if (typeof syncMobileNavState === "function") syncMobileNavState();
      return;
    }

    const dictees = _getDicteeNodes(true);
    const d = dictees.find((x) => x.id === dicteeId);
    if (!d) {
      _selectedDicteeId = null;
      _syncSelectionOnSvg();
      _renderCards();
      if (typeof syncMobileNavState === "function") syncMobileNavState();
      return;
    }

    _selectedDicteeId = d.id;
    _activePanKey = d.region || _activePanKey;
    _syncPanChipsUi();
    _syncSelectionOnSvg();
    if (!_isWideViewport()) {
      _sheetSnap = "mid";
    }
    _renderCards();
    if (_cardsPaneEl) _cardsPaneEl.scrollTop = 0;
    _panToDictee(d, false);
    if (typeof syncMobileNavState === "function") syncMobileNavState();
  }

  function focusRegion(regionKey) {
    const mapped = regionKey === "recommended" ? "all" : regionKey;
    const next = REGIONS_META[mapped] ? mapped : "all";
    _activeRegion = next;
    _activePanKey = (next === "euraf" || next === "asiaoceania" || next === "americas") ? next : "all";
    _selectedDicteeId = null;

    _setActiveRegionChip(next);
    _syncPanChipsUi();
    _syncSelectionOnSvg();
    _renderCards();
    if (_cardsPaneEl) _cardsPaneEl.scrollTop = 0;
    _panToRegion(next, false);
    if (typeof syncMobileNavState === "function") syncMobileNavState();
  }

  function resetView() {
    _selectedDicteeId = null;
    _activeRegion = "all";
    _activePanKey = "all";
    _setActiveRegionChip("all");
    _syncPanChipsUi();
    _syncSelectionOnSvg();
    _renderCards();
    _panToRegion("all", false);
    if (typeof syncMobileNavState === "function") syncMobileNavState();
  }

  function zoomBy(factor) {
    const f = Number(factor);
    if (!f || f <= 0) return;
    _zoomAtScreenPoint(1 / f, null, null);
  }

  function init(stageId) {
    _stageEl = document.getElementById(stageId);
    if (!_stageEl) return false;
    _mapPaneEl = document.getElementById("atlas-map-pane") || _stageEl;
    _sheetEl = document.getElementById("atlas-sheet");
    _sheetHandleEl = document.getElementById("atlas-sheet-handle");
    _sheetSummaryEl = document.getElementById("atlas-sheet-summary");
    _sheetSnapBtnEl = document.getElementById("atlas-sheet-snap-btn");
    _regionBarEl = document.getElementById("map-region-bar");
    _cardsPaneEl = document.getElementById("atlas-cards-pane");
    _backMapBtnEl = document.getElementById("btn-atlas-back-map");

    _activeRegion = "all";
    _activePanKey = "all";
    _selectedDicteeId = null;
    _sheetSnap = "mid";

    _mountMapSvg();
    _setActiveRegionChip(_activeRegion);
    _computeSheetMetrics();
    if (_sheetEl && !_isWideViewport()) {
      _sheetEl.classList.add("dragging");
      const initY = (_sheetMetrics.snapOffsets && typeof _sheetMetrics.snapOffsets[_sheetSnap] === "number")
        ? _sheetMetrics.snapOffsets[_sheetSnap]
        : 0;
      _sheetEl.style.transform = `translate3d(0, ${initY.toFixed(1)}px, 0)`;
      void _sheetEl.offsetHeight;
    }
    _syncSheetSnapsUi();
    _renderCards();
    _panToRegion("all", true);
    _bindEvents();
    setSceneMode("world");
    return true;
  }

  function setPaused(paused) {
    _paused = Boolean(paused);
    if (_paused) {
      _stopRaf();
      _cancelSheetDragRaf();
    } else if (_sceneMode === "world") {
      if (!_sheetDrag.dragging) {
        _computeSheetMetrics();
        _syncSheetSnapsUi();
      }
      _syncAspectOnResize();
      _ensureRaf();
    }
  }

  function setSceneMode(mode) {
    const next = mode === "house" ? "house" : "world";
    _sceneMode = next;
    const worldStage = document.getElementById("world-25d-stage");
    const worldLayer = document.querySelector(".hud-world-layer");
    const houseBar = document.getElementById("hud-house-bar");
    if (worldStage) worldStage.classList.toggle("hidden", next === "house");
    if (worldLayer) worldLayer.classList.toggle("hidden", next === "house");
    if (houseBar) houseBar.classList.toggle("hidden", next !== "house");
    document.body.classList.toggle("is-in-house", next === "house");
    if (typeof syncMobileNavState === "function") syncMobileNavState();
    if (next === "house") {
      _stopRaf();
      _cancelSheetDragRaf();
    } else {
      refreshWorldState();
    }
  }

  function getSceneMode() {
    return _sceneMode;
  }

  function refreshAvatarAndPet() {
    if (_sceneMode !== "world" || !_svgEl) return;
    const dictees = _getDicteeNodes(false);
    const selD = _selectedDicteeId ? dictees.find((x) => x.id === _selectedDicteeId) : null;
    const heroLayer = _svgEl.querySelector("[data-w25-layer='hero']");
    if (heroLayer) {
      heroLayer.innerHTML = _buildHeroPetMarkup(selD);
    }
  }

  function refreshWorldState() {
    if (!_stageEl || _sceneMode !== "world") return;
    if (!_svgEl || !_mapPaneEl || !_mapPaneEl.querySelector("#w25-svg")) {
      _mountMapSvg();
    } else {
      const dictees = _getDicteeNodes(false);
      const recD = _getRecommendedDictee(dictees);
      const starsLayer = _svgEl.querySelector("[data-w25-layer='stars']");
      if (starsLayer) starsLayer.innerHTML = _buildStarsMarkup();
      const medLayer = _svgEl.querySelector("[data-w25-layer='medallions']");
      if (medLayer) medLayer.innerHTML = _buildMedallionsMarkup(dictees, recD ? recD.id : null);
      refreshAvatarAndPet();
    }
    if (!_sheetDrag.dragging) {
      _computeSheetMetrics();
    }
    _setActiveRegionChip(_activeRegion);
    _renderCards();
    requestAnimationFrame(() => _syncAspectOnResize());
  }

  function teleportToLandmark(id) {
    if (_sceneMode !== "world") setSceneMode("world");
    const dictees = _getDicteeNodes(true);
    if (dictees.some((d) => d.id === id)) {
      selectDictee(id);
      return;
    }
    focusRegion(LANDMARK_REGIONS[id] || "all");
  }

  function walkToLandmark(id) {
    if (_sceneMode !== "world") setSceneMode("world");
    const dictees = _getDicteeNodes(true);
    if (dictees.some((d) => d.id === id)) {
      selectDictee(id);
      if (typeof openDicteeList === "function") openDicteeList(id);
      return;
    }
    focusRegion(LANDMARK_REGIONS[id] || "all");
    if (typeof enterLandmark === "function") enterLandmark(id);
  }

  function triggerInteract() {
    if (_sceneMode !== "world") return;
    if (_selectedDicteeId && typeof openDicteeList === "function") {
      if (typeof sfx !== "undefined") sfx.tap();
      openDicteeList(_selectedDicteeId);
      return;
    }
    const recId = getRecommendedLandmarkId();
    if (recId && typeof enterLandmark === "function") {
      if (typeof sfx !== "undefined") sfx.tap();
      enterLandmark(recId);
    }
  }

  function setJoystick() {
    // Maintained in public API for compatibility
  }

  function getSelectedDicteeId() {
    return _selectedDicteeId;
  }

  function getActiveRegion() {
    return _activeRegion;
  }

  return {
    init,
    setPaused,
    setSceneMode,
    getSceneMode,
    refreshAvatarAndPet,
    refreshWorldState,
    focusRegion,
    resetView,
    zoomBy,
    teleportToLandmark,
    walkToLandmark,
    triggerInteract,
    setJoystick,
    getRecommendedLandmarkId,
    getSelectedDicteeId,
    getActiveRegion,
    snapSheet,
    selectDictee
  };
})();
