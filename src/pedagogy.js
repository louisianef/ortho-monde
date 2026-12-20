/* =========================================================================
   AZURIA PEDAGOGY & NEURAL FRENCH VOICE ENGINE
   - Neural MP3 playback via AUDIO_MANIFEST (fr-FR-DeniseNeural) with seamless
     automatic fallback to expressive Web Speech API
   - Smart French voice selection (prefers Natural/Neural/Google before Hortense)
   - French phonetic TTS normalizer (prevents swallowing isolated "é" as "e")
   - Race-safe Learn card sequencing (word -> astuce) & belt rule narration
   - Kind CM1/CM2 teacher error explainers (Homophones, Conjugaison, Grammaire, Dictées)
   ========================================================================= */

let pedFrVoice = null;
let pedLearnSpeechSeqId = 0;
let pedActiveUtterance = null;
let pedAudioEl = null;
let pedAudioPlayToken = 0;
let pedSpeechChainToken = 0;
let pedSpeechMicroTimer = null;
const pedFailedAudioPaths = new Set();

const PED_PHONETIC_BRACKETS = {
  "é": "son é",
  "er": "son é",
  "ié": "son yé",
  "è": "son è",
  "ê": "son è",
  "ai": "son è",
  "ei": "son è",
  "s": "son sse",
  "ss": "son sse",
  "z": "son zze",
  "f": "son ffe",
  "k": "son ke",
  "kt": "son kte",
  "j": "son je",
  "g": "son gue",
  "m": "son mme",
  "gn": "son gne",
  "o": "son eau",
  "an": "son en",
  "en": "son en",
  "in": "son un",
  "on": "son on",
  "oin": "son oin",
  "eu": "son eux",
  "eur": "son eur",
  "oir": "son oir",
  "ou": "son ou",
  "oi": "son oua",
  "oua": "son oua",
  "ui": "son ui",
  "y": "son ille",
  "aille": "son aille",
  "eil": "son eille",
  "ieu": "son yeu",
  "sion": "son ssion",
  "tion": "son ssion",
  "té": "son té",
  "tié": "son tié",
  "fame": "son fame"
};

const PED_LETTER_SPOKEN = {
  "a": "A", "b": "B", "c": "C", "d": "D", "e": "e", "f": "F",
  "g": "G", "h": "H", "i": "I", "j": "J", "k": "K", "l": "L",
  "m": "M", "n": "N", "o": "O", "p": "P", "q": "Q", "r": "R",
  "s": "S", "t": "T", "u": "U", "v": "V", "w": "W", "x": "X",
  "y": "i grec", "z": "Z",
  "é": "e accent aigu",
  "è": "e accent grave",
  "ê": "e accent circonflexe",
  "ë": "e tréma",
  "à": "a accent grave",
  "â": "a accent circonflexe",
  "î": "i accent circonflexe",
  "ï": "i tréma",
  "ô": "o accent circonflexe",
  "ù": "u accent grave",
  "û": "u accent circonflexe",
  "ç": "c cédille",
  "œ": "o et e collés"
};

const PED_COMPOUND_HYPHEN_WORDS = new Set([
  "grand-mère", "grand-père", "grands-parents", "arrière-plan", "arc-en-ciel",
  "avant-hier", "cache-cache", "porte-monnaie", "rez-de-chaussée", "gratte-ciel",
  "après-midi", "saute-mouton", "contre-sens", "peut-être", "c'est-à-dire",
  "tout-à-fait", "là-bas", "là-haut", "là-dedans", "celui-ci", "celui-là", "celles-ci",
  "celles-là", "ceux-là", "chose-là", "feutres-là", "jour-là", "arbres-là",
  "petit-déjeuner", "petits-enfants", "tee-shirt", "week-end",
  "au-dessus", "au-dessous", "par-dessus", "couvre-chef", "savoir-faire",
  "tout-puissant", "plus-que-parfait", "afin-de", "mets-la",
  "bien-aimée", "main-forte", "pique-niqué", "soleil-levant", "sud-est",
  "est-ce", "est-il", "est-elle", "sont-ils", "sont-elles", "a-t-il", "a-t-elle",
  "peux-tu", "peut-on", "as-tu", "vas-tu", "ont-ils", "penses-tu", "pourrais-tu",
  "veux-tu", "préfères-tu", "pars-tu", "es-tu", "sommes-nous", "avez-vous",
  "fais-tu", "dort-il", "dorment-ils", "joue-t-il", "jouent-ils", "arrête-t-il",
  "restons-nous", "sortent-elles", "faut-il", "prend-il", "écrit-on", "reconnaît-on",
  "appelle-moi", "déplace-toi", "dépêche-toi", "mont-saint-michel", "cale-pieds", "chat-bus",
  "vingt-et-un", "vingt-deux", "vingt-trois", "vingt-quatre", "vingt-cinq", "vingt-six",
  "vingt-sept", "vingt-huit", "vingt-neuf", "trente-deux", "quarante-deux",
  "cinquante-cinq", "soixante-cinq", "soixante-dix", "soixante-treize",
  "dix-sept", "dix-huit", "dix-neuf",
  "quatre-vingt", "quatre-vingts", "quatre-vingt-un", "quatre-vingt-trois",
  "quatre-vingts-trois", "quatres-vingt-trois", "quatre-vingt-dix",
  "deux-cents", "trois-cents", "quatre-cents", "cinq-cent", "cinq-cents",
  "cinqs-cents", "cinq-cent-deux", "six-cents", "sept-cents", "huit-cents",
  "huit-cent-vingt-huit", "neuf-cents",
  "deux-mille", "trois-mille", "dix-mille", "dix-milles", "dixs-mille"
]);

const PED_NUMBER_WORDS = new Set([
  "zéro", "un", "une", "deux", "trois", "quatre", "quatres", "cinq", "cinqs",
  "six", "sept", "huit", "neuf", "dix", "dixs", "onze", "douze", "treize",
  "quatorze", "quinze", "seize", "vingt", "vingts", "trente", "quarante",
  "cinquante", "soixante", "cent", "cents", "mille", "milles", "million", "millions", "et"
]);

const PED_GRAPHEME_TIER1B = new Set([
  "er", "qu", "ch", "ph", "gn", "cl", "pt", "ct", "tr", "sc",
  "tion", "sion", "ation", "ssion",
  "eur", "euse", "eure", "oir", "oire", "oin", "ain", "ein",
  "eille", "aille", "ouille", "eil", "ill", "iau", "ieu", "ier",
  "ière", "ère", "cle", "ple", "ble", "ile", "uire", "ique", "ence", "iste", "ture", "able",
  "em", "am", "om", "im", "ei", "œu",
  "ais", "ait", "aient", "ions", "iez", "rai", "té", "tié",
  "als", "al", "ail", "ir", "re", "ez", "es", "ent", "ant", "ment", "age", "if", "ur", "uis", "uir",
  "eux", "aux", "ine", "aine",
  "th", "xc", "ien", "emm", "omp", "ui", "ie", "el", "ée", "és", "ées"
]);

const PED_GRAPHEME_TIER2 = new Set([
  "au", "eau", "ai", "eu", "ou", "oi", "an", "en", "in", "on", "et", "un",
  "se", "ce", "ge", "de", "me", "si", "co", "con"
]);

const PED_DOUBLE_CONSONANTS = new Set("bcdfghjklmnpqrstvwxz");

function _pedNormSpaces(s) {
  return String(s || "").replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
}

function _pedStripAccents(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function _pedScoreFrenchVoice(v) {
  if (!v) return -999;
  const lang = String(v.lang || "");
  const name = String(v.name || "");
  let score = 0;

  if (/^fr[-_]FR/i.test(lang)) score += 100;
  else if (/^fr/i.test(lang)) score += 45;

  if (/online|natural|neural/i.test(name)) score += 130;
  if (/google/i.test(name)) score += 105;
  if (/\b(denise|eloise|éloïse|henri|amélie|amelie|audrey|thomas|julie|vivienne|remy|rémy|brigitte|alain|claude|celeste|coralie|jerome|sylvie|léa|lea|paul|virginie)\b/i.test(name)) {
    score += 80;
  }
  if (v.localService === false) score += 20;
  if (v.default) score += 5;

  if (/\bhortense\b/i.test(name)) score -= 160;
  if (/\bespeak\b/i.test(name)) score -= 220;
  return score;
}

function getAvailableFrenchVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  try {
    const voices = window.speechSynthesis.getVoices() || [];
    return voices
      .filter((v) => /^fr([_-]|$)/i.test(String(v.lang || "")))
      .slice()
      .sort((a, b) => _pedScoreFrenchVoice(b) - _pedScoreFrenchVoice(a));
  } catch (e) {
    return [];
  }
}

function resolveFrenchVoice() {
  const frVoices = getAvailableFrenchVoices();
  if (!frVoices.length) {
    pedFrVoice = null;
    return null;
  }
  const prefName = (typeof state !== "undefined" && state && state.preferredVoiceName)
    ? String(state.preferredVoiceName).trim()
    : "";
  if (prefName) {
    const chosen = frVoices.find((v) => v.name === prefName || v.voiceURI === prefName);
    if (chosen) {
      pedFrVoice = chosen;
      return pedFrVoice;
    }
  }
  pedFrVoice = frVoices[0];
  return pedFrVoice;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  resolveFrenchVoice();
  try {
    if (typeof window.speechSynthesis.addEventListener === "function") {
      window.speechSynthesis.addEventListener("voiceschanged", resolveFrenchVoice);
    } else if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
      window.speechSynthesis.onvoiceschanged = resolveFrenchVoice;
    }
  } catch (e) {}
}

function _pedGetAudioEl() {
  if (pedAudioEl) return pedAudioEl;
  if (typeof document !== "undefined" && typeof document.createElement === "function") {
    try {
      pedAudioEl = document.createElement("audio");
      pedAudioEl.preload = "auto";
      return pedAudioEl;
    } catch (e) {}
  }
  if (typeof window !== "undefined" && typeof window.Audio === "function") {
    try {
      pedAudioEl = new window.Audio();
      return pedAudioEl;
    } catch (e) {}
  }
  return null;
}

function _pedStopAudioEl() {
  pedAudioPlayToken++;
  if (!pedAudioEl) return;
  try {
    pedAudioEl.onended = null;
    pedAudioEl.onerror = null;
    pedAudioEl.pause();
    if (typeof pedAudioEl.removeAttribute === "function") {
      pedAudioEl.removeAttribute("src");
      if (typeof pedAudioEl.load === "function") pedAudioEl.load();
    } else {
      pedAudioEl.src = "";
    }
  } catch (e) {}
}

function _pedClearSpeechTimers() {
  pedSpeechChainToken++;
  if (pedSpeechMicroTimer) {
    clearTimeout(pedSpeechMicroTimer);
    pedSpeechMicroTimer = null;
  }
}

function stopSpeech() {
  pedLearnSpeechSeqId++;
  pedActiveUtterance = null;
  _pedStopAudioEl();
  _pedClearSpeechTimers();
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }
}

function _pedSpellGrapheme(tok) {
  const low = String(tok || "").toLowerCase();
  if (!low) return "";
  const parts = [];
  let i = 0;
  const n = low.length;
  while (i < n) {
    const ch = low[i];
    const spoken = ch === "e" ? "E" : (PED_LETTER_SPOKEN[ch] || ch.toUpperCase());
    if (i + 1 < n && low[i + 1] === ch && PED_DOUBLE_CONSONANTS.has(ch)) {
      parts.push("deux " + spoken);
      i += 2;
    } else {
      parts.push(spoken);
      i += 1;
    }
  }
  return parts.join(", ");
}

function _pedSpellSingleToken(seg, allShort) {
  const low = seg.toLowerCase();
  if (seg.length === 1) {
    if (seg === "É") return "E majuscule accent aigu";
    if (PED_LETTER_SPOKEN[low]) return PED_LETTER_SPOKEN[low];
    return seg.toUpperCase();
  }
  if (seg.length === 2 && low[0] === low[1] && PED_DOUBLE_CONSONANTS.has(low[0])) {
    return "deux " + (PED_LETTER_SPOKEN[low[0]] || low[0].toUpperCase());
  }
  if (seg.length === 2 && /^[A-Z]{2}$/.test(seg)) {
    return (PED_LETTER_SPOKEN[low[0]] || seg[0]) + ", " + (PED_LETTER_SPOKEN[low[1]] || seg[1]);
  }
  if (allShort && seg.length <= 2) {
    return Array.from(low).map((ch) => PED_LETTER_SPOKEN[ch] || ch).join(", ");
  }
  return seg;
}

function _pedApplyOrderedPatterns(s, handlers) {
  const out = [];
  let pos = 0;
  const n = s.length;
  while (pos < n) {
    let bestIdx = -1;
    let bestMatch = null;
    let bestEnd = -1;
    let bestFn = null;
    for (let idx = 0; idx < handlers.length; idx++) {
      const rx = handlers[idx][0];
      const fn = handlers[idx][1];
      rx.lastIndex = pos;
      const m = rx.exec(s);
      if (m !== null) {
        if (bestMatch === null || m.index < bestMatch.index || (m.index === bestMatch.index && idx < bestIdx)) {
          bestIdx = idx;
          bestMatch = m;
          bestEnd = rx.lastIndex;
          bestFn = fn;
        }
      }
    }
    if (bestMatch === null) {
      out.push(s.slice(pos));
      break;
    }
    out.push(s.slice(pos, bestMatch.index));
    out.push(bestFn(bestMatch, out.join("")));
    pos = bestEnd;
  }
  return out.join("");
}

function _pedConvertHyphenSpelling(match) {
  const clean = match.replace(/^«\s*|\s*»$/g, "").trim();
  const lowFull = clean.toLowerCase();
  if (PED_COMPOUND_HYPHEN_WORDS.has(lowFull)) return clean;
  if (/-t-(?:il|elle|on|en)$/i.test(lowFull)) return clean;

  const parts = clean.split("-");
  if (parts.some((p) => !p)) return clean;
  if (parts.every((p) => PED_NUMBER_WORDS.has(p.toLowerCase()))) return clean;
  if (
    parts.length === 2
    && !match.startsWith("«")
    && parts[0].length >= 3
    && /^(?:je|tu|il|elle|on|nous|vous|ils|elles|moi|toi|là)$/i.test(parts[1])
  ) {
    return clean;
  }

  const allShort = parts.every((p) => p.length <= 2);
  const hasCapsMark = parts.some((p) => p.length >= 2 && /^[A-Z]+$/.test(p));
  const hasIsolatedEAccent = parts.some((p) => /^[éèêÉ]$/.test(p));
  const hasSingleMidVowel = parts.length === 3 && parts[1].length === 1;
  const hasSingleChar = parts.some((p) => p.length === 1);
  const hasDoubleCons = parts.some(
    (p) => p.length === 2 && p[0].toLowerCase() === p[1].toLowerCase() && PED_DOUBLE_CONSONANTS.has(p[0].toLowerCase())
  );

  if (hasSingleChar || hasCapsMark || hasIsolatedEAccent || hasSingleMidVowel || hasDoubleCons) {
    return parts.map((p) => _pedSpellSingleToken(p, allShort)).join(", ");
  }
  return parts.join(", ");
}

function prepareFrenchForTts(text, opts = {}) {
  if (!text) return "";
  let s = String(text).normalize("NFC");

  // Strip emojis and UI symbols that confuse French TTS
  s = s.replace(/•••/g, "quelque chose");
  s = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, " ");
  s = s.replace(/[✅❌⚡🎯🔥🔔🔇🐢🐇🔒⭐☆💡🔎💬✍️📘✨🏆🥋🎁🪙💎⚠️•]/g, " ");

  // Convert phonetic brackets [x] vs grammar highlight brackets [...]
  s = s.replace(
    /\b(?:([Ll]e|[Dd]u|[Uu]n|[Cc]e|[Aa]u)(?:\s+(doux|vrai|bon|seul|même|autre))?\s+)?[Ss]on\s+\[(?!(?:é|er|ER|è|ê)\])([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)\]/g,
    (_, rawDet, rawAdj, p) => {
      const det = String(rawDet || "").trim().toLowerCase();
      const adj = String(rawAdj || "").trim().toLowerCase();
      const key = p.toLowerCase();
      const spoken = PED_PHONETIC_BRACKETS[key] || `son ${p}`;
      if (adj) return `${det} ${adj} ${spoken}`;
      if (det === "un" || det === "du" || det === "ce" || det === "au") {
        return `${det} ${spoken}`;
      }
      return `le ${spoken}`;
    }
  );
  s = s.replace(
    /(^|[\s(])[Ee]n\s+\[(?!(?:é|er|ER|è|ê)\])([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)\]/g,
    (_, pre, p) => {
      const key = p.toLowerCase();
      if (PED_PHONETIC_BRACKETS[key]) {
        return `${pre}avec le ${PED_PHONETIC_BRACKETS[key]}`;
      }
      return `${pre}en ${p}`;
    }
  );
  s = s.replace(/\[(?!(?:é|er|ER|è|ê)\])([^\[\]]+)\]/g, (_, rawInner) => {
    const inner = String(rawInner || "").trim();
    const key = inner.toLowerCase();
    return PED_PHONETIC_BRACKETS[key] || inner;
  });

  let explainedAiguOnce = Boolean(opts && opts.skipExample);
  let explainedGraveOnce = Boolean(opts && opts.skipExample);

  const extractKeepPrefix = (accPre) => {
    if (!accPre) return "";
    let keep = "";
    if (accPre.startsWith("un ")) keep += "un ";
    const mPos = accPre.match(/sur\s+((?:(?:le|la|l')\s+)?(?:premier|second|deuxième|dernier)\s+)/);
    if (mPos) {
      keep += /^[Ll]'/.test(accPre) ? mPos[1] : ("sur " + mPos[1]);
    }
    return keep;
  };

  const extractKeepObligatoire = (accPre) => {
    return (accPre && /obligatoire/i.test(accPre)) ? " obligatoire" : "";
  };

  // Left-to-right pass for É, é, [é], [ER], [er], -é (strictly case-sensitive on É vs é)
  const rxEQuoted = /((?:[Uu]n\s+|[Ll]')?[Aa]ccent\s+[Aa]igu(?:\s+(?:[Oo]bligatoire|OBLIGATOIRE))?(?:\s+[Ss]ur(?:\s+(?:le|la|l'))?(?:\s+(?:premier|second|deuxième|dernier))?)?\s+)?«\s*É\s*»(?:\s+avec\s+(?:un\s+|l')?[Aa]ccent\s+[Aa]igu|\s+[Aa]ccent\s+[Aa]igu)?(?:\s*\(\s*(?:[Ll]e\s+)?[Ss]on\s+é(?:\s*,)?\s+comme\s+dans\s+(?:fusée|été)\s*\))?/g;
  const rxEBare = /(^|[\s:(])É(?=$|[\s.,;:!?)])(?:\s+avec\s+(?:un\s+|l')?[Aa]ccent\s+[Aa]igu|\s+[Aa]ccent\s+[Aa]igu)?(?:\s*\(\s*(?:[Ll]e\s+)?[Ss]on\s+é(?:\s*,)?\s+comme\s+dans\s+(?:fusée|été)\s*\))?/g;
  const rxDeuxAigu = /([Dd](?:eux|EUX))\s+accents\s+aigus(?:\s+sur\s+(?:les\s+)?deux)?(?:\s*«\s*é\s*»)?(?:\s+avec\s+(?:un\s+|l')?[Aa]ccent\s+[Aa]igu)?/g;
  const rxLowerEQuoted = /((?:[Uu]n\s+|[Ll]')?[Aa]ccent\s+[Aa]igu(?:\s+(?:[Oo]bligatoire|OBLIGATOIRE))?(?:\s+[Ss]ur(?:\s+(?:le|la|l'))?(?:\s+(?:premier|second|deuxième|dernier))?)?\s+)?«\s*-?é\s*»(?:\s+avec\s+(?:un\s+|l')?[Aa]ccent\s+[Aa]igu|\s+[Aa]ccent\s+[Aa]igu)?(?:\s*\(\s*(?:[Ll]e\s+)?[Ss]on\s+é(?:\s*,)?\s+comme\s+dans\s+(?:fusée|été)\s*\))?/g;
  const rxEBracket = /(?:((?:[Ll]e|[Dd]u|[Uu]n|[Cc]e|[Aa]u)(?:\s+(doux|vrai|bon|seul|même|autre))?\s+)?[Ss]on\s+|([Ee]n)\s+)?\[(?:é|ER|er)\]/g;
  const rxESuffix = /(^|[\s«(])-é(?=$|[\s»).,;!?\/])/g;

  const onEQuoted = (m, built) => {
    const ctxParts = built.slice(-100).toLowerCase().split(/[.!?]/);
    const ctx = ctxParts[ctxParts.length - 1] || "";
    const base = ctx.includes("majuscule") ? "E accent aigu" : "E majuscule accent aigu";
    const accPre = m[1] || "";
    const keep = extractKeepPrefix(accPre);
    const ob = extractKeepObligatoire(accPre);
    if (!explainedAiguOnce) {
      explainedAiguOnce = true;
      return `${keep}${base}${ob}, son é, comme dans fusée,`;
    }
    return `${keep}${base}${ob}`;
  };

  const onEBare = (m, built) => {
    const pre = m[1] || "";
    const ctxParts = (built + pre).slice(-100).toLowerCase().split(/[.!?]/);
    const ctx = ctxParts[ctxParts.length - 1] || "";
    const base = ctx.includes("majuscule") ? "E accent aigu" : "E majuscule accent aigu";
    if (!explainedAiguOnce) {
      explainedAiguOnce = true;
      return `${pre}${base}, son é, comme dans fusée,`;
    }
    return `${pre}${base}`;
  };

  const onDeuxAigu = (m) => {
    const word = m[1] || "deux";
    const head = word[0] === "D" ? "Deux accents aigus" : "deux accents aigus";
    if (!explainedAiguOnce) {
      explainedAiguOnce = true;
      return `${head}, son é, comme dans fusée,`;
    }
    return head;
  };

  const onLowerEQuoted = (m) => {
    const accPre = m[1] || "";
    const keep = extractKeepPrefix(accPre);
    const ob = extractKeepObligatoire(accPre);
    if (!explainedAiguOnce) {
      explainedAiguOnce = true;
      return `${keep}e accent aigu${ob}, son é, comme dans fusée,`;
    }
    return `${keep}e accent aigu${ob}`;
  };

  const onEBracket = (m) => {
    const full = m[0] || "";
    const det = String(m[1] || "").trim().toLowerCase();
    const adj = String(m[2] || "").trim().toLowerCase();
    const enPrep = m[3] || "";
    let prefix = "son ";
    if (enPrep) {
      prefix = "avec le son ";
    } else if (/son/i.test(full)) {
      if (adj) {
        prefix = `${det} ${adj} son `;
      } else {
        prefix = (det === "un" || det === "du" || det === "ce" || det === "au") ? `${det} son ` : "le son ";
      }
    }
    if (!explainedAiguOnce) {
      explainedAiguOnce = true;
      return `${prefix}é, comme dans fusée,`;
    }
    return `${prefix}é`;
  };

  const onESuffix = (m) => {
    const pre = m[1] || "";
    if (!explainedAiguOnce) {
      explainedAiguOnce = true;
      return `${pre}e accent aigu, son é, comme dans fusée,`;
    }
    return `${pre}e accent aigu`;
  };

  s = _pedApplyOrderedPatterns(s, [
    [rxEQuoted, onEQuoted],
    [rxEBare, onEBare],
    [rxDeuxAigu, onDeuxAigu],
    [rxLowerEQuoted, onLowerEQuoted],
    [rxEBracket, onEBracket],
    [rxESuffix, onESuffix]
  ]);

  // Left-to-right pass for è, [è], [ê]
  const rxEGraveQuoted = /((?:[Uu]n\s+|[Ll]')?[Aa]ccent\s+[Gg]rave(?:\s+(?:[Oo]bligatoire|OBLIGATOIRE))?(?:\s+[Ss]ur(?:\s+(?:le|la|l'))?(?:\s+(?:premier|second|deuxième|dernier))?)?\s+)?«\s*è\s*»(?:\s+avec\s+(?:un\s+|l')?[Aa]ccent\s+[Gg]rave|\s+[Aa]ccent\s+[Gg]rave)?(?:\s*\(\s*(?:[Ll]e\s+)?[Ss]on\s+è(?:\s*,)?\s+comme\s+dans\s+flèche\s*\))?/g;
  const rxEGraveBracket = /(?:((?:[Ll]e|[Dd]u|[Uu]n|[Cc]e|[Aa]u)(?:\s+(doux|vrai|bon|seul|même|autre))?\s+)?[Ss]on\s+|([Ee]n)\s+)?\[[èê]\]/g;

  const onEGraveQuoted = (m) => {
    const accPre = m[1] || "";
    const keep = extractKeepPrefix(accPre);
    const ob = extractKeepObligatoire(accPre);
    if (!explainedGraveOnce) {
      explainedGraveOnce = true;
      return `${keep}e accent grave${ob}, son è, comme dans flèche,`;
    }
    return `${keep}e accent grave${ob}`;
  };

  const onEGraveBracket = (m) => {
    const full = m[0] || "";
    const det = String(m[1] || "").trim().toLowerCase();
    const adj = String(m[2] || "").trim().toLowerCase();
    const enPrep = m[3] || "";
    let prefix = "son ";
    if (enPrep) {
      prefix = "avec le son ";
    } else if (/son/i.test(full)) {
      if (adj) {
        prefix = `${det} ${adj} son `;
      } else {
        prefix = (det === "un" || det === "du" || det === "ce" || det === "au") ? `${det} son ` : "le son ";
      }
    }
    if (!explainedGraveOnce) {
      explainedGraveOnce = true;
      return `${prefix}è, comme dans flèche,`;
    }
    return `${prefix}è`;
  };

  s = _pedApplyOrderedPatterns(s, [
    [rxEGraveQuoted, onEGraveQuoted],
    [rxEGraveBracket, onEGraveBracket]
  ]);

  // Remaining non-é/è accent descriptions (avoiding "accent ... accent ...")
  const simpleAccRules = [
    ["à", "(?:[Aa]ccent\\s+)?[Gg]rave", "a accent grave"],
    ["ê", "[Aa]ccent\\s+[Cc]irconflexe", "e accent circonflexe"],
    ["â", "[Aa]ccent\\s+[Cc]irconflexe", "a accent circonflexe"],
    ["ô", "[Aa]ccent\\s+[Cc]irconflexe", "o accent circonflexe"],
    ["î", "[Aa]ccent\\s+[Cc]irconflexe", "i accent circonflexe"],
    ["û", "[Aa]ccent\\s+[Cc]irconflexe", "u accent circonflexe"],
    ["ï", "[Tt]réma", "i tréma"],
    ["ë", "[Tt]réma", "e tréma"],
    ["ç", "[Cc]édille", "c cédille"]
  ];
  for (let idx = 0; idx < simpleAccRules.length; idx++) {
    const ch = simpleAccRules[idx][0];
    const label = simpleAccRules[idx][1];
    const spoken = simpleAccRules[idx][2];
    const rx = new RegExp(
      `((?:[Uu]ne?\\s+|[Ll]a\\s+|[Ll]')?${label}(?:\\s+(?:[Oo]bligatoire|OBLIGATOIRE))?(?:\\s+(?:[Ss]ur|[Ss]ous)(?:\\s+(?:le|la|l'))?(?:\\s+(?:premier|second|deuxième|dernier))?)?\\s+)?«\\s*${ch}\\s*»(?:\\s+avec\\s+(?:une?\\s+|la\\s+|le\\s+|l')?${label}|\\s+${label})?`,
      "g"
    );
    s = s.replace(rx, (_, accPre) => {
      const keep = extractKeepPrefix(accPre || "");
      const ob = extractKeepObligatoire(accPre || "");
      return `${keep}${spoken}${ob}`;
    });
  }

  s = s.replace(/«\s*([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+-[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ-]+)\s*»/g, (m) => _pedConvertHyphenSpelling(m));
  s = s.replace(/«\s*([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)-\s*»/g, "$1");
  s = s.replace(/«\s*œu\s*»(?:\s*\(\s*o\s+et\s+e\s+collés\s*!?\s*\))?/g, "o et e collés, U");
  s = s.replace(/«\s*œ\s*»/g, "o et e collés");

  // Double letters (avoiding "deux deux L")
  s = s.replace(/(?:deux|2|double)\s+«\s*([lnmrstpfcai])\1\s*»/gi, (_, ch) => {
    const low = ch.toLowerCase();
    return "deux " + (PED_LETTER_SPOKEN[low] || low.toUpperCase());
  });
  s = s.replace(/«\s*([lnmrstpfcai])\1\s*»/gi, (_, ch) => {
    const low = ch.toLowerCase();
    return "deux " + (PED_LETTER_SPOKEN[low] || low.toUpperCase());
  });

  // Tier 1a: Hyphenated endings (-ER, -IR, -té/-tié, -eau/-au/-eu, -iss-, etc.)
  s = s.replace(/(^|[\s«(])-iss-(?=$|[\s»).,;!?])/gi, "$1I, deux S");
  s = s.replace(
    /(^|[\s«(])(-[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+(?:\/-?[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)*)(?=$|[\s»).,;!?])/g,
    (full, pre, body) => {
      const chunks = body.split("/").map((p) => p.replace(/^-+/, "")).filter(Boolean);
      if (!chunks.length) return full;
      return pre + chunks.map((c) => _pedSpellGrapheme(c)).join("; ");
    }
  );

  // Hyphenated letter-by-letter or syllabic words outside quotes
  s = s.replace(
    /(^|[^A-Za-zÀ-ÖØ-öø-ÿœŒæÆ])([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{1,8}(?:-[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{1,10}){1,12})(?=[^A-Za-zÀ-ÖØ-öø-ÿœŒæÆ'’]|$)/g,
    (_, pre, tok) => pre + _pedConvertHyphenSpelling(tok)
  );
  s = s.replace(/(^|[\s«(])([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{2,})-(?=$|[\s»),.;!?])/g, "$1$2");

  // Tier 1b + Tier 2: Quoted orthographic graphemes « ... »
  const tier2CueRx = /(?:(?:s['’]écrit|écrit)(?:\s+avec(?:\s+«\s*[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+\s*»\s+(?:et|ou))?)?|finit\s+(?:en|par)|termine\s+(?:en|par)|terminaison(?:\s+en)?|finale(?:\s+en)?|fin\s+en|en\s+[23]\s+lettres|lettres|suivi\s+de|devant|avant|entre(?:\s+«\s*[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+\s*»\s+et)?|change\s+en|ajoute)\s*(?:\([^)]{0,25}\)\s*)?(?:un\s+|une\s+|le\s+|la\s+|l['’]\s*|en\s+)?$/i;
  s = s.replace(/«\s*([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{2,})\s*»/g, (full, tok, offset, whole) => {
    const low = tok.toLowerCase();
    const pre = whole.slice(Math.max(0, offset - 60), offset);
    if (PED_GRAPHEME_TIER1B.has(low)) {
      if (low === "re" && /pr[ée]fixe\s+$/i.test(pre)) return full;
      return _pedSpellGrapheme(tok);
    }
    if (PED_GRAPHEME_TIER2.has(low) && tier2CueRx.test(pre)) {
      return _pedSpellGrapheme(tok);
    }
    return full;
  });

  // Single quoted letters
  s = s.replace(/«\s*y\s*»\s+[Gg]rec/g, "i grec");
  s = s.replace(/«\s*([a-zA-Z])\s*»/g, (_, ch) => {
    const low = ch.toLowerCase();
    if (low === "y") return "i grec";
    if (low === "h") return "ache";
    if (low === "x") return "ixe";
    if (low === "e") return "e";
    return ch;
  });

  // Arrows, equality hints, plus signs, and grammar abbreviations
  s = s.replace(/([.!?])\s*→\s*(?:donc\b\s*)?/gi, "$1 Donc ");
  s = s.replace(/\s*→\s*(?:donc\b\s*)?/gi, ", donc ");
  s = s.replace(/\(\s*=\s*/g, "(soit ");
  s = s.replace(/\s*=\s*/g, " égale ");
  s = s.replace(/\s*\+\s*/g, " plus ");
  s = s.replace(/Attribut du sujet\s*\(AdS\)/gi, "Attribut du sujet");
  s = s.replace(/Compl[ée]ment du nom\s*\(CdN\)/gi, "Complément du nom");
  s = s.replace(/Compl[ée]ment circonstanciel de temps\s*\(CCT\)/gi, "Complément circonstanciel de temps");
  s = s.replace(/Compl[ée]ment circonstanciel de lieu\s*\(CCL\)/gi, "Complément circonstanciel de lieu");
  s = s.replace(/Compl[ée]ment circonstanciel de mani[èe]re\s*\(CCM\)/gi, "Complément circonstanciel de manière");
  s = s.replace(/Compl[ée]ment circonstanciel de cause\s*\(CCC\)/gi, "Complément circonstanciel de cause");
  s = s.replace(/\bCCT\b/g, "complément circonstanciel de temps");
  s = s.replace(/\bCCL\b/g, "complément circonstanciel de lieu");
  s = s.replace(/\bCCM\b/g, "complément circonstanciel de manière");
  s = s.replace(/\bCCC\b/g, "complément circonstanciel de cause");
  s = s.replace(/\bAdS\b/g, "attribut du sujet");
  s = s.replace(/\bCdN\b/g, "complément du nom");
  s = s.replace(/\bCOD\b/g, "C O D");
  s = s.replace(/\bCOI\b/g, "C O I");
  s = s.replace(/\bGS\b/g, "groupe sujet");

  // Clean remaining guillemets, brackets, parentheses spacing
  s = s.replace(/[«»\[\]]/g, " ");
  s = s.replace(/\(\s*/g, ", ");
  s = s.replace(/\s*\)/g, ", ");
  s = s.replace(/\s*:\s*/g, " : ");
  s = s.replace(/\s*,\s*,+/g, ",");
  s = s.replace(/([.!?:;])\s*,+\s*/g, "$1 ");
  s = s.replace(/^\s*,\s*/, "");
  s = s.replace(/\s+([,.;:!?])/g, "$1");
  s = s.replace(/\bson\s+son\b/gi, "son");
  s = s.replace(/\bi\s+grec\s+grec\b/gi, "i grec");
  s = s.replace(/\s{2,}/g, " ").trim();
  s = s.replace(/,+\s*([.!?;:]|$)/g, "$1");
  return s;
}

function _pedSplitSpeechChunks(text) {
  const raw = String(text || "").trim();
  if (!raw) return [];
  const sentences = raw.split(/(?<=[.!?])\s+/).map((seg) => seg.trim()).filter(Boolean);
  if (sentences.length <= 1) return [raw];
  const merged = [];
  for (let i = 0; i < sentences.length; i++) {
    const seg = sentences[i];
    if (merged.length > 0 && seg.length < 14 && merged[merged.length - 1].length < 140) {
      merged[merged.length - 1] += " " + seg;
    } else if (merged.length > 0 && merged[merged.length - 1].length < 16) {
      merged[merged.length - 1] += " " + seg;
    } else {
      merged.push(seg);
    }
  }
  return merged.length ? merged : [raw];
}

function _pedSpeakChunksWithUtterance(chunks, isSlow, chainToken, onEndCb, onErrorCb) {
  let idx = 0;
  const speakNext = () => {
    if (chainToken !== pedSpeechChainToken) return;
    if (idx >= chunks.length) {
      if (onEndCb) onEndCb();
      return;
    }
    const u = new SpeechSynthesisUtterance(chunks[idx]);
    pedActiveUtterance = u;
    u.lang = "fr-FR";
    const voice = pedFrVoice || resolveFrenchVoice();
    if (voice) u.voice = voice;
    u.rate = isSlow ? 0.80 : 0.98;
    u.pitch = 1.0;

    u.onend = () => {
      if (pedActiveUtterance === u) pedActiveUtterance = null;
      if (chainToken !== pedSpeechChainToken) return;
      idx++;
      if (idx < chunks.length) {
        pedSpeechMicroTimer = setTimeout(() => {
          pedSpeechMicroTimer = null;
          speakNext();
        }, 75);
      } else if (onEndCb) {
        onEndCb();
      }
    };

    u.onerror = () => {
      if (pedActiveUtterance === u) pedActiveUtterance = null;
      if (chainToken !== pedSpeechChainToken) return;
      if (onErrorCb) onErrorCb();
    };

    window.speechSynthesis.speak(u);
  };
  speakNext();
}

function playAudioKey(category, id, opts = {}) {
  const voiceEnabled = (typeof state === "undefined" || !state) ? true : (state.voiceEnabled !== false);
  if (!voiceEnabled && !opts.ignoreMute) return false;

  const onEndCb = typeof opts.onend === "function"
    ? opts.onend
    : (typeof opts.onEnd === "function" ? opts.onEnd : null);
  const runFallback = () => {
    if (typeof opts.fallbackFn === "function") {
      try {
        return Boolean(opts.fallbackFn());
      } catch (e) {
        return false;
      }
    }
    return false;
  };

  if (!opts.fromSequence) {
    pedLearnSpeechSeqId++;
  }
  if (!opts.keepQueue) {
    _pedStopAudioEl();
    _pedClearSpeechTimers();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  const manifest = (typeof AUDIO_MANIFEST !== "undefined" && AUDIO_MANIFEST) ? AUDIO_MANIFEST : null;
  const relPath = (manifest && category && id && manifest[category] && manifest[category][id])
    ? String(manifest[category][id])
    : "";

  if (!relPath || pedFailedAudioPaths.has(relPath)) {
    return runFallback();
  }

  const el = _pedGetAudioEl();
  if (!el) {
    return runFallback();
  }

  const token = ++pedAudioPlayToken;
  const isSlow = Boolean(opts.forceSlow || (typeof state !== "undefined" && state && state.speechSlow));
  const rate = isSlow ? 0.82 : 1.0;

  let settled = false;
  const triggerFallback = (keepCache = false) => {
    if (settled || token !== pedAudioPlayToken) return;
    settled = true;
    try {
      el.onended = null;
      el.onerror = null;
    } catch (e) {}
    if (!keepCache) pedFailedAudioPaths.add(relPath);
    runFallback();
  };

  try {
    el.onended = () => {
      if (settled || token !== pedAudioPlayToken) return;
      settled = true;
      el.onended = null;
      el.onerror = null;
      if (onEndCb) onEndCb();
    };
    el.onerror = () => triggerFallback(false);
    if ("preservesPitch" in el) el.preservesPitch = true;
    if ("mozPreservesPitch" in el) el.mozPreservesPitch = true;
    if ("webkitPreservesPitch" in el) el.webkitPreservesPitch = true;
    el.defaultPlaybackRate = rate;
    el.src = relPath;
    el.playbackRate = rate;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(() => {
        if (token === pedAudioPlayToken) {
          el.playbackRate = rate;
        }
      }).catch((err) => {
        const isAutoplayBlock = Boolean(err && err.name === "NotAllowedError");
        triggerFallback(isAutoplayBlock);
      });
    }
    return true;
  } catch (e) {
    triggerFallback(false);
    return false;
  }
}

function speakText(text, forceSlow = false, opts = {}) {
  const voiceEnabled = (typeof state === "undefined" || !state) ? true : (state.voiceEnabled !== false);
  if (!voiceEnabled && !opts.ignoreMute) return false;
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;

  const clean = opts.raw
    ? String(text || "").normalize("NFC").trim()
    : prepareFrenchForTts(text, opts);
  if (!clean) return false;

  const onEndCb = typeof opts.onend === "function"
    ? opts.onend
    : (typeof opts.onEnd === "function" ? opts.onEnd : null);
  const onErrorCb = typeof opts.onerror === "function"
    ? opts.onerror
    : (typeof opts.onError === "function" ? opts.onError : null);

  try {
    if (!opts.fromSequence) {
      pedLearnSpeechSeqId++;
    }
    if (!opts.keepQueue) {
      _pedStopAudioEl();
      _pedClearSpeechTimers();
      window.speechSynthesis.cancel();
    }
    const chainToken = ++pedSpeechChainToken;
    const isSlow = Boolean(forceSlow || (typeof state !== "undefined" && state && state.speechSlow));
    const chunks = _pedSplitSpeechChunks(clean);
    if (!chunks.length) return false;

    _pedSpeakChunksWithUtterance(chunks, isSlow, chainToken, onEndCb, onErrorCb);
    return true;
  } catch (e) {
    return false;
  }
}

function speakWordObj(wObj, forceSlow = false, opts = {}) {
  if (!wObj || !wObj.word) return false;
  let phrase = ((wObj.det || "") + wObj.word).normalize("NFC");
  if (wObj.fem) phrase += (", ou " + wObj.fem).normalize("NFC");
  if (wObj.id) {
    const fbOpts = Object.assign({}, opts, { raw: true, fromSequence: true });
    return playAudioKey("words", wObj.id, Object.assign({}, opts, {
      forceSlow,
      fallbackFn: () => speakText(phrase, forceSlow, fbOpts)
    }));
  }
  return speakText(phrase, forceSlow, Object.assign({}, opts, { raw: true }));
}

function speakTipText(tipText, forceSlow = false, opts = {}) {
  if (!tipText) return false;
  const prepared = prepareFrenchForTts(tipText, opts);
  if (!prepared) return false;
  return speakText(prepared, forceSlow, Object.assign({}, opts, { raw: true }));
}

function speakWordTip(wObj, forceSlow = false, opts = {}) {
  if (!wObj || !wObj.tip) return false;
  const rawTip = opts.withPrefix ? ("Astuce : " + wObj.tip) : wObj.tip;
  if (wObj.id) {
    const fbOpts = Object.assign({}, opts, { fromSequence: true });
    return playAudioKey("tips", wObj.id, Object.assign({}, opts, {
      forceSlow,
      fallbackFn: () => speakTipText(rawTip, forceSlow, fbOpts)
    }));
  }
  return speakTipText(rawTip, forceSlow, opts);
}

function speakBeltRule(beltObj, forceSlow = false, opts = {}) {
  if (!beltObj) return false;
  const parts = [];
  if (beltObj.label) {
    parts.push(beltObj.label + (beltObj.shortTitle ? ", " + beltObj.shortTitle : "") + ".");
  }
  if (beltObj.rule) parts.push(beltObj.rule);
  const examples = Array.isArray(beltObj.examples)
    ? beltObj.examples.slice(0, 2).map((ex) => String(ex || "").trim()).filter(Boolean)
    : [];
  if (examples.length) {
    parts.push("Exemples : " + examples.join(". "));
  }
  const fallbackText = parts.join(" ").trim();
  if (!fallbackText) return false;

  if (beltObj.id) {
    const fbOpts = Object.assign({}, opts, { fromSequence: true });
    return playAudioKey("rules", beltObj.id, Object.assign({}, opts, {
      forceSlow,
      fallbackFn: () => speakText(fallbackText, forceSlow, fbOpts)
    }));
  }
  return speakText(fallbackText, forceSlow, opts);
}

function speakLessonObj(lesObj, forceSlow = false, opts = {}) {
  if (!lesObj) return false;
  const fallbackText = [
    `${lesObj.code || lesObj.id}. ${lesObj.title || ""}.`,
    lesObj.summary || "",
    ...(Array.isArray(lesObj.points) ? lesObj.points : []),
    (lesObj.callout && lesObj.callout.text) ? lesObj.callout.text : "",
    lesObj.tip ? `Astuce : ${lesObj.tip}` : ""
  ].filter(Boolean).join(" ").trim();
  if (!fallbackText) return false;
  if (lesObj.id) {
    const fbOpts = Object.assign({}, opts, { fromSequence: true });
    return playAudioKey("lessons", lesObj.id, Object.assign({}, opts, {
      forceSlow,
      fallbackFn: () => speakTipText(fallbackText, forceSlow, fbOpts)
    }));
  }
  return speakTipText(fallbackText, forceSlow, opts);
}

function speakVocabItem(item, includeDef = true, forceSlow = false, opts = {}) {
  if (!item) return false;
  const term = String(item.term || item.word || "").trim();
  if (!term) return false;
  if (!includeDef) {
    return speakText(term, forceSlow, opts);
  }
  const parts = [/[.!?]$/.test(term) ? term : `${term}.`];
  const defn = String(item.definition || "").trim();
  if (defn) parts.push(/[.!?]$/.test(defn) ? defn : `${defn}.`);
  const syns = Array.isArray(item.synonyms) ? item.synonyms.map((s) => String(s || "").trim()).filter(Boolean) : [];
  const ants = Array.isArray(item.antonyms) ? item.antonyms.map((a) => String(a || "").trim()).filter(Boolean) : [];
  if (syns.length) parts.push(`${syns.length > 1 ? "Synonymes" : "Synonyme"} : ${syns.join(", ")}.`);
  if (ants.length) parts.push(`${ants.length > 1 ? "Contraires" : "Contraire"} : ${ants.join(", ")}.`);
  const fallbackText = parts.join(" ").trim();
  const manifest = (typeof AUDIO_MANIFEST !== "undefined" && AUDIO_MANIFEST) ? AUDIO_MANIFEST : null;
  if (item.id && manifest && manifest.vocab && manifest.vocab[item.id]) {
    const fbOpts = Object.assign({}, opts, { fromSequence: true });
    return playAudioKey("vocab", item.id, Object.assign({}, opts, {
      forceSlow,
      fallbackFn: () => speakText(fallbackText, forceSlow, fbOpts)
    }));
  }
  return speakText(fallbackText, forceSlow, opts);
}

function speakLearnCardSequence(wObj) {
  if (!wObj) return false;
  if (typeof state === "undefined" || !state || state.voiceEnabled === false || state.autoReadTip === false) {
    return false;
  }
  const seqId = ++pedLearnSpeechSeqId;
  return speakWordObj(wObj, false, {
    fromSequence: true,
    onEnd: () => {
      setTimeout(() => {
        if (seqId !== pedLearnSpeechSeqId) return;
        if (typeof currentScreen !== "undefined" && currentScreen !== "screen-learn") return;
        if (typeof state === "undefined" || !state || state.voiceEnabled === false || state.autoReadTip === false) return;
        if (!wObj.tip) return;
        speakWordTip(wObj, false, { fromSequence: true, withPrefix: true });
      }, 90);
    }
  });
}

/* =========================================================================
   PEDAGOGICAL ERROR EXPLAINERS (KIND CM1/CM2 TEACHER TONE)
   ========================================================================= */

const PED_HOMO_ROLES = {
  "et": "relie deux mots ou deux actions (on peut remplacer par « et puis »)",
  "est": "est le verbe être au présent (on peut remplacer par « était »)",
  "son": "est un déterminant possessif qui montre l'appartenance (on peut dire « mon » ou « ton »)",
  "sont": "est le verbe être au pluriel (on peut dire « étaient »)",
  "a": "est le verbe avoir au présent (on peut dire « avait »)",
  "à": "est une préposition invariable (on ne peut pas dire « avait »)",
  "on": "est un pronom sujet (= « il ») dans une phrase affirmative",
  "on n'": "est le pronom « on » suivi de la négation « n' » (avec pas, rien, jamais…)",
  "ont": "est le verbe avoir au pluriel (on peut dire « avaient »)",
  "mes": "est un déterminant possessif pluriel qui signifie « les miens »",
  "mais": "est une conjonction d'opposition (on peut dire « pourtant »)",
  "met": "est le verbe mettre au présent (on peut dire « mettait »)",
  "mets": "est le verbe mettre avec je ou tu (ou un plat)",
  "ou": "sert à exprimer un choix (on peut remplacer par « ou bien »)",
  "où": "indique un lieu ou un moment (on ne peut pas dire « ou bien »)",
  "ses": "est un déterminant possessif qui montre l'appartenance (« les siens »)",
  "ces": "est un déterminant démonstratif qui sert à montrer (« ceux-là »)",
  "ce": "est un déterminant démonstratif placé devant un nom (ou « cela »)",
  "se": "est un pronom personnel placé devant un verbe pronominal (il se lave)",
  "c'est": "signifie « cela est » (démonstratif + verbe être)",
  "s'est": "fait partie d'un verbe pronominal conjugué (se + être + participe passé)",
  "c'était": "signifie « cela était »",
  "s'était": "fait partie d'un verbe pronominal au plus-que-parfait (se + était)",
  "é": "est la terminaison du participe passé (remplaçable par « vendu »)",
  "-é": "est la terminaison du participe passé (remplaçable par « vendu »)",
  "er": "est la terminaison de l'infinitif (remplaçable par « vendre »)",
  "-er": "est la terminaison de l'infinitif (remplaçable par « vendre »)",
  "ait": "est la terminaison de l'imparfait avec il/elle/on (remplaçable par « vendait »)",
  "-ait": "est la terminaison de l'imparfait avec il/elle/on (remplaçable par « vendait »)",
  "la": "est un article défini devant un nom féminin (ou un pronom devant un verbe)",
  "là": "indique un lieu (on peut remplacer par « ici »)",
  "l'a": "signifie « l'avait » avec il, elle ou on",
  "l'as": "signifie « l'avais » avec « tu » (d'où le -s)",
  "dont": "est un pronom relatif qui signifie « de qui » ou « de quoi »",
  "donc": "est une conjonction qui signifie « par conséquent » (ou marque l'insistance)",
  "d'on": "vient de « de + on » dans « d'on ne sait où »",
  "si": "exprime une condition ou signifie « tellement »",
  "s'y": "signifie « se + là-bas / à cela » devant un verbe",
  "sans": "est une préposition qui indique l'absence (contraire de « avec »)",
  "s'en": "signifie « se + en » devant un verbe (s'en aller, s'en occuper)",
  "c'en": "signifie « cela + en » (c'en est fait)",
  "peu": "signifie « pas beaucoup » (quantité, contraire de beaucoup)",
  "peux": "est le verbe pouvoir avec « je » ou « tu » (on peut dire « pouvais »)",
  "peut": "est le verbe pouvoir avec « il / elle / on » (on peut dire « pouvait »)",
  "quel": "est un déterminant devant un nom masculin singulier",
  "quelle": "est un déterminant devant un nom féminin singulier",
  "quels": "est un déterminant devant un nom masculin pluriel",
  "quelles": "est un déterminant devant un nom féminin pluriel",
  "qu'elle": "signifie « que + elle » (on peut remplacer par « qu'il »)",
  "qu'elles": "signifie « que + elles » (on peut remplacer par « qu'ils »)",
  "leur": "est invariable devant un verbe (= à eux) ou un nom au singulier",
  "leurs": "prend un « -s » uniquement devant un nom au pluriel",
  "tout": "désigne un ensemble au singulier (ou reste invariable)",
  "tous": "s'accorde au masculin pluriel",
  "toute": "s'accorde au féminin singulier",
  "toutes": "s'accorde au féminin pluriel",
  "ma": "indique l'appartenance (devant un nom féminin)",
  "m'a": "signifie « me + avoir » (« m'avait »)",
  "ta": "indique l'appartenance (devant un nom féminin)",
  "t'a": "signifie « te + avoir » (« t'avait »)",
  "mon": "indique l'appartenance (devant un nom masculin)",
  "m'ont": "signifie « me + ont » (« m'avaient »)",
  "quand": "indique un moment (remplaçable par « lorsque »)",
  "quant": "s'emploie dans « quant à » (= en ce qui concerne)",
  "qu'en": "signifie « que + en »",
  "ni": "sert à relier deux négations",
  "n'y": "signifie « ne + y » devant un verbe",
  "près": "indique la proximité (près de = proche de)",
  "prêt": "est un adjectif qui signifie « préparé » (féminin : prête)",
  "plutôt": "signifie « de préférence »",
  "plus tôt": "indique une heure plus matinale (contraire de plus tard)",
  "davantage": "est un adverbe qui signifie « encore plus »",
  "d'avantage": "signifie « de bénéfice / d'atout »",
  "quelque": "accompagne un nom ou signifie « environ »",
  "quel que": "s'écrit en deux mots devant un verbe au subjonctif (quel que soit)",
  "parce que": "introduit une explication (= car)",
  "par ce que": "signifie « par la chose que »",
  "quoique": "signifie « bien que »",
  "quoi que": "signifie « quelle que soit la chose que »"
};

function explainHomophoneError(q, chosenOpt) {
  const chosen = String(chosenOpt || "").trim();
  const ans = String((q && q.answer) || "").trim();
  const tip = (q && q.tip) ? String(q.tip).trim() : "";
  const chLow = chosen.toLowerCase();
  const ansLow = ans.toLowerCase();

  if (!ans && !chosen) {
    const headline = "Vérifions cet homophone :";
    const reason = tip || "Relis la phrase et remplace le mot par un équivalent pour vérifier son sens.";
    return { headline, reason, speakable: prepareFrenchForTts(`${headline} ${reason}`) };
  }

  const chDesc = PED_HOMO_ROLES[chLow] || "a un sens différent dans la phrase";
  const ansDesc = PED_HOMO_ROLES[ansLow] || "convient ici d'après le sens de la phrase";

  let headline = chosen && ans
    ? `Attention à ne pas confondre « ${chosen} » et « ${ans} » !`
    : ans
      ? `Regardons pourquoi il fallait « ${ans} » :`
      : "Vérifions le sens de la phrase :";

  let reason = chosen && ans
    ? `Tu as choisi « ${chosen} », qui ${chDesc}. Or ici, il fallait « ${ans} », qui ${ansDesc}.`
    : ans
      ? `Il fallait écrire « ${ans} », qui ${ansDesc}.`
      : (tip || "Relis bien la phrase en testant les remplacements.");

  // Extra targeted hints for nuanced pairs
  if ((chLow === "peux" && ansLow === "peut") || (chLow === "peut" && ansLow === "peux")) {
    reason = `Attention à la personne ! « peux » prend un -x avec « je » ou « tu », alors que « peut » prend un -t avec « il, elle ou on ».`;
  } else if ((chLow === "l'a" && ansLow === "l'as") || (chLow === "l'as" && ansLow === "l'a")) {
    reason = `Les deux utilisent le verbe avoir (« l'avait/l'avais »), mais avec « tu » il faut toujours un -s (« l'as »), alors qu'avec « il/elle/on » on écrit « l'a ».`;
  } else if ((chLow === "on" && ansLow === "on n'") || (chLow === "on n'" && ansLow === "on")) {
    reason = chLow === "on"
      ? `Tu as choisi « on » sans négation, mais la phrase contient un mot négatif (pas, rien, jamais…) : on entend la liaison du « n' » → « on n' ».`
      : `Tu as mis « on n' », mais cette phrase est affirmative (pas de négation pas/rien/jamais) : il faut simplement « on ».`;
  } else if ((chLow === "leur" && ansLow === "leurs") || (chLow === "leurs" && ansLow === "leur")) {
    reason = chLow === "leurs"
      ? `Tu as mis un -s à « leurs », mais « leur » ne prend un -s QUE devant un nom au pluriel (jamais devant un verbe ou un nom singulier) !`
      : `Tu as choisi « leur » sans -s, mais le nom qui suit est au pluriel : comme il y en a plusieurs, on écrit « leurs » !`;
  } else if ((chLow === "ses" && ansLow === "ces") || (chLow === "ces" && ansLow === "ses")) {
    reason = ansLow === "ses"
      ? `Ici, on parle d'appartenance (« les siens / à lui / à elle ») : c'est le déterminant possessif « ses ». (« ces » sert à montrer : ceux-là).`
      : `Ici, on montre quelque chose (« ceux-là ») : c'est le démonstratif « ces ». (« ses » indique l'appartenance : les siens).`;
  } else if ((chLow === "ce" && ansLow === "se") || (chLow === "se" && ansLow === "ce")) {
    reason = ansLow === "ce"
      ? `« ce » est un démonstratif placé devant un nom (ou qui signifie « cela »), alors que « se » se place devant un verbe pronominal.`
      : `« se » est un pronom placé juste devant un verbe pronominal (on peut changer de personne : je me, tu te…), alors que « ce » est démonstratif.`;
  } else if ((chLow === "son" && ansLow === "sont") || (chLow === "sont" && ansLow === "son")) {
    reason = ansLow === "son"
      ? `« son » indique l'appartenance devant un nom (on peut dire « mon » ou « ton »), ce n'est pas le verbe être au pluriel (« étaient »).`
      : `« sont » est le verbe être au pluriel : on peut le remplacer par « étaient » ! (« son » montre l'appartenance).`;
  } else if ((chLow === "a" && ansLow === "à") || (chLow === "à" && ansLow === "a")) {
    reason = ansLow === "a"
      ? `C'est le verbe avoir ! On peut dire « avait » à l'imparfait : donc « a » sans accent.`
      : `On ne peut pas remplacer par « avait » : c'est donc la préposition invariable « à » avec un accent grave.`;
  } else if ((chLow === "et" && ansLow === "est") || (chLow === "est" && ansLow === "et")) {
    reason = ansLow === "est"
      ? `C'est le verbe être : on peut remplacer par « était », donc « est ».`
      : `On ne peut pas remplacer par « était » ; on relie deux mots ou actions (« et puis »), donc « et ».`;
  } else if ((chLow === "on" && ansLow === "ont") || (chLow === "ont" && ansLow === "on")) {
    reason = ansLow === "ont"
      ? `C'est le verbe avoir au pluriel : on peut remplacer par « avaient », donc « ont ».`
      : `C'est le pronom sujet « on » (remplaçable par « il »), et non le verbe avoir au pluriel (« avaient »).`;
  } else if (/^-?(é|er|ait)$/.test(chLow) && /^-?(é|er|ait)$/.test(ansLow) && chLow !== ansLow) {
    if (ansLow.includes("er")) {
      reason = `On peut remplacer par un verbe du 3e groupe à l'infinitif comme « vendre » : c'est donc l'infinitif en « -er » !`;
    } else if (ansLow.includes("é")) {
      reason = `On peut remplacer par « vendu » (participe passé, souvent après être ou avoir) : c'est donc « -é » !`;
    } else {
      reason = `On peut remplacer par « vendait » (imparfait avec il/elle/on) : c'est donc « -ait » !`;
    }
  } else if (/^qu'elle/.test(ansLow) || /^qu'elle/.test(chLow)) {
    reason = ansLow.startsWith("qu'elle")
      ? `Ici on peut remplacer par « qu'il(s) » : c'est « que + elle(s) » → « ${ans} ».`
      : `On ne peut pas remplacer par « qu'il(s) » : il s'agit du déterminant qui s'accorde avec le nom → « ${ans} ».`;
  }

  const speakable = prepareFrenchForTts(`${headline} ${reason}${tip ? " " + tip : ""}`) || `${headline} ${reason}`;
  return { headline, reason, speakable };
}

function _pedDetectSubjectInfo(before, after, prompt) {
  const bLow = _pedNormSpaces(before).toLowerCase();
  const aLow = _pedNormSpaces(after).toLowerCase();
  const pLow = _pedNormSpaces(prompt).toLowerCase();

  if (/impératif/.test(pLow) || (!bLow && /\(2e pers|\(1re pers/.test(aLow))) {
    return { key: "imp", label: "l'impératif" };
  }
  if (/(^|\s)(je|j')$/.test(bLow) || bLow === "j'") return { key: "je", label: "je / j'" };
  if (/(^|\s)tu$/.test(bLow) || /-tu\b/.test(aLow)) return { key: "tu", label: "tu" };
  if (/(^|\s)nous$/.test(bLow)) return { key: "nous", label: "nous" };
  if (/(^|\s)vous$/.test(bLow)) return { key: "vous", label: "vous" };
  if (/(^|\s)(ils|elles)$/.test(bLow) || /\set\s/.test(bLow) || /^(les|mes|tes|ses|ces|des)\s+[^\s]+s\b/.test(bLow)) {
    return { key: "ils", label: "un sujet pluriel (ils / elles)" };
  }
  if (/(^|\s)(il|elle|on)$/.test(bLow) || bLow) {
    return { key: "il", label: "il / elle / un sujet singulier" };
  }
  return { key: "imp", label: "ce sujet" };
}

function explainConjugationError(q, userVal) {
  const expected = String((q && q.answer) || "").trim();
  const user = String(userVal || "").trim();
  const expLow = expected.toLowerCase();
  const uLow = user.toLowerCase();
  const inf = String((q && q.infinitive) || "").trim();
  const tense = String((q && q.tense) || "").trim();
  const tip = (q && q.tip) ? String(q.tip).trim() : "";
  const subj = _pedDetectSubjectInfo(q?.before || "", q?.after || "", q?.prompt || "");
  const tensePhrase = tense
    ? (/^impératif/i.test(tense) ? "à l'impératif" : `au ${tense}`)
    : "à ce temps";

  if (!expected && !user) {
    const headline = "Regardons cette conjugaison :";
    const reason = tip || "Vérifie d'abord qui fait l'action (le sujet) et à quel temps est la phrase.";
    return { headline, reason, speakable: prepareFrenchForTts(`${headline} ${reason}`) };
  }

  const verbLabel = inf || expected || "ce verbe";
  let headline = tense
    ? `Regardons le verbe « ${verbLabel} » (${tense}) :`
    : `Regardons le verbe « ${verbLabel} » :`;
  let reason = "";

  if (!user) {
    reason = `Il fallait écrire « ${expected} » avec ${subj.label} ${tensePhrase}.`;
  } else if (!expected) {
    reason = tip || `Vérifie la terminaison avec ${subj.label} ${tensePhrase} (tu as écrit « ${user} »).`;
  } else if (uLow !== expLow && _pedStripAccents(uLow) === _pedStripAccents(expLow)) {
    if (expLow.includes("ç") && !uLow.includes("ç")) {
      headline = "Attention à la cédille « ç » !";
      reason = `Tu as oublié la cédille sous le « c » dans « ${expected} » : devant « a » ou « o », il faut écrire « ç » pour garder le son [s].`;
    } else if (uLow.includes("ç") && !expLow.includes("ç")) {
      headline = "Pas besoin de cédille ici !";
      reason = `Tu as écrit « ${user} », mais devant « e » ou « i », le « c » fait déjà le son [s] tout seul : on écrit « ${expected} » sans cédille.`;
    } else if (expLow.includes("èrent") && !uLow.includes("èrent")) {
      headline = "Attention à l'accent grave sur « -èrent » !";
      reason = `Au passé simple avec ils/elles pour un verbe en -er, il faut un accent grave : « ${expected} ».`;
    } else if (expLow.includes("âmes") && !uLow.includes("âmes")) {
      headline = "Attention à l'accent circonflexe « â » !";
      reason = `Au passé simple avec « nous », on met toujours un accent circonflexe sur le « â » : « ${expected} ».`;
    } else {
      headline = "Presque ! Regarde bien l'accent !";
      reason = `Tu as les bonnes lettres, mais vérifie bien l'accent dans « ${expected} » (tu as écrit « ${user} »).`;
    }
  } else if (/g(a|o)/.test(expLow) && !/ge(a|o)/.test(uLow) && /g(a|o)/.test(uLow)) {
    headline = `Piège des verbes en -ger (« ${verbLabel} ») !`;
    reason = `Tu as écrit « ${user} », ce qui ferait le son [g] ! Pour garder le son [j] devant « a » ou « o », on garde le « e » après le « g » : « ${expected} ».`;
  } else if (/gi/.test(expLow) && /gei/.test(uLow)) {
    headline = "Pas de « e » devant « i » après « g » !";
    reason = `Tu as écrit « ${user} », mais devant le « i » de -ions/-iez, le « g » fait déjà [j] tout seul : « ${expected} ».`;
  } else if (/c(a|o)/.test(uLow) && /ç(a|o)/.test(expLow)) {
    headline = `Piège des verbes en -cer (« ${verbLabel} ») !`;
    reason = `Devant « a » ou « o », le « c » ferait le son [k] : il faut mettre une cédille « ç » pour obtenir « ${expected} ».`;
  } else if (/ç(e|i)/.test(uLow) && /c(e|i)/.test(expLow)) {
    headline = "Pas de cédille devant « e » ou « i » !";
    reason = `Dans « ${expected} », le « c » est suivi d'un « e » ou d'un « i » : il se prononce déjà [s] sans cédille.`;
  } else if (/ii/.test(expLow) && !/ii/.test(uLow)) {
    headline = "Attention aux deux « i » collés !";
    reason = `Les verbes en -ier comme « ${verbLabel} » gardent le « i » du radical ET prennent le « i » de -ions / -iez à l'imparfait : « ${expected} ».`;
  } else if (/iss/.test(expLow) && (/is[^s]/.test(uLow) || !/ss/.test(uLow))) {
    headline = "Verbe en -ir : pense aux deux « ss » !";
    reason = `Les verbes du 2e groupe comme « ${verbLabel} » (nous finissons) prennent deux « ss » devant -ais/-ait/-ions/-iez/-ent : « ${expected} ».`;
  } else if (/rr/.test(expLow) && /[^r]r[^r]/.test(uLow)) {
    headline = `Attention aux deux « rr » de « ${verbLabel} » !`;
    reason = `${tense ? "Au " + tense + ", ce" : "Ce"} verbe double le « r » (verr-, courr-, pourr-, enverr-) : « ${expected} ».`;
  } else if (/futur/.test(tense) && /ais$/.test(uLow) && /ai$/.test(expLow)) {
    headline = "Futur avec « je » : jamais de -s !";
    reason = `Tu as mis un -s (« ${user} »), comme à l'imparfait ou au conditionnel. Au futur avec « je », on écrit toujours -ai : « ${expected} » !`;
  } else if (/conditionnel/.test(tense) && (/ai$/.test(uLow) || /as$/.test(uLow) || !/r/.test(uLow))) {
    headline = "Règle du conditionnel : futur + imparfait !";
    reason = `Tu as écrit « ${user} ». Au conditionnel, il faut le radical du futur (avec le « r ») + les terminaisons de l'imparfait (-ais, -ait, -ions, -iez, -aient) → « ${expected} ».`;
  } else if (/disez|faisez|voyent|croivent/i.test(uLow)) {
    headline = "Piège classique du présent !";
    reason = `Attention : « ${user} » n'existe pas ! On dit et on écrit toujours « ${expected} ».`;
  } else if (/impératif/.test(tense) && /s$/.test(uLow) && !/s$/.test(expLow)) {
    headline = "Pas de -s à l'impératif en -er (et « va ») !";
    reason = `Tu as mis un -s (« ${user} »), mais à l'impératif avec « tu », les verbes en -er et le verbe « aller » ne prennent jamais de -s → « ${expected} » !`;
  } else if (/passé simple/.test(tense) && /at$/.test(uLow) && /a$/.test(expLow)) {
    headline = "Passé simple en -er : pas de -t avec il/elle !";
    reason = `Tu as ajouté un -t (« ${user} »), mais au passé simple, les verbes en -er font simplement « -a » : « ${expected} ».`;
  } else if (expected.includes(" ")) {
    const expParts = expLow.split(/\s+/);
    const uParts = uLow.split(/\s+/);
    if (uParts.length >= 2 && expParts.length >= 2 && uParts[0] !== expParts[0]) {
      headline = "Vérifie l'auxiliaire ou son temps !";
      reason = `Tu as écrit « ${user} » au lieu de « ${expected} ». Regarde bien s'il faut l'auxiliaire « être » ou « avoir », et à quel temps (${tense || "composé"}).`;
    } else if (uParts.length >= 2 && expParts.length >= 2 && /er$/.test(uParts[uParts.length - 1]) && /é$/.test(expParts[expParts.length - 1])) {
      headline = "Participe passé en -é (et non infinitif -er) !";
      reason = `Après l'auxiliaire, on met le participe passé (« vendu » → -é), jamais l'infinitif -er : « ${expected} ».`;
    } else if (uParts.length >= 2 && expParts.length >= 2 && uParts[uParts.length - 1] !== expParts[expParts.length - 1]) {
      headline = "Attention à l'accord du participe passé !";
      reason = /^(être|s')/.test(expParts[0]) || /(sont|était|étaient|sera|seront|se )/.test(expLow)
        ? `Avec l'auxiliaire « être », le participe passé s'accorde en genre et en nombre avec le sujet → « ${expected} ».`
        : `Avec l'auxiliaire « avoir », le participe passé NE s'accorde jamais avec le sujet → « ${expected} ».`;
    } else {
      reason = `Tu as écrit « ${user} », mais ${tensePhrase} avec ${subj.label}, le verbe « ${verbLabel} » s'écrit « ${expected} ».`;
    }
  } else if (subj.key === "tu" && !/(s|x)$/.test(uLow) && /(s|x)$/.test(expLow)) {
    headline = "Avec « tu », pense à la marque finale !";
    reason = `Tu as oublié le « ${expected.slice(-1)} » final avec le pronom « tu » : « ${expected} ».`;
  } else if (subj.key === "ils" && !/(ent|ont)$/.test(uLow) && /(ent|ont)$/.test(expLow)) {
    headline = "Le sujet est au pluriel !";
    reason = `Tu as choisi une forme du singulier (« ${user} »), mais le sujet est au pluriel : il faut la terminaison plurielle → « ${expected} ».`;
  } else if (/(ent|ont)$/.test(uLow) && subj.key !== "ils") {
    headline = "Le sujet est au singulier !";
    reason = `Tu as utilisé une terminaison du pluriel (« ${user} »), alors que le sujet est singulier → « ${expected} ».`;
  } else if (/dre$/.test(inf) && /ns$|nt$/.test(uLow) && /ds$|d$/.test(expLow)) {
    headline = `N'oublie pas le « d » du verbe en -dre (« ${verbLabel} ») !`;
    reason = `Les verbes en -dre gardent leur « d » au présent avec je/tu/il : « ${expected} ».`;
  } else {
    reason = `Tu as répondu « ${user} », alors que ${tensePhrase} avec ${subj.label}, le verbe « ${verbLabel} » devient « ${expected} ».`;
  }

  const speakable = prepareFrenchForTts(`${headline} ${reason}${tip ? " " + tip : ""}`) || `${headline} ${reason}`;
  return { headline, reason, speakable };
}

const PED_GRAM_CAT_EXPLAIN = {
  "Pronom personnel": "remplace un nom et commande souvent le verbe (je, tu, il, elle, on, nous, vous, ils, elles)",
  "Pronom personnel (sujet)": "remplace le nom sujet devant le verbe (je, tu, il, elle, on, nous, vous, ils, elles)",
  "Pronom personnel (complément)": "remplace un nom complément juste devant un verbe (le, la, les, lui, leur…)",
  "Pronom": "remplace un nom ou un groupe nominal",
  "Déterminant": "accompagne toujours un nom devant lequel il est placé",
  "Déterminant possessif": "indique à qui appartient le nom (mon, ton, son, ses, leur, leurs…)",
  "Déterminant démonstratif": "sert à montrer le nom qu'il accompagne (ce, cet, cette, ces)",
  "Article défini": "introduit un nom précis (le, la, l', les)",
  "Article indéfini": "introduit un nom sans le préciser (un, une, des)",
  "Nom propre": "désigne une personne, un lieu ou une marque précise et prend une majuscule",
  "Nom commun": "désigne une chose, un animal, une personne ou une idée (on peut mettre « des » devant)",
  "Nom": "désigne une personne, un animal, une chose ou une idée",
  "Adjectif": "s'accorde avec un nom et dit COMMENT il est",
  "Verbe conjugué": "est le mot d'action ou d'état qui change selon le temps et le sujet",
  "Verbe à l'infinitif": "est le verbe non conjugué (terminé par -er, -ir, -re, -oir…)",
  "Verbe": "exprime une action ou un état",
  "Sujet": "fait l'action ou est dans l'état du verbe (encadrable par « C'est … qui »)",
  "COD": "complète directement le verbe sans préposition (question « qui ? » ou « quoi ? »)",
  "COI": "complète le verbe avec une préposition (question « à qui ? / à quoi ? / de qui ? / de quoi ? »)",
  "Complément du nom (CdN)": "complète un NOM (jamais un verbe) à l'aide d'une préposition (de, à, en, sans…)",
  "Complément du nom": "complète un NOM à l'aide d'une préposition",
  "Attribut du sujet (AdS)": "décrit le sujet juste après un verbe d'état (être, sembler, paraitre, devenir, rester…)",
  "CCL (Lieu)": "indique le LIEU (« où ? ») et peut être déplacé ou supprimé",
  "CCT (Temps)": "indique le TEMPS (« quand ? ») et peut être déplacé ou supprimé",
  "CCC (Cause)": "indique la CAUSE (« pourquoi / à cause de quoi ? ») et peut être déplacé ou supprimé",
  "Complément": "ajoute une précision au verbe ou à la phrase",
  "Adverbe": "est un mot INVARIABLE qui précise la manière, le temps, le lieu ou l'intensité",
  "Préposition": "est un petit mot invariable qui introduit un complément (à, dans, par, pour, en, vers, avec, de, sans, sous…)",
  "Conjonction de coordination": "relie deux mots ou propositions (liste : mais, ou, et, donc, or, ni, car)",
  "Verbe être": "est le verbe être conjugué"
};

const PED_AUXILIARIES = new Set([
  "ai", "as", "a", "avons", "avez", "ont",
  "suis", "es", "est", "sommes", "êtes", "etes", "sont",
  "avais", "avait", "avions", "aviez", "avaient",
  "étais", "etais", "était", "etait", "étions", "etions", "étiez", "etiez", "étaient", "etaient"
]);

function explainGrammarError(q, chosenAnswer, opts = {}) {
  const chosen = String(chosenAnswer || "").trim();
  if (!q) {
    const headline = "Analysons ensemble :";
    const reason = "Relis bien la phrase pour repérer le rôle et la nature de chaque mot.";
    return { headline, reason, speakable: prepareFrenchForTts(`${headline} ${reason}`) };
  }

  const tip = (q.tip || "").trim();

  if (q.kind === "pick") {
    const qLow = String(q.question || "").toLowerCase();
    const tokens = Array.isArray(q.tokens) ? q.tokens : [];
    const answerIndices = Array.isArray(q.answerIndices) ? q.answerIndices.slice().sort((a, b) => a - b) : [];
    const chosenIndices = Array.isArray(opts.chosenIndices) ? opts.chosenIndices.slice().sort((a, b) => a - b) : [];
    const normTok = (t) => String(t || "").toLowerCase().replace(/[.,!?;:«»"'’]+$/g, "").trim();
    const isCompoundVerb = Boolean(q.isPasseCompose) || (
      answerIndices.length === 2
      && /verbe/.test(qLow)
      && !/2\s+verbes/.test(qLow)
      && PED_AUXILIARIES.has(normTok(tokens[answerIndices[0]]))
    );
    const expected = isCompoundVerb
      ? answerIndices.map((i) => tokens[i]).filter(Boolean).join(" + ")
      : (answerIndices.map((i) => tokens[i]).filter(Boolean).join(" + ") || "la bonne réponse");
    const chosenLabel = chosen || "aucun mot";
    let headline = "Regardons de plus près la phrase :";
    let reason = chosen
      ? `Tu as sélectionné « ${chosen} », alors qu'il fallait trouver « ${expected} ».`
      : `Il fallait trouver « ${expected} » dans cette phrase.`;

    if (isCompoundVerb && answerIndices.length === 2) {
      const auxIdx = answerIndices[0];
      const ppIdx = answerIndices[1];
      const auxTok = tokens[auxIdx] || "";
      const ppTok = tokens[ppIdx] || "";
      const presentHint = q.presentTest
        ? ` (« ${auxTok} ${ppTok} » → « ${q.presentTest} »)`
        : " (« Il a pris » → « Il prend »)";
      const pickedAux = chosenIndices.includes(auxIdx) || (!chosenIndices.length && chosen && PED_AUXILIARIES.has(normTok(chosen)));
      const pickedPp = chosenIndices.includes(ppIdx);
      const pickedInfTrap = chosen && /(er|ir|re)[.,!?]?$/i.test(chosen)
        && !PED_AUXILIARIES.has(normTok(chosen))
        && normTok(chosen) !== normTok(ppTok);

      if (pickedAux && !pickedPp) {
        headline = "Presque ! N'oublie pas les 2 mots du passé composé !";
        reason = `Presque ! Tu as trouvé l'auxiliaire (« ${auxTok} »), mais au passé composé le verbe conjugué est un duo inséparable en 2 mots : auxiliaire + participe passé (« ${auxTok} » + « ${ppTok} ») ! Astuce magique : mets la phrase au présent${presentHint} : tout ce qui se transforme en un seul verbe au présent forme le verbe conjugué complet !`;
      } else if (pickedPp && !pickedAux) {
        headline = "Presque ! Il manque l'auxiliaire devant le participe passé !";
        reason = `Tu as repéré le participe passé (« ${ppTok} »), mais au passé composé le verbe conjugué est un duo inséparable en 2 mots : auxiliaire (« ${auxTok} ») + participe passé (« ${ppTok} ») ! Astuce magique : mets la phrase au présent${presentHint} : les deux mots qui fusionnent forment le verbe conjugué complet !`;
      } else if (pickedAux && pickedPp) {
        headline = "Attention aux petits mots glissés au milieu !";
        reason = `Au passé composé, « ne … pas » ou un adverbe (« vite », « bien », « déjà ») peut se glisser entre les deux morceaux, mais ils ne font pas partie du verbe. Le verbe conjugué en 2 mots est uniquement « ${auxTok} » + « ${ppTok} » !`;
      } else if (pickedInfTrap) {
        headline = "Attention au piège de l'infinitif !";
        reason = `Tu as cliqué sur « ${chosen} », mais c'est un verbe à l'infinitif (non conjugué) ! Ici le verbe conjugué au passé composé est le duo en 2 mots « ${auxTok} » + « ${ppTok} »${presentHint}.`;
      } else {
        headline = "Au passé composé, cherche le duo en 2 mots !";
        reason = `« ${chosenLabel} » n'est pas le verbe conjugué. Au passé composé, le verbe forme un duo inséparable (auxiliaire + participe passé) : « ${auxTok} » + « ${ppTok} ». Astuce magique : mets la phrase au présent${presentHint} !`;
      }
    } else if (/verbe/.test(qLow)) {
      if (chosen && /(er|ir|re)[.,!?]?$/i.test(chosen) && !/(er|ir|re)[.,!?]?$/i.test(expected)) {
        headline = "Attention au piège de l'infinitif !";
        reason = `Tu as cliqué sur « ${chosen} », mais c'est un verbe à l'infinitif (non conjugué) ! Le verbe conjugué qui change avec le temps et la négation est « ${expected} ».`;
      } else if (expected.includes(" ") && chosen && expected.includes(chosen)) {
        headline = "N'oublie pas les deux mots du verbe !";
        reason = `Aux temps composés (passé composé…), le verbe conjugué est formé de 2 mots (auxiliaire + participe) : « ${expected} ».`;
      } else if (answerIndices.length > 1) {
        headline = `Il y avait ${answerIndices.length} verbes conjugués à trouver !`;
        reason = `Tu as sélectionné « ${chosenLabel} », mais les verbes conjugués de la phrase sont : « ${expected} ».`;
      } else {
        headline = "Comment repérer le verbe conjugué ?";
        reason = `« ${chosenLabel} » n'est pas le verbe conjugué. Mets la phrase à la forme négative (ne … pas) ou change le temps : le mot qui change est « ${expected} ».`;
      }
    } else if (/sujet/.test(qLow)) {
      if (chosen && expected.includes(chosen) && chosen.length < expected.length) {
        headline = "N'oublie pas tout le groupe sujet !";
        reason = `Tu as cliqué sur une partie seulement (« ${chosen} »), mais le groupe sujet complet est « ${expected} » (on peut dire « Ce sont / C'est ${expected} qui… »).`;
      } else {
        headline = "Pour trouver le sujet, pose « Qui est-ce qui… ? »";
        reason = `« ${chosenLabel} » ne fait pas l'action du verbe. Le sujet complet est « ${expected} » (encadrable par « C'est … qui »).`;
      }
    } else if (/pronom/.test(qLow) && /complément|cod|coi/.test(qLow)) {
      headline = "Attention à ne pas confondre article et pronom !";
      reason = `Le pronom personnel complément est placé juste devant un VERBE (« ${expected} »), alors qu'un article est placé devant un nom.`;
    } else if (/pronom/.test(qLow)) {
      headline = "Repère les pronoms personnels sujets !";
      reason = `Tu as choisi « ${chosenLabel} », alors que les pronoms personnels sujets (je, tu, il, elle, on, nous, vous, ils, elles) ici sont « ${expected} ».`;
    } else if (/adjectif/.test(qLow)) {
      headline = "L'adjectif dit COMMENT est le nom !";
      reason = `Tu as choisi « ${chosenLabel} », mais les adjectifs qui décrivent les noms dans cette phrase sont « ${expected} ».`;
    } else if (/circonstanciel|ccl|cct|ccc/.test(qLow)) {
      const kindHint = /temps|cct/i.test(qLow)
        ? "de TEMPS (question « Quand ? »)"
        : /lieu|ccl/i.test(qLow)
          ? "de LIEU (question « Où ? »)"
          : "de CAUSE (question « Pourquoi / à cause de quoi ? »)";
      headline = "Repère le complément circonstanciel !";
      reason = `Tu as choisi « ${chosenLabel} ». On cherchait le complément circonstanciel ${kindHint} : « ${expected} ».`;
    } else if (/cod|coi/.test(qLow)) {
      headline = "Distingue bien COD et COI !";
      reason = /coi/i.test(qLow)
        ? `Le COI commence par une préposition (à, de, au…) et répond à « à qui / de quoi ? » : « ${expected} ».`
        : `Le COD répond directement à « qui ? » ou « quoi ? » juste après le verbe, sans préposition : « ${expected} ».`;
    } else if (/nom|cdn/.test(qLow)) {
      headline = "Le Complément du Nom complète un NOM !";
      reason = `Tu as choisi « ${chosenLabel} ». Il fallait « ${expected} », qui précise un nom à l'aide d'une préposition (de, à, en…).`;
    } else if (/attribut|ads/.test(qLow)) {
      headline = "L'Attribut du sujet suit un verbe d'état !";
      reason = `Après le verbe d'état (être, sembler, devenir, rester…), le mot ou groupe qui décrit le sujet est « ${expected} ».`;
    } else if (/adverbe/.test(qLow)) {
      headline = "L'adverbe est un mot invariable !";
      reason = `Tu as choisi « ${chosenLabel} ». Les adverbes (manière, temps, lieu ou intensité) sont ici « ${expected} ».`;
    } else if (/préposition|conjonction/.test(qLow)) {
      headline = "Préposition ou conjonction de coordination ?";
      reason = `Rappel : « mais, ou, et, donc, or, ni, car » sont les 7 conjonctions de coordination ; les mots qui introduisent un groupe (à, dans, par, pour, de, sous…) sont des prépositions. Ici : « ${expected} ».`;
    }

    const speakable = prepareFrenchForTts(`${headline} ${reason}${tip ? " " + tip : ""}`) || `${headline} ${reason}`;
    return { headline, reason, speakable };
  }

  // Classify mode
  const ans = String(q.answer || "").trim();
  const hi = String(q.highlight || "").trim() || "ce mot";
  const chosenDef = PED_GRAM_CAT_EXPLAIN[chosen] || "correspond à une autre nature ou fonction";
  const ansDef = PED_GRAM_CAT_EXPLAIN[ans] || "convient ici selon son rôle dans la phrase";

  let headline = ans && chosen
    ? `Pour « ${hi} », c'est « ${ans} » (et non « ${chosen} ») !`
    : ans
      ? `Pour « ${hi} », la réponse est « ${ans} » !`
      : `Analysons « ${hi} » :`;
  let reason = ans && chosen
    ? `Tu as choisi « ${chosen} », qui ${chosenDef}. Or ici, « ${hi} » ${ansDef} : c'est donc « ${ans} ».`
    : ans
      ? `Ici, « ${hi} » ${ansDef} : c'est donc « ${ans} ».`
      : (tip || "Observe bien le mot et son rôle dans la phrase.");

  // Extra crisp contrasts for classic CM1/CM2 traps
  if (chosen === "Pronom personnel" && ans === "Déterminant possessif") {
    reason = `Tu as choisi « Pronom personnel », mais « ${hi} » est placé juste devant un NOM : il indique à qui cela appartient, c'est un Déterminant possessif !`;
  } else if ((chosen === "Pronom personnel" || chosen === "Pronom personnel (complément)") && ans === "Article défini") {
    reason = `Attention ! Un pronom personnel complément est devant un VERBE (ex. je le vois). Ici, « ${hi} » est devant un NOM : c'est donc un Article défini !`;
  } else if (chosen === "Article défini" && ans === "Pronom personnel (complément)") {
    reason = `Attention au piège ! Un article défini est toujours devant un NOM. Ici, « ${hi} » est placé juste devant un VERBE et remplace un mot : c'est un Pronom personnel (complément) !`;
  } else if (chosen === "COI" && ans === "Complément du nom (CdN)") {
    reason = `Tu as choisi « COI », mais « ${hi} » ne complète pas le verbe : il complète le NOM placé juste avant lui ! C'est un Complément du nom (CdN).`;
  } else if (chosen === "Complément du nom (CdN)" && ans === "COI") {
    reason = `Attention ! « ${hi} » ne complète pas un nom, il répond à la question posée après le VERBE (ex. offert à qui ?) : c'est donc un COI !`;
  } else if (chosen === "COD" && ans === "Attribut du sujet (AdS)") {
    reason = `Piège célèbre ! Après un verbe d'état (être, sembler, rester, devenir…), il n'y a JAMAIS de COD : « ${hi} » décrit le sujet, c'est un Attribut du sujet (AdS) !`;
  } else if (chosen === "Attribut du sujet (AdS)" && ans === "COD") {
    reason = `Attention : le verbe ici n'est pas un verbe d'état (comme être ou sembler) ! « ${hi} » répond directement à « qui / quoi ? » : c'est un COD.`;
  } else if (chosen === "Verbe conjugué" && ans === "Verbe à l'infinitif") {
    reason = `Tu as choisi « Verbe conjugué », mais « ${hi} » est à l'infinitif (il ne change pas avec le sujet ni avec le temps) : c'est un Verbe à l'infinitif !`;
  } else if (chosen === "Adverbe" && ans === "Adjectif") {
    reason = `Attention ! Un adverbe est invariable, alors que « ${hi} » qualifie un nom et s'accorde avec lui : c'est un Adjectif !`;
  }

  const speakable = prepareFrenchForTts(`${headline} ${reason}${tip ? " " + tip : ""}`) || `${headline} ${reason}`;
  return { headline, reason, speakable };
}

function explainSpellingError(wObj, userVal, expectedVal) {
  const expected = String(expectedVal || (wObj && wObj.word) || "").trim();
  const actual = String(userVal || "").trim();
  const tip = (wObj && wObj.tip) ? String(wObj.tip).trim() : "";

  if (!expected && !actual) {
    const headline = "Vérifions l'orthographe :";
    const reason = tip || "Observe bien chaque lettre, les accents et les lettres muettes du mot.";
    return { headline, reason, speakable: prepareFrenchForTts(`${headline} ${reason}`) };
  }
  if (!expected) {
    const headline = `Vérifions « ${actual} » :`;
    const reason = tip || "Relis bien le mot lettre par lettre en écoutant les sons.";
    return { headline, reason, speakable: prepareFrenchForTts(`${headline} ${reason}`) };
  }

  const expLow = expected.toLowerCase();
  const actLow = actual.toLowerCase();
  const expNoAcc = _pedStripAccents(expLow);
  const actNoAcc = _pedStripAccents(actLow);

  let headline = `Regardons le piège de « ${expected} » :`;
  let reason = "";

  if (!actual) {
    reason = `La bonne orthographe est « ${expected} ».`;
  } else if (actLow === expLow && expected !== actual && /^[A-ZÀ-ÖØ-Þ]/.test(expected)) {
    headline = "N'oublie pas la majuscule !";
    reason = `C'est un nom propre : il faut toujours commencer « ${expected} » par une majuscule !`;
  } else if (expNoAcc === actNoAcc && expLow !== actLow) {
    headline = "Les lettres sont bonnes, vérifie l'accent ou la cédille !";
    let diffExp = "";
    let diffAct = "";
    const arrE = Array.from(expected);
    const arrA = Array.from(actual);
    for (let i = 0; i < Math.min(arrE.length, arrA.length); i++) {
      if (arrE[i].toLowerCase() !== arrA[i].toLowerCase()) {
        diffExp = arrE[i];
        diffAct = arrA[i];
        break;
      }
    }
    if (diffExp === "ç" || diffAct === "ç") {
      reason = `Attention à la cédille sous le « ç » dans « ${expected} » (tu as écrit « ${actual} »).`;
    } else if (diffExp === "ï" || diffExp === "ë") {
      reason = `N'oublie pas le tréma sur le « ${diffExp} » dans « ${expected} » pour bien séparer les voyelles.`;
    } else {
      reason = `Regarde bien l'accent : dans « ${expected} », on écrit « ${diffExp || "un accent"} » et non « ${diffAct || "sans accent"} » (tu as écrit « ${actual} »).`;
    }
  } else if ((expLow.includes("mb") && actLow.includes("nb")) || (expLow.includes("mp") && actLow.includes("np")) || (expLow.includes("mm") && actLow.includes("nm"))) {
    headline = "Règle du « m » devant m, b, p !";
    reason = `Tu as écrit un « n » dans « ${actual} », mais devant les lettres m, b et p, le « n » devient toujours un « m » → « ${expected} » !`;
  } else if (/([bcdfglmnprst])\1/.test(expLow)) {
    for (const mDbl of expLow.matchAll(/([bcdfglmnprst])\1/g)) {
      const c = mDbl[1];
      if (c && !actLow.includes(c + c) && actLow.includes(c)) {
        headline = `Attention à la consonne double « ${c}${c} » !`;
        reason = `Tu n'as mis qu'un seul « ${c} » dans « ${actual} », mais « ${expected} » s'écrit avec deux « ${c} » !`;
        break;
      } else if (c && actLow.includes(c + c + c)) {
        headline = "Un « " + c + " » en trop !";
        reason = `Tu as mis trop de « ${c} » dans « ${actual} » ; il en faut exactement deux dans « ${expected} ».`;
        break;
      }
    }
  }

  if (!reason) {
    if (/^h/i.test(expected) && !/^h/i.test(actual)) {
      headline = "N'oublie pas le « h » muet au début !";
      reason = `Tu as oublié le « h » muet devant « ${expected} » (tu as écrit « ${actual} »).`;
    } else if (expLow.includes("ph") && actLow.includes("f")) {
      headline = "Le son [f] s'écrit « ph » ici !";
      reason = `Tu as écrit avec un « f » (« ${actual} »), mais dans « ${expected} », le son [f] s'écrit « ph » !`;
    } else if (expLow.includes("tion") && /(sion|ssion|cion)/.test(actLow)) {
      headline = "Fin en « tion » avec un « t » !";
      reason = `Tu as écrit « ${actual} », mais ici le son [sion] s'écrit « tion » avec un « t » : « ${expected} ».`;
    } else if (expLow.includes("ssion") && /(tion|sion|cion)/.test(actLow)) {
      headline = "Fin en « ssion » avec deux « ss » !";
      reason = `Dans « ${expected} », le son [sion] s'écrit avec deux « ss » (et non avec un « t » ou un seul « s »).`;
    } else if (expLow.includes("qu") && /(k|c)/.test(actLow) && !actLow.includes("qu")) {
      headline = "Le son [k] s'écrit « qu » !";
      reason = `Tu as écrit « ${actual} », mais dans « ${expected} », le son [k] s'écrit avec « qu ».`;
    } else if (expLow.includes("sc") && !actLow.includes("sc") && (actLow.includes("ss") || actLow.includes("s") || actLow.includes("c"))) {
      headline = "Attention aux lettres « sc » collées !";
      reason = `Tu as écrit « ${actual} », en oubliant le « sc » caché de « ${expected} ».`;
    } else if (expLow.includes("eau") && /(au|o|ô)/.test(actLow) && !actLow.includes("eau")) {
      headline = "Le son [o] s'écrit « eau » !";
      reason = `Tu as écrit « ${actual} », mais dans « ${expected} », le son [o] s'écrit en 3 lettres « eau ».`;
    } else if ((expLow.includes("an") && actLow.includes("en")) || (expLow.includes("en") && actLow.includes("an"))) {
      headline = "Attention entre « an » et « en » !";
      reason = `Tu as écrit « ${actual} » : vérifie si le son [an] s'écrit avec « an » ou « en » dans « ${expected} ».`;
    } else if (expLow.includes("œ") && (actLow.includes("oe") || actLow.includes("eu"))) {
      headline = "Attention au « o » et « e » collés (« œ ») !";
      reason = `Dans « ${expected} », les lettres o et e se tiennent la main : « œ ».`;
    } else if (wObj && wObj.fem && expected === wObj.fem) {
      headline = "Vérifie la terminaison du féminin !";
      reason = `Tu as écrit « ${actual} », mais au féminin on écrit « ${expected} ».`;
    } else if (actLow === expLow.slice(0, -1) && /[tdsxegpzc]$/.test(expLow)) {
      const last = expected.slice(-1);
      headline = `N'oublie pas la lettre finale muette « ${last} » !`;
      reason = `Tu as oublié la lettre muette à la fin de « ${expected} » (tu as écrit « ${actual} »).`;
    } else if (expLow === actLow.slice(0, -1) && /[es]$/.test(actLow)) {
      const extra = actual.slice(-1);
      headline = `Pas de « ${extra} » à la fin !`;
      reason = `Tu as ajouté un « ${extra} » final en trop dans « ${actual} » ; le mot s'arrête net : « ${expected} ».`;
    } else {
      reason = `Tu as écrit « ${actual} », alors que la bonne orthographe est « ${expected} ».`;
    }
  }

  const speakable = prepareFrenchForTts(`${headline} ${reason}${tip ? " Astuce : " + tip : ""}`) || `${headline} ${reason}`;
  return { headline, reason, speakable };
}
