/* =========================================================================
   AVATAR & BELT SVG RENDERER + VECTOR PETS + PET STUDIO & WISHLIST SHOP
   ========================================================================= */
const BELT_ORDER = [
  "blanche", "jaune", "orange", "rose",
  "vert-clair", "vert-fonce", "bleu-clair", "bleu-fonce",
  "violette", "marron", "noire"
];

const BELT_PALETTE = {
  "blanche": { fill: "#FFFFFF", stroke: "#94A3B8", text: "#1E293B" },
  "jaune": { fill: "#FACC15", stroke: "#CA8A04", text: "#713F12" },
  "orange": { fill: "#FB923C", stroke: "#C2410C", text: "#FFFFFF" },
  "rose": { fill: "#F472B6", stroke: "#BE185D", text: "#FFFFFF" },
  "vert-clair": { fill: "#86EFAC", stroke: "#16A34A", text: "#14532D" },
  "vert-fonce": { fill: "#15803D", stroke: "#14532D", text: "#FFFFFF" },
  "bleu-clair": { fill: "#38BDF8", stroke: "#0284C7", text: "#FFFFFF" },
  "bleu-fonce": { fill: "#1D4ED8", stroke: "#1E3A8A", text: "#FFFFFF" },
  "violette": { fill: "#7C3AED", stroke: "#5B21B6", text: "#FFFFFF" },
  "marron": { fill: "#92400E", stroke: "#451A03", text: "#FFFFFF" },
  "noire": { fill: "#1E293B", stroke: "#0F172A", text: "#F8FAFC" }
};

const PET_SPECIES_DEFAULTS = {
  "pet-chaton": { name: "Azuro", furColor: "#38BDF8", pattern: "pat-ventre", accessory: "pacc-none" },
  "pet-chouette": { name: "Plume", furColor: "#FDE68A", pattern: "pat-ventre", accessory: "pacc-none" },
  "pet-renard": { name: "Flamme", furColor: "#FB923C", pattern: "pat-ventre", accessory: "pacc-none" },
  "pet-panda": { name: "Bambou", furColor: "#FDE68A", pattern: "pat-uni", accessory: "pacc-none" },
  "pet-licorne": { name: "Céleste", furColor: "#38BDF8", pattern: "pat-ventre", accessory: "pacc-none" },
  "pet-dragon": { name: "Saphir", furColor: "#38BDF8", pattern: "pat-ventre", accessory: "pacc-none" }
};

const PET_ANCHORS = {
  "pet-chaton": { headX: 48, headY: 25, eyeY: 44, eyeDx: 10, neckY: 62, wingX: 48, wingY: 64 },
  "pet-chouette": { headX: 50, headY: 25, eyeY: 43, eyeDx: 10, neckY: 61, wingX: 50, wingY: 62 },
  "pet-renard": { headX: 47, headY: 24, eyeY: 43, eyeDx: 9.5, neckY: 61, wingX: 46, wingY: 64 },
  "pet-panda": { headX: 50, headY: 24, eyeY: 44, eyeDx: 10.5, neckY: 62, wingX: 50, wingY: 64 },
  "pet-licorne": { headX: 49, headY: 23, eyeY: 44, eyeDx: 10, neckY: 62, wingX: 48, wingY: 64 },
  "pet-dragon": { headX: 48, headY: 23, eyeY: 43, eyeDx: 10, neckY: 61, wingX: 48, wingY: 63 }
};

function renderBeltSvg(beltKey, earned = true) {
  const pal = BELT_PALETTE[beltKey] || BELT_PALETTE.blanche;
  const fill = earned ? pal.fill : "#E2E8F0";
  const stroke = earned ? pal.stroke : "#94A3B8";
  const opacity = earned ? "1" : "0.52";
  return `<svg viewBox="0 0 120 76" xmlns="http://www.w3.org/2000/svg" style="opacity:${opacity};">
    <path d="M12 24 Q60 12 108 24 L108 36 Q60 25 12 36 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M52 30 L34 64 L48 68 L62 34 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M68 30 L86 64 L72 68 L58 34 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="49" y="19" width="22" height="19" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="3"/>
    ${earned ? '<circle cx="96" cy="14" r="7" fill="#FDE047" stroke="#D97706" stroke-width="2"/>' : ""}
  </svg>`;
}

function getShopItem(id) {
  if (typeof SHOP_DATA === "undefined" || !SHOP_DATA || !Array.isArray(SHOP_DATA.items)) return null;
  return SHOP_DATA.items.find((it) => it.id === id) || null;
}

function getHighestEarnedBelt() {
  if (typeof state === "undefined" || !state || !state.beltsProgress) return null;
  let highestIdx = -1;
  const all = [
    ...((typeof HOMOPHONES_DATA !== "undefined" && HOMOPHONES_DATA?.belts) || []),
    ...((typeof CONJUGAISON_DATA !== "undefined" && CONJUGAISON_DATA?.belts) || []),
    ...((typeof GRAMMAIRE_DATA !== "undefined" && GRAMMAIRE_DATA?.belts) || [])
  ];
  all.forEach((b) => {
    if (state.beltsProgress[b.id]?.passed) {
      const idx = BELT_ORDER.indexOf(b.belt);
      if (idx > highestIdx) highestIdx = idx;
    }
  });
  return highestIdx >= 0 ? BELT_ORDER[highestIdx] : null;
}

function getPetCustom(petId) {
  const pid = (petId && PET_SPECIES_DEFAULTS[petId]) ? petId : "pet-chaton";
  const def = PET_SPECIES_DEFAULTS[pid];
  const saved = (typeof state !== "undefined" && state && state.petCustoms && state.petCustoms[pid]) ? state.petCustoms[pid] : {};
  return {
    name: saved.name || def.name,
    furColor: saved.furColor || def.furColor,
    pattern: saved.pattern || def.pattern,
    accessory: saved.accessory || def.accessory
  };
}

function getPetColorMeta(hexColor) {
  const list = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA && Array.isArray(HOUSE_DATA.petColors)) ? HOUSE_DATA.petColors : [];
  const low = String(hexColor || "").toLowerCase();
  const found = list.find((c) => String(c.color || "").toLowerCase() === low);
  if (found) {
    return {
      main: found.color,
      belly: found.belly || "#F8FAFC",
      shade: found.shade || "#1E293B",
      isGalaxy: found.id === "pcol-galaxie"
    };
  }
  return { main: hexColor || "#38BDF8", belly: "#E0F2FE", shade: "#0284C7", isGalaxy: false };
}

function renderPetPatternLayer(patternId, colMeta, bodyCx, bodyCy, headCx, headCy, isOwl = false) {
  let out = "";
  if (patternId === "pat-ventre") {
    if (isOwl) {
      out += `<ellipse cx="${bodyCx}" cy="${bodyCy + 5}" rx="13" ry="15" fill="${colMeta.belly}"/>
        <path d="M${bodyCx - 7} ${bodyCy - 1} Q${bodyCx - 3} ${bodyCy + 3} ${bodyCx} ${bodyCy - 1} Q${bodyCx + 3} ${bodyCy + 3} ${bodyCx + 7} ${bodyCy - 1}" fill="none" stroke="${colMeta.shade}" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
        <path d="M${bodyCx - 6} ${bodyCy + 6} Q${bodyCx - 2} ${bodyCy + 10} ${bodyCx} ${bodyCy + 6} Q${bodyCx + 2} ${bodyCy + 10} ${bodyCx + 6} ${bodyCy + 6}" fill="none" stroke="${colMeta.shade}" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>`;
    } else {
      out += `<ellipse cx="${bodyCx}" cy="${bodyCy + 2}" rx="10.5" ry="12" fill="${colMeta.belly}"/>`;
    }
  } else if (patternId === "pat-rayures") {
    out += `<path d="M${headCx - 3} ${headCy - 17} L${headCx - 2} ${headCy - 10} M${headCx} ${headCy - 18} L${headCx} ${headCy - 9} M${headCx + 3} ${headCy - 17} L${headCx + 2} ${headCy - 10}" stroke="${colMeta.shade}" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
      <path d="M${bodyCx - 14} ${bodyCy - 4} Q${bodyCx - 8} ${bodyCy - 2} ${bodyCx - 5} ${bodyCy - 5}" fill="none" stroke="${colMeta.shade}" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>
      <path d="M${bodyCx + 14} ${bodyCy - 4} Q${bodyCx + 8} ${bodyCy - 2} ${bodyCx + 5} ${bodyCy - 5}" fill="none" stroke="${colMeta.shade}" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>`;
  } else if (patternId === "pat-taches") {
    out += `<circle cx="${bodyCx - 7}" cy="${bodyCy + 3}" r="5.2" fill="${colMeta.belly}" opacity="0.9"/>
      <circle cx="${bodyCx + 7}" cy="${bodyCy - 2}" r="4.5" fill="${colMeta.shade}" opacity="0.45"/>
      <circle cx="${headCx - 11}" cy="${headCy - 7}" r="4.8" fill="${colMeta.shade}" opacity="0.38"/>`;
  } else if (patternId === "pat-coeurs") {
    const hx = bodyCx;
    const hy = bodyCy + 3;
    out += `<path d="M${hx} ${hy + 5} C${hx - 7} ${hy} ${hx - 7} ${hy - 6} ${hx} ${hy - 2} C${hx + 7} ${hy - 6} ${hx + 7} ${hy} ${hx} ${hy + 5} Z" fill="#FB7185" stroke="#FFF" stroke-width="0.9"/>
      <circle cx="${headCx + 12}" cy="${headCy - 9}" r="2.2" fill="#FDA4AF"/>`;
  } else if (patternId === "pat-etoiles") {
    out += `<polygon points="${bodyCx},${bodyCy - 4} ${bodyCx + 2},${bodyCy + 1} ${bodyCx + 7},${bodyCy + 2} ${bodyCx + 2.5},${bodyCy + 4.5} ${bodyCx + 4},${bodyCy + 9.5} ${bodyCx},${bodyCy + 6.5} ${bodyCx - 4},${bodyCy + 9.5} ${bodyCx - 2.5},${bodyCy + 4.5} ${bodyCx - 7},${bodyCy + 2} ${bodyCx - 2},${bodyCy + 1}" fill="#FDE047" stroke="#F59E0B" stroke-width="0.8"/>
      <polygon points="${headCx},${headCy - 14} ${headCx + 1.5},${headCy - 11} ${headCx + 4.5},${headCy - 10.5} ${headCx + 2},${headCy - 8.5} ${headCx + 2.8},${headCy - 5.5} ${headCx},${headCy - 7.2} ${headCx - 2.8},${headCy - 5.5} ${headCx - 2},${headCy - 8.5} ${headCx - 4.5},${headCy - 10.5} ${headCx - 1.5},${headCy - 11}" fill="#FDE047"/>`;
  }
  if (colMeta.isGalaxy) {
    out += `<circle cx="${bodyCx - 9}" cy="${bodyCy - 7}" r="1.4" fill="#FDE047"/><circle cx="${bodyCx + 8}" cy="${bodyCy + 7}" r="1.3" fill="#FFF"/>
      <circle cx="${headCx - 13}" cy="${headCy - 10}" r="1.2" fill="#FDE047"/><circle cx="${headCx + 14}" cy="${headCy - 6}" r="1.5" fill="#7DD3FC"/>`;
  }
  return out;
}

function renderPetAccessoryLayer(accId, anchor, frontOnly = false) {
  const a = anchor;
  if (!accId || accId === "pacc-none") return "";
  if (!frontOnly) {
    if (accId === "pacc-ailes") {
      return `<g opacity="0.92">
        <path d="M${a.wingX - 10} ${a.wingY - 2} C${a.wingX - 38} ${a.wingY - 26} ${a.wingX - 42} ${a.wingY + 4} ${a.wingX - 15} ${a.wingY + 8} Z" fill="#BAE6FD" stroke="#38BDF8" stroke-width="1.6"/>
        <path d="M${a.wingX - 12} ${a.wingY + 4} C${a.wingX - 33} ${a.wingY + 4} ${a.wingX - 32} ${a.wingY + 22} ${a.wingX - 12} ${a.wingY + 13} Z" fill="#E0F2FE" stroke="#38BDF8" stroke-width="1.4"/>
        <path d="M${a.wingX + 10} ${a.wingY - 2} C${a.wingX + 38} ${a.wingY - 26} ${a.wingX + 42} ${a.wingY + 4} ${a.wingX + 15} ${a.wingY + 8} Z" fill="#BAE6FD" stroke="#38BDF8" stroke-width="1.6"/>
        <path d="M${a.wingX + 12} ${a.wingY + 4} C${a.wingX + 33} ${a.wingY + 4} ${a.wingX + 32} ${a.wingY + 22} ${a.wingX + 12} ${a.wingY + 13} Z" fill="#E0F2FE" stroke="#38BDF8" stroke-width="1.4"/>
      </g>`;
    }
    return "";
  }
  if (accId === "pacc-clochette") {
    return `<path d="M${a.headX - 15} ${a.neckY - 2} Q${a.headX} ${a.neckY + 7} ${a.headX + 15} ${a.neckY - 2}" fill="none" stroke="#EF4444" stroke-width="4.2" stroke-linecap="round"/>
      <circle cx="${a.headX}" cy="${a.neckY + 5}" r="4.8" fill="#FACC15" stroke="#B45309" stroke-width="1.4"/>
      <circle cx="${a.headX - 1.3}" cy="${a.neckY + 3.8}" r="1.2" fill="#FEF9C3"/>`;
  }
  if (accId === "pacc-noeud") {
    return `<g transform="translate(${a.headX}, ${a.neckY + 2})">
      <polygon points="0,0 -11,-5 -11,5" fill="#EC4899" stroke="#9D174D" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="0,0 11,-5 11,5" fill="#EC4899" stroke="#9D174D" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="3.4" fill="#F9A8D4" stroke="#9D174D" stroke-width="1.2"/>
    </g>`;
  }
  if (accId === "pacc-echarpe") {
    return `<path d="M${a.headX - 17} ${a.neckY - 2} Q${a.headX} ${a.neckY + 8} ${a.headX + 17} ${a.neckY - 2} Q${a.headX + 16} ${a.neckY + 6} ${a.headX} ${a.neckY + 11} Q${a.headX - 16} ${a.neckY + 6} ${a.headX - 17} ${a.neckY - 2} Z" fill="#F43F5E" stroke="#9F1239" stroke-width="1.4"/>
      <path d="M${a.headX + 5} ${a.neckY + 6} L${a.headX + 12} ${a.neckY + 20} L${a.headX + 4} ${a.neckY + 21} L${a.headX - 1} ${a.neckY + 7} Z" fill="#FB7185" stroke="#9F1239" stroke-width="1.3"/>
      <line x1="${a.headX + 4}" y1="${a.neckY + 14}" x2="${a.headX + 10}" y2="${a.neckY + 14}" stroke="#FEF3C7" stroke-width="2"/>`;
  }
  if (accId === "pacc-lunettes") {
    return `<g fill="rgba(255,255,255,0.22)" stroke="#1E293B" stroke-width="2">
      <circle cx="${a.headX - a.eyeDx}" cy="${a.eyeY}" r="7.2"/>
      <circle cx="${a.headX + a.eyeDx}" cy="${a.eyeY}" r="7.2"/>
      <line x1="${a.headX - a.eyeDx + 7.2}" y1="${a.eyeY}" x2="${a.headX + a.eyeDx - 7.2}" y2="${a.eyeY}"/>
    </g>`;
  }
  if (accId === "pacc-bandeau") {
    return `<path d="M${a.headX - 20} ${a.eyeY - 12} Q${a.headX} ${a.eyeY - 17} ${a.headX + 20} ${a.eyeY - 12} L${a.headX + 19} ${a.eyeY - 7} Q${a.headX} ${a.eyeY - 12} ${a.headX - 19} ${a.eyeY - 7} Z" fill="#EF4444" stroke="#991B1B" stroke-width="1.3"/>
      <circle cx="${a.headX}" cy="${a.eyeY - 11.5}" r="3.2" fill="#FDE047" stroke="#B45309" stroke-width="1"/>`;
  }
  if (accId === "pacc-chapeau") {
    return `<g transform="translate(${a.headX}, ${a.headY}) rotate(-6)">
      <ellipse cx="0" cy="3" rx="20" ry="5" fill="#4C1D95" stroke="#1E1B4B" stroke-width="1.4"/>
      <polygon points="-12,3 2,-19 12,3" fill="#6D28D9" stroke="#1E1B4B" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="-11" y="-2" width="22" height="3.8" rx="1.5" fill="#FACC15"/>
      <circle cx="1" cy="-9" r="2" fill="#FDE047"/>
    </g>`;
  }
  if (accId === "pacc-couronne") {
    return `<g transform="translate(${a.headX}, ${a.headY + 1})">
      <polygon points="-12,2 -14,-11 -5,-4 0,-14 5,-4 14,-11 12,2" fill="#FACC15" stroke="#B45309" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="0" cy="-4" r="2.2" fill="#EC4899"/>
      <circle cx="-7" cy="-2" r="1.4" fill="#38BDF8"/>
      <circle cx="7" cy="-2" r="1.4" fill="#38BDF8"/>
    </g>`;
  }
  return "";
}

function renderPetInnerSvg(petId, customCfg = null) {
  const pid = (petId && PET_SPECIES_DEFAULTS[petId]) ? petId : "pet-chaton";
  const base = getPetCustom(pid);
  const cfg = Object.assign({}, base, customCfg || {});
  const col = getPetColorMeta(cfg.furColor);
  const pat = cfg.pattern || "pat-ventre";
  const acc = cfg.accessory || "pacc-none";
  const anchor = PET_ANCHORS[pid] || PET_ANCHORS["pet-chaton"];
  const backAcc = renderPetAccessoryLayer(acc, anchor, false);
  const frontAcc = renderPetAccessoryLayer(acc, anchor, true);

  let bodySvg = "";
  if (pid === "pet-chaton") {
    bodySvg = `
      <ellipse cx="48" cy="89" rx="23" ry="5.5" fill="rgba(15,23,42,0.13)"/>
      ${backAcc}
      <path d="M62 76 Q85 72 82 51 Q80 41 73 43" fill="none" stroke="#1E293B" stroke-width="11" stroke-linecap="round"/>
      <path d="M62 76 Q85 72 82 51 Q80 41 73 43" fill="none" stroke="${col.main}" stroke-width="7.2" stroke-linecap="round"/>
      ${pat === "pat-ventre" ? '<circle cx="74" cy="43" r="3.4" fill="' + col.belly + '"/>' : ""}
      <ellipse cx="48" cy="71" rx="18" ry="17" fill="${col.main}" stroke="#1E293B" stroke-width="2"/>
      ${renderPetPatternLayer(pat, col, 48, 71, 48, 44)}
      <ellipse cx="39" cy="84" rx="6.2" ry="4.5" fill="${pat === "pat-ventre" ? col.belly : col.main}" stroke="#1E293B" stroke-width="1.8"/>
      <ellipse cx="57" cy="84" rx="6.2" ry="4.5" fill="${pat === "pat-ventre" ? col.belly : col.main}" stroke="#1E293B" stroke-width="1.8"/>
      <polygon points="27,42 24,16 44,29" fill="${col.main}" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="29,38 28,22 40,30" fill="#FDA4AF"/>
      <polygon points="69,42 72,16 52,29" fill="${col.main}" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="67,38 68,22 56,30" fill="#FDA4AF"/>
      <ellipse cx="48" cy="45" rx="24" ry="20" fill="${col.main}" stroke="#1E293B" stroke-width="2"/>
      ${pat === "pat-rayures" ? `<path d="M44 27 L45 34 M48 26 L48 35 M52 27 L51 34" stroke="${col.shade}" stroke-width="2" stroke-linecap="round" opacity="0.72"/>` : ""}
      ${pat === "pat-ventre" ? `<ellipse cx="48" cy="53" rx="10" ry="6.5" fill="${col.belly}"/>` : ""}
      <ellipse cx="32" cy="50" rx="4.2" ry="2.6" fill="#FDA4AF" opacity="0.75"/>
      <ellipse cx="64" cy="50" rx="4.2" ry="2.6" fill="#FDA4AF" opacity="0.75"/>
      <circle cx="38" cy="44" r="4.8" fill="#0F172A"/><circle cx="39.6" cy="42.2" r="1.8" fill="#FFF"/><circle cx="37" cy="45.8" r="0.9" fill="#FFF"/>
      <circle cx="58" cy="44" r="4.8" fill="#0F172A"/><circle cx="59.6" cy="42.2" r="1.8" fill="#FFF"/><circle cx="57" cy="45.8" r="0.9" fill="#FFF"/>
      <polygon points="45.5,49 50.5,49 48,52" fill="#FB7185"/>
      <path d="M43.5 54 Q46 57 48 53 Q50 57 52.5 54" fill="none" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="21" y1="46" x2="31" y2="48" stroke="#1E293B" stroke-width="1.3" stroke-linecap="round"/>
      <line x1="20" y1="51" x2="30" y2="51" stroke="#1E293B" stroke-width="1.3" stroke-linecap="round"/>
      <line x1="75" y1="46" x2="65" y2="48" stroke="#1E293B" stroke-width="1.3" stroke-linecap="round"/>
      <line x1="76" y1="51" x2="66" y2="51" stroke="#1E293B" stroke-width="1.3" stroke-linecap="round"/>
      ${frontAcc}
    `;
  } else if (pid === "pet-chouette") {
    bodySvg = `
      <ellipse cx="50" cy="89" rx="22" ry="5" fill="rgba(15,23,42,0.12)"/>
      ${backAcc}
      <line x1="26" y1="86" x2="74" y2="86" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M40 83 L38 88 M43 83 L43 88 M57 83 L57 88 M60 83 L62 88" stroke="#F59E0B" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="30,31 25,18 39,25" fill="${col.shade}" stroke="#1E293B" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="70,31 75,18 61,25" fill="${col.shade}" stroke="#1E293B" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="50" cy="59" rx="23" ry="26" fill="${col.main}" stroke="#1E293B" stroke-width="2"/>
      <path d="M27 52 Q21 67 31 76 Q34 65 32 54 Z" fill="${col.shade}" stroke="#1E293B" stroke-width="1.6"/>
      <path d="M73 52 Q79 67 69 76 Q66 65 68 54 Z" fill="${col.shade}" stroke="#1E293B" stroke-width="1.6"/>
      ${renderPetPatternLayer(pat, col, 50, 62, 50, 42, true)}
      <path d="M31 44 A11 11 0 1 1 50 38 A11 11 0 1 1 69 44 Q50 56 31 44 Z" fill="${col.belly}" stroke="#1E293B" stroke-width="1.5"/>
      <circle cx="40" cy="43" r="6.8" fill="#FFF" stroke="#1E293B" stroke-width="1.6"/>
      <circle cx="60" cy="43" r="6.8" fill="#FFF" stroke="#1E293B" stroke-width="1.6"/>
      <circle cx="40" cy="43" r="4.3" fill="#0F172A"/><circle cx="41.4" cy="41.4" r="1.6" fill="#FFF"/>
      <circle cx="60" cy="43" r="4.3" fill="#0F172A"/><circle cx="61.4" cy="41.4" r="1.6" fill="#FFF"/>
      <polygon points="47,47 53,47 50,53" fill="#F59E0B" stroke="#92400E" stroke-width="1.2" stroke-linejoin="round"/>
      ${frontAcc}
    `;
  } else if (pid === "pet-renard") {
    bodySvg = `
      <ellipse cx="48" cy="89" rx="24" ry="5.5" fill="rgba(15,23,42,0.13)"/>
      ${backAcc}
      <path d="M58 76 Q89 74 87 47 Q84 35 72 40 Q68 56 60 68 Z" fill="${col.main}" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
      <path d="M84 44 Q87 38 78 39 Q74 44 76 49 Z" fill="${col.belly}"/>
      <ellipse cx="46" cy="71" rx="17" ry="17" fill="${col.main}" stroke="#1E293B" stroke-width="2"/>
      ${renderPetPatternLayer(pat, col, 46, 71, 47, 44)}
      <ellipse cx="38" cy="84" rx="5.5" ry="4" fill="${col.shade}" stroke="#1E293B" stroke-width="1.6"/>
      <ellipse cx="55" cy="84" rx="5.5" ry="4" fill="${col.shade}" stroke="#1E293B" stroke-width="1.6"/>
      <polygon points="27,40 23,14 43,27" fill="${col.main}" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="28,35 26,19 39,28" fill="${col.belly}"/>
      <polygon points="67,40 71,14 51,27" fill="${col.main}" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="66,35 68,19 55,28" fill="${col.belly}"/>
      <ellipse cx="47" cy="44" rx="23" ry="19" fill="${col.main}" stroke="#1E293B" stroke-width="2"/>
      <path d="M25 46 Q35 59 47 59 Q59 59 69 46 Q60 51 47 47 Q34 51 25 46 Z" fill="${col.belly}"/>
      <circle cx="37.5" cy="43" r="4.4" fill="#0F172A"/><circle cx="39" cy="41.4" r="1.6" fill="#FFF"/>
      <circle cx="56.5" cy="43" r="4.4" fill="#0F172A"/><circle cx="58" cy="41.4" r="1.6" fill="#FFF"/>
      <ellipse cx="32" cy="49" rx="3.5" ry="2.2" fill="#FDA4AF" opacity="0.7"/>
      <ellipse cx="62" cy="49" rx="3.5" ry="2.2" fill="#FDA4AF" opacity="0.7"/>
      <circle cx="47" cy="51" r="3" fill="#0F172A"/>
      <path d="M43 54.5 Q47 57.5 51 54.5" fill="none" stroke="#1E293B" stroke-width="1.5" stroke-linecap="round"/>
      ${frontAcc}
    `;
  } else if (pid === "pet-panda") {
    bodySvg = `
      <ellipse cx="50" cy="89" rx="24" ry="5.5" fill="rgba(15,23,42,0.13)"/>
      ${backAcc}
      <ellipse cx="50" cy="70" rx="20" ry="18" fill="${col.belly}" stroke="#1E293B" stroke-width="2"/>
      <path d="M31 64 Q50 70 69 64 L68 74 Q50 78 32 74 Z" fill="${col.main}" opacity="0.88"/>
      ${renderPetPatternLayer(pat, col, 50, 71, 50, 44)}
      <ellipse cx="33" cy="71" rx="6.5" ry="9" transform="rotate(20 33 71)" fill="${col.shade}" stroke="#1E293B" stroke-width="1.6"/>
      <ellipse cx="67" cy="71" rx="6.5" ry="9" transform="rotate(-20 67 71)" fill="${col.shade}" stroke="#1E293B" stroke-width="1.6"/>
      <ellipse cx="40" cy="84" rx="7" ry="5" fill="${col.shade}" stroke="#1E293B" stroke-width="1.8"/>
      <ellipse cx="60" cy="84" rx="7" ry="5" fill="${col.shade}" stroke="#1E293B" stroke-width="1.8"/>
      <circle cx="30" cy="26" r="8.5" fill="${col.shade}" stroke="#1E293B" stroke-width="1.8"/>
      <circle cx="70" cy="26" r="8.5" fill="${col.shade}" stroke="#1E293B" stroke-width="1.8"/>
      <ellipse cx="50" cy="44" rx="24" ry="20" fill="${col.belly}" stroke="#1E293B" stroke-width="2"/>
      <ellipse cx="39" cy="44" rx="7.2" ry="6" transform="rotate(-18 39 44)" fill="${col.main}" stroke="#1E293B" stroke-width="1.2"/>
      <ellipse cx="61" cy="44" rx="7.2" ry="6" transform="rotate(18 61 44)" fill="${col.main}" stroke="#1E293B" stroke-width="1.2"/>
      <circle cx="39.5" cy="44" r="4" fill="#0F172A"/><circle cx="40.8" cy="42.5" r="1.5" fill="#FFF"/>
      <circle cx="60.5" cy="44" r="4" fill="#0F172A"/><circle cx="61.8" cy="42.5" r="1.5" fill="#FFF"/>
      <ellipse cx="32" cy="51" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.7"/>
      <ellipse cx="68" cy="51" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.7"/>
      <ellipse cx="50" cy="50" rx="3.2" ry="2.2" fill="#1E293B"/>
      <path d="M45 54 Q50 58 55 54" fill="none" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M74 79 L80 61" stroke="#16A34A" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="81" cy="64" rx="4.5" ry="2" transform="rotate(-25 81 64)" fill="#22C55E"/>
      ${frontAcc}
    `;
  } else if (pid === "pet-licorne") {
    bodySvg = `
      <ellipse cx="48" cy="89" rx="23" ry="5.5" fill="rgba(15,23,42,0.13)"/>
      ${backAcc}
      <path d="M62 72 Q84 72 80 51 Q76 45 71 53 Q68 62 60 66 Z" fill="#F472B6" stroke="#9D174D" stroke-width="1.5"/>
      <path d="M64 74 Q82 74 78 58" fill="none" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="48" cy="70" rx="18" ry="17" fill="${col.main}" stroke="#1E293B" stroke-width="2"/>
      ${renderPetPatternLayer(pat, col, 48, 70, 49, 44)}
      <rect x="34" y="76" width="8" height="10" rx="4" fill="${col.main}" stroke="#1E293B" stroke-width="1.8"/>
      <rect x="54" y="76" width="8" height="10" rx="4" fill="${col.main}" stroke="#1E293B" stroke-width="1.8"/>
      <rect x="34" y="83" width="8" height="4" rx="2" fill="#FACC15" stroke="#B45309" stroke-width="1.2"/>
      <rect x="54" y="83" width="8" height="4" rx="2" fill="#FACC15" stroke="#B45309" stroke-width="1.2"/>
      <path d="M27 36 Q18 45 25 56 Q20 50 28 45 Z" fill="#A855F7"/>
      <path d="M68 35 Q76 43 72 55" fill="none" stroke="#EC4899" stroke-width="5" stroke-linecap="round"/>
      <polygon points="31,35 28,16 42,27" fill="${col.main}" stroke="#1E293B" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="67,35 70,16 56,27" fill="${col.main}" stroke="#1E293B" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="49" cy="45" rx="22" ry="19" fill="${col.main}" stroke="#1E293B" stroke-width="2"/>
      <ellipse cx="49" cy="53" rx="12" ry="7.5" fill="${col.belly}"/>
      <polygon points="44.5,27 49,7 53.5,27" fill="#FACC15" stroke="#B45309" stroke-width="1.6" stroke-linejoin="round"/>
      <line x1="46" y1="21" x2="52" y2="19" stroke="#B45309" stroke-width="1.3"/>
      <line x1="47" y1="15" x2="51" y2="14" stroke="#B45309" stroke-width="1.3"/>
      <path d="M40 27 Q49 20 59 27 Q54 32 49 29 Q44 32 40 27 Z" fill="#F472B6"/>
      <circle cx="39" cy="44" r="4.5" fill="#0F172A"/><circle cx="40.5" cy="42.4" r="1.7" fill="#FFF"/>
      <circle cx="59" cy="44" r="4.5" fill="#0F172A"/><circle cx="60.5" cy="42.4" r="1.7" fill="#FFF"/>
      <ellipse cx="33" cy="50" rx="3.5" ry="2.2" fill="#FDA4AF" opacity="0.75"/>
      <ellipse cx="65" cy="50" rx="3.5" ry="2.2" fill="#FDA4AF" opacity="0.75"/>
      <circle cx="45" cy="52" r="1.2" fill="#9D174D"/><circle cx="53" cy="52" r="1.2" fill="#9D174D"/>
      <path d="M45 56 Q49 59 53 56" fill="none" stroke="#1E293B" stroke-width="1.5" stroke-linecap="round"/>
      ${frontAcc}
    `;
  } else {
    // pet-dragon
    bodySvg = `
      <ellipse cx="48" cy="89" rx="24" ry="5.5" fill="rgba(15,23,42,0.13)"/>
      ${backAcc}
      <path d="M30 56 C12 40 12 66 28 70 Z" fill="${col.shade}" stroke="#1E293B" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M66 56 C84 40 84 66 68 70 Z" fill="${col.shade}" stroke="#1E293B" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M62 76 Q85 75 84 55" fill="none" stroke="#1E293B" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M62 76 Q85 75 84 55" fill="none" stroke="${col.main}" stroke-width="6" stroke-linecap="round"/>
      <polygon points="84,48 90,56 79,56" fill="#FACC15" stroke="#1E293B" stroke-width="1.3"/>
      <ellipse cx="48" cy="70" rx="18" ry="17" fill="${col.main}" stroke="#1E293B" stroke-width="2"/>
      ${renderPetPatternLayer(pat, col, 48, 71, 48, 44)}
      <line x1="40" y1="67" x2="56" y2="67" stroke="${col.shade}" stroke-width="1.3" opacity="0.45"/>
      <line x1="39" y1="73" x2="57" y2="73" stroke="${col.shade}" stroke-width="1.3" opacity="0.45"/>
      <ellipse cx="39" cy="84" rx="6" ry="4.5" fill="${col.main}" stroke="#1E293B" stroke-width="1.8"/>
      <ellipse cx="57" cy="84" rx="6" ry="4.5" fill="${col.main}" stroke="#1E293B" stroke-width="1.8"/>
      <polygon points="34,27 30,13 40,22" fill="#FACC15" stroke="#B45309" stroke-width="1.4" stroke-linejoin="round"/>
      <polygon points="62,27 66,13 56,22" fill="#FACC15" stroke="#B45309" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="48" cy="44" rx="23" ry="19" fill="${col.main}" stroke="#1E293B" stroke-width="2"/>
      <ellipse cx="48" cy="51" rx="13" ry="7.5" fill="${col.belly}"/>
      <circle cx="38" cy="43" r="4.5" fill="#0F172A"/><circle cx="39.5" cy="41.4" r="1.7" fill="#FFF"/>
      <circle cx="58" cy="43" r="4.5" fill="#0F172A"/><circle cx="59.5" cy="41.4" r="1.7" fill="#FFF"/>
      <circle cx="44" cy="49.5" r="1.4" fill="${col.shade}"/><circle cx="52" cy="49.5" r="1.4" fill="${col.shade}"/>
      <path d="M41 54 Q48 59 55 54" fill="none" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/>
      ${frontAcc}
    `;
  }
  return bodySvg;
}

function renderPetSvg(petId, customCfg = null, size = 100) {
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${renderPetInnerSvg(petId, customCfg)}</svg>`;
}

function renderAvatarHeldItemSvg(itemId) {
  switch (itemId) {
    case "item-loupe":
      return `<g transform="translate(166,158) rotate(-18)">
        <line x1="0" y1="8" x2="0" y2="24" stroke="#78350F" stroke-width="6" stroke-linecap="round"/>
        <circle cx="0" cy="-4" r="13" fill="#BAE6FD" stroke="#B45309" stroke-width="4"/>
        <path d="M-6 -9 Q-2 -13 4 -10" fill="none" stroke="#FFF" stroke-width="2.5" stroke-linecap="round"/>
      </g>`;
    case "item-epee":
      return `<g transform="translate(168,155) rotate(22)">
        <rect x="-4" y="-22" width="8" height="30" rx="2" fill="#FACC15" stroke="#1E293B" stroke-width="1.8"/>
        <polygon points="-4,-22 4,-22 0,-31" fill="#FDE68A" stroke="#1E293B" stroke-width="1.5"/>
        <polygon points="-2,-27 2,-27 0,-31" fill="#1E293B"/>
        <rect x="-11" y="7" width="22" height="5" rx="2.5" fill="#EC4899" stroke="#1E293B" stroke-width="1.5"/>
        <rect x="-3" y="12" width="6" height="9" rx="2" fill="#78350F"/>
      </g>`;
    case "item-bouclier":
      return `<g transform="translate(166,162)">
        <path d="M-15 -16 L15 -16 L15 0 Q15 16 0 22 Q-15 16 -15 0 Z" fill="#4F46E5" stroke="#FACC15" stroke-width="3.5"/>
        <polygon points="0,-9 2.5,-2 9,-2 4,2 6,8 0,4 -6,8 -4,2 -9,-2 -2.5,-2" fill="#FDE047"/>
      </g>`;
    case "item-livre":
      return `<g transform="translate(164,162) rotate(-8)">
        <rect x="-15" y="-14" width="30" height="26" rx="4" fill="#7C3AED" stroke="#1E1B4B" stroke-width="2"/>
        <rect x="-12" y="-14" width="5" height="26" fill="#5B21B6"/>
        <polygon points="2,-6 4,-1 9,-1 5,2 6,7 2,4 -2,7 -1,2 -5,-1 0,-1" fill="#FDE047"/>
      </g>`;
    case "item-lanterne":
      return `<g transform="translate(167,160)">
        <line x1="0" y1="-20" x2="0" y2="-13" stroke="#78350F" stroke-width="2.5"/>
        <rect x="-11" y="-13" width="22" height="24" rx="8" fill="#EF4444" stroke="#FACC15" stroke-width="2.5"/>
        <ellipse cx="0" cy="-1" rx="6" ry="8" fill="#FEF08A"/>
      </g>`;
    case "item-baguette":
      return `<g transform="translate(166,162) rotate(24)">
        <line x1="0" y1="-12" x2="0" y2="24" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
        <polygon points="0,-24 4,-14 14,-13 6,-6 9,4 0,-2 -9,4 -6,-6 -14,-13 -4,-14" fill="#FDE047" stroke="#D97706" stroke-width="1.6"/>
      </g>`;
    case "item-parchemin":
      return `<g transform="translate(165,163) rotate(12)">
        <rect x="-12" y="-16" width="24" height="30" rx="4" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/>
        <rect x="-15" y="-18" width="30" height="6" rx="3" fill="#F59E0B" stroke="#92400E" stroke-width="1.5"/>
        <rect x="-15" y="10" width="30" height="6" rx="3" fill="#F59E0B" stroke="#92400E" stroke-width="1.5"/>
        <line x1="-6" y1="-6" x2="6" y2="-6" stroke="#92400E" stroke-width="2"/>
        <line x1="-6" y1="1" x2="6" y2="1" stroke="#92400E" stroke-width="2"/>
      </g>`;
    case "item-etoile":
      return `<g transform="translate(166,158)">
        <polygon points="0,-20 5,-6 19,-6 8,3 12,17 0,9 -12,17 -8,3 -19,-6 -5,-6" fill="#FDE047" stroke="#F59E0B" stroke-width="2"/>
        <circle cx="-12" cy="18" r="3" fill="#38BDF8"/><circle cx="14" cy="-14" r="2.5" fill="#EC4899"/>
      </g>`;
    case "item-plume":
    default:
      return `<g transform="translate(166,160) rotate(20)">
        <path d="M0 20 Q-2 -8 8 -24 Q16 -8 4 14 Z" fill="#FACC15" stroke="#B45309" stroke-width="1.8"/>
        <line x1="0" y1="24" x2="6" y2="-20" stroke="#92400E" stroke-width="2.2" stroke-linecap="round"/>
      </g>`;
  }
}

function renderAvatarCharacterSvg(avatarCfg, beltOverride = undefined) {
  const cfg = avatarCfg || {};
  const skin = getShopItem(cfg.skin)?.color || "#FAD2B4";
  const hairCol = getShopItem(cfg.hairColor)?.color || "#6B3F24";
  const hairStyle = getShopItem(cfg.hair)?.style || "bob";
  const outfitId = cfg.outfit || "outfit-apprentie";
  const hatId = cfg.hat || "hat-none";
  const itemId = cfg.item || "item-plume";
  const beltKey = beltOverride !== undefined ? beltOverride : getHighestEarnedBelt();

  let hairBack = "";
  if (hairStyle === "long") {
    hairBack = `<rect x="54" y="54" width="92" height="92" rx="36" fill="${hairCol}"/>`;
  } else if (hairStyle === "pigtails") {
    hairBack = `<circle cx="44" cy="96" r="18" fill="${hairCol}"/><circle cx="156" cy="96" r="18" fill="${hairCol}"/>`;
  } else if (hairStyle === "bun") {
    hairBack = `<circle cx="100" cy="34" r="20" fill="${hairCol}"/>`;
  } else if (hairStyle === "braid") {
    hairBack = `<path d="M62 84 Q42 126 52 162" stroke="${hairCol}" stroke-width="18" stroke-linecap="round" fill="none"/>
      <circle cx="52" cy="162" r="6" fill="#EC4899"/>`;
  } else if (hairStyle === "waves") {
    hairBack = `<path d="M54 64 Q42 96 52 124 Q42 146 56 158 L144 158 Q158 146 148 124 Q158 96 146 64 Z" fill="${hairCol}"/>`;
  }

  const outfitColors = {
    "outfit-apprentie": { body: "#6366F1", trim: "#E0E7FF" },
    "outfit-kimono": { body: "#FFFFFF", trim: "#334155" },
    "outfit-cape": { body: "#0284C7", trim: "#F59E0B" },
    "outfit-veste-ciel": { body: "#38BDF8", trim: "#FFFFFF" },
    "outfit-robe": { body: "#EC4899", trim: "#FDE047" },
    "outfit-armure": { body: "#F59E0B", trim: "#FEF3C7" },
    "outfit-magicienne": { body: "#7C3AED", trim: "#FDE047" },
    "outfit-princesse": { body: "#A855F7", trim: "#BAE6FD" },
    "outfit-galactique": { body: "#0F172A", trim: "#38BDF8" }
  };
  const oc = outfitColors[outfitId] || outfitColors["outfit-apprentie"];
  const capeSvg = (outfitId === "outfit-cape" || outfitId === "outfit-magicienne" || outfitId === "outfit-princesse")
    ? `<path d="M52 132 L34 198 L166 198 L148 132 Z" fill="${outfitId === "outfit-magicienne" ? "#5B21B6" : outfitId === "outfit-princesse" ? "#7E22CE" : "#0369A1"}"/>`
    : "";
  const beltPal = beltKey ? (BELT_PALETTE[beltKey] || BELT_PALETTE.blanche) : null;
  const outfitSvg = `${capeSvg}
    <path d="M52 198 Q54 134 100 134 Q146 134 148 198 Z" fill="${oc.body}" stroke="#1E293B" stroke-width="2.5"/>
    <path d="M80 136 L100 156 L120 136" fill="none" stroke="${oc.trim}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${(outfitId === "outfit-robe" || outfitId === "outfit-magicienne" || outfitId === "outfit-princesse") ? '<polygon points="100,164 103,172 111,172 105,177 107,185 100,180 93,185 95,177 89,172 97,172" fill="#FDE047"/>' : ""}
    ${beltPal ? `<rect x="58" y="172" width="84" height="12" rx="5" fill="${beltPal.fill}" stroke="${beltPal.stroke}" stroke-width="2"/>
      <rect x="93" y="170" width="14" height="16" rx="4" fill="${beltPal.fill}" stroke="${beltPal.stroke}" stroke-width="2"/>` : ""}
  `;

  let hairFront = `<path d="M58 84 Q60 40 100 40 Q140 40 142 84 Q125 66 100 68 Q75 66 58 84 Z" fill="${hairCol}"/>`;
  if (hairStyle === "short") {
    hairFront = `<path d="M58 82 Q60 40 100 38 Q140 40 142 82 Q126 62 100 64 Q74 62 58 82 Z" fill="${hairCol}"/>`;
  }

  let hatSvg = "";
  if (hatId === "hat-bandeau") {
    hatSvg = `<rect x="57" y="59" width="86" height="13" rx="6" fill="#EF4444"/><circle cx="100" cy="65.5" r="5" fill="#FDE047"/>`;
  } else if (hatId === "hat-lunettes") {
    hatSvg = `<rect x="68" y="81" width="26" height="18" rx="6" fill="none" stroke="#1E293B" stroke-width="3.5"/>
      <rect x="106" y="81" width="26" height="18" rx="6" fill="none" stroke="#1E293B" stroke-width="3.5"/>
      <line x1="94" y1="89" x2="106" y2="89" stroke="#1E293B" stroke-width="3.5"/>`;
  } else if (hatId === "hat-beret") {
    hatSvg = `<ellipse cx="102" cy="46" rx="42" ry="16" fill="#EC4899" transform="rotate(-10 102 46)"/>
      <line x1="100" y1="26" x2="103" y2="33" stroke="#9D174D" stroke-width="4" stroke-linecap="round"/>`;
  } else if (hatId === "hat-fleurs") {
    hatSvg = `<g>
      <circle cx="72" cy="52" r="8" fill="#F472B6"/><circle cx="72" cy="52" r="3" fill="#FDE047"/>
      <circle cx="90" cy="44" r="8.5" fill="#38BDF8"/><circle cx="90" cy="44" r="3.2" fill="#FEF08A"/>
      <circle cx="110" cy="44" r="8.5" fill="#A855F7"/><circle cx="110" cy="44" r="3.2" fill="#FEF08A"/>
      <circle cx="128" cy="52" r="8" fill="#FB7185"/><circle cx="128" cy="52" r="3" fill="#FDE047"/>
    </g>`;
  } else if (hatId === "hat-oreilles") {
    hatSvg = `<polygon points="62,56 54,22 82,42" fill="#1E293B"/><polygon points="138,56 146,22 118,42" fill="#1E293B"/>
      <polygon points="64,51 59,30 77,42" fill="#F9A8D4"/><polygon points="136,51 141,30 123,42" fill="#F9A8D4"/>`;
  } else if (hatId === "hat-sorciere") {
    hatSvg = `<ellipse cx="100" cy="50" rx="50" ry="11" fill="#4C1D95"/>
      <polygon points="74,50 102,8 128,50" fill="#6D28D9"/><rect x="77" y="42" width="46" height="6" fill="#F59E0B"/>`;
  } else if (hatId === "hat-aviatrice") {
    hatSvg = `<path d="M56 80 Q58 34 100 34 Q142 34 144 80 L138 60 Q100 48 62 60 Z" fill="#92400E"/>
      <rect x="70" y="46" width="24" height="13" rx="5" fill="#BAE6FD" stroke="#451A03" stroke-width="2.5"/>
      <rect x="106" y="46" width="24" height="13" rx="5" fill="#BAE6FD" stroke="#451A03" stroke-width="2.5"/>`;
  } else if (hatId === "hat-diademe") {
    hatSvg = `<path d="M68 48 Q100 22 132 48 L120 52 Q100 38 80 52 Z" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>
      <polygon points="100,22 106,33 100,44 94,33" fill="#38BDF8" stroke="#0369A1" stroke-width="1.5"/>`;
  } else if (hatId === "hat-couronne") {
    hatSvg = `<polygon points="68,48 72,22 88,36 100,16 112,36 128,22 132,48" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/>
      <circle cx="100" cy="36" r="4" fill="#EC4899"/>`;
  }

  return `
    ${hairBack}
    ${outfitSvg}
    <rect x="90" y="122" width="20" height="18" rx="8" fill="${skin}"/>
    <circle cx="100" cy="88" r="40" fill="${skin}" stroke="#1E293B" stroke-width="2.2"/>
    <circle cx="72" cy="98" r="5" fill="#FDA4AF" opacity="0.55"/>
    <circle cx="128" cy="98" r="5" fill="#FDA4AF" opacity="0.55"/>
    <circle cx="84" cy="88" r="5.2" fill="#1E293B"/><circle cx="85.8" cy="86" r="1.8" fill="#FFF"/>
    <circle cx="116" cy="88" r="5.2" fill="#1E293B"/><circle cx="117.8" cy="86" r="1.8" fill="#FFF"/>
    <path d="M88 104 Q100 115 112 104" fill="none" stroke="#9A3412" stroke-width="3.2" stroke-linecap="round"/>
    ${hairFront}
    ${hatSvg}
    ${renderAvatarHeldItemSvg(itemId)}
  `;
}

function renderAvatarSvg(avatarCfg, size = 120, beltOverride = undefined) {
  const cfg = avatarCfg || {};
  const bgId = cfg.bg || "bg-ciel";
  const petId = cfg.pet || "pet-none";

  let bgSvg = `<rect width="200" height="200" rx="34" fill="#E0E7FF"/>`;
  if (bgId === "bg-prairie") {
    bgSvg = `<rect width="200" height="200" rx="34" fill="#DCFCE7"/>
      <path d="M0 154 Q55 135 110 152 T200 148 L200 200 L0 200 Z" fill="#86EFAC"/>
      <circle cx="38" cy="40" r="14" fill="#FDE047"/>`;
  } else if (bgId === "bg-dunes") {
    bgSvg = `<rect width="200" height="200" rx="34" fill="#FEF3C7"/>
      <path d="M0 150 Q65 128 135 148 T200 142 L200 200 L0 200 Z" fill="#FCD34D"/>
      <circle cx="162" cy="40" r="15" fill="#F59E0B"/>`;
  } else if (bgId === "bg-emeraude") {
    bgSvg = `<rect width="200" height="200" rx="34" fill="#CCFBF1"/>
      <path d="M22 200 L22 72 Q100 18 178 72 L178 200 Z" fill="#99F6E4"/>`;
  } else if (bgId === "bg-bibliotheque") {
    bgSvg = `<rect width="200" height="200" rx="34" fill="#FEF3C7"/>
      <rect x="16" y="24" width="38" height="176" rx="4" fill="#B45309" opacity="0.22"/>
      <rect x="146" y="24" width="38" height="176" rx="4" fill="#B45309" opacity="0.22"/>
      <rect x="20" y="54" width="30" height="8" fill="#4F46E5" opacity="0.35"/>
      <rect x="150" y="74" width="30" height="8" fill="#EC4899" opacity="0.35"/>`;
  } else if (bgId === "bg-aurore") {
    bgSvg = `<rect width="200" height="200" rx="34" fill="#0F172A"/>
      <path d="M0 78 Q55 25 115 62 T200 45 L200 95 Q130 120 70 86 T0 110 Z" fill="#2DD4BF" opacity="0.45"/>
      <circle cx="42" cy="36" r="3" fill="#FFF"/><circle cx="152" cy="28" r="2.5" fill="#FDE047"/>`;
  } else if (bgId === "bg-galaxie") {
    bgSvg = `<rect width="200" height="200" rx="34" fill="#312E81"/>
      <circle cx="35" cy="38" r="3" fill="#FDE047"/><circle cx="162" cy="34" r="3.5" fill="#F472B6"/>
      <circle cx="170" cy="95" r="2" fill="#FFF"/><circle cx="28" cy="112" r="2.5" fill="#38BDF8"/>`;
  }

  const petLayer = (petId && petId !== "pet-none")
    ? `<g transform="translate(2, 114) scale(0.82)">${renderPetInnerSvg(petId, getPetCustom(petId))}</g>`
    : "";

  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    ${bgSvg}
    ${renderAvatarCharacterSvg(cfg, beltOverride)}
    ${petLayer}
  </svg>`;
}

let avActiveMode = "avatar";
let activeAvatarCat = "outfit";
let avStudioSpecies = "pet-chaton";

function isShopItemOwned(it) {
  if (!it) return false;
  if (it.starter) return true;
  return Boolean(typeof state !== "undefined" && state.ownedItems && state.ownedItems[it.id]);
}

function isPetStyleOwned(st) {
  if (!st) return false;
  if (st.starter) return true;
  return Boolean(typeof state !== "undefined" && state.ownedPetStyles && state.ownedPetStyles[st.id]);
}

function renderAvatarWishlistSummary() {
  const noteEl = document.getElementById("av-wishlist-note");
  if (!noteEl) return;
  if (typeof state !== "undefined" && state.wishlistItemId && typeof getAnyCatalogItem === "function") {
    const wish = getAnyCatalogItem(state.wishlistItemId);
    if (wish) {
      const missC = Math.max(0, (wish.coins || 0) - (state.coins || 0));
      const missG = Math.max(0, (wish.gems || 0) - (state.gems || 0));
      const ready = missC === 0 && missG === 0;
      noteEl.innerHTML = ready
        ? `⭐ <strong>Objectif prêt :</strong> ${escHtml(wish.name)} ! Tu peux l'acheter maintenant 🎉`
        : `⭐ <strong>Objectif épinglé :</strong> ${escHtml(wish.name)} — manque ${missC ? missC + " 🪙" : ""}${missC && missG ? " + " : ""}${missG ? missG + " 💎" : ""}`;
      return;
    }
  }
  noteEl.textContent = "Astuce : clique sur ⭐ sur un objet verrouillé pour en faire ton objectif d'aventure !";
}

function syncAvatarToWorld() {
  if (typeof World25D !== "undefined" && typeof World25D.refreshAvatarAndPet === "function") {
    World25D.refreshAvatarAndPet();
  }
  if (typeof renderWorldHudMeta === "function") {
    renderWorldHudMeta();
  }
}

function renderAvatarPetStudio() {
  const speciesList = ((typeof SHOP_DATA !== "undefined" && SHOP_DATA?.items) || []).filter((it) => it.cat === "pet" && it.id !== "pet-none");
  if (!speciesList.some((sp) => sp.id === avStudioSpecies)) {
    const eqPet = state.avatar?.pet;
    avStudioSpecies = (eqPet && eqPet !== "pet-none") ? eqPet : "pet-chaton";
  }

  const custom = getPetCustom(avStudioSpecies);
  const speciesObj = getShopItem(avStudioSpecies) || speciesList[0];
  const speciesOwned = isShopItemOwned(speciesObj);
  const speciesEquipped = state.avatar?.pet === avStudioSpecies;

  const prevEl = document.getElementById("pet-studio-preview");
  if (prevEl) {
    prevEl.innerHTML = `${renderPetSvg(avStudioSpecies, custom, 148)}
      <div class="pet-preview-name" style="font-weight:900; font-size:1.05rem; color:var(--ink); margin-top:2px;">${escHtml(custom.name)}</div>
      <div class="subtle-note">${escHtml(speciesObj?.name || "")}</div>`;
  }

  const nameIn = document.getElementById("pet-name-input");
  if (nameIn && document.activeElement !== nameIn && nameIn.value !== custom.name) {
    nameIn.value = custom.name;
  }

  const spRow = document.getElementById("pet-species-row");
  if (spRow) {
    spRow.innerHTML = "";
    speciesList.forEach((sp) => {
      const owned = isShopItemOwned(sp);
      const eq = state.avatar?.pet === sp.id;
      const isSelected = avStudioSpecies === sp.id;
      const isWished = state.wishlistItemId === sp.id;
      const btn = document.createElement("div");
      btn.className = `shop-item-card ${eq ? "equipped" : owned ? "owned" : ""} ${isSelected ? "studio-selected" : ""}`;
      const priceParts = [];
      if (sp.coins) priceParts.push(`${sp.coins} 🪙`);
      if (sp.gems) priceParts.push(`${sp.gems} 💎`);
      btn.innerHTML = `
        <div style="width:62px; height:62px;">${renderPetSvg(sp.id, getPetCustom(sp.id), 62)}</div>
        <strong style="font-size:0.86rem;">${escHtml(getPetCustom(sp.id).name)}</strong>
        <span class="subtle-note" style="font-size:0.74rem;">${escHtml(sp.name)}</span>
        ${eq ? '<span class="step-badge done">Avec moi ✅</span>' : owned ? '<span class="step-badge">Adopté</span>' : `<span class="tier-pill">${priceParts.join(" + ")}</span>`}
      `;
      if (!owned) {
        const pin = document.createElement("button");
        pin.type = "button";
        pin.className = `wishlist-pin-btn ${isWished ? "pinned" : ""}`;
        pin.title = isWished ? "Retirer l'objectif" : "Épingler en objectif";
        pin.textContent = isWished ? "⭐ Objectif" : "☆ Objectif";
        pin.addEventListener("click", (e) => {
          e.stopPropagation();
          if (typeof toggleWishlistItem === "function") toggleWishlistItem(sp.id);
          renderAvatarScreen();
        });
        btn.appendChild(pin);
      }
      btn.addEventListener("click", () => {
        sfx.tap();
        avStudioSpecies = sp.id;
        renderAvatarPetStudio();
      });
      spRow.appendChild(btn);
    });
  }

  const statusEl = document.getElementById("pet-studio-status");
  if (statusEl && speciesObj) {
    statusEl.innerHTML = "";
    const msg = document.createElement("div");
    msg.style.flex = "1";
    if (speciesEquipped) {
      msg.innerHTML = `<strong>💖 ${escHtml(custom.name)} t'accompagne partout</strong> (Carte du Monde, Avatar et Ma Maison) !`;
    } else if (speciesOwned) {
      msg.innerHTML = `<strong>${escHtml(custom.name)} est adopté(e) !</strong> Tu peux l'emmener avec toi quand tu veux.`;
    } else {
      const pTxt = [speciesObj.coins ? `${speciesObj.coins} 🪙` : "", speciesObj.gems ? `${speciesObj.gems} 💎` : ""].filter(Boolean).join(" + ");
      msg.innerHTML = `<strong>Tu prévisualises ${escHtml(custom.name)} (${escHtml(speciesObj.name)})</strong> — adopte-le pour ${pTxt} !`;
    }
    statusEl.appendChild(msg);

    if (!speciesOwned) {
      const canAfford = (state.coins >= (speciesObj.coins || 0)) && (state.gems >= (speciesObj.gems || 0));
      const adoptBtn = document.createElement("button");
      adoptBtn.type = "button";
      adoptBtn.className = `btn btn-sm ${canAfford ? "btn-primary" : "btn-soft"}`;
      adoptBtn.textContent = canAfford ? "🐾 Adopter maintenant !" : "🔒 Gagne des trésors";
      adoptBtn.addEventListener("click", () => {
        if (!canAfford) {
          sfx.ko();
          if (typeof toggleWishlistItem === "function" && state.wishlistItemId !== speciesObj.id) {
            toggleWishlistItem(speciesObj.id);
            renderAvatarScreen();
          }
          return;
        }
        state.coins -= (speciesObj.coins || 0);
        state.gems -= (speciesObj.gems || 0);
        state.ownedItems = state.ownedItems || {};
        state.ownedItems[speciesObj.id] = true;
        state.avatar.pet = speciesObj.id;
        state.petCustoms = state.petCustoms || {};
        state.petCustoms[speciesObj.id] = getPetCustom(speciesObj.id);
        if (state.wishlistItemId === speciesObj.id) state.wishlistItemId = null;
        sfx.win();
        launchConfetti();
        saveState();
        syncAvatarToWorld();
        checkBadges();
        updateTopbar();
        renderAvatarScreen();
      });
      statusEl.appendChild(adoptBtn);
    } else if (!speciesEquipped) {
      const eqBtn = document.createElement("button");
      eqBtn.type = "button";
      eqBtn.className = "btn btn-good btn-sm";
      eqBtn.textContent = `🐾 Emmener ${custom.name}`;
      eqBtn.addEventListener("click", () => {
        state.avatar.pet = speciesObj.id;
        sfx.ok();
        saveState();
        syncAvatarToWorld();
        updateTopbar();
        renderAvatarScreen();
      });
      statusEl.appendChild(eqBtn);
    } else {
      const soloBtn = document.createElement("button");
      soloBtn.type = "button";
      soloBtn.className = "btn btn-soft btn-sm";
      soloBtn.textContent = "Laisser se reposer";
      soloBtn.addEventListener("click", () => {
        state.avatar.pet = "pet-none";
        sfx.tap();
        saveState();
        syncAvatarToWorld();
        updateTopbar();
        renderAvatarScreen();
      });
      statusEl.appendChild(soloBtn);
    }
  }

  // Helper to render style rows (colors, patterns, accessories)
  const renderStyleRow = (containerId, list, fieldKey, isColor) => {
    const row = document.getElementById(containerId);
    if (!row) return;
    row.innerHTML = "";
    list.forEach((st) => {
      const owned = isPetStyleOwned(st);
      const selected = isColor
        ? String(custom.furColor || "").toLowerCase() === String(st.color || "").toLowerCase()
        : custom[fieldKey] === st.id;
      const canAfford = (state.coins >= (st.coins || 0)) && (state.gems >= (st.gems || 0));
      const isWished = state.wishlistItemId === st.id;

      const card = document.createElement("button");
      card.type = "button";
      card.className = `pet-swatch-btn ${selected ? "equipped" : owned ? "owned" : ""}`;
      const priceParts = [];
      if (st.coins) priceParts.push(`${st.coins} 🪙`);
      if (st.gems) priceParts.push(`${st.gems} 💎`);
      const visual = isColor
        ? `<span class="swatch-dot" style="background:${st.color};"></span>`
        : `<span style="font-size:1.35rem;">${escHtml(st.emoji || "✨")}</span>`;
      const badge = selected
        ? `<span class="step-badge done">Choisi ✅</span>`
        : owned
          ? `<span class="step-badge">Mettre</span>`
          : `<span class="tier-pill ${canAfford ? "tier-1" : ""}">${priceParts.join(" + ")}</span>`;
      card.innerHTML = `${visual}<span style="font-weight:850; font-size:0.8rem;">${escHtml(st.name)}</span>${badge}`;

      if (!owned) {
        const pin = document.createElement("span");
        pin.className = `wishlist-pin-btn ${isWished ? "pinned" : ""}`;
        pin.textContent = isWished ? "⭐" : "☆";
        pin.title = isWished ? "Retirer l'objectif" : "Épingler en objectif";
        pin.addEventListener("click", (e) => {
          e.stopPropagation();
          if (typeof toggleWishlistItem === "function") toggleWishlistItem(st.id);
          renderAvatarScreen();
        });
        card.appendChild(pin);
      }

      card.addEventListener("click", () => {
        if (!owned) {
          if (!canAfford) {
            sfx.ko();
            return;
          }
          state.coins -= (st.coins || 0);
          state.gems -= (st.gems || 0);
          state.ownedPetStyles = state.ownedPetStyles || {};
          state.ownedPetStyles[st.id] = true;
          if (state.wishlistItemId === st.id) state.wishlistItemId = null;
          sfx.win();
          launchConfetti();
        } else {
          sfx.tap();
        }
        state.petCustoms = state.petCustoms || {};
        state.petCustoms[avStudioSpecies] = getPetCustom(avStudioSpecies);
        state.petCustoms[avStudioSpecies][fieldKey] = isColor ? st.color : st.id;
        saveState();
        syncAvatarToWorld();
        updateTopbar();
        renderAvatarScreen();
      });
      row.appendChild(card);
    });
  };

  const hd = (typeof HOUSE_DATA !== "undefined" && HOUSE_DATA) ? HOUSE_DATA : {};
  renderStyleRow("pet-colors-row", hd.petColors || [], "furColor", true);
  renderStyleRow("pet-patterns-row", hd.petPatterns || [], "pattern", false);
  renderStyleRow("pet-accessories-row", hd.petAccessories || [], "accessory", false);
}

function renderAvatarScreen() {
  const preview = document.getElementById("av-preview-box");
  if (preview) {
    preview.classList.remove("hidden");
    preview.innerHTML = renderAvatarSvg(state.avatar, 210);
  }

  const nameIn = document.getElementById("av-hero-name");
  if (nameIn && document.activeElement !== nameIn && nameIn.value !== state.heroName) {
    nameIn.value = state.heroName || "Exploratrice";
  }
  renderAvatarWishlistSummary();

  const btnAv = document.getElementById("av-mode-avatar");
  const btnPets = document.getElementById("av-mode-pets");
  const paneAv = document.getElementById("av-avatar-pane");
  const panePets = document.getElementById("av-pets-pane");
  const isPets = avActiveMode === "pets";

  if (btnAv) btnAv.classList.toggle("active", !isPets);
  if (btnPets) btnPets.classList.toggle("active", isPets);
  if (paneAv) paneAv.classList.toggle("hidden", isPets);
  if (panePets) panePets.classList.toggle("hidden", !isPets);

  if (isPets) {
    renderAvatarPetStudio();
    return;
  }

  const tabsEl = document.getElementById("av-cat-tabs");
  if (tabsEl) {
    tabsEl.innerHTML = "";
    (SHOP_DATA?.categories || []).forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip-btn ${activeAvatarCat === c.id ? "active" : ""}`;
      btn.textContent = `${c.emoji} ${c.label}`;
      btn.addEventListener("click", () => {
        sfx.tap();
        activeAvatarCat = c.id;
        renderAvatarScreen();
      });
      tabsEl.appendChild(btn);
    });
    if (activeAvatarCat === "pet") {
      const studioJump = document.createElement("button");
      studioJump.type = "button";
      studioJump.className = "btn btn-warn btn-sm";
      studioJump.textContent = "🎨 Ouvrir le Studio Familiers →";
      studioJump.addEventListener("click", () => {
        sfx.tap();
        avActiveMode = "pets";
        renderAvatarScreen();
      });
      tabsEl.appendChild(studioJump);
    }
  }

  const grid = document.getElementById("av-shop-grid");
  if (!grid) return;
  grid.innerHTML = "";
  const items = (SHOP_DATA?.items || []).filter((it) => it.cat === activeAvatarCat);
  items.forEach((it) => {
    const owned = isShopItemOwned(it);
    const equipped = state.avatar && state.avatar[it.cat] === it.id;
    const canAfford = (state.coins >= (it.coins || 0)) && (state.gems >= (it.gems || 0));
    const isWished = state.wishlistItemId === it.id;

    const card = document.createElement("div");
    card.className = `shop-item-card ${equipped ? "equipped" : owned ? "owned" : ""}`;

    let visual = "";
    if (it.cat === "pet" && it.id !== "pet-none") {
      visual = `<div style="width:58px; height:58px;">${renderPetSvg(it.id, getPetCustom(it.id), 58)}</div>`;
    } else if (it.color) {
      visual = `<div class="swatch-dot" style="background:${it.color};"></div>`;
    } else {
      visual = `<div style="font-size:2rem;">${escHtml(it.emoji || "✨")}</div>`;
    }

    let actionTxt = "";
    if (equipped) actionTxt = `<span class="step-badge done">Équipé ✅</span>`;
    else if (owned) actionTxt = `<span class="step-badge">Équiper</span>`;
    else {
      const priceParts = [];
      if (it.coins) priceParts.push(`${it.coins} 🪙`);
      if (it.gems) priceParts.push(`${it.gems} 💎`);
      actionTxt = `<span class="tier-pill ${canAfford ? "tier-1" : ""}">${priceParts.join(" + ")}</span>`;
    }
    card.innerHTML = `${visual}<strong style="font-size:0.88rem;">${escHtml(it.name)}</strong>${actionTxt}`;

    if (!owned) {
      const pinBtn = document.createElement("button");
      pinBtn.type = "button";
      pinBtn.className = `wishlist-pin-btn ${isWished ? "pinned" : ""}`;
      pinBtn.textContent = isWished ? "⭐ Objectif" : "☆ Objectif";
      pinBtn.title = isWished ? "Retirer l'objectif" : "Épingler en objectif";
      pinBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (typeof toggleWishlistItem === "function") toggleWishlistItem(it.id);
        renderAvatarScreen();
      });
      card.appendChild(pinBtn);
    } else if (it.cat === "pet" && it.id !== "pet-none") {
      const custBtn = document.createElement("button");
      custBtn.type = "button";
      custBtn.className = "wishlist-pin-btn";
      custBtn.textContent = "🎨 Personnaliser";
      custBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        sfx.tap();
        openAvatarView("pets", null, it.id);
      });
      card.appendChild(custBtn);
    }

    card.addEventListener("click", () => {
      if (equipped) return;
      if (owned) {
        state.avatar[it.cat] = it.id;
        if (it.cat === "pet" && it.id !== "pet-none") avStudioSpecies = it.id;
        sfx.tap();
        saveState();
        syncAvatarToWorld();
        updateTopbar();
        renderAvatarScreen();
        return;
      }
      if (!canAfford) {
        sfx.ko();
        if (typeof toggleWishlistItem === "function" && state.wishlistItemId !== it.id) {
          toggleWishlistItem(it.id);
          renderAvatarScreen();
        }
        return;
      }
      state.coins -= (it.coins || 0);
      state.gems -= (it.gems || 0);
      state.ownedItems = state.ownedItems || {};
      state.ownedItems[it.id] = true;
      state.avatar[it.cat] = it.id;
      if (it.cat === "pet" && it.id !== "pet-none") {
        avStudioSpecies = it.id;
        state.petCustoms = state.petCustoms || {};
        state.petCustoms[it.id] = getPetCustom(it.id);
      }
      if (state.wishlistItemId === it.id) state.wishlistItemId = null;
      sfx.win();
      launchConfetti();
      checkBadges();
      saveState();
      syncAvatarToWorld();
      updateTopbar();
      renderAvatarScreen();
    });
    grid.appendChild(card);
  });
}

function openAvatarView(mode = "avatar", cat = null, species = null) {
  avActiveMode = mode === "pets" ? "pets" : "avatar";
  if (cat) activeAvatarCat = cat;
  if (species && PET_SPECIES_DEFAULTS[species]) avStudioSpecies = species;
  renderAvatarScreen();
  if (typeof showScreen === "function") showScreen("screen-avatar");
}

function triggerPreviewBounce(el) {
  if (!el) return;
  el.classList.remove("is-bouncing");
  void el.offsetWidth;
  el.classList.add("is-bouncing");
}

function initAvatarModule() {
  const avPrev = document.getElementById("av-preview-box");
  if (avPrev) {
    avPrev.addEventListener("click", () => {
      sfx.ok();
      triggerPreviewBounce(avPrev);
    });
  }
  const petPrev = document.getElementById("pet-studio-preview");
  if (petPrev) {
    petPrev.addEventListener("click", () => {
      sfx.ok();
      triggerPreviewBounce(petPrev);
    });
  }
  const nameIn = document.getElementById("av-hero-name");
  if (nameIn) {
    nameIn.addEventListener("input", () => {
      state.heroName = nameIn.value.trim() || "Exploratrice";
      saveState();
      syncAvatarToWorld();
      updateTopbar();
    });
  }
  const btnAv = document.getElementById("av-mode-avatar");
  if (btnAv) {
    btnAv.addEventListener("click", () => {
      sfx.tap();
      avActiveMode = "avatar";
      renderAvatarScreen();
    });
  }
  const btnPets = document.getElementById("av-mode-pets");
  if (btnPets) {
    btnPets.addEventListener("click", () => {
      sfx.tap();
      avActiveMode = "pets";
      renderAvatarScreen();
    });
  }
  const petNameIn = document.getElementById("pet-name-input");
  if (petNameIn) {
    petNameIn.addEventListener("input", () => {
      state.petCustoms = state.petCustoms || {};
      const cur = getPetCustom(avStudioSpecies);
      const rawVal = petNameIn.value.slice(0, 20);
      cur.name = rawVal.trim() || PET_SPECIES_DEFAULTS[avStudioSpecies]?.name || "Azuro";
      state.petCustoms[avStudioSpecies] = cur;
      saveState();
      syncAvatarToWorld();
      const prevEl = document.getElementById("pet-studio-preview");
      if (prevEl) {
        const titleEl = prevEl.querySelector(".pet-preview-name");
        if (titleEl) titleEl.textContent = cur.name;
      }
    });
    petNameIn.addEventListener("blur", () => {
      const cur = getPetCustom(avStudioSpecies);
      if (petNameIn.value !== cur.name) petNameIn.value = cur.name;
      renderAvatarPetStudio();
    });
  }
}
