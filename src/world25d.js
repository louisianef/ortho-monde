/* =========================================================================
   AZURIA LIGHT INTERACTIVE ATLAS & CONTINENT CARDS (60 FPS NATIVE)
   ========================================================================= */
const World25D = (() => {
  const VIEW_X = 60;
  const VIEW_Y = 50;
  const VIEW_W = 1160;
  const VIEW_H = 585;

  const FAMILY_STYLE = {
    dictees: {
      label: "🌊 Dictées & Pays",
      stroke: "#1B7A8C",
      fill: "#E6F5F8",
      accent: "#1B7A8C"
    },
    learning: {
      label: "🌿 Leçons & Ceintures",
      stroke: "#1F6E5C",
      fill: "#EAF6F1",
      accent: "#1F6E5C"
    },
    universe: {
      label: "🍯 Maison & Boutique",
      stroke: "#B87A24",
      fill: "#FDF5E4",
      accent: "#C88A2E"
    }
  };

  const REGIONS_META = {
    recommended: {
      id: "recommended",
      label: "🎯 Conseillé",
      sub: "Tes prochaines activités recommandées, accessibles en 1 clic"
    },
    euraf: {
      id: "euraf",
      label: "🌍 Europe & Afrique",
      sub: "Sanctuaires centraux et voyages en Afrique"
    },
    asiaoceania: {
      id: "asiaoceania",
      label: "🏯 Asie & Océanie",
      sub: "Dojo, Château et 6 grands voyages d'Asie"
    },
    americas: {
      id: "americas",
      label: "🗽 Amériques",
      sub: "Tour de Conjugaison, Boutique et découvertes d'Amérique"
    }
  };

  const HERO_SPOTS = {
    euraf: { hx: 654, hy: 222, px: 598, py: 230 },
    asiaoceania: { hx: 974, hy: 242, px: 918, py: 250 },
    americas: { hx: 266, hy: 250, px: 212, py: 258 }
  };

  const LANDMARKS = [
    {
      id: "house",
      region: "euraf",
      family: "universe",
      name: "Ma Maison",
      short: "Ma Maison",
      emoji: "🏡",
      cta: "Visiter →"
    },
    {
      id: "lessons",
      region: "euraf",
      family: "learning",
      name: "Grimoire des Leçons",
      short: "Leçons",
      emoji: "📜",
      cta: "Réviser →"
    },
    {
      id: "dictees",
      region: "euraf",
      family: "dictees",
      name: "Port des Dictées",
      short: "Toutes les dictées",
      emoji: "📖",
      cta: "Ouvrir →"
    },
    {
      id: "homophones",
      region: "asiaoceania",
      family: "learning",
      name: "Dojo des Homophones",
      short: "Homophones",
      emoji: "🎯",
      cta: "Jouer →"
    },
    {
      id: "grammaire",
      region: "asiaoceania",
      family: "learning",
      name: "Château de Grammaire",
      short: "Grammaire",
      emoji: "🔍",
      cta: "Jouer →"
    },
    {
      id: "conjugaison",
      region: "americas",
      family: "learning",
      name: "Tour de Conjugaison",
      short: "Conjugaison",
      emoji: "⚡",
      cta: "Jouer →"
    },
    {
      id: "avatar",
      region: "americas",
      family: "universe",
      name: "Avatar & Familiers",
      short: "Boutique",
      emoji: "🛍️",
      cta: "Personnaliser →"
    }
  ];

  const DICTEE_REGION_DEFAULT = {
    "grande-muraille": "asiaoceania",
    "princesse-grenouille": "asiaoceania",
    "taj-mahal": "asiaoceania",
    "wayang-kulit": "asiaoceania",
    "voisin-totoro": "asiaoceania",
    "burj-khalifa": "asiaoceania",
    "masque-dogon": "euraf",
    "palais-fes": "euraf",
    "conte-griots": "euraf",
    "sphinx-gizeh": "euraf"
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

  const DAILY_STARS = [
    { id: "star-arctique", oceanName: "Océan Arctique", fact: "L'Océan Arctique entoure le pôle Nord, sous les aurores boréales et la banquise !" },
    { id: "star-atlantique", oceanName: "Océan Atlantique", fact: "L'Océan Atlantique sépare les Amériques de l'Europe et de l'Afrique !" },
    { id: "star-pacifique", oceanName: "Océan Pacifique", fact: "L'Océan Pacifique est le plus grand et le plus profond océan de la Terre !" },
    { id: "star-indien", oceanName: "Océan Indien", fact: "L'Océan Indien baigne l'Afrique orientale, l'Inde et l'Australie !" },
    { id: "star-austral", oceanName: "Océan Austral", fact: "L'Océan Austral encercle le continent glacé de l'Antarctique !" }
  ];

  const CONTINENTS_DATA = [
    {
      id: "amerique-nord",
      region: "americas",
      name: "Amérique du Nord",
      fact: "L'Amérique du Nord réunit les montagnes Rocheuses, les Grands Lacs et de vastes forêts boréales !",
      fill: "url(#w25-land-green)",
      paths: [
        "M 105 142 C 122 118, 165 104, 215 104 C 258 104, 290 88, 336 96 C 362 102, 376 122, 366 146 C 354 168, 336 174, 344 192 C 356 206, 368 220, 348 242 C 330 262, 318 280, 316 298 C 314 310, 304 306, 300 292 C 292 276, 274 282, 268 302 C 266 318, 286 334, 312 350 C 324 358, 336 368, 332 376 C 324 382, 304 372, 282 354 C 256 334, 224 316, 206 284 C 194 260, 178 244, 174 216 C 170 190, 148 182, 124 186 C 102 188, 92 166, 105 142 Z",
        "M 384 86 C 406 74, 444 76, 458 96 C 464 116, 442 138, 412 142 C 388 144, 372 114, 384 86 Z",
        "M 326 318 Q 348 312 366 322 Q 346 330 326 318 Z"
      ],
      relief: `<path d="M162 190 L173 170 L184 190 M178 194 L189 175 L200 194" stroke="#6E825E" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>`
    },
    {
      id: "amerique-sud",
      region: "americas",
      name: "Amérique du Sud",
      fact: "L'Amérique du Sud abrite la forêt d'Amazonie, le plus grand fleuve du monde et la cordillère des Andes !",
      fill: "url(#w25-land-green)",
      paths: [
        "M 332 378 C 356 368, 398 374, 434 398 C 466 420, 478 446, 466 476 C 452 508, 424 532, 404 568 C 388 596, 386 620, 370 624 C 356 626, 348 602, 348 566 C 348 526, 336 490, 322 456 C 310 424, 314 392, 332 378 Z"
      ],
      relief: `<path d="M352 406 C382 404 410 412 436 420" stroke="#4D8998" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.5"/>`
    },
    {
      id: "europe",
      region: "euraf",
      name: "Europe",
      fact: "L'Europe s'étend de l'Atlantique jusqu'aux monts Oural, entre fjords du Nord et mer Méditerranée !",
      fill: "url(#w25-land-green)",
      paths: [
        "M 556 246 C 556 230, 578 220, 594 206 C 608 192, 622 178, 632 146 C 640 116, 668 94, 704 98 C 734 102, 756 122, 762 162 C 768 198, 760 236, 742 256 C 724 270, 704 270, 692 256 C 680 242, 668 242, 672 262 C 674 272, 664 276, 656 264 C 648 248, 634 246, 616 254 C 596 262, 580 274, 562 272 C 552 270, 550 258, 556 246 Z",
        "M 558 182 C 566 170, 578 176, 578 198 C 578 214, 564 218, 556 208 C 550 198, 552 190, 558 182 Z"
      ],
      relief: `<path d="M645 218 L654 202 L663 218 M660 220 L669 205 L678 220" stroke="#6D805D" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>`
    },
    {
      id: "afrique",
      region: "euraf",
      name: "Afrique",
      fact: "L'Afrique abrite le grand Sahara, le fleuve Nil, et de riches cultures comme au Sénégal, au Mali, au Maroc et en Égypte !",
      fill: "url(#w25-land-savanna)",
      paths: [
        "M 552 302 C 562 284, 594 280, 626 286 C 660 292, 692 296, 722 298 C 734 304, 738 326, 754 352 C 768 374, 768 394, 748 416 C 736 436, 726 474, 710 508 C 698 528, 680 540, 660 536 C 642 532, 634 504, 628 472 C 622 444, 616 426, 598 418 C 580 412, 558 416, 540 404 C 522 392, 522 362, 536 336 C 544 318, 546 308, 552 302 Z",
        "M 744 466 C 756 456, 768 468, 764 494 C 760 516, 744 522, 738 504 C 734 488, 738 474, 744 466 Z"
      ],
      relief: `<path d="M694 316 Q698 346 692 372" stroke="#4D8998" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>`
    },
    {
      id: "asie",
      region: "asiaoceania",
      name: "Asie",
      fact: "L'Asie est le plus grand continent du monde, des déserts d'Arabie et de l'Himalaya jusqu'aux îles du Japon !",
      fill: "url(#w25-land-green)",
      paths: [
        "M 756 128 C 815 96, 920 88, 1020 96 C 1105 104, 1172 118, 1168 142 C 1162 162, 1122 168, 1094 188 C 1068 206, 1032 232, 1018 272 C 1004 308, 976 324, 962 356 C 950 380, 934 380, 924 354 C 912 326, 892 330, 874 366 C 862 392, 846 388, 836 352 C 826 320, 812 304, 804 322 C 792 346, 762 352, 748 326 C 740 304, 756 284, 748 266 C 740 248, 748 234, 760 222 C 766 202, 752 158, 756 128 Z",
        "M 1036 226 C 1054 208, 1084 212, 1092 234 C 1098 258, 1076 286, 1046 286 C 1028 286, 1024 252, 1036 226 Z",
        "M 944 394 C 958 390, 976 402, 982 414 C 966 418, 950 406, 944 394 Z",
        "M 996 384 C 1014 378, 1028 390, 1024 406 C 1010 412, 992 400, 996 384 Z"
      ],
      relief: `<path d="M934 252 L946 232 L958 252 M954 256 L966 234 L978 256" stroke="#6A7E5A" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>`
    },
    {
      id: "oceanie",
      region: "asiaoceania",
      name: "Océanie",
      fact: "L'Océanie rassemble l'Australie, la Nouvelle-Zélande et des milliers d'îles coralliennes du Pacifique !",
      fill: "url(#w25-land-ochre)",
      paths: [
        "M 984 484 C 986 456, 1018 446, 1044 454 C 1062 460, 1074 446, 1094 452 C 1118 460, 1134 488, 1126 520 C 1118 552, 1090 568, 1062 560 C 1038 552, 1018 556, 996 544 C 978 532, 978 504, 984 484 Z",
        "M 1164 524 C 1176 518, 1184 532, 1174 548 C 1164 554, 1158 536, 1164 524 Z"
      ],
      relief: `<ellipse cx="1044" cy="512" rx="18" ry="10" fill="#D59A5B" opacity="0.35"/>`
    }
  ];

  const OCEANS_DATA = [
    {
      id: "ocean-atlantique",
      name: "Océan Atlantique",
      fact: "L'Océan Atlantique sépare les Amériques de l'Europe et de l'Afrique par de grands courants marins !",
      hits: ['<rect x="350" y="95" width="230" height="480" fill="transparent"/>'],
      labels: [{ x: 468, y: 230, text: "Océan Atlantique" }]
    },
    {
      id: "ocean-pacifique",
      name: "Océan Pacifique",
      fact: "L'Océan Pacifique est le plus immense et le plus profond océan de toute la Terre !",
      hits: [
        '<rect x="60" y="95" width="290" height="480" fill="transparent"/>',
        '<rect x="1030" y="95" width="190" height="480" fill="transparent"/>'
      ],
      labels: [
        { x: 162, y: 422, text: "Océan Pacifique" },
        { x: 1126, y: 368, text: "Pacifique" }
      ]
    },
    {
      id: "ocean-indien",
      name: "Océan Indien",
      fact: "L'Océan Indien baigne l'Afrique orientale, l'Arabie, l'Inde et les côtes de l'Australie !",
      hits: ['<rect x="705" y="315" width="325" height="275" fill="transparent"/>'],
      labels: [{ x: 842, y: 472, text: "Océan Indien" }]
    }
  ];

  const REGION_PILLS = [
    { key: "americas", x: 292, y: 332, w: 234, h: 56, label: "🗽 Amériques" },
    { key: "euraf", x: 632, y: 322, w: 308, h: 56, label: "🌍 Europe & Afrique" },
    { key: "asiaoceania", x: 996, y: 326, w: 300, h: 56, label: "🏯 Asie & Océanie" }
  ];

  let _stageEl = null;
  let _mapPaneEl = null;
  let _cardsPaneEl = null;
  let _sceneMode = "world";
  let _paused = false;
  let _activeRegion = "recommended";
  let _geoToastTimer = 0;
  let _eventsBound = false;

  function _esc(str) {
    if (typeof escHtml === "function") return escHtml(str);
    return String(str || "").replace(/[&<>"']/g, (ch) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[ch]
    ));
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
    _renderCards();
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

  function _getDicteeNodes() {
    const rawLists = (typeof WORDS_DATA !== "undefined" && WORDS_DATA && Array.isArray(WORDS_DATA.lists))
      ? WORDS_DATA.lists
      : (typeof allLists === "function" ? allLists() : []);
    const st = (typeof state !== "undefined" && state) ? state : {};
    const masteredMap = st.mastered || {};
    const seenMap = st.seen || {};
    const listStepsMap = st.listSteps || {};

    return rawLists.filter((l) => l && l.id).map((l, idx) => {
      const words = Array.isArray(l.words) ? l.words : [];
      const total = words.length;
      let mastered = 0;
      let seenCount = 0;
      for (let w = 0; w < total; w++) {
        const wid = words[w].id;
        if (masteredMap[wid]) mastered++;
        if (seenMap[wid]) seenCount++;
      }
      const steps = listStepsMap[l.id] || {};
      const isComplete = total > 0 && mastered >= total;
      const isStarted = !isComplete && (mastered > 0 || seenCount > 0 || Boolean(steps.learn || steps.quiz || steps.scramble || steps.dictation));
      const code = l.code || `O${idx + 1}`;
      const icon = DICTEE_ICON_FALLBACK[l.id] || l.emoji || "📖";
      const country = l.country || "";
      const region = l.continent === "Afrique"
        ? "euraf"
        : l.continent === "Asie"
          ? "asiaoceania"
          : l.continent && l.continent.includes("Amérique")
            ? "americas"
            : (DICTEE_REGION_DEFAULT[l.id] || "euraf");
      return {
        id: l.id,
        code,
        icon,
        title: l.title || code,
        country,
        region,
        total,
        mastered,
        pct: total > 0 ? Math.min(100, Math.round((mastered / total) * 100)) : 0,
        isComplete,
        isStarted
      };
    });
  }

  function getRecommendedLandmarkId() {
    if (typeof getNextPedagogicalAction === "function") {
      const act = getNextPedagogicalAction();
      if (act && act.landmarkId && LANDMARKS.some((x) => x.id === act.landmarkId)) {
        return act.landmarkId;
      }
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

  function _getLandmarkProgressInfo(lmId) {
    const st = (typeof state !== "undefined" && state) ? state : {};
    if (lmId === "lessons") {
      const lessonsArr = (typeof LESSONS_DATA !== "undefined" && LESSONS_DATA && Array.isArray(LESSONS_DATA.lessons))
        ? LESSONS_DATA.lessons
        : [];
      const total = lessonsArr.length || 24;
      const compMap = st.completedLessons || {};
      const done = lessonsArr.length
        ? lessonsArr.filter((l) => Boolean(compMap[l.id])).length
        : Object.values(compMap).filter(Boolean).length;
      return {
        sub: done === 0 ? `0/${total} fiches • À découvrir` : `${done} / ${total} leçons maîtrisées`,
        pct: Math.min(100, Math.round((done / Math.max(1, total)) * 100))
      };
    }
    if (lmId === "dictees") {
      const lists = typeof allLists === "function" ? allLists() : [];
      const total = lists.reduce((acc, l) => acc + ((l.words && l.words.length) || 0), 0) || 445;
      const done = Object.values(st.mastered || {}).filter(Boolean).length;
      return {
        sub: done === 0 ? `10 voyages · ${total} mots à explorer` : `${done} / ${total} mots maîtrisés`,
        pct: Math.min(100, Math.round((done / Math.max(1, total)) * 100))
      };
    }
    if (lmId === "homophones" || lmId === "conjugaison" || lmId === "grammaire") {
      const done = typeof countEarnedBelts === "function" ? countEarnedBelts(lmId) : 0;
      if (done === 0) {
        const pack = lmId === "homophones"
          ? (typeof HOMOPHONES_DATA !== "undefined" ? HOMOPHONES_DATA : null)
          : lmId === "conjugaison"
            ? (typeof CONJUGAISON_DATA !== "undefined" ? CONJUGAISON_DATA : null)
            : (typeof GRAMMAIRE_DATA !== "undefined" ? GRAMMAIRE_DATA : null);
        const belts = (pack && Array.isArray(pack.belts)) ? pack.belts : [];
        const beltsProg = st.beltsProgress || {};
        const startedBelt = belts.find((b) => {
          const bp = beltsProg[b.id];
          return bp && !bp.passed && (bp.trained || (bp.perfectCards || 0) > 0 || bp.practiced || bp.trainedPassed || bp.practicePassed);
        });
        if (startedBelt) {
          const bp = beltsProg[startedBelt.id] || {};
          const perf = Math.min(3, bp.trainedPassed ? Math.max(3, bp.perfectCards || 0) : (bp.perfectCards || 0));
          return {
            sub: `${startedBelt.label} en cours (${perf}/3 cartes)`,
            pct: Math.max(8, Math.min(15, Math.round((perf / 3) * 15)))
          };
        }
      }
      return { sub: `${done} / 11 ceintures décrochées`, pct: Math.min(100, Math.round((done / 11) * 100)) };
    }
    if (lmId === "house") {
      const decos = Object.keys(st.ownedHouseItems || {}).length;
      const trs = Object.keys(st.unlockedTrophies || {}).length;
      const totalTr = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA && Array.isArray(HOUSE_DATA.trophies)) ? HOUSE_DATA.trophies.length : 28;
      return { sub: `${decos} décos placées • ${trs} / ${totalTr} 🏆`, pct: Math.min(100, Math.round((trs / Math.max(1, totalTr)) * 100)) };
    }
    if (lmId === "avatar") {
      const pid = st.avatar && st.avatar.pet;
      const petName = (pid && pid !== "pet-none" && typeof getPetCustom === "function")
        ? `Familier : ${getPetCustom(pid).name}`
        : "Adopter Azuro 💙 ou styliser ton héroïne";
      const items = Object.keys(st.ownedItems || {}).length;
      return { sub: petName, pct: Math.min(100, items * 8) };
    }
    return { sub: "", pct: 0 };
  }

  function _getHighlightedRegion() {
    if (_activeRegion !== "recommended") return _activeRegion;
    const recId = getRecommendedLandmarkId();
    const recLm = LANDMARKS.find((x) => x.id === recId);
    return recLm ? recLm.region : "euraf";
  }

  function _buildHeroPetGroupMarkup(spot) {
    const avCfg = (typeof state !== "undefined" && state && state.avatar) ? state.avatar : {};
    const heroInner = typeof renderAvatarCharacterSvg === "function"
      ? renderAvatarCharacterSvg(avCfg)
      : "";
    const pid = avCfg.pet;
    const hasPet = pid && pid !== "pet-none" && typeof renderPetInnerSvg === "function" && typeof getPetCustom === "function";
    const petInner = hasPet ? renderPetInnerSvg(pid, getPetCustom(pid)) : "";

    return `
      <g id="w25-pet-group" transform="translate(${spot.px}, ${spot.py})" ${hasPet ? "" : 'visibility="hidden"'}>
        <ellipse cx="0" cy="4" rx="18" ry="6" fill="rgba(19, 78, 65, 0.24)"/>
        <svg x="-26" y="-50" width="52" height="52" viewBox="0 0 100 100">${petInner}</svg>
      </g>
      <g id="w25-hero-group" transform="translate(${spot.hx}, ${spot.hy})">
        <ellipse cx="0" cy="5" rx="24" ry="8" fill="rgba(19, 78, 65, 0.28)"/>
        <svg x="-38" y="-74" width="76" height="78" viewBox="0 0 200 200">${heroInner}</svg>
      </g>
    `;
  }

  function _buildStaticAtlasSvgMarkup() {
    const hiRegion = _getHighlightedRegion();
    const spot = HERO_SPOTS[hiRegion] || HERO_SPOTS.euraf;

    let graticuleHtml = `<g stroke="#EED085" stroke-width="1" stroke-dasharray="5 7" opacity="0.22" pointer-events="none">`;
    [180, 380, 580, 780, 980, 1140].forEach((gx) => {
      graticuleHtml += `<line x1="${gx}" y1="${VIEW_Y}" x2="${gx}" y2="${VIEW_Y + VIEW_H}"/>`;
    });
    [150, 270, 510].forEach((gy) => {
      graticuleHtml += `<line x1="${VIEW_X}" y1="${gy}" x2="${VIEW_X + VIEW_W}" y2="${gy}"/>`;
    });
    graticuleHtml += `<line x1="${VIEW_X}" y1="385" x2="${VIEW_X + VIEW_W}" y2="385" stroke="#F5D98E" stroke-width="1.5" stroke-dasharray="10 6" opacity="0.45"/>`;
    graticuleHtml += `</g>`;

    const oceansHtml = OCEANS_DATA.map((oc) => {
      const labelsSvg = oc.labels.map((lb) => `
        <text x="${lb.x}" y="${lb.y}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="22" font-weight="bold" fill="#F2E7CA" stroke="#135261" stroke-width="4" paint-order="stroke" opacity="0.82">${_esc(lb.text)}</text>
      `).join("");
      return `
        <g class="atlas-ocean-hit" data-geo-kind="ocean" data-geo-name="${_esc(oc.name)}" data-geo-fact="${_esc(oc.fact)}" style="cursor:pointer;">
          ${oc.hits.join("")}
          ${labelsSvg}
        </g>
      `;
    }).join("");

    const continentsHtml = ["americas", "euraf", "asiaoceania"].map((regKey) => {
      const isActive = regKey === hiRegion;
      const items = CONTINENTS_DATA.filter((c) => c.region === regKey);
      const inner = items.map((ct) => {
        const halo = ct.paths.map((d) => `<path d="${d}" fill="none" stroke="${isActive ? "#F5CE62" : "#7ED4DF"}" stroke-width="${isActive ? 13 : 9}" stroke-linejoin="round" opacity="${isActive ? "0.78" : "0.28"}"/>`).join("");
        const cliff = ct.paths.map((d) => `<path d="${d}" fill="#355D4B" transform="translate(0, 5)" opacity="0.55"/>`).join("");
        const body = ct.paths.map((d) => `<path d="${d}" fill="${ct.fill}" stroke="${isActive ? "#FFF7DA" : "#EDE0B6"}" stroke-width="${isActive ? 4 : 2.8}" stroke-linejoin="round"/>`).join("");
        return `${halo}${cliff}${body}${ct.relief}`;
      }).join("");

      return `
        <g class="atlas-region-group ${isActive ? "is-active" : ""}" data-atlas-region="${regKey}" style="cursor:pointer;">
          ${inner}
        </g>
      `;
    }).join("");

    const pillsHtml = REGION_PILLS.map((pill) => {
      const isActive = pill.key === hiRegion;
      return `
        <g class="atlas-pill-group" data-atlas-region="${pill.key}" transform="translate(${pill.x}, ${pill.y})" style="cursor:pointer;">
          <rect x="${-pill.w / 2}" y="${-pill.h / 2}" width="${pill.w}" height="${pill.h}" rx="28" fill="${isActive ? "#FFF8DC" : "#FAF6EC"}" fill-opacity="0.97" stroke="${isActive ? "#C89B3C" : "#1B7A8C"}" stroke-width="${isActive ? 4 : 2.5}"/>
          <text x="0" y="10" text-anchor="middle" font-size="29" font-weight="900" fill="#134E41">${_esc(pill.label)}</text>
        </g>
      `;
    }).join("");

    const compassHtml = `
      <g transform="translate(124, 558)" pointer-events="none" opacity="0.9">
        <circle cx="0" cy="0" r="34" fill="rgba(19, 78, 65, 0.48)" stroke="#D9B45A" stroke-width="2"/>
        <polygon points="0,-28 6,-6 0,0" fill="#FAF6EC"/>
        <polygon points="0,-28 -6,-6 0,0" fill="#C89B3C"/>
        <polygon points="0,28 6,6 0,0" fill="#C89B3C"/>
        <polygon points="0,28 -6,6 0,0" fill="#FAF6EC"/>
        <polygon points="28,0 6,6 0,0" fill="#FAF6EC"/>
        <polygon points="-28,0 -6,-6 0,0" fill="#FAF6EC"/>
        <text x="0" y="-38" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="bold" fill="#FAF6EC">N</text>
      </g>
    `;

    return `
      <svg id="w25-svg" class="world-25d-svg atlas-map-svg" viewBox="${VIEW_X} ${VIEW_Y} ${VIEW_W} ${VIEW_H}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="w25-sea-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1B7A8C"/>
            <stop offset="52%" stop-color="#298BA0"/>
            <stop offset="100%" stop-color="#459CAE"/>
          </linearGradient>
          <linearGradient id="w25-land-green" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D4E3BD"/>
            <stop offset="55%" stop-color="#94BA81"/>
            <stop offset="100%" stop-color="#6F9A66"/>
          </linearGradient>
          <linearGradient id="w25-land-savanna" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E7D89E"/>
            <stop offset="55%" stop-color="#BAC076"/>
            <stop offset="100%" stop-color="#89A463"/>
          </linearGradient>
          <linearGradient id="w25-land-ochre" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#EAD0A4"/>
            <stop offset="58%" stop-color="#CEA26E"/>
            <stop offset="100%" stop-color="#97AC6E"/>
          </linearGradient>
        </defs>
        <rect x="${VIEW_X}" y="${VIEW_Y}" width="${VIEW_W}" height="${VIEW_H}" fill="url(#w25-sea-grad)"/>
        ${graticuleHtml}
        ${oceansHtml}
        ${continentsHtml}
        ${pillsHtml}
        ${compassHtml}
        ${_buildHeroPetGroupMarkup(spot)}
      </svg>
    `;
  }

  function _renderLandmarkCardHtml(lm, recId, customSub = "") {
    const info = _getLandmarkProgressInfo(lm.id);
    const isRec = lm.id === recId;
    const subText = customSub || info.sub;
    const pct = Math.max(0, Math.min(100, info.pct || 0));
    const ctaText = isRec ? "Commencer →" : (lm.cta || "Jouer →");

    return `
      <button type="button" class="atlas-card family-${_esc(lm.family)} ${isRec ? "is-recommended" : ""}" data-open-landmark="${_esc(lm.id)}">
        <span class="atlas-card-thumb" aria-hidden="true">${lm.emoji}</span>
        <span class="atlas-card-body">
          <span class="atlas-card-head">
            <span class="atlas-card-title">${_esc(lm.name)}</span>
            ${isRec ? '<span class="atlas-badge-rec">✨ Conseillé</span>' : ""}
          </span>
          <span class="atlas-card-sub">${_esc(subText)}</span>
          <span class="atlas-card-prog"><span class="atlas-card-prog-fill" style="width:${pct}%"></span></span>
        </span>
        <span class="atlas-card-cta">${_esc(ctaText)}</span>
      </button>
    `;
  }

  function _renderDicteeCardHtml(d) {
    const artSrc = (typeof ARTWORKS_DATA !== "undefined" && ARTWORKS_DATA && ARTWORKS_DATA[d.id])
      ? ARTWORKS_DATA[d.id]
      : null;
    const thumbHtml = artSrc
      ? `<img src="${artSrc}" alt="${_esc(d.title)}" loading="lazy">`
      : `<span>${d.icon}</span>`;
    const statusSub = d.isComplete
      ? `${d.country ? `${d.country} · ` : ""}${d.total} / ${d.total} mots maîtrisés ✓`
      : d.isStarted
        ? `${d.country ? `${d.country} · ` : ""}En cours : ${d.mastered} / ${d.total} mots`
        : `${d.country ? `${d.country} · ` : ""}${d.total} mots à explorer`;

    return `
      <button type="button" class="atlas-card family-dictees ${d.isComplete ? "is-done" : d.isStarted ? "is-started" : ""}" data-open-dictee="${_esc(d.id)}">
        <span class="atlas-card-thumb is-art">${thumbHtml}</span>
        <span class="atlas-card-body">
          <span class="atlas-card-head">
            <span class="atlas-card-title">${d.icon} ${_esc(d.code)} — ${_esc(d.title)}</span>
            ${d.isComplete ? '<span class="atlas-badge-done">✓</span>' : ""}
          </span>
          <span class="atlas-card-sub">${_esc(statusSub)}</span>
          <span class="atlas-card-prog"><span class="atlas-card-prog-fill" style="width:${d.pct}%"></span></span>
        </span>
        <span class="atlas-card-cta">${d.isStarted ? "Continuer →" : "Ouvrir →"}</span>
      </button>
    `;
  }

  function _renderStarCardHtml() {
    const starsSt = _ensureWorldStarsState();
    const collectedSet = new Set(starsSt.collected || []);
    const nextStar = DAILY_STARS.find((s) => !collectedSet.has(s.id));
    if (!nextStar) return "";
    const remaining = DAILY_STARS.length - collectedSet.size;
    return `
      <button type="button" class="atlas-card atlas-star-card" data-collect-star="${_esc(nextStar.id)}">
        <span class="atlas-card-thumb">⭐</span>
        <span class="atlas-card-body">
          <span class="atlas-card-head">
            <span class="atlas-card-title">Étoile du jour · ${_esc(nextStar.oceanName)}</span>
            <span class="atlas-badge-rec">${remaining} restante${remaining > 1 ? "s" : ""}</span>
          </span>
          <span class="atlas-card-sub">Touche pour récolter +3 🪙 et découvrir un secret d'océan !</span>
        </span>
        <span class="atlas-card-cta">Récolter →</span>
      </button>
    `;
  }

  function _renderCards() {
    if (!_cardsPaneEl) return;
    const reg = REGIONS_META[_activeRegion] ? _activeRegion : "recommended";
    const meta = REGIONS_META[reg];
    const recId = getRecommendedLandmarkId();
    const nextAct = typeof getNextPedagogicalAction === "function" ? getNextPedagogicalAction() : null;
    const dictees = _getDicteeNodes();

    let cardsHtml = `
      <div class="atlas-section-intro">
        <strong>${_esc(meta.label)}</strong>
        <span>${_esc(meta.sub)}</span>
      </div>
    `;

    if (reg === "recommended") {
      const recLm = LANDMARKS.find((x) => x.id === recId) || LANDMARKS[0];
      cardsHtml += _renderLandmarkCardHtml(recLm, recId, nextAct && nextAct.desc ? nextAct.desc : "");

      const inProgressDictees = dictees.filter((d) => d.isStarted && !d.isComplete);
      inProgressDictees.forEach((d) => {
        cardsHtml += _renderDicteeCardHtml(d);
      });

      const quickOrder = ["lessons", "dictees", "homophones", "conjugaison", "grammaire", "house", "avatar"];
      quickOrder.forEach((id) => {
        if (id === recLm.id) return;
        const lm = LANDMARKS.find((x) => x.id === id);
        if (lm) cardsHtml += _renderLandmarkCardHtml(lm, recId);
      });

      if (!inProgressDictees.length && dictees.length) {
        const firstNext = dictees.find((d) => !d.isComplete) || dictees[0];
        if (firstNext) {
          cardsHtml += `<div class="atlas-subhead">✈️ Premier voyage recommandé</div>`;
          cardsHtml += _renderDicteeCardHtml(firstNext);
        }
      }

      cardsHtml += _renderStarCardHtml();
    } else if (reg === "euraf") {
      LANDMARKS.filter((lm) => lm.region === "euraf").forEach((lm) => {
        cardsHtml += _renderLandmarkCardHtml(lm, recId);
      });
      const eurafDictees = dictees.filter((d) => d.region === "euraf");
      if (eurafDictees.length) {
        cardsHtml += `<div class="atlas-subhead">✈️ Voyages &amp; Dictées (${eurafDictees.length})</div>`;
        eurafDictees.forEach((d) => { cardsHtml += _renderDicteeCardHtml(d); });
      }
    } else if (reg === "asiaoceania") {
      LANDMARKS.filter((lm) => lm.region === "asiaoceania").forEach((lm) => {
        cardsHtml += _renderLandmarkCardHtml(lm, recId);
      });
      const asiaDictees = dictees.filter((d) => d.region === "asiaoceania");
      if (asiaDictees.length) {
        cardsHtml += `<div class="atlas-subhead">✈️ Voyages &amp; Dictées d'Asie (${asiaDictees.length})</div>`;
        asiaDictees.forEach((d) => { cardsHtml += _renderDicteeCardHtml(d); });
      }
    } else if (reg === "americas") {
      LANDMARKS.filter((lm) => lm.region === "americas").forEach((lm) => {
        cardsHtml += _renderLandmarkCardHtml(lm, recId);
      });
      cardsHtml += `<div class="atlas-subhead">🧭 Découverte des Amériques</div>`;
      CONTINENTS_DATA.filter((c) => c.region === "americas").forEach((c) => {
        cardsHtml += `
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
    }

    _cardsPaneEl.innerHTML = cardsHtml;
  }

  function _setActiveRegionChip(regionKey) {
    document.querySelectorAll("#map-region-bar .map-region-chip").forEach((btn) => {
      const isAct = btn.dataset.region === regionKey;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });
  }

  function _mountStage() {
    if (!_stageEl) return;
    _mapPaneEl = document.getElementById("atlas-map-pane") || _stageEl;
    _cardsPaneEl = document.getElementById("atlas-cards-pane");
    _mapPaneEl.innerHTML = _buildStaticAtlasSvgMarkup();
    _setActiveRegionChip(_activeRegion);
    _renderCards();
  }

  function _bindStageEvents() {
    if (_eventsBound) return;
    _eventsBound = true;

    if (_mapPaneEl) {
      _mapPaneEl.addEventListener("click", (e) => {
        const regEl = e.target && e.target.closest ? e.target.closest("[data-atlas-region]") : null;
        if (regEl) {
          const rk = regEl.getAttribute("data-atlas-region");
          if (rk) {
            if (typeof sfx !== "undefined") sfx.tap();
            focusRegion(rk);
          }
          return;
        }
        const oceanEl = e.target && e.target.closest ? e.target.closest("[data-geo-kind='ocean']") : null;
        if (oceanEl) {
          if (typeof sfx !== "undefined") sfx.tap();
          _showGeoToast(
            oceanEl.getAttribute("data-geo-name") || "Océan",
            oceanEl.getAttribute("data-geo-fact") || ""
          );
        }
      });
    }

    if (_cardsPaneEl) {
      _cardsPaneEl.addEventListener("click", (e) => {
        const lmBtn = e.target && e.target.closest ? e.target.closest("[data-open-landmark]") : null;
        if (lmBtn) {
          const lmId = lmBtn.getAttribute("data-open-landmark");
          if (typeof sfx !== "undefined") sfx.tap();
          if (lmId && typeof enterLandmark === "function") enterLandmark(lmId);
          return;
        }
        const dBtn = e.target && e.target.closest ? e.target.closest("[data-open-dictee]") : null;
        if (dBtn) {
          const dId = dBtn.getAttribute("data-open-dictee");
          if (typeof sfx !== "undefined") sfx.tap();
          if (dId && typeof openDicteeList === "function") openDicteeList(dId);
          return;
        }
        const starBtn = e.target && e.target.closest ? e.target.closest("[data-collect-star]") : null;
        if (starBtn) {
          const sid = starBtn.getAttribute("data-collect-star");
          const sObj = DAILY_STARS.find((s) => s.id === sid);
          if (sObj) _collectStar(sObj);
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
    }
  }

  function focusRegion(regionKey) {
    const next = REGIONS_META[regionKey] ? regionKey : "recommended";
    _activeRegion = next;
    _setActiveRegionChip(next);
    if (_mapPaneEl) _mapPaneEl.innerHTML = _buildStaticAtlasSvgMarkup();
    _renderCards();
    if (_cardsPaneEl) _cardsPaneEl.scrollTop = 0;
  }

  function resetView() {
    focusRegion("recommended");
  }

  function zoomBy() {
    // No-op in static Option 1 Atlas
  }

  function init(stageId) {
    _stageEl = document.getElementById(stageId);
    if (!_stageEl) return false;
    _activeRegion = "recommended";
    _mountStage();
    _bindStageEvents();
    setSceneMode("world");
    return true;
  }

  function setPaused(paused) {
    _paused = Boolean(paused);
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
    if (next === "world") {
      refreshWorldState();
    }
  }

  function getSceneMode() {
    return _sceneMode;
  }

  function refreshAvatarAndPet() {
    if (_mapPaneEl && _sceneMode === "world") {
      _mapPaneEl.innerHTML = _buildStaticAtlasSvgMarkup();
    }
  }

  function refreshWorldState() {
    if (_stageEl && _sceneMode === "world") {
      _mountStage();
    }
  }

  function teleportToLandmark(id) {
    const lm = LANDMARKS.find((x) => x.id === id);
    if (!lm) return;
    if (_sceneMode !== "world") setSceneMode("world");
    focusRegion(lm.region);
  }

  function walkToLandmark(id) {
    const lm = LANDMARKS.find((x) => x.id === id);
    if (!lm) return;
    if (_sceneMode !== "world") setSceneMode("world");
    focusRegion(lm.region);
    if (typeof enterLandmark === "function") enterLandmark(lm.id);
  }

  function triggerInteract() {
    if (_sceneMode !== "world") return;
    const recId = getRecommendedLandmarkId();
    if (recId && typeof enterLandmark === "function") {
      if (typeof sfx !== "undefined") sfx.tap();
      enterLandmark(recId);
    }
  }

  function setJoystick() {
    // No-op in static Option 1 Atlas
  }

  return {
    init,
    setPaused,
    setSceneMode,
    getSceneMode,
    refreshAvatarAndPet,
    refreshWorldState,
    teleportToLandmark,
    walkToLandmark,
    triggerInteract,
    setJoystick,
    zoomBy,
    focusRegion,
    resetView,
    getRecommendedLandmarkId
  };
})();
