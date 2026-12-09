/* =========================================================================
   AZURIA 2.5D ILLUSTRATED PLANISPHERE (ATLAS DU FRANÇAIS + BFS NAVIGATION)
   ========================================================================= */
const World25D = (() => {
  const VIEW_W = 1280;
  const VIEW_H = 720;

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

  const LANDMARKS = [
    {
      id: "house",
      family: "universe",
      name: "Ma Maison",
      short: "Ma Maison",
      emoji: "🏡",
      bx: 612,
      by: 204,
      doorX: 618,
      doorY: 244,
      node: "door_house",
      accent: "#C88A2E",
      labelX: 544,
      labelY: 112
    },
    {
      id: "lessons",
      family: "learning",
      name: "Grimoire des Leçons",
      short: "Leçons",
      emoji: "📜",
      bx: 718,
      by: 198,
      doorX: 718,
      doorY: 238,
      node: "door_lessons",
      accent: "#1F6E5C",
      labelX: 740,
      labelY: 112
    },
    {
      id: "dictees",
      family: "dictees",
      name: "Port des Dictées",
      short: "Dictées",
      emoji: "📖",
      bx: 662,
      by: 468,
      doorX: 662,
      doorY: 432,
      node: "door_dictees",
      accent: "#1B7A8C",
      labelX: 668,
      labelY: 560
    },
    {
      id: "conjugaison",
      family: "learning",
      name: "Tour Conjugaison",
      short: "Conjugaison",
      emoji: "⚡",
      bx: 235,
      by: 225,
      doorX: 265,
      doorY: 275,
      node: "door_conjugaison",
      accent: "#1F6E5C",
      labelX: 224,
      labelY: 304
    },
    {
      id: "avatar",
      family: "universe",
      name: "Avatar & Familiers",
      short: "Boutique",
      emoji: "🛍️",
      bx: 388,
      by: 465,
      doorX: 395,
      doorY: 425,
      node: "door_avatar",
      accent: "#C88A2E",
      labelX: 392,
      labelY: 514
    },
    {
      id: "homophones",
      family: "learning",
      name: "Dojo Homophones",
      short: "Homophones",
      emoji: "🎯",
      bx: 1055,
      by: 245,
      doorX: 1015,
      doorY: 285,
      node: "door_homophones",
      accent: "#1F6E5C",
      labelX: 1078,
      labelY: 134
    },
    {
      id: "grammaire",
      family: "learning",
      name: "Château Grammaire",
      short: "Grammaire",
      emoji: "🔍",
      bx: 1050,
      by: 498,
      doorX: 1015,
      doorY: 465,
      node: "door_grammaire",
      accent: "#1F6E5C",
      labelX: 1028,
      labelY: 554
    }
  ];

  const DICTEE_META_FALLBACK = {
    "grande-muraille": { x: 964, y: 224, code: "O1", icon: "🧱", shortLabel: "🧱 O1 Chine", offsetX: -40, offsetY: -22 },
    "princesse-grenouille": { x: 895, y: 158, code: "O2", icon: "🐸", shortLabel: "🐸 O2 Russie", offsetX: 0, offsetY: -30 },
    "taj-mahal": { x: 864, y: 316, code: "O3", icon: "🪷", shortLabel: "🪷 O3 Inde", offsetX: 38, offsetY: 28 },
    "wayang-kulit": { x: 972, y: 404, code: "O4", icon: "🏮", shortLabel: "🏮 O4 Indonésie", offsetX: -44, offsetY: 26 },
    "voisin-totoro": { x: 1088, y: 274, code: "O5", icon: "🌿", shortLabel: "🌿 O5 Japon", offsetX: 74, offsetY: 22 },
    "burj-khalifa": { x: 786, y: 306, code: "O6", icon: "🏙️", shortLabel: "🏙️ O6 Dubaï", offsetX: -18, offsetY: 34 },
    "masque-dogon": { x: 626, y: 372, code: "O7", icon: "🎭", shortLabel: "🎭 O7 Mali", offsetX: 8, offsetY: -30 },
    "palais-fes": { x: 586, y: 302, code: "O8", icon: "🕌", shortLabel: "🕌 O8 Fès", offsetX: -42, offsetY: -22 },
    "conte-griots": { x: 555, y: 384, code: "O9", icon: "🥁", shortLabel: "🥁 O9 Sénégal", offsetX: -48, offsetY: 14 },
    "sphinx-gizeh": { x: 702, y: 314, code: "O10", icon: "🦁", shortLabel: "🦁 O10 Égypte", offsetX: 4, offsetY: -30 }
  };

  // Connected adventure graph over continents, 7 sanctuaries, oceans & 10 world dictées
  const WORLD_NODES = {
    door_house: { x: 618, y: 244, edges: ["door_lessons", "med_west", "atl_north"] },
    door_lessons: { x: 718, y: 238, edges: ["door_house", "med_east", "door_homophones", "dictee_princesse-grenouille"] },
    med_west: { x: 586, y: 274, edges: ["door_house", "dictee_palais-fes", "atl_north"] },
    med_east: { x: 712, y: 278, edges: ["door_lessons", "dictee_sphinx-gizeh", "dictee_burj-khalifa"] },

    "dictee_palais-fes": { x: 586, y: 302, edges: ["med_west", "dictee_conte-griots", "dictee_masque-dogon", "dictee_sphinx-gizeh"] },
    "dictee_sphinx-gizeh": { x: 702, y: 314, edges: ["med_east", "dictee_palais-fes", "dictee_masque-dogon", "dictee_burj-khalifa", "af_east"] },
    "dictee_conte-griots": { x: 555, y: 384, edges: ["dictee_palais-fes", "dictee_masque-dogon", "atl_mid"] },
    "dictee_masque-dogon": { x: 626, y: 372, edges: ["dictee_palais-fes", "dictee_sphinx-gizeh", "dictee_conte-griots", "door_dictees"] },
    "dictee_burj-khalifa": { x: 786, y: 306, edges: ["med_east", "dictee_sphinx-gizeh", "dictee_taj-mahal", "ind_north"] },

    "dictee_princesse-grenouille": { x: 895, y: 158, edges: ["door_lessons", "dictee_grande-muraille"] },
    "dictee_grande-muraille": { x: 964, y: 224, edges: ["dictee_princesse-grenouille", "dictee_taj-mahal", "door_homophones"] },
    "dictee_taj-mahal": { x: 864, y: 316, edges: ["dictee_burj-khalifa", "dictee_grande-muraille", "ind_north"] },
    "dictee_wayang-kulit": { x: 972, y: 404, edges: ["ind_north", "sea_china", "door_grammaire"] },
    "dictee_voisin-totoro": { x: 1088, y: 274, edges: ["door_homophones", "pac_east"] },

    af_east: { x: 715, y: 392, edges: ["dictee_sphinx-gizeh", "door_dictees", "ind_north"] },
    door_dictees: { x: 662, y: 432, edges: ["dictee_masque-dogon", "af_east", "atl_south", "ind_south"] },

    atl_north: { x: 472, y: 256, edges: ["door_house", "med_west", "door_conjugaison"] },
    atl_mid: { x: 472, y: 398, edges: ["dictee_conte-griots", "door_avatar", "carib_hub"] },
    atl_south: { x: 518, y: 454, edges: ["door_dictees", "door_avatar"] },
    carib_hub: { x: 342, y: 342, edges: ["door_conjugaison", "atl_mid", "door_avatar"] },
    door_conjugaison: { x: 265, y: 275, edges: ["atl_north", "carib_hub", "pac_west"] },
    door_avatar: { x: 395, y: 425, edges: ["carib_hub", "atl_mid", "atl_south"] },

    door_homophones: { x: 1015, y: 285, edges: ["door_lessons", "dictee_grande-muraille", "dictee_voisin-totoro", "ind_north", "pac_east", "sea_china"] },
    ind_north: { x: 846, y: 368, edges: ["dictee_burj-khalifa", "dictee_taj-mahal", "dictee_wayang-kulit", "af_east", "door_homophones", "ind_south", "sea_china"] },
    ind_south: { x: 856, y: 468, edges: ["door_dictees", "ind_north", "door_grammaire"] },
    sea_china: { x: 992, y: 382, edges: ["door_homophones", "dictee_wayang-kulit", "ind_north", "door_grammaire"] },
    door_grammaire: { x: 1015, y: 465, edges: ["ind_south", "sea_china", "dictee_wayang-kulit", "pac_east"] },
    pac_west: { x: 132, y: 325, edges: ["door_conjugaison", "pac_east"] },
    pac_east: { x: 1138, y: 392, edges: ["door_homophones", "dictee_voisin-totoro", "door_grammaire", "pac_west"] }
  };

  // Approximate continental footprints used solely to toggle maritime sailboat visual on ocean crossings
  const LAND_ZONES = [
    { cx: 220, cy: 195, rx: 120, ry: 95 },
    { cx: 265, cy: 290, rx: 64, ry: 66 },
    { cx: 418, cy: 112, rx: 46, ry: 34 },
    { cx: 388, cy: 458, rx: 78, ry: 82 },
    { cx: 370, cy: 565, rx: 34, ry: 56 },
    { cx: 660, cy: 184, rx: 104, ry: 82 },
    { cx: 564, cy: 196, rx: 20, ry: 22 },
    { cx: 636, cy: 348, rx: 108, ry: 68 },
    { cx: 676, cy: 462, rx: 56, ry: 72 },
    { cx: 752, cy: 492, rx: 16, ry: 26 },
    { cx: 938, cy: 194, rx: 176, ry: 96 },
    { cx: 776, cy: 308, rx: 42, ry: 40 },
    { cx: 860, cy: 326, rx: 32, ry: 54 },
    { cx: 950, cy: 336, rx: 48, ry: 46 },
    { cx: 1060, cy: 248, rx: 36, ry: 38 },
    { cx: 1055, cy: 505, rx: 74, ry: 56 },
    { cx: 1088, cy: 428, rx: 34, ry: 14 },
    { cx: 1156, cy: 550, rx: 22, ry: 34 }
  ];

  // 5 daily stars placed across the 5 world oceans
  const DAILY_STARS = [
    { id: "star-arctique", x: 620, y: 56, oceanName: "Océan Arctique" },
    { id: "star-atlantique", x: 486, y: 488, oceanName: "Océan Atlantique" },
    { id: "star-pacifique", x: 1178, y: 412, oceanName: "Océan Pacifique" },
    { id: "star-indien", x: 854, y: 496, oceanName: "Océan Indien" },
    { id: "star-austral", x: 558, y: 616, oceanName: "Océan Austral" }
  ];

  const CONTINENTS_DATA = [
    {
      id: "amerique-nord",
      name: "Amérique du Nord",
      fact: "L'Amérique du Nord réunit les montagnes Rocheuses, les Grands Lacs et de vastes forêts boréales !",
      fill: "url(#w25-land-green)",
      labelX: 240,
      labelY: 122,
      paths: [
        "M 105 142 C 122 118, 165 104, 215 104 C 258 104, 290 88, 336 96 C 362 102, 376 122, 366 146 C 354 168, 336 174, 344 192 C 356 206, 368 220, 348 242 C 330 262, 318 280, 316 298 C 314 310, 304 306, 300 292 C 292 276, 274 282, 268 302 C 266 318, 286 334, 312 350 C 324 358, 336 368, 332 376 C 324 382, 304 372, 282 354 C 256 334, 224 316, 206 284 C 194 260, 178 244, 174 216 C 170 190, 148 182, 124 186 C 102 188, 92 166, 105 142 Z",
        "M 384 86 C 406 74, 444 76, 458 96 C 464 116, 442 138, 412 142 C 388 144, 372 114, 384 86 Z",
        "M 326 318 Q 348 312 366 322 Q 346 330 326 318 Z"
      ],
      relief: `
        <path d="M162 190 L173 170 L184 190 M178 194 L189 175 L200 194" stroke="#6E825E" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.52"/>
        <path d="M236 168 Q260 158 286 168" stroke="#538D9B" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>
      `
    },
    {
      id: "amerique-sud",
      name: "Amérique du Sud",
      fact: "L'Amérique du Sud abrite la forêt d'Amazonie, le plus grand fleuve du monde et la cordillère des Andes !",
      fill: "url(#w25-land-green)",
      labelX: 374,
      labelY: 576,
      paths: [
        "M 332 378 C 356 368, 398 374, 434 398 C 466 420, 478 446, 466 476 C 452 508, 424 532, 404 568 C 388 596, 386 620, 370 624 C 356 626, 348 602, 348 566 C 348 526, 336 490, 322 456 C 310 424, 314 392, 332 378 Z"
      ],
      relief: `
        <path d="M352 406 C382 404 410 412 436 420" stroke="#4D8998" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.5"/>
        <path d="M332 452 L341 436 L350 452 M340 486 L348 470 L356 486" stroke="#6E825E" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>
      `
    },
    {
      id: "europe",
      name: "Europe",
      fact: "L'Europe s'étend de l'Atlantique jusqu'aux monts Oural, entre fjords du Nord et mer Méditerranée !",
      fill: "url(#w25-land-green)",
      labelX: 642,
      labelY: 96,
      paths: [
        "M 556 246 C 556 230, 578 220, 594 206 C 608 192, 622 178, 632 146 C 640 116, 668 94, 704 98 C 734 102, 756 122, 762 162 C 768 198, 760 236, 742 256 C 724 270, 704 270, 692 256 C 680 242, 668 242, 672 262 C 674 272, 664 276, 656 264 C 648 248, 634 246, 616 254 C 596 262, 580 274, 562 272 C 552 270, 550 258, 556 246 Z",
        "M 558 182 C 566 170, 578 176, 578 198 C 578 214, 564 218, 556 208 C 550 198, 552 190, 558 182 Z",
        "M 540 192 C 546 188, 551 196, 548 206 C 544 212, 536 208, 540 192 Z"
      ],
      relief: `
        <path d="M645 218 L654 202 L663 218 M660 220 L669 205 L678 220" stroke="#6D805D" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.52"/>
      `
    },
    {
      id: "afrique",
      name: "Afrique",
      fact: "L'Afrique abrite le grand Sahara, le fleuve Nil, et de riches cultures comme au Sénégal, au Mali, au Maroc et en Égypte !",
      fill: "url(#w25-land-savanna)",
      labelX: 706,
      labelY: 386,
      paths: [
        "M 552 302 C 562 284, 594 280, 626 286 C 660 292, 692 296, 722 298 C 734 304, 738 326, 754 352 C 768 374, 768 394, 748 416 C 736 436, 726 474, 710 508 C 698 528, 680 540, 660 536 C 642 532, 634 504, 628 472 C 622 444, 616 426, 598 418 C 580 412, 558 416, 540 404 C 522 392, 522 362, 536 336 C 544 318, 546 308, 552 302 Z",
        "M 744 466 C 756 456, 768 468, 764 494 C 760 516, 744 522, 738 504 C 734 488, 738 474, 744 466 Z"
      ],
      relief: `
        <path d="M694 316 Q698 346 692 372" stroke="#4D8998" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.55"/>
        <path d="M582 332 Q598 324 614 332 M646 324 Q662 316 678 324" stroke="#B79856" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.5"/>
      `
    },
    {
      id: "asie",
      name: "Asie",
      fact: "L'Asie est le plus grand continent du monde, des déserts d'Arabie et de l'Himalaya jusqu'aux îles du Japon !",
      fill: "url(#w25-land-green)",
      labelX: 936,
      labelY: 274,
      paths: [
        "M 756 128 C 815 96, 920 88, 1020 96 C 1105 104, 1172 118, 1168 142 C 1162 162, 1122 168, 1094 188 C 1068 206, 1032 232, 1018 272 C 1004 308, 976 324, 962 356 C 950 380, 934 380, 924 354 C 912 326, 892 330, 874 366 C 862 392, 846 388, 836 352 C 826 320, 812 304, 804 322 C 792 346, 762 352, 748 326 C 740 304, 756 284, 748 266 C 740 248, 748 234, 760 222 C 766 202, 752 158, 756 128 Z",
        "M 1036 226 C 1054 208, 1084 212, 1092 234 C 1098 258, 1076 286, 1046 286 C 1028 286, 1024 252, 1036 226 Z",
        "M 874 384 C 882 380, 886 392, 878 398 C 870 398, 868 388, 874 384 Z",
        "M 944 394 C 958 390, 976 402, 982 414 C 966 418, 950 406, 944 394 Z",
        "M 996 384 C 1014 378, 1028 390, 1024 406 C 1010 412, 992 400, 996 384 Z",
        "M 1028 336 C 1036 328, 1044 342, 1038 356 C 1030 358, 1024 344, 1028 336 Z"
      ],
      relief: `
        <path d="M934 252 L946 232 L958 252 M954 256 L966 234 L978 256 M974 254 L985 236 L996 254" stroke="#6A7E5A" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.52"/>
      `
    },
    {
      id: "oceanie",
      name: "Océanie",
      fact: "L'Océanie rassemble l'Australie, la Nouvelle-Zélande et des milliers d'îles coralliennes du Pacifique !",
      fill: "url(#w25-land-ochre)",
      labelX: 1158,
      labelY: 496,
      paths: [
        "M 984 484 C 986 456, 1018 446, 1044 454 C 1062 460, 1074 446, 1094 452 C 1118 460, 1134 488, 1126 520 C 1118 552, 1090 568, 1062 560 C 1038 552, 1018 556, 996 544 C 978 532, 978 504, 984 484 Z",
        "M 1054 424 C 1078 416, 1112 424, 1122 436 C 1106 442, 1076 438, 1054 424 Z",
        "M 1112 564 C 1122 562, 1128 572, 1118 578 C 1108 578, 1106 568, 1112 564 Z",
        "M 1164 524 C 1176 518, 1184 532, 1174 548 C 1164 554, 1158 536, 1164 524 Z",
        "M 1148 558 C 1160 552, 1166 566, 1152 582 C 1140 584, 1140 568, 1148 558 Z"
      ],
      relief: `
        <ellipse cx="1044" cy="512" rx="18" ry="10" fill="#D59A5B" opacity="0.35"/>
      `
    },
    {
      id: "antarctique",
      name: "Antarctique",
      fact: "L'Antarctique est le continent glacé du pôle Sud, royaume des manchots et des expéditions scientifiques !",
      fill: "url(#w25-land-ice)",
      labelX: 640,
      labelY: 668,
      paths: [
        "M 182 706 C 194 674, 228 656, 276 652 C 362 646, 464 656, 578 650 C 694 644, 808 658, 932 650 C 1054 644, 1170 650, 1236 664 C 1254 668, 1260 688, 1260 706 Z"
      ],
      relief: `
        <path d="M330 676 Q420 668 510 676 M760 676 Q860 668 960 676" stroke="#99C2D2" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.55"/>
      `
    }
  ];

  const OCEANS_DATA = [
    {
      id: "ocean-arctique",
      name: "Océan Arctique",
      fact: "L'Océan Arctique entoure le pôle Nord, sous les aurores boréales et la banquise !",
      hits: ['<rect x="0" y="0" width="1280" height="130" fill="transparent"/>'],
      labels: [{ x: 486, y: 48, text: "Océan Arctique" }]
    },
    {
      id: "ocean-atlantique",
      name: "Océan Atlantique",
      fact: "L'Océan Atlantique sépare les Amériques de l'Europe et de l'Afrique par de grands courants marins !",
      hits: ['<rect x="320" y="130" width="330" height="448" fill="transparent"/>'],
      labels: [
        { x: 438, y: 214, text: "Océan" },
        { x: 438, y: 230, text: "Atlantique" }
      ]
    },
    {
      id: "ocean-pacifique",
      name: "Océan Pacifique",
      fact: "L'Océan Pacifique est le plus immense et le plus profond océan de toute la Terre !",
      hits: [
        '<rect x="0" y="130" width="320" height="448" fill="transparent"/>',
        '<rect x="995" y="130" width="285" height="448" fill="transparent"/>',
        '<rect x="650" y="130" width="345" height="160" fill="transparent"/>'
      ],
      labels: [
        { x: 136, y: 408, text: "Océan Pacifique" },
        { x: 1184, y: 348, text: "Océan Pacifique" }
      ]
    },
    {
      id: "ocean-indien",
      name: "Océan Indien",
      fact: "L'Océan Indien baigne l'Afrique orientale, l'Arabie, l'Inde et les côtes de l'Australie !",
      hits: ['<rect x="650" y="290" width="345" height="288" fill="transparent"/>'],
      labels: [{ x: 800, y: 444, text: "Océan Indien" }]
    },
    {
      id: "ocean-austral",
      name: "Océan Austral",
      fact: "L'Océan Austral encercle tout le continent blanc de l'Antarctique de vents et de vagues puissantes !",
      hits: ['<rect x="0" y="578" width="1280" height="142" fill="transparent"/>'],
      labels: [{ x: 814, y: 614, text: "Océan Austral" }]
    }
  ];

  let _stageEl = null;
  let _svgEl = null;
  let _camGroup = null;
  let _wrapCloneEls = [];
  let _wrapClonesVisible = null;
  let _heroGroup = null;
  let _petGroup = null;
  let _targetRing = null;
  let _floatFxGroup = null;
  let _doorBubble = null;
  let _geoToastEl = null;
  let _geoToastTimer = 0;

  let _sceneMode = "world";
  let _paused = false;
  let _rafId = 0;
  let _lastTime = 0;
  let _clock = 0;

  const _hero = { x: 666, y: 256, facing: 1 };
  const _pet = { x: 626, y: 264, facing: 1 };

  const _keys = {};
  let _joyX = 0;
  let _joyY = 0;

  // Responsive SVG Pan & Zoom camera (CSS px per SVG world unit)
  const _cam = { cx: VIEW_W / 2, cy: VIEW_H / 2, scale: 1, initialized: false, lastModeKey: "" };
  let _camTarget = null;
  let _camDirty = false;
  let _stageRect = null;
  let _resizeObserver = null;
  const _panVel = { vx: 0, vy: 0 };
  const _activePointers = new Map();
  let _dragState = null;
  let _pinchState = null;
  let _suppressNextClickUntil = 0;
  let _resizeRaf = 0;
  let _globalPointerBound = false;

  let _cachedDictees = null;
  let _lastInteractUiKey = "";
  let _lastFloatFxHtml = "";
  let _lastHeroTransform = "";
  let _lastPetTransform = "";
  let _lastHeroFacing = 0;
  let _lastPetFacing = 0;
  let _lastOnSea = null;

  let _walkQueue = [];
  let _pendingEnterId = null;
  let _pendingDicteeId = null;
  let _nearLandmark = null;
  let _nearDictee = null;
  let _stayOnDoorId = null;
  let _stayOnDoorSec = 0;
  let _doorCooldownUntil = 0;
  let _allowAutoDoor = false;
  let _floatingMsgs = [];

  function _wrapX(x) {
    return ((x % VIEW_W) + VIEW_W) % VIEW_W;
  }

  function _wrapDeltaX(a, b) {
    let dx = _wrapX(b) - _wrapX(a);
    if (dx > VIEW_W / 2) dx -= VIEW_W;
    else if (dx < -VIEW_W / 2) dx += VIEW_W;
    return dx;
  }

  function _wrapDist(x1, y1, x2, y2) {
    return Math.hypot(_wrapDeltaX(x1, x2), y2 - y1);
  }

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

  function _isPosAllowed(x, y) {
    return y >= 72 && y <= 644;
  }

  function _isOverLand(x, y) {
    const wx = _wrapX(x);
    for (let i = 0; i < LAND_ZONES.length; i++) {
      const z = LAND_ZONES[i];
      const dx = _wrapDeltaX(z.cx, wx) / z.rx;
      const dy = (y - z.cy) / z.ry;
      if (dx * dx + dy * dy <= 1) return true;
    }
    return false;
  }

  function _getDicteeNodes() {
    const rawLists = (typeof WORDS_DATA !== "undefined" && WORDS_DATA && Array.isArray(WORDS_DATA.lists))
      ? WORDS_DATA.lists
      : (typeof allLists === "function" ? allLists() : []);
    const st = (typeof state !== "undefined" && state) ? state : {};
    const masteredMap = st.mastered || {};
    const seenMap = st.seen || {};
    const listStepsMap = st.listSteps || {};
    const out = [];

    for (let i = 0; i < rawLists.length; i++) {
      const l = rawLists[i];
      if (!l || !l.id) continue;
      const fb = DICTEE_META_FALLBACK[l.id];
      const hasCoord = l.mapCoord && typeof l.mapCoord.x === "number" && typeof l.mapCoord.y === "number";
      if (!fb && !hasCoord) continue;

      const px = hasCoord ? l.mapCoord.x : fb.x;
      const py = hasCoord ? l.mapCoord.y : fb.y;
      const code = l.code || (fb ? fb.code : `O${i + 6}`);
      const icon = fb ? fb.icon : (l.emoji || "📖");
      const shortLabel = fb ? fb.shortLabel : `${icon} ${code} ${l.country || l.title}`;
      const offsetX = fb ? fb.offsetX : 0;
      const offsetY = fb ? fb.offsetY : -28;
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
      const nodeId = WORLD_NODES[`dictee_${l.id}`] ? `dictee_${l.id}` : null;
      out.push({
        id: l.id,
        title: l.title || shortLabel,
        code,
        icon,
        shortLabel,
        x: px,
        y: py,
        mx: px + offsetX,
        my: py + offsetY,
        total,
        mastered,
        seenCount,
        isComplete,
        isStarted,
        node: nodeId
      });
    }
    return out;
  }

  function _nearestGraphNode(x, y) {
    let bestId = "door_house";
    let bestD = Infinity;
    const keys = Object.keys(WORLD_NODES);
    for (let i = 0; i < keys.length; i++) {
      const id = keys[i];
      const n = WORLD_NODES[id];
      const d = _wrapDist(x, y, n.x, n.y);
      if (d < bestD) {
        bestD = d;
        bestId = id;
      }
    }
    return bestId;
  }

  function _bfsNodePath(startId, endId) {
    if (startId === endId) return [endId];
    const keys = Object.keys(WORLD_NODES);
    const dist = {};
    const prev = {};
    const visited = new Set();
    for (let i = 0; i < keys.length; i++) dist[keys[i]] = Infinity;
    dist[startId] = 0;

    while (visited.size < keys.length) {
      let u = null;
      let best = Infinity;
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (!visited.has(k) && dist[k] < best) {
          best = dist[k];
          u = k;
        }
      }
      if (!u || best === Infinity || u === endId) break;
      visited.add(u);
      const nu = WORLD_NODES[u];
      const edges = nu ? nu.edges : [];
      for (let j = 0; j < edges.length; j++) {
        const v = edges[j];
        if (visited.has(v) || !WORLD_NODES[v]) continue;
        const nv = WORLD_NODES[v];
        const alt = dist[u] + _wrapDist(nu.x, nu.y, nv.x, nv.y);
        if (alt < dist[v]) {
          dist[v] = alt;
          prev[v] = u;
        }
      }
    }

    if (dist[endId] === Infinity) return [endId];
    const path = [];
    let cur = endId;
    while (cur) {
      path.unshift(cur);
      if (cur === startId) break;
      cur = prev[cur];
    }
    return path.length ? path : [endId];
  }

  function _routeToPoint(rawTx, rawTy, autoEnterId = null, targetNodeHint = null, autoDicteeId = null) {
    const tx = _wrapX(rawTx);
    const ty = Math.max(72, Math.min(644, rawTy));
    _pendingEnterId = autoEnterId;
    _pendingDicteeId = autoDicteeId;

    const totalDist = _wrapDist(_hero.x, _hero.y, tx, ty);
    if (!targetNodeHint && totalDist <= 105) {
      _walkQueue = [{ x: tx, y: ty }];
    } else {
      const startNode = _nearestGraphNode(_hero.x, _hero.y);
      const endNode = targetNodeHint || _nearestGraphNode(tx, ty);
      if (startNode === endNode) {
        _walkQueue = [{ x: tx, y: ty }];
      } else {
        const nodeIds = _bfsNodePath(startNode, endNode);
        const pts = [];
        for (let i = 0; i < nodeIds.length; i++) {
          const nd = WORLD_NODES[nodeIds[i]];
          if (nd) pts.push({ x: nd.x, y: nd.y });
        }
        // Avoid walking backward to startNode if heroine is already closer to the next waypoint
        if (pts.length >= 2) {
          const p0 = pts[0];
          const p1 = pts[1];
          const toP0X = _wrapDeltaX(_hero.x, p0.x);
          const toP0Y = p0.y - _hero.y;
          const p0ToP1X = _wrapDeltaX(p0.x, p1.x);
          const p0ToP1Y = p1.y - p0.y;
          const dot = toP0X * p0ToP1X + toP0Y * p0ToP1Y;
          if (dot < 0 || _wrapDist(_hero.x, _hero.y, p0.x, p0.y) < 18) {
            pts.shift();
          }
        }
        const last = pts[pts.length - 1];
        if (!last || _wrapDist(last.x, last.y, tx, ty) > 6) {
          pts.push({ x: tx, y: ty });
        }
        _walkQueue = pts;
      }
    }

    if (_targetRing) {
      _targetRing.setAttribute("transform", `translate(${tx.toFixed(1)}, ${ty.toFixed(1)})`);
      _targetRing.setAttribute("visibility", "visible");
    }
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
        sub: done === 0 ? `0/${total} • À commencer` : `${done} / ${total} leçons`,
        pct: Math.min(100, Math.round((done / Math.max(1, total)) * 100))
      };
    }
    if (lmId === "dictees") {
      const lists = typeof allLists === "function" ? allLists() : [];
      const total = lists.reduce((acc, l) => acc + ((l.words && l.words.length) || 0), 0) || 445;
      const done = Object.values(st.mastered || {}).filter(Boolean).length;
      return {
        sub: done === 0 ? `0/${total} • À commencer` : `${done} / ${total} mots`,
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
            sub: `En cours (${perf}/3)`,
            pct: Math.max(5, Math.min(9, Math.round((perf / 3) * 9)))
          };
        }
      }
      return { sub: `${done} / 11 ceintures`, pct: Math.min(100, Math.round((done / 11) * 100)) };
    }
    if (lmId === "house") {
      const decos = Object.keys(st.ownedHouseItems || {}).length;
      const trs = Object.keys(st.unlockedTrophies || {}).length;
      const totalTr = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA && Array.isArray(HOUSE_DATA.trophies)) ? HOUSE_DATA.trophies.length : 28;
      return { sub: `${decos} décos • ${trs} 🏆`, pct: Math.min(100, Math.round((trs / Math.max(1, totalTr)) * 100)) };
    }
    if (lmId === "avatar") {
      const pid = st.avatar && st.avatar.pet;
      const petName = (pid && pid !== "pet-none" && typeof getPetCustom === "function")
        ? getPetCustom(pid).name
        : "Adopter Azuro 💙";
      const items = Object.keys(st.ownedItems || {}).length;
      return { sub: petName, pct: Math.min(100, items * 8) };
    }
    return { sub: "", pct: 0 };
  }

  function _renderBuildingArt(lm) {
    const x = lm.bx;
    const y = lm.by;
    if (lm.id === "lessons") {
      return `
        <ellipse cx="${x}" cy="${y + 34}" rx="46" ry="12" fill="rgba(19, 78, 65, 0.18)"/>
        <!-- Classical Botanical Grimoire Sanctuary -->
        <rect x="${x - 34}" y="${y + 28}" width="68" height="8" rx="3" fill="#E6DEC8" stroke="#6D4C3D" stroke-width="1.6"/>
        <rect x="${x - 30}" y="${y - 10}" width="60" height="38" rx="4" fill="#FAF6EC" stroke="#6D4C3D" stroke-width="1.8"/>
        <rect x="${x - 26}" y="${y - 6}" width="8" height="34" rx="2" fill="#E8DFC5"/>
        <rect x="${x + 18}" y="${y - 6}" width="8" height="34" rx="2" fill="#E8DFC5"/>
        <path d="M${x - 36} ${y - 10} L${x} ${y - 34} L${x + 36} ${y - 10} Z" fill="#1F6E5C" stroke="#134E41" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="${x}" cy="${y - 38}" r="7" fill="#C89B3C" stroke="#FAF6EC" stroke-width="1.6"/>
        <path d="M${x - 10} ${y + 28} L${x - 10} ${y + 6} A10 10 0 0 1 ${x + 10} ${y + 6} L${x + 10} ${y + 28} Z" fill="#6D4C3D" stroke="#3E2A20" stroke-width="1.6"/>
      `;
    }
    if (lm.id === "dictees") {
      return `
        <ellipse cx="${x + 6}" cy="${y + 36}" rx="54" ry="14" fill="rgba(19, 78, 65, 0.18)"/>
        <!-- Harbor Pier & Clipper -->
        <rect x="${x - 56}" y="${y + 32}" width="44" height="8" rx="3" fill="#8C5A32" stroke="#5A371C" stroke-width="1.6"/>
        <g class="w25-bob">
          <path d="M${x - 76} ${y + 46} L${x - 34} ${y + 46} L${x - 41} ${y + 58} L${x - 69} ${y + 58} Z" fill="#A66A38" stroke="#5A371C" stroke-width="1.6"/>
          <line x1="${x - 55}" y1="${y + 16}" x2="${x - 55}" y2="${y + 46}" stroke="#5A371C" stroke-width="2.4"/>
          <polygon points="${x - 53},${y + 18} ${x - 35},${y + 42} ${x - 53},${y + 42}" fill="#FAF6EC" stroke="#C89B3C" stroke-width="1.4"/>
        </g>
        <!-- Atlas Lighthouse -->
        <polygon points="${x - 15},${y + 36} ${x + 15},${y + 36} ${x + 9},${y - 28} ${x - 9},${y - 28}" fill="#FAF6EC" stroke="#2B423B" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="${x - 13},${y + 12} ${x + 13},${y + 12} ${x + 11},${y - 3} ${x - 11},${y - 3}" fill="#C86D44"/>
        <rect x="${x - 12}" y="${y - 35}" width="24" height="8" rx="2.5" fill="#1B7A8C" stroke="#2B423B" stroke-width="1.6"/>
        <rect x="${x - 8}" y="${y - 48}" width="16" height="13" rx="2.5" fill="#FDE68A" stroke="#2B423B" stroke-width="1.6"/>
        <polygon points="${x - 12},${y - 48} ${x + 12},${y - 48} ${x},${y - 63}" fill="#C86D44" stroke="#2B423B" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="${x + 8},${y - 43} ${x + 62},${y - 56} ${x + 62},${y - 30}" fill="#FDE68A" opacity="0.32"/>
        <rect x="${x - 7}" y="${y + 16}" width="14" height="20" rx="6" fill="#6D4C3D" stroke="#3E2A20" stroke-width="1.6"/>
      `;
    }
    if (lm.id === "homophones") {
      return `
        <ellipse cx="${x}" cy="${y + 34}" rx="50" ry="13" fill="rgba(19, 78, 65, 0.18)"/>
        <rect x="${x - 44}" y="${y + 4}" width="8" height="26" rx="3" fill="#6D4C3D"/>
        <circle cx="${x - 41}" cy="${y - 6}" r="17" fill="#F4A8BC" stroke="#C2416E" stroke-width="1.6"/>
        <circle cx="${x - 49}" cy="${y - 1}" r="11" fill="#FCE7F3"/>
        <rect x="${x - 28}" y="${y - 2}" width="56" height="36" rx="5" fill="#FAF6EC" stroke="#6D4C3D" stroke-width="1.8"/>
        <path d="M${x - 38} ${y + 2} Q${x} ${y - 20} ${x + 38} ${y + 2} Z" fill="#C9586E" stroke="#7A283A" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="${x - 19}" y="${y - 27}" width="38" height="21" rx="3" fill="#FFFDF7" stroke="#6D4C3D" stroke-width="1.6"/>
        <path d="M${x - 27} ${y - 24} Q${x} ${y - 46} ${x + 27} ${y - 24} Z" fill="#B83B5E" stroke="#7A283A" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="${x}" cy="${y - 44}" r="5" fill="#C89B3C" stroke="#FAF6EC" stroke-width="1.4"/>
        <path d="M${x - 11} ${y + 34} L${x - 11} ${y + 12} A11 11 0 0 1 ${x + 11} ${y + 12} L${x + 11} ${y + 34} Z" fill="#6D4C3D" stroke="#3E2A20" stroke-width="1.6"/>
      `;
    }
    if (lm.id === "conjugaison") {
      return `
        <ellipse cx="${x}" cy="${y + 34}" rx="44" ry="13" fill="rgba(19, 78, 65, 0.18)"/>
        <rect x="${x - 22}" y="${y - 28}" width="44" height="62" rx="8" fill="#EEF2FA" stroke="#2B3A67" stroke-width="1.8"/>
        <rect x="${x - 26}" y="${y - 32}" width="52" height="10" rx="3.5" fill="#4C63B6" stroke="#2B3A67" stroke-width="1.6"/>
        <polygon points="${x - 28},${y - 30} ${x + 28},${y - 30} ${x},${y - 66}" fill="#3B5BDB" stroke="#2B3A67" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="${x}" cy="${y - 70}" r="5.5" fill="#C89B3C" stroke="#FAF6EC" stroke-width="1.5"/>
        <circle cx="${x}" cy="${y - 10}" r="11" fill="#FAF6EC" stroke="#C89B3C" stroke-width="2"/>
        <line x1="${x}" y1="${y - 10}" x2="${x}" y2="${y - 17}" stroke="#2B3A67" stroke-width="2" stroke-linecap="round"/>
        <line x1="${x}" y1="${y - 10}" x2="${x + 6}" y2="${y - 7}" stroke="#C86D44" stroke-width="2" stroke-linecap="round"/>
        <path d="M${x - 11} ${y + 34} L${x - 11} ${y + 12} A11 11 0 0 1 ${x + 11} ${y + 12} L${x + 11} ${y + 34} Z" fill="#6D4C3D" stroke="#3E2A20" stroke-width="1.6"/>
      `;
    }
    if (lm.id === "grammaire") {
      return `
        <ellipse cx="${x}" cy="${y + 34}" rx="52" ry="13" fill="rgba(19, 78, 65, 0.18)"/>
        <rect x="${x - 38}" y="${y - 18}" width="19" height="52" rx="4" fill="#F1EADA" stroke="#6D4C3D" stroke-width="1.6"/>
        <polygon points="${x - 41},${y - 18} ${x - 16},${y - 18} ${x - 28.5},${y - 40}" fill="#2D7A58" stroke="#134E41" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="${x + 19}" y="${y - 18}" width="19" height="52" rx="4" fill="#F1EADA" stroke="#6D4C3D" stroke-width="1.6"/>
        <polygon points="${x + 16},${y - 18} ${x + 41},${y - 18} ${x + 28.5},${y - 40}" fill="#2D7A58" stroke="#134E41" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="${x - 22}" y="${y - 28}" width="44" height="62" rx="5" fill="#FAF6EC" stroke="#6D4C3D" stroke-width="1.8"/>
        <polygon points="${x - 26},${y - 28} ${x + 26},${y - 28} ${x},${y - 56}" fill="#1F6E5C" stroke="#134E41" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M${x} ${y - 64} L${x} ${y - 54} M${x} ${y - 64} L${x + 13} ${y - 59.5} L${x} ${y - 55}" fill="#C89B3C" stroke="#8C6B20" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M${x - 11} ${y + 34} L${x - 11} ${y + 12} A11 11 0 0 1 ${x + 11} ${y + 12} L${x + 11} ${y + 34} Z" fill="#6D4C3D" stroke="#3E2A20" stroke-width="1.6"/>
      `;
    }
    if (lm.id === "house") {
      return `
        <ellipse cx="${x}" cy="${y + 34}" rx="52" ry="14" fill="rgba(19, 78, 65, 0.18)"/>
        <rect x="${x + 17}" y="${y - 42}" width="11" height="22" rx="2.5" fill="#7D4E38" stroke="#3E2A20" stroke-width="1.6"/>
        <circle cx="${x + 24}" cy="${y - 50}" r="4.5" fill="#FAF6EC" opacity="0.82"/>
        <circle cx="${x + 28}" cy="${y - 59}" r="6" fill="#FAF6EC" opacity="0.62"/>
        <rect x="${x - 36}" y="${y - 8}" width="72" height="42" rx="6" fill="#FAF6EC" stroke="#6D4C3D" stroke-width="1.8"/>
        <polygon points="${x - 44},${y - 5} ${x + 44},${y - 5} ${x},${y - 42}" fill="#C86D44" stroke="#7A3B20" stroke-width="2" stroke-linejoin="round"/>
        <rect x="${x - 28}" y="${y + 3}" width="15" height="16" rx="4" fill="#FDE68A" stroke="#6D4C3D" stroke-width="1.6"/>
        <rect x="${x + 13}" y="${y + 3}" width="15" height="16" rx="4" fill="#FDE68A" stroke="#6D4C3D" stroke-width="1.6"/>
        <path d="M${x - 10} ${y + 34} L${x - 10} ${y + 10} A10 10 0 0 1 ${x + 10} ${y + 10} L${x + 10} ${y + 34} Z" fill="#6D4C3D" stroke="#3E2A20" stroke-width="1.6"/>
        <circle cx="${x + 5.5}" cy="${y + 23}" r="2.2" fill="#C89B3C"/>
      `;
    }
    if (lm.id === "avatar") {
      return `
        <ellipse cx="${x}" cy="${y + 32}" rx="46" ry="12" fill="rgba(19, 78, 65, 0.18)"/>
        <rect x="${x - 34}" y="${y - 8}" width="68" height="40" rx="6" fill="#FAF6EC" stroke="#7A354D" stroke-width="1.8"/>
        <path d="M${x - 40} ${y - 5} L${x - 32} ${y - 29} L${x + 32} ${y - 29} L${x + 40} ${y - 5} Z" fill="#B84A6A" stroke="#6E243B" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="${x - 19},${y - 29} ${x - 6},${y - 29} ${x - 10},${y - 5} ${x - 23},${y - 5}" fill="#FAF6EC"/>
        <polygon points="${x + 6},${y - 29} ${x + 19},${y - 29} ${x + 23},${y - 5} ${x + 10},${y - 5}" fill="#FAF6EC"/>
        <rect x="${x - 27}" y="${y + 3}" width="19" height="18" rx="4" fill="#D4ECF2" stroke="#1B7A8C" stroke-width="1.5"/>
        <rect x="${x + 8}" y="${y + 3}" width="19" height="29" rx="4" fill="#7A354D" stroke="#4A172A" stroke-width="1.5"/>
        <circle cx="${x}" cy="${y - 18}" r="9" fill="#FAF6EC" stroke="#C89B3C" stroke-width="1.8"/>
        <text x="${x}" y="${y - 14.5}" text-anchor="middle" font-size="10">🐾</text>
      `;
    }
    return "";
  }

  function _renderCompassRose(cx, cy) {
    return `
      <g transform="translate(${cx}, ${cy})" pointer-events="none" opacity="0.95">
        <circle cx="0" cy="0" r="36" fill="rgba(22, 92, 107, 0.45)" stroke="#D9B45A" stroke-width="1.6"/>
        <circle cx="0" cy="0" r="30" fill="none" stroke="#F5E7C4" stroke-width="0.9" stroke-dasharray="2 3" opacity="0.75"/>
        <!-- Diagonal secondary points -->
        <polygon points="-20,-20 -5,-2 -2,-5" fill="#C89B3C"/>
        <polygon points="-20,-20 -2,-5 0,0" fill="#F5E7C4"/>
        <polygon points="20,-20 5,-2 2,-5" fill="#F5E7C4"/>
        <polygon points="20,-20 2,-5 0,0" fill="#C89B3C"/>
        <polygon points="20,20 5,2 2,5" fill="#C89B3C"/>
        <polygon points="20,20 2,5 0,0" fill="#F5E7C4"/>
        <polygon points="-20,20 -5,2 -2,5" fill="#F5E7C4"/>
        <polygon points="-20,20 -2,5 0,0" fill="#C89B3C"/>
        <!-- Cardinal primary points -->
        <polygon points="0,-32 6,-6 0,0" fill="#FAF6EC" stroke="#8C6B20" stroke-width="0.8"/>
        <polygon points="0,-32 -6,-6 0,0" fill="#C89B3C" stroke="#8C6B20" stroke-width="0.8"/>
        <polygon points="0,32 6,6 0,0" fill="#C89B3C" stroke="#8C6B20" stroke-width="0.8"/>
        <polygon points="0,32 -6,6 0,0" fill="#FAF6EC" stroke="#8C6B20" stroke-width="0.8"/>
        <polygon points="32,0 6,6 0,0" fill="#FAF6EC" stroke="#8C6B20" stroke-width="0.8"/>
        <polygon points="32,0 6,-6 0,0" fill="#C89B3C" stroke="#8C6B20" stroke-width="0.8"/>
        <polygon points="-32,0 -6,6 0,0" fill="#C89B3C" stroke="#8C6B20" stroke-width="0.8"/>
        <polygon points="-32,0 -6,-6 0,0" fill="#FAF6EC" stroke="#8C6B20" stroke-width="0.8"/>
        <circle cx="0" cy="0" r="4.5" fill="#1F6E5C" stroke="#FAF6EC" stroke-width="1.4"/>
        <text x="0" y="-39" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="bold" fill="#FAF6EC" stroke="#134E41" stroke-width="2" paint-order="stroke">N</text>
        <text x="0" y="48" text-anchor="middle" font-family="Georgia, serif" font-size="10" font-weight="bold" fill="#F5E7C4">S</text>
        <text x="-43" y="3.5" text-anchor="middle" font-family="Georgia, serif" font-size="10" font-weight="bold" fill="#F5E7C4">O</text>
        <text x="43" y="3.5" text-anchor="middle" font-family="Georgia, serif" font-size="10" font-weight="bold" fill="#F5E7C4">E</text>
      </g>
    `;
  }

  function _renderGoldenRoutes() {
    const drawn = new Set();
    let haloLines = "";
    let goldLines = "";
    let nodeDots = "";
    const keys = Object.keys(WORLD_NODES);
    for (let i = 0; i < keys.length; i++) {
      const a = keys[i];
      const na = WORLD_NODES[a];
      if (!a.startsWith("door_") && !a.startsWith("dictee_")) {
        nodeDots += `<circle cx="${na.x}" cy="${na.y}" r="3.4" fill="#FAF6EC" stroke="#B7882B" stroke-width="1.6" opacity="0.88"/>`;
      }
      for (let j = 0; j < na.edges.length; j++) {
        const b = na.edges[j];
        const pairKey = a < b ? `${a}::${b}` : `${b}::${a}`;
        if (drawn.has(pairKey)) continue;
        drawn.add(pairKey);
        const nb = WORLD_NODES[b];
        if (!nb) continue;
        if (Math.abs(nb.x - na.x) > VIEW_W / 2) {
          const east = na.x > nb.x ? na : nb;
          const west = na.x > nb.x ? nb : na;
          const span = (west.x + VIEW_W) - east.x;
          const t = span > 0 ? (VIEW_W - east.x) / span : 0.5;
          const ySeamNum = east.y + t * (west.y - east.y);
          const ySeam = ySeamNum.toFixed(1);
          const len1 = Math.hypot(VIEW_W - east.x, ySeamNum - east.y);
          const dashOff = (len1 % 12).toFixed(1);
          haloLines += `<line x1="${east.x}" y1="${east.y}" x2="${VIEW_W}" y2="${ySeam}"/><line x1="0" y1="${ySeam}" x2="${west.x}" y2="${west.y}"/>`;
          goldLines += `<line x1="${east.x}" y1="${east.y}" x2="${VIEW_W}" y2="${ySeam}"/><line x1="0" y1="${ySeam}" x2="${west.x}" y2="${west.y}" stroke-dashoffset="${dashOff}"/>`;
        } else {
          haloLines += `<line x1="${na.x}" y1="${na.y}" x2="${nb.x}" y2="${nb.y}"/>`;
          goldLines += `<line x1="${na.x}" y1="${na.y}" x2="${nb.x}" y2="${nb.y}"/>`;
        }
      }
    }
    return `
      <g pointer-events="none">
        <g stroke="rgba(250, 246, 236, 0.34)" stroke-width="4.6" stroke-linecap="round">${haloLines}</g>
        <g stroke="#E3B958" stroke-width="2.1" stroke-dasharray="6 6" stroke-linecap="round" opacity="0.86">${goldLines}</g>
        ${nodeDots}
      </g>
    `;
  }

  function _wrapToastLines(text, maxChars = 62) {
    const words = String(text || "").trim().split(/\s+/);
    const lines = [];
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (!cur) {
        cur = w;
      } else if ((cur.length + 1 + w.length) <= maxChars) {
        cur += ` ${w}`;
      } else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 2);
  }

  function _showGeoToast(title, fact) {
    if (_geoToastTimer) {
      clearTimeout(_geoToastTimer);
      _geoToastTimer = 0;
    }
    const hudToast = document.getElementById("hud-geo-toast");
    if (hudToast) {
      if (_geoToastEl) _geoToastEl.setAttribute("visibility", "hidden");
      hudToast.innerHTML = `<div class="hud-geo-title">🧭 ${_esc(title)}</div><div class="hud-geo-body">${_esc(fact)}</div>`;
      hudToast.classList.remove("hidden");
      _geoToastTimer = setTimeout(() => {
        const el = document.getElementById("hud-geo-toast");
        if (el) el.classList.add("hidden");
        _geoToastTimer = 0;
      }, 4200);
      return;
    }
    if (!_geoToastEl) return;
    const lines = _wrapToastLines(fact, 62);
    const line1 = _esc(lines[0] || "");
    const line2 = lines[1] ? _esc(lines[1]) : "";
    const boxH = line2 ? 56 : 44;

    _geoToastEl.innerHTML = `
      <g class="w25-geo-toast-inner">
        <rect x="-268" y="-20" width="536" height="${boxH}" rx="14" fill="#FAF6EC" stroke="#C89B3C" stroke-width="2.4"/>
        <rect x="-263" y="-15" width="526" height="${boxH - 10}" rx="10" fill="none" stroke="#1F6E5C" stroke-width="1" stroke-dasharray="4 3" opacity="0.45"/>
        <text x="0" y="-1" text-anchor="middle" font-family="Georgia, serif" font-size="13.2" font-weight="bold" fill="#134E41">🧭 ${_esc(title)}</text>
        <text x="0" y="15" text-anchor="middle" font-size="11.2" font-weight="700" fill="#2B423B">${line1}</text>
        ${line2 ? `<text x="0" y="29" text-anchor="middle" font-size="11.2" font-weight="700" fill="#2B423B">${line2}</text>` : ""}
      </g>
    `;
    _geoToastEl.classList.remove("is-visible");
    _geoToastEl.setAttribute("visibility", "visible");
    void _geoToastEl.getBoundingClientRect();
    _geoToastEl.classList.add("is-visible");

    _geoToastTimer = setTimeout(() => {
      if (_geoToastEl) {
        _geoToastEl.classList.remove("is-visible");
        _geoToastEl.setAttribute("visibility", "hidden");
      }
      _geoToastTimer = 0;
    }, 4000);
  }

  function _buildWorldSvgMarkup() {
    const starsSt = _ensureWorldStarsState();
    const collectedSet = new Set(starsSt.collected || []);
    const recId = getRecommendedLandmarkId();
    const dictees = _getDicteeNodes();
    _cachedDictees = dictees;

    // Subtle longitude & latitude grid (seamless modulo VIEW_W)
    let graticuleHtml = `<g stroke="#EED085" stroke-width="0.9" stroke-dasharray="4 6" opacity="0.26" pointer-events="none">`;
    [0, 160, 320, 480, 640, 800, 960, 1120].forEach((gx) => {
      graticuleHtml += `<line x1="${gx}" y1="0" x2="${gx}" y2="${VIEW_H}"/>`;
    });
    [140, 260, 510, 610].forEach((gy) => {
      graticuleHtml += `<line x1="0" y1="${gy}" x2="${VIEW_W}" y2="${gy}"/>`;
    });
    graticuleHtml += `</g>`;
    graticuleHtml += `
      <g pointer-events="none">
        <line x1="0" y1="385" x2="${VIEW_W}" y2="385" stroke="#F5D98E" stroke-width="1.35" stroke-dasharray="10 6" opacity="0.46"/>
        <text x="1238" y="380" text-anchor="end" font-family="Georgia, serif" font-style="italic" font-size="9.5" fill="#F8E9BD" opacity="0.82">Équateur 0°</text>
      </g>
    `;

    // 5 Clickable Oceans
    let oceansHtml = "";
    OCEANS_DATA.forEach((oc) => {
      const labelsSvg = oc.labels.map((lb) => `
        <text x="${lb.x}" y="${lb.y}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="13.5" font-weight="bold" fill="#F2E7CA" stroke="#135261" stroke-width="3" paint-order="stroke" opacity="0.88">${_esc(lb.text)}</text>
      `).join("");
      oceansHtml += `
        <g class="w25-geo-ocean" data-geo-kind="ocean" data-geo-name="${_esc(oc.name)}" data-geo-fact="${_esc(oc.fact)}" style="cursor:pointer;">
          ${oc.hits.join("")}
          ${labelsSvg}
        </g>
      `;
    });

    // 7 Illustrated Continents with 2.5D coastal glow & relief
    let continentsHtml = "";
    CONTINENTS_DATA.forEach((ct) => {
      const haloPaths = ct.paths.map((d) => `<path d="${d}" fill="none" stroke="#7ED4DF" stroke-width="11" stroke-linejoin="round" opacity="0.34"/>`).join("");
      const cliffPaths = ct.paths.map((d) => `<path d="${d}" fill="#355D4B" transform="translate(0, 5)" stroke="#355D4B" stroke-width="2" stroke-linejoin="round" opacity="0.62"/>`).join("");
      const bodyPaths = ct.paths.map((d) => `<path d="${d}" fill="${ct.fill}" stroke="#EDE0B6" stroke-width="3" stroke-linejoin="round"/>`).join("");
      continentsHtml += `
        <g class="w25-geo-continent" data-geo-kind="continent" data-geo-name="${_esc(ct.name)}" data-geo-fact="${_esc(ct.fact)}" style="cursor:pointer;">
          ${haloPaths}
          ${cliffPaths}
          ${bodyPaths}
          ${ct.relief}
          <text x="${ct.labelX}" y="${ct.labelY}" text-anchor="middle" font-family="Georgia, serif" font-size="11.5" font-weight="bold" letter-spacing="1.1" fill="#1C2B27" stroke="#FAF6EC" stroke-width="3.2" paint-order="stroke">${_esc(ct.name.toUpperCase())}</text>
        </g>
      `;
    });

    // Geolocated World Dictées medallions (3 visual states on turquoise family #1B7A8C)
    const dicteeFam = FAMILY_STYLE.dictees;
    let dicteesHtml = "";
    dictees.forEach((d) => {
      let ringCol = dicteeFam.stroke;
      let dotCol = dicteeFam.stroke;
      let badgeFill = "#FAF6EC";
      let badgeStroke = dicteeFam.stroke;
      let labelTxt = d.shortLabel;
      let textX = 0;
      let statusDotHtml = "";

      if (d.isComplete) {
        ringCol = "#1F6E5C";
        dotCol = "#1F6E5C";
        badgeFill = "#E1F3EA";
        badgeStroke = "#1F6E5C";
        labelTxt = `✓ ${d.shortLabel}`;
      } else if (d.isStarted) {
        ringCol = dicteeFam.stroke;
        dotCol = "#C89B3C";
        badgeFill = dicteeFam.fill;
        badgeStroke = dicteeFam.stroke;
        labelTxt = `${d.shortLabel} • ${d.mastered}/${d.total}`;
        textX = 5;
      }

      const pillW = Math.max(104, Math.round(labelTxt.length * 6.5) + (d.isStarted && !d.isComplete ? 24 : 18));
      if (d.isStarted && !d.isComplete) {
        statusDotHtml = `<circle cx="${-pillW / 2 + 10}" cy="0" r="3.8" fill="#C89B3C"/>`;
      }

      const pillH = 25;
      dicteesHtml += `
        <g class="w25-dictee-pin" data-dictee-id="${_esc(d.id)}" style="cursor:pointer;">
          <line x1="${d.x}" y1="${d.y}" x2="${d.mx}" y2="${d.my}" stroke="${ringCol}" stroke-width="1.8" opacity="0.9"/>
          <circle cx="${d.x}" cy="${d.y}" r="11" fill="${dotCol}" opacity="0.24" class="w25-pulse"/>
          <circle cx="${d.x}" cy="${d.y}" r="5.5" fill="${dotCol}" stroke="#FAF6EC" stroke-width="1.8"/>
          <circle cx="${d.x}" cy="${d.y}" r="24" fill="transparent"/>
          <g transform="translate(${d.mx}, ${d.my})">
            <rect x="${-pillW / 2 - 8}" y="${-pillH / 2 - 8}" width="${pillW + 16}" height="${pillH + 16}" rx="18" fill="transparent"/>
            <rect x="${-pillW / 2}" y="${-pillH / 2}" width="${pillW}" height="${pillH}" rx="12.5" fill="${badgeFill}" stroke="${badgeStroke}" stroke-width="2"/>
            ${statusDotHtml}
            <text x="${textX}" y="3.8" text-anchor="middle" font-size="10" font-weight="800" fill="#1C2B27">${_esc(labelTxt)}</text>
          </g>
        </g>
      `;
    });

    // 7 Sanctuaries / Landmarks (3 consistent color families + golden halo when recommended)
    let landmarksHtml = "";
    LANDMARKS.forEach((lm) => {
      const fam = FAMILY_STYLE[lm.family] || FAMILY_STYLE.learning;
      const info = _getLandmarkProgressInfo(lm.id);
      const isRec = lm.id === recId;
      const pillW = 142;
      const pillH = 42;
      const barW = 116;
      const fillW = Math.max(0, Math.round((barW * info.pct) / 100));

      landmarksHtml += `
        <g class="w25-landmark ${isRec ? "is-recommended" : ""}" data-landmark-id="${lm.id}" style="cursor:pointer;">
          ${isRec ? `<circle cx="${lm.doorX}" cy="${lm.doorY}" r="22" fill="#FDE047" opacity="0.4" class="w25-pulse"/>` : ""}
          <ellipse cx="${lm.doorX}" cy="${lm.doorY}" rx="15" ry="8.5" fill="${fam.accent}" opacity="0.28" stroke="${fam.stroke}" stroke-width="1.9"/>
          <circle cx="${lm.doorX}" cy="${lm.doorY}" r="4.2" fill="#E8BE5A"/>
          <circle cx="${lm.doorX}" cy="${lm.doorY}" r="24" fill="transparent"/>
          ${_renderBuildingArt(lm)}
          <g transform="translate(${lm.labelX}, ${lm.labelY})">
            ${isRec ? `<rect x="${-pillW / 2 - 4}" y="-8" width="${pillW + 8}" height="${pillH + 8}" rx="14" fill="none" stroke="#C89B3C" stroke-width="2.6" opacity="0.88"/>` : ""}
            <rect x="${-pillW / 2}" y="-4" width="${pillW}" height="${pillH}" rx="11" fill="${fam.fill}" fill-opacity="0.96" stroke="${isRec ? "#C89B3C" : fam.stroke}" stroke-width="${isRec ? "2.4" : "1.9"}"/>
            <rect x="${-pillW / 2 + 8}" y="-2" width="${pillW - 16}" height="3.5" rx="1.8" fill="${fam.accent}"/>
            <text x="0" y="13" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1C2B27">${lm.emoji} ${_esc(lm.short)}</text>
            <text x="0" y="25.5" text-anchor="middle" font-size="9.6" font-weight="800" fill="#364D47">${_esc(info.sub)}</text>
            <rect x="${-barW / 2}" y="30" width="${barW}" height="4.5" rx="2.2" fill="rgba(28, 43, 39, 0.14)"/>
            ${fillW > 0 ? `<rect x="${-barW / 2}" y="30" width="${fillW}" height="4.5" rx="2.2" fill="${fam.accent}"/>` : ""}
            ${isRec ? `
              <g transform="translate(0, -18)">
                <g class="w25-bob">
                  <rect x="-42" y="-9.5" width="84" height="17.5" rx="8.8" fill="#C89B3C" stroke="#FAF6EC" stroke-width="1.6"/>
                  <text x="0" y="2.6" text-anchor="middle" font-size="9.6" font-weight="900" fill="#FFFFFF">✨ Conseillé</text>
                </g>
              </g>
            ` : ""}
          </g>
        </g>
      `;
    });

    // 5 Daily Stars placed in the 5 Oceans
    let starsHtml = "";
    DAILY_STARS.forEach((st) => {
      if (collectedSet.has(st.id)) return;
      starsHtml += `
        <g class="w25-star" data-star-id="${st.id}" transform="translate(${st.x}, ${st.y})" style="cursor:pointer;">
          <circle cx="0" cy="0" r="24" fill="transparent"/>
          <g class="w25-bob">
            <circle cx="0" cy="0" r="15" fill="#FDE047" opacity="0.34"/>
            <circle cx="0" cy="0" r="10.5" fill="#F5C443" stroke="#9A6B16" stroke-width="1.9"/>
            <text x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="900" fill="#6E470A">⭐</text>
          </g>
        </g>
      `;
    });

    const wavesHtml = `
      <g stroke="#DCF2F5" stroke-width="1.8" stroke-linecap="round" opacity="0.26" fill="none" pointer-events="none">
        <path d="M74 220 Q94 214 114 220 T154 220"/>
        <path d="M440 194 Q460 188 480 194 T520 194"/>
        <path d="M452 536 Q472 530 492 536 T532 536"/>
        <path d="M808 552 Q828 546 848 552 T888 552"/>
        <path d="M1134 294 Q1154 288 1174 294 T1214 294"/>
      </g>
    `;
    const routesHtml = _renderGoldenRoutes();
    const compassHtml = _renderCompassRose(115, 615);
    const legendHtml = `
      <g transform="translate(640, 694)" pointer-events="none">
        <rect x="-245" y="-10.5" width="490" height="21" rx="10.5" fill="rgba(250, 246, 236, 0.90)" stroke="#C89B3C" stroke-width="1.3"/>
        <text x="0" y="3.5" text-anchor="middle" font-size="10.2" font-weight="800">
          <tspan fill="${FAMILY_STYLE.dictees.stroke}">${_esc(FAMILY_STYLE.dictees.label)}</tspan>
          <tspan fill="#8D7F63">   •   </tspan>
          <tspan fill="${FAMILY_STYLE.learning.stroke}">${_esc(FAMILY_STYLE.learning.label)}</tspan>
          <tspan fill="#8D7F63">   •   </tspan>
          <tspan fill="${FAMILY_STYLE.universe.stroke}">${_esc(FAMILY_STYLE.universe.label)}</tspan>
        </text>
      </g>
    `;

    function _tileMarkup(isPrimary) {
      return `
        <rect x="0" y="0" width="${VIEW_W}" height="${VIEW_H}" fill="url(#w25-sea-sheen)" pointer-events="none"/>
        ${wavesHtml}
        ${graticuleHtml}
        <g${isPrimary ? ' id="w25-oceans-layer"' : ""}>${oceansHtml}</g>
        <g${isPrimary ? ' id="w25-continents-layer"' : ""}>${continentsHtml}</g>
        <g${isPrimary ? ' id="w25-routes-layer"' : ""}>${routesHtml}</g>
        <g${isPrimary ? ' id="w25-dictees-layer"' : ""}>${dicteesHtml}</g>
        <g${isPrimary ? ' id="w25-landmarks-layer"' : ""}>${landmarksHtml}</g>
        <g${isPrimary ? ' id="w25-stars-layer"' : ""}>${starsHtml}</g>
        ${compassHtml}
        ${legendHtml}
      `;
    }

    const primaryTileMarkup = _tileMarkup(true);
    const cloneTileMarkup = _tileMarkup(false);

    return `
      <svg id="w25-svg" class="world-25d-svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" preserveAspectRatio="none" style="touch-action:none;" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="w25-sea-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1B7A8C"/>
            <stop offset="52%" stop-color="#298BA0"/>
            <stop offset="100%" stop-color="#52A9BA"/>
          </linearGradient>
          <radialGradient id="w25-sea-sheen" cx="50%" cy="44%" r="50%">
            <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.14"/>
            <stop offset="100%" stop-color="#1B7A8C" stop-opacity="0"/>
          </radialGradient>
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
          <linearGradient id="w25-land-ice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FAFDFE"/>
            <stop offset="100%" stop-color="#CAE3EE"/>
          </linearGradient>
        </defs>

        <g id="w25-cam-group">
          <!-- Continuous Calm Lagoon Sea spanning all wrapped copies (+ seamless pole extensions) -->
          <rect x="${-VIEW_W}" y="-2000" width="${VIEW_W * 3}" height="2000" fill="#1B7A8C"/>
          <rect x="${-VIEW_W}" y="0" width="${VIEW_W * 3}" height="${VIEW_H}" fill="url(#w25-sea-grad)"/>
          <rect x="${-VIEW_W}" y="${VIEW_H}" width="${VIEW_W * 3}" height="2000" fill="#52A9BA"/>

          <!-- Left Periodic World Copy (-VIEW_W) -->
          <g class="w25-world-tile w25-wrap-clone" data-wrap-side="left" data-tile-offset="${-VIEW_W}" transform="translate(${-VIEW_W}, 0)">
            ${cloneTileMarkup}
          </g>

          <!-- Primary Center World (0) -->
          <g class="w25-world-tile" data-tile-offset="0">
            ${primaryTileMarkup}
          </g>

          <!-- Right Periodic World Copy (+VIEW_W) -->
          <g class="w25-world-tile w25-wrap-clone" data-wrap-side="right" data-tile-offset="${VIEW_W}" transform="translate(${VIEW_W}, 0)">
            ${cloneTileMarkup}
          </g>

          <!-- Dynamic Entities (shared across wraps via <use>) -->
          <g id="w25-dynamic-layer" pointer-events="none">
            <!-- Tap target beacon -->
            <g id="w25-target-ring" visibility="hidden" pointer-events="none">
              <ellipse cx="0" cy="0" rx="16" ry="8.5" fill="none" stroke="#F5D36A" stroke-width="2.8" stroke-dasharray="5 3"/>
            </g>

            <!-- Dynamic Companion Pet -->
            <g id="w25-pet-group" transform="translate(${_pet.x}, ${_pet.y})" pointer-events="none"></g>

            <!-- Dynamic Heroine + Conditional Maritime Sailboat -->
            <g id="w25-hero-group" transform="translate(${_hero.x}, ${_hero.y})" pointer-events="none"></g>

            <!-- Nearby doorway floating prompt -->
            <g id="w25-door-bubble" visibility="hidden" pointer-events="none"></g>

            <!-- Floating coin FX -->
            <g id="w25-float-fx" pointer-events="none"></g>
          </g>

          <g class="w25-wrap-clone" data-wrap-side="left" pointer-events="none">
            <use href="#w25-dynamic-layer" x="${-VIEW_W}"/>
          </g>
          <g class="w25-wrap-clone" data-wrap-side="right" pointer-events="none">
            <use href="#w25-dynamic-layer" x="${VIEW_W}"/>
          </g>
        </g>

        <!-- Geographic discovery toast -->
        <g id="w25-geo-toast" transform="translate(640, 36)" visibility="hidden" pointer-events="none"></g>
      </svg>
    `;
  }

  function _renderHeroAndPetSprites() {
    if (_heroGroup && typeof renderAvatarCharacterSvg === "function") {
      const avCfg = (typeof state !== "undefined" && state && state.avatar) ? state.avatar : {};
      const onSea = !_isOverLand(_hero.x, _hero.y);
      _heroGroup.innerHTML = `
        <ellipse cx="0" cy="4" rx="17" ry="6.5" fill="rgba(19, 78, 65, 0.22)"/>
        <g class="w25-vessel" visibility="${onSea ? "visible" : "hidden"}">
          <ellipse cx="0" cy="9" rx="22" ry="5" fill="rgba(220, 242, 245, 0.45)"/>
          <path d="M-20 1 L20 1 L14 10 L-14 10 Z" fill="#8C5A32" stroke="#4A2C14" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M12 -2 L21 -22 L12 -8 Z" fill="#FAF6EC" stroke="#C89B3C" stroke-width="1.2"/>
        </g>
        <g class="w25-hero-scaler" transform="scale(${_hero.facing}, 1)">
          <svg x="-27" y="-52" width="54" height="56" viewBox="0 0 200 200">${renderAvatarCharacterSvg(avCfg)}</svg>
        </g>
      `;
      _lastHeroFacing = _hero.facing;
      _lastOnSea = onSea;
      _lastHeroTransform = "";
    }
    if (_petGroup) {
      const avCfg = (typeof state !== "undefined" && state && state.avatar) ? state.avatar : {};
      const pid = avCfg.pet;
      if (pid && pid !== "pet-none" && typeof renderPetInnerSvg === "function" && typeof getPetCustom === "function") {
        const cust = getPetCustom(pid);
        _petGroup.setAttribute("visibility", "visible");
        _petGroup.innerHTML = `
          <ellipse cx="0" cy="3.5" rx="12" ry="4.5" fill="rgba(19, 78, 65, 0.18)"/>
          <g class="w25-pet-scaler" transform="scale(${_pet.facing}, 1)">
            <svg x="-19" y="-37" width="38" height="38" viewBox="0 0 100 100">${renderPetInnerSvg(pid, cust)}</svg>
          </g>
        `;
      } else {
        _petGroup.setAttribute("visibility", "hidden");
        _petGroup.innerHTML = "";
      }
      _lastPetFacing = _pet.facing;
      _lastPetTransform = "";
    }
  }

  function _spawnFloatingText(x, y, text) {
    _floatingMsgs.push({ x, y, text, life: 1.05 });
  }

  function _collectStar(starObj) {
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
    if (_svgEl) {
      _svgEl.querySelectorAll(`[data-star-id="${starObj.id}"]`).forEach((starEl) => {
        if (starEl.parentNode) starEl.parentNode.removeChild(starEl);
      });
    }
    _spawnFloatingText(starObj.x, starObj.y - 10, "+3 🪙 !");
    _showGeoToast(`⭐ ${starObj.oceanName}`, `Étoile quotidienne récoltée dans l'${starObj.oceanName} : +3 🪙 et +4 XP !`);
  }

  let _lastAppliedCamStr = "";
  let _wrapSideVisKey = "";

  function _refreshStageRect() {
    let rect = null;
    if (_svgEl) {
      const r = _svgEl.getBoundingClientRect();
      if (r && r.width > 40 && r.height > 40) {
        const cs = typeof getComputedStyle === "function" ? getComputedStyle(_svgEl) : null;
        const bl = cs ? (parseFloat(cs.borderLeftWidth) || 0) : 0;
        const br = cs ? (parseFloat(cs.borderRightWidth) || 0) : 0;
        const bt = cs ? (parseFloat(cs.borderTopWidth) || 0) : 0;
        const bb = cs ? (parseFloat(cs.borderBottomWidth) || 0) : 0;
        rect = {
          left: r.left + bl,
          top: r.top + bt,
          width: Math.max(40, r.width - bl - br),
          height: Math.max(40, r.height - bt - bb)
        };
      }
    }
    if (!rect && _stageEl) {
      const r = _stageEl.getBoundingClientRect();
      if (r && r.width > 40 && r.height > 40) {
        rect = { left: r.left, top: r.top, width: r.width, height: r.height };
      }
    }
    if (!rect) {
      if (_stageRect) return _stageRect;
      rect = {
        left: 0,
        top: 0,
        width: Math.max(300, window.innerWidth || VIEW_W),
        height: Math.max(260, (window.innerHeight || VIEW_H) - 100)
      };
    }
    _stageRect = rect;
    if (_svgEl) {
      _svgEl.setAttribute("viewBox", `0 0 ${rect.width.toFixed(2)} ${rect.height.toFixed(2)}`);
    }
    if (_geoToastEl) {
      _geoToastEl.setAttribute("transform", `translate(${(rect.width / 2).toFixed(1)}, 36)`);
    }
    return rect;
  }

  function _getStageRect() {
    return _stageRect || _refreshStageRect();
  }

  function _getScaleBounds(rect) {
    const containScale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    const coverScale = Math.max(rect.width / VIEW_W, rect.height / VIEW_H);
    const minScale = Math.max(0.24, containScale);
    const maxScale = Math.max(2.4, coverScale * 2.4);
    return { containScale, coverScale, minScale, maxScale };
  }

  function _getViewportModeKey(rect) {
    if (rect.height > rect.width * 1.05) return "portrait";
    if (rect.width < 940 && rect.height < 520) return "mobile-land";
    return "desktop";
  }

  function _getDefaultCamera(rect) {
    const { containScale, coverScale } = _getScaleBounds(rect);
    const modeKey = _getViewportModeKey(rect);
    if (modeKey === "portrait") {
      return { cx: 655, cy: VIEW_H / 2, scale: coverScale, region: "euraf", modeKey };
    }
    if (modeKey === "mobile-land") {
      return { cx: VIEW_W / 2, cy: VIEW_H / 2, scale: containScale, region: "all", modeKey };
    }
    return { cx: VIEW_W / 2, cy: VIEW_H / 2, scale: containScale, region: "all", modeKey };
  }

  function _clampCamera(cx, cy, scale, rect) {
    const { minScale, maxScale } = _getScaleBounds(rect);
    const s = Math.max(minScale, Math.min(maxScale, scale));
    const vw = rect.width / s;
    const vh = rect.height / s;
    const isWrapped = vw < VIEW_W - 0.5;
    const verticalLocked = vh >= VIEW_H - 4;
    const halfH = vh / 2;
    const clampedCx = isWrapped ? _wrapX(cx) : VIEW_W / 2;
    const clampedCy = verticalLocked ? VIEW_H / 2 : Math.max(halfH, Math.min(VIEW_H - halfH, cy));
    return { cx: clampedCx, cy: clampedCy, scale: s, vw, vh, isWrapped, verticalLocked };
  }

  function _setActiveRegionChip(regionKey) {
    const bar = document.getElementById("map-region-bar");
    if (!bar) return;
    bar.querySelectorAll("[data-region]").forEach((btn) => {
      btn.classList.toggle("active", Boolean(regionKey && btn.dataset.region === regionKey));
    });
  }

  function _applyCameraTransform() {
    _camDirty = false;
    if (!_svgEl) return;
    const rect = _getStageRect();
    const clamped = _clampCamera(_cam.cx, _cam.cy, _cam.scale, rect);
    _cam.cx = clamped.cx;
    _cam.cy = clamped.cy;
    _cam.scale = clamped.scale;
    if (clamped.verticalLocked) _panVel.vy = 0;

    if (_wrapCloneEls && _wrapCloneEls.length) {
      if (_wrapClonesVisible !== clamped.isWrapped) {
        const disp = clamped.isWrapped ? "inline" : "none";
        for (let i = 0; i < _wrapCloneEls.length; i++) {
          _wrapCloneEls[i].setAttribute("display", disp);
        }
        _wrapClonesVisible = clamped.isWrapped;
      }
      if (clamped.isWrapped) {
        const showLeft = (clamped.cx - clamped.vw / 2) < 60;
        const showRight = (clamped.cx + clamped.vw / 2) > VIEW_W - 60;
        const visKey = `${showLeft ? 1 : 0}:${showRight ? 1 : 0}`;
        if (visKey !== _wrapSideVisKey) {
          for (let i = 0; i < _wrapCloneEls.length; i++) {
            const el = _wrapCloneEls[i];
            const side = el.getAttribute("data-wrap-side");
            if (side === "left") el.setAttribute("visibility", showLeft ? "visible" : "hidden");
            else if (side === "right") el.setAttribute("visibility", showRight ? "visible" : "hidden");
          }
          _wrapSideVisKey = visKey;
        }
      }
    }

    if (_camGroup) {
      const tx = rect.width / 2 - clamped.scale * clamped.cx;
      const ty = rect.height / 2 - clamped.scale * clamped.cy;
      const tr = `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${clamped.scale.toFixed(5)})`;
      if (tr !== _lastAppliedCamStr) {
        _camGroup.setAttribute("transform", tr);
        _lastAppliedCamStr = tr;
      }
    }
  }

  function _ensureInitialCamera(forceReset = false) {
    const rect = _refreshStageRect();
    const def = _getDefaultCamera(rect);
    if (forceReset || !_cam.initialized || _cam.lastModeKey !== def.modeKey) {
      _cam.cx = def.cx;
      _cam.cy = def.cy;
      _cam.scale = def.scale;
      _cam.initialized = true;
      _cam.lastModeKey = def.modeKey;
      _camTarget = null;
      _panVel.vx = 0;
      _panVel.vy = 0;
      _setActiveRegionChip(def.region);
    }
    _applyCameraTransform();
  }

  function _clientToSvgRaw(clientX, clientY) {
    const rect = _getStageRect();
    if (!rect.width || !rect.height) return null;
    const clamped = _clampCamera(_cam.cx, _cam.cy, _cam.scale, rect);
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    return {
      x: clamped.cx + (px - rect.width / 2) / clamped.scale,
      y: clamped.cy + (py - rect.height / 2) / clamped.scale,
      vw: clamped.vw,
      vh: clamped.vh,
      isWrapped: clamped.isWrapped
    };
  }

  function _clientToSvg(clientX, clientY) {
    const raw = _clientToSvgRaw(clientX, clientY);
    if (!raw) return null;
    const x = raw.isWrapped ? _wrapX(raw.x) : Math.max(0, Math.min(VIEW_W, raw.x));
    const y = Math.max(0, Math.min(VIEW_H, raw.y));
    return { x, y };
  }

  function zoomBy(factor) {
    const rect = _getStageRect();
    const baseScale = _camTarget ? _camTarget.scale : _cam.scale;
    const baseCx = _camTarget ? _camTarget.cx : _cam.cx;
    const baseCy = _camTarget ? _camTarget.cy : _cam.cy;
    const clamped = _clampCamera(baseCx, baseCy, baseScale * (Number(factor) || 1), rect);
    _panVel.vx = 0;
    _panVel.vy = 0;
    _camTarget = { cx: clamped.cx, cy: clamped.cy, scale: clamped.scale };
    _camDirty = true;
    _setActiveRegionChip("");
  }

  function focusRegion(regionKey) {
    const rect = _getStageRect();
    const { containScale, coverScale } = _getScaleBounds(rect);
    const portrait = rect.height > rect.width * 1.05;
    let cx = VIEW_W / 2;
    let cy = VIEW_H / 2;
    let targetScale = containScale;

    if (regionKey === "all") {
      cx = VIEW_W / 2;
      cy = VIEW_H / 2;
      targetScale = containScale;
    } else if (regionKey === "recommended") {
      const recId = getRecommendedLandmarkId();
      const lm = LANDMARKS.find((x) => x.id === recId) || LANDMARKS[0];
      cx = lm ? lm.bx : 655;
      cy = lm ? lm.by : 335;
      targetScale = portrait ? Math.max(coverScale * 1.12, 1.04) : Math.max(coverScale * 1.38, 1.22);
    } else if (regionKey === "americas") {
      cx = 318;
      cy = portrait ? VIEW_H / 2 : 355;
      targetScale = portrait ? coverScale : Math.max(coverScale * 1.32, 1.18);
    } else if (regionKey === "asiaoceania") {
      cx = 1005;
      cy = portrait ? VIEW_H / 2 : 372;
      targetScale = portrait ? coverScale : Math.max(coverScale * 1.32, 1.18);
    } else {
      cx = 655;
      cy = portrait ? VIEW_H / 2 : 335;
      targetScale = portrait ? coverScale : Math.max(coverScale * 1.32, 1.18);
    }

    const clamped = _clampCamera(cx, cy, targetScale, rect);
    _panVel.vx = 0;
    _panVel.vy = 0;
    _camTarget = { cx: clamped.cx, cy: clamped.cy, scale: clamped.scale };
    _camDirty = true;
    _setActiveRegionChip(regionKey);
  }

  function resetView() {
    const rect = _getStageRect();
    const def = _getDefaultCamera(rect);
    const clamped = _clampCamera(def.cx, def.cy, def.scale, rect);
    _panVel.vx = 0;
    _panVel.vy = 0;
    _camTarget = { cx: clamped.cx, cy: clamped.cy, scale: clamped.scale };
    _camDirty = true;
    _setActiveRegionChip(def.region);
  }

  function _bindStageEvents() {
    if (!_svgEl) return;

    _svgEl.addEventListener("click", (e) => {
      if (_paused || _sceneMode !== "world" || performance.now() < _suppressNextClickUntil) return;
      const t = e.target;
      if (!t || !t.closest) return;

      const starEl = t.closest("[data-star-id]");
      if (starEl) {
        const starObj = DAILY_STARS.find((s) => s.id === starEl.dataset.starId);
        if (!starObj) return;
        if (typeof sfx !== "undefined") sfx.tap();
        _routeToPoint(starObj.x, starObj.y, null, null, null);
        return;
      }

      const lmEl = t.closest("[data-landmark-id]");
      if (lmEl) {
        const lm = LANDMARKS.find((x) => x.id === lmEl.dataset.landmarkId);
        if (!lm) return;
        if (typeof sfx !== "undefined") sfx.tap();
        const dist = _wrapDist(_hero.x, _hero.y, lm.doorX, lm.doorY);
        if (dist < 44 || _pendingEnterId === lm.id) {
          _walkQueue = [];
          _pendingEnterId = null;
          _pendingDicteeId = null;
          if (_targetRing) _targetRing.setAttribute("visibility", "hidden");
          if (typeof enterLandmark === "function") enterLandmark(lm.id);
          return;
        }
        _routeToPoint(lm.doorX, lm.doorY, lm.id, lm.node, null);
        return;
      }

      const dicEl = t.closest("[data-dictee-id]");
      if (dicEl) {
        const listId = dicEl.dataset.dicteeId;
        const dictees = _cachedDictees || _getDicteeNodes();
        const dictee = dictees.find((d) => d.id === listId);
        if (!dictee) return;
        if (typeof sfx !== "undefined") sfx.tap();
        const dist = _wrapDist(_hero.x, _hero.y, dictee.x, dictee.y);
        if (dist < 40 || _pendingDicteeId === dictee.id) {
          _walkQueue = [];
          _pendingEnterId = null;
          _pendingDicteeId = null;
          if (_targetRing) _targetRing.setAttribute("visibility", "hidden");
          if (typeof openDicteeList === "function") {
            openDicteeList(dictee.id);
          } else if (typeof enterLandmark === "function") {
            enterLandmark("dictees");
          }
          return;
        }
        _routeToPoint(dictee.x, dictee.y, null, dictee.node, dictee.id);
        return;
      }

      const geoEl = t.closest("[data-geo-kind]");
      if (geoEl) {
        const geoName = geoEl.dataset.geoName;
        const geoFact = geoEl.dataset.geoFact;
        if (geoName && geoFact) {
          _showGeoToast(geoName, geoFact);
        }
      }
      const pt = _clientToSvg(e.clientX, e.clientY);
      if (!pt) return;
      _routeToPoint(pt.x, pt.y, null, null, null);
    });

    // Touch / Mouse Drag Pan & Pinch Zoom on the SVG canvas
    _svgEl.addEventListener("pointerdown", (e) => {
      if (_paused || _sceneMode !== "world") return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      _activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      _camTarget = null;
      _panVel.vx = 0;
      _panVel.vy = 0;

      if (_activePointers.size === 1) {
        _dragState = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          lastTime: performance.now(),
          dragging: false
        };
        _pinchState = null;
      } else if (_activePointers.size === 2) {
        const pts = Array.from(_activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        _pinchState = { lastDist: Math.max(12, dist), midX, midY };
        _dragState = null;
        _suppressNextClickUntil = performance.now() + 300;
      }
    });

    _svgEl.addEventListener("wheel", (e) => {
      if (_paused || _sceneMode !== "world" || !_svgEl) return;
      e.preventDefault();
      const rect = _getStageRect();
      if (!rect.width || !rect.height) return;
      const beforePt = _clientToSvgRaw(e.clientX, e.clientY);
      const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
      const { minScale, maxScale } = _getScaleBounds(rect);
      const nextScale = Math.max(minScale, Math.min(maxScale, _cam.scale * factor));
      if (Math.abs(nextScale - _cam.scale) < 0.0001) return;
      _camTarget = null;
      _panVel.vx = 0;
      _panVel.vy = 0;
      if (beforePt) {
        const nextVw = rect.width / nextScale;
        const nextVh = rect.height / nextScale;
        const fx = (e.clientX - rect.left) / rect.width;
        const fy = (e.clientY - rect.top) / rect.height;
        const clamped = _clampCamera(beforePt.x + (0.5 - fx) * nextVw, beforePt.y + (0.5 - fy) * nextVh, nextScale, rect);
        _cam.cx = clamped.cx;
        _cam.cy = clamped.cy;
        _cam.scale = clamped.scale;
      } else {
        _cam.scale = nextScale;
      }
      _camDirty = true;
      _setActiveRegionChip("");
    }, { passive: false });
  }

  function _mountStage() {
    if (!_stageEl) return;
    if (_geoToastTimer) {
      clearTimeout(_geoToastTimer);
      _geoToastTimer = 0;
    }
    _stageEl.innerHTML = _buildWorldSvgMarkup();
    _svgEl = document.getElementById("w25-svg");
    _camGroup = _svgEl ? _svgEl.querySelector("#w25-cam-group") : null;
    _wrapCloneEls = _svgEl ? Array.from(_svgEl.querySelectorAll(".w25-wrap-clone")) : [];
    _wrapClonesVisible = null;
    _wrapSideVisKey = "";
    _lastAppliedCamStr = "";
    _lastInteractUiKey = "";
    _lastFloatFxHtml = "";
    _heroGroup = document.getElementById("w25-hero-group");
    _petGroup = document.getElementById("w25-pet-group");
    _targetRing = document.getElementById("w25-target-ring");
    _doorBubble = document.getElementById("w25-door-bubble");
    _floatFxGroup = document.getElementById("w25-float-fx");
    _geoToastEl = document.getElementById("w25-geo-toast");

    if (!_resizeObserver && typeof window.ResizeObserver === "function") {
      _resizeObserver = new window.ResizeObserver(() => {
        if (_resizeRaf) cancelAnimationFrame(_resizeRaf);
        _resizeRaf = requestAnimationFrame(() => {
          _resizeRaf = 0;
          if (_sceneMode === "world" && _svgEl) {
            _ensureInitialCamera(false);
          }
        });
      });
      _resizeObserver.observe(_stageEl);
    }

    _renderHeroAndPetSprites();
    _bindStageEvents();
    _ensureInitialCamera(false);
    _updateInteractUi(true);
  }

  function _updateInteractUi(force = false) {
    let best = null;
    let bestD = 42;
    for (let i = 0; i < LANDMARKS.length; i++) {
      const lm = LANDMARKS[i];
      const d = _wrapDist(_hero.x, _hero.y, lm.doorX, lm.doorY);
      if (d < bestD) {
        bestD = d;
        best = lm;
      }
    }
    _nearLandmark = best;

    let nearDictee = null;
    if (!best) {
      const dictees = _cachedDictees || _getDicteeNodes();
      let bestDicD = 26;
      for (let i = 0; i < dictees.length; i++) {
        const d = dictees[i];
        const dist = _wrapDist(_hero.x, _hero.y, d.x, d.y);
        if (dist < bestDicD) {
          bestDicD = dist;
          nearDictee = d;
        }
      }
    }
    _nearDictee = nearDictee;

    const uiKey = _sceneMode !== "world"
      ? "hidden"
      : (best ? `lm:${best.id}` : (nearDictee ? `dc:${nearDictee.id}` : "none"));
    if (!force && uiKey === _lastInteractUiKey) return;
    _lastInteractUiKey = uiKey;

    const btn = document.getElementById("hud-interact-btn");
    if (btn) {
      if (best && _sceneMode === "world") {
        btn.textContent = `🚪 Entrer : ${best.name}`;
        btn.classList.remove("hidden");
      } else if (nearDictee && _sceneMode === "world") {
        btn.textContent = `📖 Dictée : ${nearDictee.shortLabel}`;
        btn.classList.remove("hidden");
      } else {
        btn.classList.add("hidden");
      }
    }
    if (_doorBubble) {
      if (best && _sceneMode === "world") {
        _doorBubble.setAttribute("visibility", "visible");
        _doorBubble.setAttribute("transform", `translate(${best.doorX}, ${best.doorY - 34})`);
        const safeTxt = _esc(`Entrer : ${best.short}`);
        _doorBubble.innerHTML = `
          <rect x="-74" y="-19" width="148" height="24" rx="12" fill="#1F6E5C" stroke="#FAF6EC" stroke-width="1.8"/>
          <text x="0" y="-3" text-anchor="middle" font-size="11" font-weight="900" fill="#FAF6EC">🚪 ${safeTxt}</text>
        `;
      } else if (nearDictee && _sceneMode === "world") {
        _doorBubble.setAttribute("visibility", "visible");
        _doorBubble.setAttribute("transform", `translate(${nearDictee.x}, ${nearDictee.y - 32})`);
        const safeTxt = _esc(`Ouvrir : ${nearDictee.shortLabel}`);
        _doorBubble.innerHTML = `
          <rect x="-82" y="-19" width="164" height="24" rx="12" fill="#C89B3C" stroke="#FAF6EC" stroke-width="1.8"/>
          <text x="0" y="-3" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">📖 ${safeTxt}</text>
        `;
      } else {
        _doorBubble.setAttribute("visibility", "hidden");
      }
    }
  }

  function _loop(now) {
    if (_paused || _sceneMode !== "world") {
      _rafId = 0;
      return;
    }
    _rafId = requestAnimationFrame(_loop);

    const dt = _lastTime ? Math.min(0.05, (now - _lastTime) / 1000) : 0.016;
    _lastTime = now;
    _clock += dt;

    // Camera smooth glide or drag inertia (applied at most once per rAF frame)
    if (_camTarget) {
      const k = 1 - Math.exp(-11 * dt);
      const camDx = _wrapDeltaX(_cam.cx, _camTarget.cx);
      const camDy = _camTarget.cy - _cam.cy;
      _cam.cx += camDx * k;
      _cam.cy += camDy * k;
      _cam.scale += (_camTarget.scale - _cam.scale) * k;
      if (Math.hypot(camDx, camDy) < 0.5 && Math.abs(_camTarget.scale - _cam.scale) < 0.002) {
        _cam.cx = _camTarget.cx;
        _cam.cy = _camTarget.cy;
        _cam.scale = _camTarget.scale;
        _camTarget = null;
      }
      _camDirty = true;
    } else if (!_dragState && (Math.abs(_panVel.vx) > 2 || Math.abs(_panVel.vy) > 2)) {
      _cam.cx += _panVel.vx * dt;
      _cam.cy += _panVel.vy * dt;
      const damp = Math.exp(-8 * dt);
      _panVel.vx *= damp;
      _panVel.vy *= damp;
      _camDirty = true;
    }

    if (_camDirty) {
      _applyCameraTransform();
    }

    let inX = _joyX;
    let inY = _joyY;
    if (_keys["ArrowLeft"] || _keys["KeyA"] || _keys["q"]) inX -= 1;
    if (_keys["ArrowRight"] || _keys["KeyD"] || _keys["d"]) inX += 1;
    if (_keys["ArrowUp"] || _keys["KeyW"] || _keys["z"]) inY -= 1;
    if (_keys["ArrowDown"] || _keys["KeyS"] || _keys["s"]) inY += 1;

    let moveX = 0;
    let moveY = 0;
    let isMoving = false;
    const speed = 325;

    if (Math.abs(inX) > 0.06 || Math.abs(inY) > 0.06) {
      _walkQueue = [];
      _pendingEnterId = null;
      _pendingDicteeId = null;
      if (_targetRing) _targetRing.setAttribute("visibility", "hidden");
      const mag = Math.hypot(inX, inY);
      const len = Math.min(1, mag);
      moveX = (inX / Math.max(0.001, mag)) * len;
      moveY = (inY / Math.max(0.001, mag)) * len;
      isMoving = true;
    } else if (_walkQueue.length > 0) {
      const wp = _walkQueue[0];
      const dx = _wrapDeltaX(_hero.x, wp.x);
      const dy = wp.y - _hero.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        moveX = dx / dist;
        moveY = dy / dist;
        isMoving = true;
      } else {
        _hero.x = _wrapX(wp.x);
        _hero.y = wp.y;
        _walkQueue.shift();
        if (_walkQueue.length === 0) {
          if (_targetRing) _targetRing.setAttribute("visibility", "hidden");
          const enterId = _pendingEnterId;
          const dicteeId = _pendingDicteeId;
          _pendingEnterId = null;
          _pendingDicteeId = null;
          if (enterId && typeof enterLandmark === "function") {
            enterLandmark(enterId);
            return;
          }
          if (dicteeId) {
            if (typeof openDicteeList === "function") {
              openDicteeList(dicteeId);
            } else if (typeof enterLandmark === "function") {
              enterLandmark("dictees");
            }
            return;
          }
        }
      }
    }

    if (isMoving) {
      _allowAutoDoor = true;
      const sx = moveX * speed * dt;
      const sy = moveY * speed * dt;
      _hero.x = _wrapX(_hero.x + sx);
      if (_isPosAllowed(_hero.x, _hero.y + sy)) _hero.y += sy;
      if (Math.abs(moveX) > 0.12) _hero.facing = moveX >= 0 ? 1 : -1;
    }

    const starsSt = _ensureWorldStarsState();
    for (let i = 0; i < DAILY_STARS.length; i++) {
      const starObj = DAILY_STARS[i];
      if (!starsSt.collected.includes(starObj.id) && _wrapDist(_hero.x, _hero.y, starObj.x, starObj.y) < 34) {
        _collectStar(starObj);
      }
    }

    // Companion pet follows smoothly across 360° wrap
    const behindX = _wrapX(_hero.x - _hero.facing * 36);
    const behindY = _hero.y + 7;
    const pdx = _wrapDeltaX(_pet.x, behindX);
    const pdy = behindY - _pet.y;
    const pDist = Math.hypot(pdx, pdy);
    const petMoving = pDist > 6;
    if (petMoving) {
      const pStep = Math.min(pDist, speed * 0.94 * dt);
      _pet.x = _wrapX(_pet.x + (pdx / pDist) * pStep);
      _pet.y += (pdy / pDist) * pStep;
      if (Math.abs(pdx) > 4) _pet.facing = pdx >= 0 ? 1 : -1;
    }

    const onSea = !_isOverLand(_hero.x, _hero.y);
    const heroHop = isMoving
      ? (onSea ? Math.sin(_clock * 6) * 2.2 : Math.abs(Math.sin(_clock * 14)) * 4.5)
      : (onSea ? Math.sin(_clock * 3.2) * 1.6 : 0);
    const petHop = petMoving ? Math.abs(Math.sin(_clock * 16)) * 4 : Math.sin(_clock * 3) * 1.1;

    if (_heroGroup) {
      const ht = `translate(${_hero.x.toFixed(1)}, ${(_hero.y - heroHop).toFixed(1)})`;
      if (ht !== _lastHeroTransform) {
        _heroGroup.setAttribute("transform", ht);
        _lastHeroTransform = ht;
      }
      if (_hero.facing !== _lastHeroFacing) {
        const scaler = _heroGroup.querySelector(".w25-hero-scaler");
        if (scaler) scaler.setAttribute("transform", `scale(${_hero.facing}, 1)`);
        _lastHeroFacing = _hero.facing;
      }
      if (onSea !== _lastOnSea) {
        const vessel = _heroGroup.querySelector(".w25-vessel");
        if (vessel) vessel.setAttribute("visibility", onSea ? "visible" : "hidden");
        _lastOnSea = onSea;
      }
    }
    if (_petGroup) {
      const pt = `translate(${_pet.x.toFixed(1)}, ${(_pet.y - petHop).toFixed(1)})`;
      if (pt !== _lastPetTransform) {
        _petGroup.setAttribute("transform", pt);
        _lastPetTransform = pt;
      }
      if (_pet.facing !== _lastPetFacing) {
        const pScaler = _petGroup.querySelector(".w25-pet-scaler");
        if (pScaler) pScaler.setAttribute("transform", `scale(${_pet.facing}, 1)`);
        _lastPetFacing = _pet.facing;
      }
    }

    if (_floatFxGroup) {
      let fxHtml = "";
      for (let i = _floatingMsgs.length - 1; i >= 0; i--) {
        const m = _floatingMsgs[i];
        m.life -= dt;
        m.y -= 34 * dt;
        if (m.life <= 0) {
          _floatingMsgs.splice(i, 1);
        } else {
          fxHtml += `<text x="${m.x.toFixed(1)}" y="${m.y.toFixed(1)}" text-anchor="middle" font-size="15" font-weight="900" fill="#9A6B16" stroke="#FAF6EC" stroke-width="3" paint-order="stroke" opacity="${Math.min(1, m.life * 1.4).toFixed(2)}">${_esc(m.text)}</text>`;
        }
      }
      if (fxHtml !== _lastFloatFxHtml) {
        _floatFxGroup.innerHTML = fxHtml;
        _lastFloatFxHtml = fxHtml;
      }
    }

    _updateInteractUi(false);

    // Anti-loop auto-door trigger only when navigated manually onto a sanctuary doormat after cooldown
    if (_allowAutoDoor && _nearLandmark && _walkQueue.length === 0 && now >= _doorCooldownUntil) {
      if (_stayOnDoorId === _nearLandmark.id) {
        _stayOnDoorSec += dt;
        if (_stayOnDoorSec >= 0.36 && typeof enterLandmark === "function") {
          const targetId = _nearLandmark.id;
          _stayOnDoorSec = 0;
          _stayOnDoorId = null;
          _allowAutoDoor = false;
          enterLandmark(targetId);
          return;
        }
      } else {
        _stayOnDoorId = _nearLandmark.id;
        _stayOnDoorSec = 0;
      }
    } else {
      _stayOnDoorId = null;
      _stayOnDoorSec = 0;
    }
  }

  function _clearKeys() {
    Object.keys(_keys).forEach((k) => { _keys[k] = false; });
  }

  function _bindInputEvents() {
    window.addEventListener("keydown", (e) => {
      if (_paused || _sceneMode !== "world") return;
      if (document.querySelector(".modal-backdrop.open")) return;
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
      }
      _keys[e.code] = true;
      _keys[String(e.key || "").toLowerCase()] = true;
      if ((e.code === "KeyE" || e.code === "Enter") && (_nearLandmark || _nearDictee)) {
        e.preventDefault();
        triggerInteract();
      }
    });
    window.addEventListener("keyup", (e) => {
      _keys[e.code] = false;
      _keys[String(e.key || "").toLowerCase()] = false;
    });
    window.addEventListener("blur", _clearKeys);

    if (!_globalPointerBound) {
      _globalPointerBound = true;
      window.addEventListener("pointermove", (e) => {
        if (!_activePointers.has(e.pointerId)) return;
        _activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (_activePointers.size === 2 && _pinchState && _svgEl) {
          const pts = Array.from(_activePointers.values());
          const dist = Math.max(12, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
          const midX = (pts[0].x + pts[1].x) / 2;
          const midY = (pts[0].y + pts[1].y) / 2;
          const rect = _getStageRect();
          if (rect.width && rect.height) {
            const ratio = dist / _pinchState.lastDist;
            const anchorSvg = _clientToSvgRaw(_pinchState.midX, _pinchState.midY);
            const { minScale, maxScale } = _getScaleBounds(rect);
            const nextScale = Math.max(minScale, Math.min(maxScale, _cam.scale * ratio));
            if (anchorSvg) {
              const nextVw = rect.width / nextScale;
              const nextVh = rect.height / nextScale;
              const fx = (midX - rect.left) / rect.width;
              const fy = (midY - rect.top) / rect.height;
              const clamped = _clampCamera(anchorSvg.x + (0.5 - fx) * nextVw, anchorSvg.y + (0.5 - fy) * nextVh, nextScale, rect);
              _cam.cx = clamped.cx;
              _cam.cy = clamped.cy;
              _cam.scale = clamped.scale;
            } else {
              _cam.scale = nextScale;
            }
            _camDirty = true;
            _setActiveRegionChip("");
          }
          _pinchState.lastDist = dist;
          _pinchState.midX = midX;
          _pinchState.midY = midY;
          _suppressNextClickUntil = performance.now() + 280;
          return;
        }

        if (_dragState && _dragState.pointerId === e.pointerId && _svgEl) {
          const totalDist = Math.hypot(e.clientX - _dragState.startX, e.clientY - _dragState.startY);
          const nowT = performance.now();
          if (!_dragState.dragging) {
            if (totalDist <= 8) return;
            _dragState.dragging = true;
            _dragState.lastX = e.clientX;
            _dragState.lastY = e.clientY;
            _dragState.lastTime = nowT;
            _suppressNextClickUntil = nowT + 280;
            _setActiveRegionChip("");
            return;
          }
          const rect = _getStageRect();
          const verticalLocked = (rect.height / _cam.scale) >= VIEW_H - 4;
          const dxPx = e.clientX - _dragState.lastX;
          const dyPx = e.clientY - _dragState.lastY;
          const dtSec = Math.max(0.008, (nowT - _dragState.lastTime) / 1000);
          const dxSvg = -dxPx / _cam.scale;
          const dySvg = verticalLocked ? 0 : (-dyPx / _cam.scale);
          const clamped = _clampCamera(_cam.cx + dxSvg, _cam.cy + dySvg, _cam.scale, rect);
          _cam.cx = clamped.cx;
          _cam.cy = clamped.cy;
          const instVx = Math.max(-1100, Math.min(1100, dxSvg / dtSec));
          const instVy = verticalLocked ? 0 : Math.max(-1100, Math.min(1100, dySvg / dtSec));
          _panVel.vx = _panVel.vx * 0.65 + instVx * 0.35;
          _panVel.vy = verticalLocked ? 0 : (_panVel.vy * 0.65 + instVy * 0.35);
          _dragState.lastX = e.clientX;
          _dragState.lastY = e.clientY;
          _dragState.lastTime = nowT;
          _camDirty = true;
          _suppressNextClickUntil = nowT + 250;
        }
      });

      const endPointer = (e) => {
        _activePointers.delete(e.pointerId);
        if (_dragState && _dragState.pointerId === e.pointerId) {
          if (_dragState.dragging) {
            const nowT = performance.now();
            _suppressNextClickUntil = nowT + 240;
            if (nowT - _dragState.lastTime > 60) {
              _panVel.vx = 0;
              _panVel.vy = 0;
            }
          }
          _dragState = null;
        }
        if (_activePointers.size < 2) {
          _pinchState = null;
        }
      };
      window.addEventListener("pointerup", endPointer);
      window.addEventListener("pointercancel", endPointer);

      window.addEventListener("resize", () => {
        if (_resizeRaf) cancelAnimationFrame(_resizeRaf);
        _resizeRaf = requestAnimationFrame(() => {
          _resizeRaf = 0;
          if (_sceneMode === "world" && _svgEl) {
            _ensureInitialCamera(false);
          }
        });
      });
    }
  }

  function init(stageId) {
    _stageEl = document.getElementById(stageId);
    if (!_stageEl) return false;
    _mountStage();
    _bindInputEvents();
    setSceneMode("world");
    setPaused(false);
    return true;
  }

  function setPaused(paused) {
    _paused = Boolean(paused);
    if (_paused) {
      _clearKeys();
      if (_rafId) cancelAnimationFrame(_rafId);
      _rafId = 0;
    } else {
      _doorCooldownUntil = performance.now() + 1800;
      _stayOnDoorSec = 0;
      _stayOnDoorId = null;
      _allowAutoDoor = false;
      if (_sceneMode === "world" && _svgEl) {
        _ensureInitialCamera(false);
      }
      if (!_rafId && _sceneMode === "world") {
        _lastTime = 0;
        _rafId = requestAnimationFrame(_loop);
      }
    }
  }

  function setSceneMode(mode) {
    const next = mode === "house" ? "house" : "world";
    _sceneMode = next;
    _walkQueue = [];
    _pendingEnterId = null;
    _pendingDicteeId = null;
    if (_targetRing) _targetRing.setAttribute("visibility", "hidden");

    const worldStage = document.getElementById("world-25d-stage");
    const worldLayer = document.querySelector(".hud-world-layer");
    const houseBar = document.getElementById("hud-house-bar");
    if (worldStage) worldStage.classList.toggle("hidden", next === "house");
    if (worldLayer) worldLayer.classList.toggle("hidden", next === "house");
    if (houseBar) houseBar.classList.toggle("hidden", next !== "house");

    if (next === "house") {
      setPaused(true);
    } else {
      const houseLm = LANDMARKS.find((x) => x.id === "house");
      if (houseLm && _wrapDist(_hero.x, _hero.y, houseLm.doorX, houseLm.doorY) < 42) {
        _hero.x = 666;
        _hero.y = 256;
      }
      refreshWorldState();
      setPaused(false);
    }
  }

  function getSceneMode() {
    return _sceneMode;
  }

  function refreshAvatarAndPet() {
    _renderHeroAndPetSprites();
  }

  function refreshWorldState() {
    if (_stageEl) {
      _mountStage();
    }
  }

  function teleportToLandmark(id) {
    const lm = LANDMARKS.find((x) => x.id === id);
    if (!lm) return;
    if (_sceneMode !== "world") setSceneMode("world");
    _hero.x = lm.doorX;
    _hero.y = lm.doorY;
    _pet.x = _wrapX(lm.doorX - 36);
    _pet.y = lm.doorY + 6;
    _walkQueue = [];
    _pendingEnterId = null;
    _pendingDicteeId = null;
    _doorCooldownUntil = performance.now() + 2200;
    _allowAutoDoor = false;
    _renderHeroAndPetSprites();
    if (_heroGroup) _heroGroup.setAttribute("transform", `translate(${_hero.x}, ${_hero.y})`);
    if (_petGroup) _petGroup.setAttribute("transform", `translate(${_pet.x}, ${_pet.y})`);
    _updateInteractUi(true);
  }

  function walkToLandmark(id) {
    const lm = LANDMARKS.find((x) => x.id === id);
    if (!lm) return;
    if (_sceneMode !== "world") setSceneMode("world");
    setPaused(false);
    const dist = _wrapDist(_hero.x, _hero.y, lm.doorX, lm.doorY);
    if (dist < 44) {
      if (typeof enterLandmark === "function") enterLandmark(lm.id);
      return;
    }
    _routeToPoint(lm.doorX, lm.doorY, lm.id, lm.node, null);
  }

  function triggerInteract() {
    if (_sceneMode !== "world") return;
    if (_nearLandmark && typeof enterLandmark === "function") {
      if (typeof sfx !== "undefined") sfx.tap();
      enterLandmark(_nearLandmark.id);
      return;
    }
    if (_nearDictee) {
      if (typeof sfx !== "undefined") sfx.tap();
      if (typeof openDicteeList === "function") {
        openDicteeList(_nearDictee.id);
      } else if (typeof enterLandmark === "function") {
        enterLandmark("dictees");
      }
    }
  }

  function setJoystick(dx, dy) {
    _joyX = Math.max(-1, Math.min(1, Number(dx) || 0));
    _joyY = Math.max(-1, Math.min(1, Number(dy) || 0));
    if (Math.abs(_joyX) > 0.08 || Math.abs(_joyY) > 0.08) {
      _walkQueue = [];
      _pendingEnterId = null;
      _pendingDicteeId = null;
      if (_targetRing) _targetRing.setAttribute("visibility", "hidden");
    }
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
