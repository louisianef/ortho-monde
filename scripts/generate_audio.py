#!/usr/bin/env python3
"""Pre-generate warm French TTS MP3 clips (Gemini 3.8 TTS or Edge Neural fallback) for Azuria."""
from __future__ import annotations

import argparse
import asyncio
import base64
import io
import json
import os
import random
import re
import time
import unicodedata
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
AUDIO_DIR = ROOT / "audio"

# Edge Neural defaults (used locally for free offline audio & preserved by CI)
EDGE_VOICE = "fr-FR-VivienneMultilingualNeural"
EDGE_RATE = "-2%"
EDGE_PITCH = "+0Hz"

# Gemini 3.8 TTS expressive French teacher defaults
GEMINI_MODEL = "gemini-3.8-flash-tts"
GEMINI_VOICE = "fr-fr-assistant-1"

GEMINI_STYLES = {
    "word": (
        "Institutrice française de CM1 bienveillante et chaleureuse, diction très claire, "
        "posée et naturelle pour une dictée scolaire, articulation soignée et ton rassurant."
    ),
    "tip": (
        "Institutrice française chaleureuse, souriante et pédagogue qui explique une astuce "
        "d'orthographe à un enfant de 9 ans, intonation vivante, expressive et encourageante."
    ),
    "rule": (
        "Institutrice française claire, douce et expressive qui énonce une règle de français "
        "avec des pauses naturelles entre la règle et l'exemple, ton bienveillant."
    ),
    "lesson": (
        "Institutrice française passionnée, douce et expressive qui lit une leçon de grammaire "
        "ou d'orthographe avec des pauses naturelles, un rythme fluide et une voix rassurante."
    ),
    "vocab": (
        "Institutrice française chaleureuse, claire et expressive qui présente un mot de vocabulaire "
        "et sa définition à un élève de CE2 ou CM1, avec une pause naturelle entre le mot et la définition."
    ),
    "fx": (
        "Institutrice française joyeuse, souriante et enthousiaste qui félicite chaleureusement un enfant."
    ),
}

PED_PHONETIC_BRACKETS = {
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
    "fame": "son fame",
}

PED_LETTER_SPOKEN = {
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
    "œ": "o et e collés",
}

PED_COMPOUND_HYPHEN_WORDS = {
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
    "deux-mille", "trois-mille", "dix-mille", "dix-milles", "dixs-mille",
}

PED_NUMBER_WORDS = {
    "zéro", "un", "une", "deux", "trois", "quatre", "quatres", "cinq", "cinqs",
    "six", "sept", "huit", "neuf", "dix", "dixs", "onze", "douze", "treize",
    "quatorze", "quinze", "seize", "vingt", "vingts", "trente", "quarante",
    "cinquante", "soixante", "cent", "cents", "mille", "milles", "million", "millions", "et",
}

PED_GRAPHEME_TIER1B = {
    "er", "qu", "ch", "ph", "gn", "cl", "pt", "ct", "tr", "sc",
    "tion", "sion", "ation", "ssion",
    "eur", "euse", "eure", "oir", "oire", "oin", "ain", "ein",
    "eille", "aille", "ouille", "eil", "ill", "iau", "ieu", "ier",
    "ière", "ère", "cle", "ple", "ble", "ile", "uire", "ique", "ence", "iste", "ture", "able",
    "em", "am", "om", "im", "ei", "œu",
    "ais", "ait", "aient", "ions", "iez", "rai", "té", "tié",
    "als", "al", "ail", "ir", "re", "ez", "es", "ent", "ant", "ment", "age", "if", "ur", "uis", "uir",
    "eux", "aux", "ine", "aine",
    "th", "xc", "ien", "emm", "omp", "ui", "ie", "el", "ée", "és", "ées",
}

PED_GRAPHEME_TIER2 = {
    "au", "eau", "ai", "eu", "ou", "oi", "an", "en", "in", "on", "et", "un",
    "se", "ce", "ge", "de", "me", "si", "co", "con",
}

PED_DOUBLE_CONSONANTS = set("bcdfghjklmnpqrstvwxz")

FX_CLIPS = {
    "bravo": "Bravo ! C'est exactement ça !",
    "sans_faute": "Incroyable ! Carte validée sans aucune faute !",
    "ceinture": "Félicitations ! Tu viens de décrocher une nouvelle ceinture !",
    "essaie_encore": "Presque ! Regarde bien l'explication, tu vas y arriver.",
    "bienvenue": "Bienvenue dans Azuria ! Déplace-toi sur le planisphère pour choisir ta quête.",
    "carte_validee": "Super ! Une carte d'entraînement sans faute réussie !",
    "defi_debloque": "Trois cartes sans faute ! Le défi pratique est maintenant débloqué !",
    "trophee": "Magnifique ! Un nouveau trophée t'attend dans ta salle des trophées !",
}


def _spell_grapheme(tok: str) -> str:
    """Spell an orthographic grapheme cluster letter-by-letter, collapsing double consonants."""
    low = str(tok or "").lower()
    if not low:
        return ""
    parts: list[str] = []
    i = 0
    n = len(low)
    while i < n:
        ch = low[i]
        spoken = "E" if ch == "e" else PED_LETTER_SPOKEN.get(ch, ch.upper())
        if i + 1 < n and low[i + 1] == ch and ch in PED_DOUBLE_CONSONANTS:
            parts.append("deux " + spoken)
            i += 2
        else:
            parts.append(spoken)
            i += 1
    return ", ".join(parts)


def _spell_single_token(seg: str, all_short: bool) -> str:
    low = seg.lower()
    if len(seg) == 1:
        if seg == "É":
            return "E majuscule accent aigu"
        return PED_LETTER_SPOKEN.get(low, seg.upper())
    if len(seg) == 2 and low[0] == low[1] and low[0] in PED_DOUBLE_CONSONANTS:
        return "deux " + PED_LETTER_SPOKEN.get(low[0], low[0].upper())
    if len(seg) == 2 and re.match(r"^[A-Z]{2}$", seg):
        return f"{PED_LETTER_SPOKEN.get(low[0], seg[0])}, {PED_LETTER_SPOKEN.get(low[1], seg[1])}"
    if all_short and len(seg) <= 2:
        return ", ".join(PED_LETTER_SPOKEN.get(ch, ch) for ch in low)
    return seg


def _apply_ordered_patterns(s: str, handlers: list[tuple[re.Pattern[str], object]]) -> str:
    out: list[str] = []
    pos = 0
    n = len(s)
    while pos < n:
        best_idx = -1
        best_m = None
        best_fn = None
        for idx, (rx, fn) in enumerate(handlers):
            m = rx.search(s, pos)
            if m is not None:
                if best_m is None or m.start() < best_m.start() or (m.start() == best_m.start() and idx < best_idx):
                    best_idx = idx
                    best_m = m
                    best_fn = fn
        if best_m is None:
            out.append(s[pos:])
            break
        out.append(s[pos:best_m.start()])
        out.append(best_fn(best_m, "".join(out)))
        pos = best_m.end()
    return "".join(out)


def _convert_hyphen_spelling(raw_match: str) -> str:
    clean = re.sub(r"^«\s*|\s*»$", "", raw_match).strip()
    low_full = clean.lower()
    if low_full in PED_COMPOUND_HYPHEN_WORDS:
        return clean
    if re.search(r"-t-(?:il|elle|on|en)$", low_full, re.I):
        return clean
    parts = clean.split("-")
    if any(not p for p in parts):
        return clean
    if all(p.lower() in PED_NUMBER_WORDS for p in parts):
        return clean
    if (
        len(parts) == 2
        and not raw_match.startswith("«")
        and len(parts[0]) >= 3
        and parts[1].lower() in {"je", "tu", "il", "elle", "on", "nous", "vous", "ils", "elles", "moi", "toi", "là"}
    ):
        return clean
    all_short = all(len(p) <= 2 for p in parts)
    has_caps = any(len(p) >= 2 and re.match(r"^[A-Z]+$", p) for p in parts)
    has_iso_e = any(re.match(r"^[éèêÉ]$", p) for p in parts)
    has_mid_vowel = len(parts) == 3 and len(parts[1]) == 1
    has_single_char = any(len(p) == 1 for p in parts)
    has_double_cons = any(
        len(p) == 2 and p[0].lower() == p[1].lower() and p[0].lower() in PED_DOUBLE_CONSONANTS
        for p in parts
    )
    if has_single_char or has_caps or has_iso_e or has_mid_vowel or has_double_cons:
        return ", ".join(_spell_single_token(p, all_short) for p in parts)
    return ", ".join(parts)


def prepare_french_for_tts(text: str, skip_example: bool = False) -> str:
    if not text:
        return ""
    s = unicodedata.normalize("NFC", str(text))
    s = s.replace("•••", "quelque chose")
    s = re.sub(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F✅❌⚡🎯🔥🔔🔇🐢🐇🔒⭐☆💡🔎💬✍️📘✨🏆🥋🎁🪙💎⚠️•]", " ", s)

    def repl_son_bracket(m: re.Match[str]) -> str:
        det = (m.group(1) or "").strip().lower()
        adj = (m.group(2) or "").strip().lower()
        raw = m.group(3)
        key = raw.lower()
        spoken = PED_PHONETIC_BRACKETS.get(key, f"son {raw}")
        if adj:
            return f"{det} {adj} {spoken}"
        if det in ("un", "du", "ce", "au"):
            return f"{det} {spoken}"
        return f"le {spoken}"

    s = re.sub(
        r"\b(?:([Ll]e|[Dd]u|[Uu]n|[Cc]e|[Aa]u)(?:\s+(doux|vrai|bon|seul|même|autre))?\s+)?[Ss]on\s+\[(?!(?:é|er|ER|è|ê)\])([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)\]",
        repl_son_bracket,
        s,
    )

    def repl_en_bracket(m: re.Match[str]) -> str:
        pre = m.group(1) or ""
        raw = m.group(2)
        key = raw.lower()
        if key in PED_PHONETIC_BRACKETS:
            return f"{pre}avec le {PED_PHONETIC_BRACKETS[key]}"
        return f"{pre}en {raw}"

    s = re.sub(
        r"(^|[\s(])[Ee]n\s+\[(?!(?:é|er|ER|è|ê)\])([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)\]",
        repl_en_bracket,
        s,
    )

    def repl_other_bracket(m: re.Match[str]) -> str:
        inner = m.group(1).strip()
        key = inner.lower()
        if key in PED_PHONETIC_BRACKETS:
            return PED_PHONETIC_BRACKETS[key]
        return inner

    s = re.sub(r"\[(?!(?:é|er|ER|è|ê)\])([^\[\]]+)\]", repl_other_bracket, s)

    explained_aigu = skip_example
    explained_grave = skip_example

    def extract_keep_prefix(acc_pre: str) -> str:
        if not acc_pre:
            return ""
        keep = ""
        if acc_pre.startswith("un "):
            keep += "un "
        m_pos = re.search(r"sur\s+((?:(?:le|la|l')\s+)?(?:premier|second|deuxième|dernier)\s+)", acc_pre)
        if m_pos:
            if re.match(r"^[Ll]'", acc_pre):
                keep += m_pos.group(1)
            else:
                keep += "sur " + m_pos.group(1)
        return keep

    def extract_keep_obligatoire(acc_pre: str) -> str:
        if acc_pre and re.search(r"obligatoire", acc_pre, re.I):
            return " obligatoire"
        return ""

    # Left-to-right pass for É, é, [é], [ER], [er], -é (strictly case-sensitive on É vs é)
    rx_E_quoted = re.compile(
        r"((?:[Uu]n\s+|[Ll]')?[Aa]ccent\s+[Aa]igu(?:\s+(?:[Oo]bligatoire|OBLIGATOIRE))?(?:\s+[Ss]ur(?:\s+(?:le|la|l'))?(?:\s+(?:premier|second|deuxième|dernier))?)?\s+)?"
        r"«\s*É\s*»"
        r"(?:\s+avec\s+(?:un\s+|l')?[Aa]ccent\s+[Aa]igu|\s+[Aa]ccent\s+[Aa]igu)?"
        r"(?:\s*\(\s*(?:[Ll]e\s+)?[Ss]on\s+é(?:\s*,)?\s+comme\s+dans\s+(?:fusée|été)\s*\))?"
    )
    rx_E_bare = re.compile(
        r"(^|[\s:(])É(?=$|[\s.,;:!?)])"
        r"(?:\s+avec\s+(?:un\s+|l')?[Aa]ccent\s+[Aa]igu|\s+[Aa]ccent\s+[Aa]igu)?"
        r"(?:\s*\(\s*(?:[Ll]e\s+)?[Ss]on\s+é(?:\s*,)?\s+comme\s+dans\s+(?:fusée|été)\s*\))?"
    )
    rx_deux_aigu = re.compile(
        r"([Dd](?:eux|EUX))\s+accents\s+aigus(?:\s+sur\s+(?:les\s+)?deux)?(?:\s*«\s*é\s*»)?(?:\s+avec\s+(?:un\s+|l')?[Aa]ccent\s+[Aa]igu)?"
    )
    rx_e_quoted = re.compile(
        r"((?:[Uu]n\s+|[Ll]')?[Aa]ccent\s+[Aa]igu(?:\s+(?:[Oo]bligatoire|OBLIGATOIRE))?(?:\s+[Ss]ur(?:\s+(?:le|la|l'))?(?:\s+(?:premier|second|deuxième|dernier))?)?\s+)?"
        r"«\s*-?é\s*»"
        r"(?:\s+avec\s+(?:un\s+|l')?[Aa]ccent\s+[Aa]igu|\s+[Aa]ccent\s+[Aa]igu)?"
        r"(?:\s*\(\s*(?:[Ll]e\s+)?[Ss]on\s+é(?:\s*,)?\s+comme\s+dans\s+(?:fusée|été)\s*\))?"
    )
    rx_e_bracket = re.compile(
        r"(?:((?:[Ll]e|[Dd]u|[Uu]n|[Cc]e|[Aa]u)(?:\s+(doux|vrai|bon|seul|même|autre))?\s+)?[Ss]on\s+|([Ee]n)\s+)?\[(?:é|ER|er)\]"
    )
    rx_e_suffix = re.compile(r"(^|[\s«(])-é(?=$|[\s»).,;!?/])")

    def on_E_quoted(m: re.Match[str], built: str) -> str:
        nonlocal explained_aigu
        ctx = re.split(r"[.!?]", built[-100:].lower())[-1]
        base = "E accent aigu" if "majuscule" in ctx else "E majuscule accent aigu"
        acc_pre = m.group(1) or ""
        keep = extract_keep_prefix(acc_pre)
        ob = extract_keep_obligatoire(acc_pre)
        if not explained_aigu:
            explained_aigu = True
            return f"{keep}{base}{ob}, son é, comme dans fusée,"
        return f"{keep}{base}{ob}"

    def on_E_bare(m: re.Match[str], built: str) -> str:
        nonlocal explained_aigu
        pre = m.group(1)
        ctx = re.split(r"[.!?]", (built + pre)[-100:].lower())[-1]
        base = "E accent aigu" if "majuscule" in ctx else "E majuscule accent aigu"
        if not explained_aigu:
            explained_aigu = True
            return f"{pre}{base}, son é, comme dans fusée,"
        return f"{pre}{base}"

    def on_deux_aigu(m: re.Match[str], _built: str) -> str:
        nonlocal explained_aigu
        word = m.group(1)
        head = "Deux accents aigus" if word[0] == "D" else "deux accents aigus"
        if not explained_aigu:
            explained_aigu = True
            return f"{head}, son é, comme dans fusée,"
        return head

    def on_e_quoted(m: re.Match[str], _built: str) -> str:
        nonlocal explained_aigu
        acc_pre = m.group(1) or ""
        keep = extract_keep_prefix(acc_pre)
        ob = extract_keep_obligatoire(acc_pre)
        if not explained_aigu:
            explained_aigu = True
            return f"{keep}e accent aigu{ob}, son é, comme dans fusée,"
        return f"{keep}e accent aigu{ob}"

    def on_e_bracket(m: re.Match[str], _built: str) -> str:
        nonlocal explained_aigu
        full = m.group(0)
        det = (m.group(1) or "").strip().lower()
        adj = (m.group(2) or "").strip().lower()
        en_prep = m.group(3) or ""
        if en_prep:
            prefix = "avec le son "
        elif re.search(r"son", full, re.I):
            if adj:
                prefix = f"{det} {adj} son "
            elif det in ("un", "du", "ce", "au"):
                prefix = f"{det} son "
            else:
                prefix = "le son "
        else:
            prefix = "son "
        if not explained_aigu:
            explained_aigu = True
            return f"{prefix}é, comme dans fusée,"
        return f"{prefix}é"

    def on_e_suffix(m: re.Match[str], _built: str) -> str:
        nonlocal explained_aigu
        pre = m.group(1)
        if not explained_aigu:
            explained_aigu = True
            return f"{pre}e accent aigu, son é, comme dans fusée,"
        return f"{pre}e accent aigu"

    s = _apply_ordered_patterns(s, [
        (rx_E_quoted, on_E_quoted),
        (rx_E_bare, on_E_bare),
        (rx_deux_aigu, on_deux_aigu),
        (rx_e_quoted, on_e_quoted),
        (rx_e_bracket, on_e_bracket),
        (rx_e_suffix, on_e_suffix),
    ])

    # Left-to-right pass for è, [è], [ê]
    rx_egrave_quoted = re.compile(
        r"((?:[Uu]n\s+|[Ll]')?[Aa]ccent\s+[Gg]rave(?:\s+(?:[Oo]bligatoire|OBLIGATOIRE))?(?:\s+[Ss]ur(?:\s+(?:le|la|l'))?(?:\s+(?:premier|second|deuxième|dernier))?)?\s+)?"
        r"«\s*è\s*»"
        r"(?:\s+avec\s+(?:un\s+|l')?[Aa]ccent\s+[Gg]rave|\s+[Aa]ccent\s+[Gg]rave)?"
        r"(?:\s*\(\s*(?:[Ll]e\s+)?[Ss]on\s+è(?:\s*,)?\s+comme\s+dans\s+flèche\s*\))?"
    )
    rx_egrave_bracket = re.compile(
        r"(?:((?:[Ll]e|[Dd]u|[Uu]n|[Cc]e|[Aa]u)(?:\s+(doux|vrai|bon|seul|même|autre))?\s+)?[Ss]on\s+|([Ee]n)\s+)?\[[èê]\]"
    )

    def on_egrave_quoted(m: re.Match[str], _built: str) -> str:
        nonlocal explained_grave
        acc_pre = m.group(1) or ""
        keep = extract_keep_prefix(acc_pre)
        ob = extract_keep_obligatoire(acc_pre)
        if not explained_grave:
            explained_grave = True
            return f"{keep}e accent grave{ob}, son è, comme dans flèche,"
        return f"{keep}e accent grave{ob}"

    def on_egrave_bracket(m: re.Match[str], _built: str) -> str:
        nonlocal explained_grave
        full = m.group(0)
        det = (m.group(1) or "").strip().lower()
        adj = (m.group(2) or "").strip().lower()
        en_prep = m.group(3) or ""
        if en_prep:
            prefix = "avec le son "
        elif re.search(r"son", full, re.I):
            if adj:
                prefix = f"{det} {adj} son "
            elif det in ("un", "du", "ce", "au"):
                prefix = f"{det} son "
            else:
                prefix = "le son "
        else:
            prefix = "son "
        if not explained_grave:
            explained_grave = True
            return f"{prefix}è, comme dans flèche,"
        return f"{prefix}è"

    s = _apply_ordered_patterns(s, [
        (rx_egrave_quoted, on_egrave_quoted),
        (rx_egrave_bracket, on_egrave_bracket),
    ])

    def make_simple_acc_repl(spoken: str):
        def _repl(m: re.Match[str]) -> str:
            acc_pre = m.group(1) or ""
            keep = extract_keep_prefix(acc_pre)
            ob = extract_keep_obligatoire(acc_pre)
            return f"{keep}{spoken}{ob}"
        return _repl

    for ch, label, spoken in [
        ("à", r"(?:[Aa]ccent\s+)?[Gg]rave", "a accent grave"),
        ("ê", r"[Aa]ccent\s+[Cc]irconflexe", "e accent circonflexe"),
        ("â", r"[Aa]ccent\s+[Cc]irconflexe", "a accent circonflexe"),
        ("ô", r"[Aa]ccent\s+[Cc]irconflexe", "o accent circonflexe"),
        ("î", r"[Aa]ccent\s+[Cc]irconflexe", "i accent circonflexe"),
        ("û", r"[Aa]ccent\s+[Cc]irconflexe", "u accent circonflexe"),
        ("ï", r"[Tt]réma", "i tréma"),
        ("ë", r"[Tt]réma", "e tréma"),
        ("ç", r"[Cc]édille", "c cédille"),
    ]:
        pat = (
            rf"((?:[Uu]ne?\s+|[Ll]a\s+|[Ll]')?{label}(?:\s+(?:[Oo]bligatoire|OBLIGATOIRE))?(?:\s+(?:[Ss]ur|[Ss]ous)(?:\s+(?:le|la|l'))?(?:\s+(?:premier|second|deuxième|dernier))?)?\s+)?"
            rf"«\s*{ch}\s*»"
            rf"(?:\s+avec\s+(?:une?\s+|la\s+|le\s+|l')?{label}|\s+{label})?"
        )
        s = re.sub(pat, make_simple_acc_repl(spoken), s)

    s = re.sub(r"«\s*([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+-[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ-]+)\s*»", lambda m: _convert_hyphen_spelling(m.group(0)), s)
    s = re.sub(r"«\s*([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)-\s*»", r"\1", s)
    s = re.sub(r"«\s*œu\s*»(?:\s*\(\s*o\s+et\s+e\s+collés\s*!?\s*\))?", "o et e collés, U", s)
    s = re.sub(r"«\s*œ\s*»", "o et e collés", s)

    def repl_double(m: re.Match[str]) -> str:
        low = m.group(1).lower()
        return "deux " + PED_LETTER_SPOKEN.get(low, low.upper())

    s = re.sub(r"(?:deux|2|double)\s+«\s*([lnmrstpfcai])\1\s*»", repl_double, s, flags=re.I)
    s = re.sub(r"«\s*([lnmrstpfcai])\1\s*»", repl_double, s, flags=re.I)

    # Tier 1a: Hyphenated endings (-ER, -IR, -té/-tié, -eau/-au/-eu, -iss-, etc.)
    s = re.sub(r"(^|[\s«(])-iss-(?=$|[\s»).,;!?])", r"\1I, deux S", s, flags=re.I)

    def repl_hyphen_ending(m: re.Match[str]) -> str:
        pre = m.group(1)
        body = m.group(2)
        chunks = [p.lstrip("-") for p in body.split("/") if p.lstrip("-")]
        if not chunks:
            return m.group(0)
        return pre + "; ".join(_spell_grapheme(c) for c in chunks)

    s = re.sub(
        r"(^|[\s«(])(-[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+(?:/-?[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)*)(?=$|[\s»).,;!?])",
        repl_hyphen_ending,
        s,
    )

    # Hyphenated letter-by-letter or syllabic words outside quotes
    s = re.sub(
        r"(^|[^A-Za-zÀ-ÖØ-öø-ÿœŒæÆ])([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{1,8}(?:-[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{1,10}){1,12})(?=[^A-Za-zÀ-ÖØ-öø-ÿœŒæÆ'’]|$)",
        lambda m: m.group(1) + _convert_hyphen_spelling(m.group(2)),
        s,
    )
    s = re.sub(r"(^|[\s«(])([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{2,})-(?=$|[\s»),.;!?])", r"\1\2", s)

    # Tier 1b + Tier 2: Quoted orthographic graphemes « ... »
    tier2_cue_rx = re.compile(
        r"(?:"
        r"(?:s['’]écrit|écrit)(?:\s+avec(?:\s+«\s*[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+\s*»\s+(?:et|ou))?)?"
        r"|finit\s+(?:en|par)"
        r"|termine\s+(?:en|par)"
        r"|terminaison(?:\s+en)?"
        r"|finale(?:\s+en)?"
        r"|fin\s+en"
        r"|en\s+[23]\s+lettres"
        r"|lettres"
        r"|suivi\s+de"
        r"|devant"
        r"|avant"
        r"|entre(?:\s+«\s*[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+\s*»\s+et)?"
        r"|change\s+en"
        r"|ajoute"
        r")\s*(?:\([^)]{0,25}\)\s*)?(?:un\s+|une\s+|le\s+|la\s+|l['’]\s*|en\s+)?$",
        re.I,
    )

    def repl_quoted_grapheme(m: re.Match[str]) -> str:
        tok = m.group(1)
        low = tok.lower()
        pre = s[max(0, m.start() - 60):m.start()]
        if low in PED_GRAPHEME_TIER1B:
            if low == "re" and re.search(r"pr[ée]fixe\s+$", pre, re.I):
                return m.group(0)
            return _spell_grapheme(tok)
        if low in PED_GRAPHEME_TIER2 and tier2_cue_rx.search(pre):
            return _spell_grapheme(tok)
        return m.group(0)

    s = re.sub(r"«\s*([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{2,})\s*»", repl_quoted_grapheme, s)

    # Single quoted letters
    s = re.sub(r"«\s*y\s*»\s+[Gg]rec", "i grec", s)

    def repl_quoted_letter(m: re.Match[str]) -> str:
        low = m.group(1).lower()
        if low == "y":
            return "i grec"
        if low == "h":
            return "ache"
        if low == "x":
            return "ixe"
        if low == "e":
            return "e"
        return m.group(1)

    s = re.sub(r"«\s*([a-zA-Z])\s*»", repl_quoted_letter, s)

    s = re.sub(r"([.!?])\s*→\s*(?:donc\b\s*)?", r"\1 Donc ", s, flags=re.I)
    s = re.sub(r"\s*→\s*(?:donc\b\s*)?", ", donc ", s, flags=re.I)
    s = re.sub(r"\(\s*=\s*", "(soit ", s)
    s = re.sub(r"\s*=\s*", " égale ", s)
    s = re.sub(r"\s*\+\s*", " plus ", s)
    s = re.sub(r"Attribut du sujet\s*\(AdS\)", "Attribut du sujet", s, flags=re.I)
    s = re.sub(r"Compl[ée]ment du nom\s*\(CdN\)", "Complément du nom", s, flags=re.I)
    s = re.sub(r"Compl[ée]ment circonstanciel de temps\s*\(CCT\)", "Complément circonstanciel de temps", s, flags=re.I)
    s = re.sub(r"Compl[ée]ment circonstanciel de lieu\s*\(CCL\)", "Complément circonstanciel de lieu", s, flags=re.I)
    s = re.sub(r"Compl[ée]ment circonstanciel de mani[èe]re\s*\(CCM\)", "Complément circonstanciel de manière", s, flags=re.I)
    s = re.sub(r"Compl[ée]ment circonstanciel de cause\s*\(CCC\)", "Complément circonstanciel de cause", s, flags=re.I)
    for abbr, full in [
        ("CCT", "complément circonstanciel de temps"),
        ("CCL", "complément circonstanciel de lieu"),
        ("CCM", "complément circonstanciel de manière"),
        ("CCC", "complément circonstanciel de cause"),
        ("AdS", "attribut du sujet"),
        ("CdN", "complément du nom"),
        ("COD", "C O D"),
        ("COI", "C O I"),
        ("GS", "groupe sujet"),
    ]:
        s = re.sub(rf"\b{abbr}\b", full, s)

    s = re.sub(r"[«»\[\]]", " ", s)
    s = re.sub(r"\(\s*", ", ", s)
    s = re.sub(r"\s*\)", ", ", s)
    s = re.sub(r"\s*:\s*", " : ", s)
    s = re.sub(r"\s*,\s*,+", ",", s)
    s = re.sub(r"([.!?:;])\s*,+\s*", r"\1 ", s)
    s = re.sub(r"^\s*,\s*", "", s)
    s = re.sub(r"\s+([,.;:!?])", r"\1", s)
    s = re.sub(r"\bson\s+son\b", "son", s, flags=re.I)
    s = re.sub(r"\bi\s+grec\s+grec\b", "i grec", s, flags=re.I)
    s = re.sub(r"\s{2,}", " ", s).strip()
    s = re.sub(r",+\s*([.!?;:]|$)", r"\1", s)
    return s


def safe_slug(val: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]", "_", val)


def load_gemini_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY") or ""
    if not key.strip():
        cfg = Path.home() / ".config" / "gemini-api" / "api_key"
        if cfg.is_file():
            key = cfg.read_text(encoding="utf-8")
    key = key.strip()
    if not key:
        raise RuntimeError("Missing GEMINI_API_KEY in environment or ~/.config/gemini-api/api_key")
    return key


def wav_or_pcm_to_mp3(raw_bytes: bytes, bitrate: int = 48) -> bytes:
    import lameenc  # Lazy import so CI edge-tts mode does not require lameenc

    if raw_bytes[:4] == b"RIFF":
        with wave.open(io.BytesIO(raw_bytes), "rb") as wf:
            channels = wf.getnchannels()
            sampwidth = wf.getsampwidth()
            rate = wf.getframerate()
            pcm = wf.readframes(wf.getnframes())
    else:
        channels = 1
        sampwidth = 2
        rate = 24000
        pcm = raw_bytes
    if sampwidth != 2:
        raise ValueError(f"Unsupported PCM sample width: {sampwidth}")
    enc = lameenc.Encoder()
    enc.set_bit_rate(bitrate)
    enc.set_in_sample_rate(rate)
    enc.set_channels(channels)
    enc.set_quality(2)
    return bytes(enc.encode(pcm) + enc.flush())


def synth_one_gemini_sync(client, model: str, voice: str, kind: str, text: str, out_path: Path, force: bool = False) -> bool:
    if not force and out_path.is_file() and out_path.stat().st_size > 512:
        return False
    out_path.parent.mkdir(parents=True, exist_ok=True)
    style = GEMINI_STYLES.get(kind, GEMINI_STYLES["tip"])
    last_err = None
    for attempt in range(5):
        try:
            interaction = client.interactions.create(
                model=model,
                input=[{
                    "type": "user_input",
                    "content": [{
                        "type": "text",
                        "text": text,
                        "annotations": [{
                            "type": "speech_metadata",
                            "style": style,
                        }],
                    }],
                }],
                response_format={"type": "audio"},
                generation_config={"speech_config": [{"voice": voice}]},
            )
            audio_obj = getattr(interaction, "output_audio", None)
            b64_data = getattr(audio_obj, "data", None) if audio_obj else None
            if not b64_data:
                raise RuntimeError("Empty output_audio.data from Gemini Interactions API")
            raw_audio = base64.b64decode(b64_data)
            mp3_bytes = wav_or_pcm_to_mp3(raw_audio, bitrate=48)
            if len(mp3_bytes) <= 512:
                raise RuntimeError(f"MP3 output too short ({len(mp3_bytes)} bytes)")
            out_path.write_bytes(mp3_bytes)
            return True
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            time.sleep(min(12.0, 1.4 * (2 ** attempt)))
    raise RuntimeError(f"Failed Gemini TTS for {out_path.name}: {last_err}")


async def synth_one_gemini_async(
    client,
    sem: asyncio.Semaphore,
    model: str,
    voice: str,
    kind: str,
    text: str,
    out_path: Path,
    force: bool = False,
) -> bool:
    if not force and out_path.is_file() and out_path.stat().st_size > 512:
        return False
    out_path.parent.mkdir(parents=True, exist_ok=True)
    style = GEMINI_STYLES.get(kind, GEMINI_STYLES["tip"])
    last_err = None
    async with sem:
        for attempt in range(6):
            try:
                interaction = await asyncio.wait_for(
                    client.aio.interactions.create(
                        model=model,
                        input=[{
                            "type": "user_input",
                            "content": [{
                                "type": "text",
                                "text": text,
                                "annotations": [{
                                    "type": "speech_metadata",
                                    "style": style,
                                }],
                            }],
                        }],
                        response_format={"type": "audio"},
                        generation_config={"speech_config": [{"voice": voice}]},
                    ),
                    timeout=50.0,
                )
                audio_obj = getattr(interaction, "output_audio", None)
                b64_data = getattr(audio_obj, "data", None) if audio_obj else None
                if not b64_data:
                    raise RuntimeError("Empty output_audio.data from Gemini Interactions API")
                raw_audio = base64.b64decode(b64_data)
                mp3_bytes = await asyncio.to_thread(wav_or_pcm_to_mp3, raw_audio, 48)
                if len(mp3_bytes) <= 512:
                    raise RuntimeError(f"MP3 output too short ({len(mp3_bytes)} bytes)")
                tmp_path = out_path.with_suffix(".mp3.tmp")
                tmp_path.write_bytes(mp3_bytes)
                tmp_path.replace(out_path)
                return True
            except Exception as exc:  # noqa: BLE001
                last_err = exc
                print(
                    f"[WARN] retry {attempt + 1}/6 {out_path.name}: {type(exc).__name__}: {str(exc)[:140]}",
                    flush=True,
                )
                await asyncio.sleep(min(30.0, 2.0 * (2 ** attempt)) + random.uniform(0.1, 0.8))
    raise RuntimeError(f"Failed Gemini TTS for {out_path.name}: {last_err}")


async def synth_one_edge(sem: asyncio.Semaphore, text: str, out_path: Path, force: bool = False) -> bool:
    import edge_tts

    if not force and out_path.is_file() and out_path.stat().st_size > 512:
        return False
    out_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = out_path.with_suffix(".mp3.tmp")
    async with sem:
        last_err = None
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text=text, voice=EDGE_VOICE, rate=EDGE_RATE, pitch=EDGE_PITCH)
                await comm.save(str(tmp_path))
                if tmp_path.is_file() and tmp_path.stat().st_size > 512:
                    tmp_path.replace(out_path)
                    return True
            except Exception as exc:  # noqa: BLE001
                last_err = exc
                if tmp_path.exists():
                    tmp_path.unlink(missing_ok=True)
                await asyncio.sleep(0.8 * (attempt + 1))
        raise RuntimeError(f"Failed Edge TTS for {out_path.name}: {last_err}")


def build_all_jobs() -> tuple[dict, list[tuple[str, str, Path]]]:
    words_data = json.loads((DATA_DIR / "words.json").read_text(encoding="utf-8"))
    manifest = {"voice": EDGE_VOICE, "words": {}, "tips": {}, "rules": {}, "lessons": {}, "vocab": {}, "fx": {}}
    jobs: list[tuple[str, str, Path]] = []

    for lst in words_data["lists"]:
        for w in lst["words"]:
            wid = w["id"]
            slug = safe_slug(wid)
            w_rel = f"audio/w/{slug}.mp3"
            t_rel = f"audio/t/{slug}.mp3"
            manifest["words"][wid] = w_rel
            manifest["tips"][wid] = t_rel

            w_phrase = unicodedata.normalize("NFC", (w.get("det", "") + w["word"]) + (f", ou {w['fem']}" if w.get("fem") else ""))
            if not w_phrase.endswith((".", "!", "?")):
                w_phrase += "."
            tip_phrase = "Astuce : " + prepare_french_for_tts(w["tip"])
            jobs.append(("word", w_phrase, ROOT / w_rel))
            jobs.append(("tip", tip_phrase, ROOT / t_rel))

    for pack_file in ["belts_homophones.json", "belts_conjugaison.json", "belts_grammaire.json"]:
        pack = json.loads((DATA_DIR / pack_file).read_text(encoding="utf-8"))
        for belt in pack["belts"]:
            bid = belt["id"]
            slug = safe_slug(bid)
            r_rel = f"audio/r/{slug}.mp3"
            manifest["rules"][bid] = r_rel
            examples = ". ".join((belt.get("examples") or [])[:2])
            rule_text = f"{belt['label']}, {belt['shortTitle']}. {belt['rule']}"
            if examples:
                rule_text += f" Par exemple : {examples}."
            jobs.append(("rule", prepare_french_for_tts(rule_text), ROOT / r_rel))

    lessons_path = DATA_DIR / "lessons.json"
    if lessons_path.is_file():
        lessons_data = json.loads(lessons_path.read_text(encoding="utf-8"))
        for les in lessons_data.get("lessons", []):
            lid = les["id"]
            slug = safe_slug(lid)
            l_rel = f"audio/l/{slug}.mp3"
            manifest["lessons"][lid] = l_rel
            l_parts = [f"{les.get('code') or lid}. {les.get('title', '')}."]
            if les.get("summary"):
                l_parts.append(les["summary"])
            l_parts.extend(les.get("points") or [])
            if isinstance(les.get("callout"), dict) and les["callout"].get("text"):
                l_parts.append(les["callout"]["text"])
            if les.get("tip"):
                l_parts.append(f"Astuce : {les['tip']}")
            jobs.append(("lesson", prepare_french_for_tts(" ".join(p for p in l_parts if p)), ROOT / l_rel))

    vocab_path = DATA_DIR / "vocab.json"
    if vocab_path.is_file():
        vocab_data = json.loads(vocab_path.read_text(encoding="utf-8"))
        for theme in vocab_data.get("themes", []):
            for it in theme.get("items", []):
                vid = it["id"]
                slug = safe_slug(vid)
                v_rel = f"audio/v/{slug}.mp3"
                manifest["vocab"][vid] = v_rel
                term = str(it.get("term") or it.get("word") or "").strip()
                defn = str(it.get("definition") or "").strip()
                parts = []
                if term:
                    parts.append(term if term.endswith((".", "!", "?")) else f"{term}.")
                if defn:
                    parts.append(defn if defn.endswith((".", "!", "?")) else f"{defn}.")
                syns = [str(s).strip() for s in (it.get("synonyms") or []) if str(s).strip()]
                ants = [str(a).strip() for a in (it.get("antonyms") or []) if str(a).strip()]
                if syns:
                    syn_lbl = "Synonymes" if len(syns) > 1 else "Synonyme"
                    parts.append(f"{syn_lbl} : {', '.join(syns)}.")
                if ants:
                    ant_lbl = "Contraires" if len(ants) > 1 else "Contraire"
                    parts.append(f"{ant_lbl} : {', '.join(ants)}.")
                phrase = " ".join(p for p in parts if p)
                jobs.append(("vocab", prepare_french_for_tts(phrase), ROOT / v_rel))

    for fx_id, fx_text in FX_CLIPS.items():
        fx_rel = f"audio/fx/{fx_id}.mp3"
        manifest["fx"][fx_id] = fx_rel
        jobs.append(("fx", fx_text, ROOT / fx_rel))

    return manifest, jobs


def run_gemini_samples(model: str, voices: list[str], out_dir: Path) -> list[dict]:
    from google import genai

    words_data = json.loads((DATA_DIR / "words.json").read_text(encoding="utf-8"))
    muraille_w = words_data["lists"][0]["words"][1]  # o1-muraille
    lessons_data = json.loads((DATA_DIR / "lessons.json").read_text(encoding="utf-8"))
    les_o1 = next(x for x in lessons_data["lessons"] if x["id"] == "O.1")

    sample_defs = [
        ("mot_muraille", "word", "1. Mot de dictée (O1)", "une muraille."),
        ("astuce_muraille", "tip", "2. Astuce (O1)", "Astuce : " + prepare_french_for_tts(muraille_w["tip"])),
        (
            "regle_o1",
            "lesson",
            "3. Règle / Leçon (O.1)",
            prepare_french_for_tts(
                f"Leçon O.1, {les_o1['title']}. {les_o1['points'][0]} Par exemple : {les_o1['examples'][0]}"
            ),
        ),
    ]

    out_dir.mkdir(parents=True, exist_ok=True)
    client = genai.Client(api_key=load_gemini_api_key(), http_options={"api_version": "v1beta", "timeout": 45000})
    results = []
    for voice in voices:
        for key, kind, label, spoken_text in sample_defs:
            vslug = safe_slug(voice)
            fpath = out_dir / f"{vslug}__{key}.mp3"
            synth_one_gemini_sync(client, model, voice, kind, spoken_text, fpath, force=True)
            size_kb = round(fpath.stat().st_size / 1024, 1)
            results.append({
                "voice": voice,
                "key": key,
                "label": label,
                "text": spoken_text,
                "path": str(fpath),
                "size_kb": size_kb,
            })
            print(f"[SAMPLE] {voice} / {key} -> {fpath.name} ({size_kb} KB)", flush=True)
    return results


async def run_edge_all(manifest: dict, jobs: list[tuple[str, str, Path]], concurrency: int, force: bool = False) -> None:
    sem = asyncio.Semaphore(concurrency)
    created = 0
    for i in range(0, len(jobs), 40):
        batch = jobs[i:i + 40]
        res = await asyncio.gather(*(synth_one_edge(sem, txt, path, force=force) for _kind, txt, path in batch))
        created += sum(1 for r in res if r)
        print(f"[TTS edge] Progress: {min(i + 40, len(jobs))}/{len(jobs)} (created={created})", flush=True)


async def run_gemini_all(
    model: str,
    voice: str,
    jobs: list[tuple[str, str, Path]],
    concurrency: int,
    force: bool = False,
) -> None:
    from google import genai

    client = genai.Client(api_key=load_gemini_api_key(), http_options={"api_version": "v1beta", "timeout": 45000})
    sem = asyncio.Semaphore(concurrency)
    already_present = sum(1 for _kind, _txt, path in jobs if not force and path.is_file() and path.stat().st_size > 512)
    total = len(jobs)
    print(
        f"[TTS gemini:{voice}] Starting: total={total}, already_present={already_present}, concurrency={concurrency}",
        flush=True,
    )

    t0 = time.monotonic()
    tasks = [
        asyncio.create_task(synth_one_gemini_async(client, sem, model, voice, kind, txt, path, force))
        for kind, txt, path in jobs
    ]
    done = 0
    created = 0
    skipped = 0
    for fut in asyncio.as_completed(tasks):
        res = await fut
        done += 1
        if res:
            created += 1
        else:
            skipped += 1
        if done % 15 == 0 or done == total:
            elapsed = time.monotonic() - t0
            print(
                f"[TTS gemini:{voice}] {done}/{total} (created={created}, skipped={skipped}, elapsed={elapsed:.0f}s)",
                flush=True,
            )


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate Azuria French voice MP3 files")
    parser.add_argument("--engine", choices=["edge", "gemini"], default="edge")
    parser.add_argument("--model", default=GEMINI_MODEL)
    parser.add_argument("--voice", default=GEMINI_VOICE)
    parser.add_argument("--voices", nargs="+", default=None, help="Compare multiple voices in --sample mode")
    parser.add_argument("--sample", action="store_true", help="Generate sample test clips without touching audio/")
    parser.add_argument("--out-dir", default=None, help="Output folder when --sample is set")
    parser.add_argument("--concurrency", type=int, default=0)
    parser.add_argument("--force", action="store_true", help="Regenerate even if MP3 already exists")
    args = parser.parse_args()

    if args.sample:
        out_dir = Path(args.out_dir) if args.out_dir else (ROOT / "audio_samples")
        voices = args.voices or ["fr-fr-tutor-5", "fr-fr-assistant-1"]
        run_gemini_samples(args.model, voices, out_dir)
        return

    manifest, jobs = build_all_jobs()
    manifest_path = DATA_DIR / "audio_manifest.json"
    existing_voice = ""
    if manifest_path.is_file():
        try:
            existing_voice = str(json.loads(manifest_path.read_text(encoding="utf-8")).get("voice") or "").strip()
        except Exception:
            existing_voice = ""

    if args.engine == "gemini":
        manifest["voice"] = f"{args.model}:{args.voice}"
        conc = args.concurrency or 8
        asyncio.run(run_gemini_all(args.model, args.voice, jobs, conc, force=args.force))
    else:
        missing = [job for job in jobs if not (job[2].is_file() and job[2].stat().st_size > 512)]
        if not missing and existing_voice and not args.force:
            manifest["voice"] = existing_voice
            manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            print(f"[OK] Preserved pre-generated audio ({existing_voice}): {len(jobs)} MP3 files present.")
            return
        manifest["voice"] = EDGE_VOICE
        conc = args.concurrency or 8
        asyncio.run(run_edge_all(manifest, jobs, conc, force=args.force))

    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(
        f"[OK] Audio manifest generated ({manifest['voice']}): "
        f"{len(manifest['words'])} words, {len(manifest['tips'])} tips, "
        f"{len(manifest['rules'])} rules, {len(manifest['lessons'])} lessons, "
        f"{len(manifest['vocab'])} vocab, {len(manifest['fx'])} fx"
    )


if __name__ == "__main__":
    main()
