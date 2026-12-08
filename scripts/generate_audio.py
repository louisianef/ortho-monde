#!/usr/bin/env python3
"""Pre-generate warm French Neural TTS MP3 clips (fr-FR-DeniseNeural) for OrthoMonde."""
from __future__ import annotations

import asyncio
import json
import re
import unicodedata
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
AUDIO_DIR = ROOT / "audio"
VOICE = "fr-FR-DeniseNeural"
RATE = "-4%"
PITCH = "+2Hz"

PED_PHONETIC_BRACKETS = {
    "é": "son hé",
    "ié": "son yé",
    "è": "son hè",
    "ê": "son hè",
    "s": "son sse",
    "z": "son zze",
    "f": "son ffe",
    "k": "son ke",
    "j": "son je",
    "g": "son gue",
    "o": "son eau",
    "an": "son en",
    "en": "son en",
    "in": "son un",
    "on": "son on",
    "eu": "son eux",
    "y": "son ille",
    "sion": "son ssion",
    "tion": "son ssion",
    "ou": "son ou",
    "oi": "son oua",
    "ui": "son ui",
    "gn": "son gne",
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
    "tout-à-fait", "là-bas", "là-haut", "celui-ci", "celui-là", "celles-ci",
    "celles-là", "ceux-là", "chose-là", "feutres-là", "vingt-huit", "soixante-cinq",
    "soixante-treize", "petit-déjeuner", "petits-enfants", "tee-shirt", "week-end",
    "au-dessus", "au-dessous", "par-dessus", "couvre-chef", "savoir-faire",
    "tout-puissant", "plus-que-parfait", "afin-de", "mets-la",
    "est-ce", "est-il", "est-elle", "sont-ils", "sont-elles", "a-t-il", "a-t-elle",
    "peux-tu", "peut-on", "as-tu", "vas-tu", "ont-ils", "penses-tu", "pourrais-tu",
    "veux-tu", "préfères-tu", "pars-tu", "es-tu", "sommes-nous", "avez-vous",
    "fais-tu", "dort-il", "dorment-ils", "joue-t-il", "jouent-ils", "arrête-t-il",
    "restons-nous", "sortent-elles", "mont-saint-michel", "cale-pieds",
}

FX_CLIPS = {
    "bravo": "Bravo ! C'est exactement ça !",
    "sans_faute": "Incroyable ! Carte validée sans aucune faute !",
    "ceinture": "Félicitations ! Tu viens de décrocher une nouvelle ceinture !",
    "essaie_encore": "Presque ! Regarde bien l'explication, tu vas y arriver.",
    "bienvenue": "Bienvenue dans OrthoMonde ! Déplace-toi dans le village pour choisir ta quête.",
    "carte_validee": "Super ! Une carte d'entraînement sans faute réussie !",
    "defi_debloque": "Trois cartes sans faute ! Le défi pratique est maintenant débloqué !",
    "trophee": "Magnifique ! Un nouveau trophée t'attend dans ta salle des trophées !",
}


def _spell_single_token(seg: str, all_short: bool) -> str:
    low = seg.lower()
    if len(seg) == 1:
        if seg == "É":
            return "E majuscule accent aigu"
        return PED_LETTER_SPOKEN.get(low, seg.upper())
    if len(seg) == 2 and low[0] == low[1] and "a" <= low[0] <= "z":
        return "deux " + PED_LETTER_SPOKEN.get(low[0], low[0].upper())
    if len(seg) == 2 and re.match(r"^[A-Z]{2}$", seg):
        return f"{PED_LETTER_SPOKEN.get(low[0], seg[0])}, {PED_LETTER_SPOKEN.get(low[1], seg[1])}"
    if all_short and len(seg) <= 2:
        return ", ".join(PED_LETTER_SPOKEN.get(ch, ch) for ch in low)
    return seg.replace("é", "e accent aigu").replace("É", "E accent aigu")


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
    short_count = sum(1 for p in parts if len(p) <= 2)
    has_caps = any(len(p) >= 2 and re.match(r"^[A-Z]+$", p) for p in parts)
    has_iso_e = any(re.match(r"^[éèêÉ]$", p) for p in parts)
    has_mid_vowel = len(parts) == 3 and len(parts[1]) == 1
    if len(parts) == 2 and not raw_match.startswith("«") and not has_caps and not has_iso_e:
        return clean
    if len(parts) >= 3 and short_count < 2 and not has_caps and not has_iso_e and not has_mid_vowel:
        return clean
    all_short = all(len(p) <= 2 for p in parts)
    return ", ".join(_spell_single_token(p, all_short) for p in parts)


def prepare_french_for_tts(text: str, skip_example: bool = False) -> str:
    if not text:
        return ""
    s = unicodedata.normalize("NFC", str(text))
    s = re.sub(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F✅❌⚡🎯🔥🔔🔇🐢🐇🔒⭐☆💡🔎💬✍️📘✨🏆🥋🎁🪙💎⚠️•]", " ", s)
    s = s.replace("•••", "quelque chose")

    def repl_son_bracket(m: re.Match[str]) -> str:
        key = m.group(1).lower()
        return f"le {PED_PHONETIC_BRACKETS[key]}" if key in PED_PHONETIC_BRACKETS else f"le son {m.group(1)}"

    s = re.sub(r"(?:le\s+)?son\s+\[([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)\]", repl_son_bracket, s, flags=re.I)
    s = re.sub(r"\[([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)\]", lambda m: PED_PHONETIC_BRACKETS.get(m.group(1).lower(), f"son {m.group(1)}"), s)

    explained = skip_example

    def aigu_phrase() -> str:
        nonlocal explained
        if not explained:
            explained = True
            return "e accent aigu, comme dans été"
        return "e accent aigu"

    def maj_aigu(_m: re.Match[str]) -> str:
        nonlocal explained
        explained = True
        return "E majuscule accent aigu, comme dans été"

    s = re.sub(r"(?:un\s+|l')?accent\s+aigu\s+(?:sur\s+)?(?:le\s+)?«\s*É\s*»", maj_aigu, s, flags=re.I)
    s = re.sub(r"(?:un\s+|l')?accent\s+aigu\s+(?:sur\s+)?(?:le\s+)?«\s*é\s*»", lambda _m: aigu_phrase(), s, flags=re.I)
    s = re.sub(r"«\s*É\s*»\s*avec\s+accent\s+aigu", maj_aigu, s, flags=re.I)
    s = re.sub(r"«\s*é\s*»\s*avec\s+accent\s+aigu", lambda _m: aigu_phrase(), s, flags=re.I)

    s = re.sub(r"(?:un\s+|l')?accent\s+grave\s+(?:sur\s+)?(?:le\s+)?«\s*è\s*»", "e accent grave", s, flags=re.I)
    s = re.sub(r"(?:un\s+|l')?accent\s+grave\s+(?:sur\s+)?(?:le\s+)?«\s*à\s*»", "a accent grave", s, flags=re.I)
    s = re.sub(r"(?:un\s+|l')?accent\s+circonflexe\s+(?:sur\s+)?(?:le\s+)?«\s*ê\s*»", "e accent circonflexe", s, flags=re.I)
    s = re.sub(r"(?:un\s+|l')?accent\s+circonflexe\s+(?:sur\s+)?(?:le\s+)?«\s*ô\s*»", "o accent circonflexe", s, flags=re.I)
    s = re.sub(r"(?:un\s+|l')?accent\s+circonflexe\s+(?:sur\s+)?(?:le\s+)?«\s*î\s*»", "i accent circonflexe", s, flags=re.I)
    s = re.sub(r"(?:un\s+|l')?accent\s+circonflexe\s+(?:sur\s+)?(?:le\s+)?«\s*û\s*»", "u accent circonflexe", s, flags=re.I)
    s = re.sub(r"(?:un\s+|le\s+)?tréma\s+(?:sur\s+)?(?:le\s+)?«\s*ï\s*»", "i tréma", s, flags=re.I)
    s = re.sub(r"(?:un\s+|le\s+)?tréma\s+(?:sur\s+)?(?:le\s+)?«\s*ë\s*»", "e tréma", s, flags=re.I)
    s = re.sub(r"(?:une\s+|la\s+)?cédille\s+(?:sous\s+)?(?:le\s+)?«\s*ç\s*»", "c cédille", s, flags=re.I)

    s = re.sub(r"«\s*([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+-[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ-]+)\s*»", lambda m: _convert_hyphen_spelling(m.group(0)), s)
    s = re.sub(r"«\s*([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)-\s*»", r"\1", s)

    s = re.sub(r"«\s*ées\s*»", "e accent aigu, e, s", s)
    s = re.sub(r"«\s*ée\s*»", "e accent aigu, e", s)
    s = re.sub(r"«\s*és\s*»", "e accent aigu, s", s)
    s = re.sub(r"«\s*-?é\s*»", lambda _m: aigu_phrase(), s)
    s = re.sub(r"«\s*É\s*»", maj_aigu, s)
    for k, spoken in [("è", "e accent grave"), ("ê", "e accent circonflexe"), ("ë", "e tréma"), ("ï", "i tréma"), ("î", "i accent circonflexe"), ("ô", "o accent circonflexe"), ("à", "a accent grave"), ("â", "a accent circonflexe"), ("ù", "u accent grave"), ("û", "u accent circonflexe"), ("ç", "c cédille"), ("œ", "o et e collés")]:
        s = re.sub(rf"«\s*{k}\s*»", spoken, s)

    def repl_double(m: re.Match[str]) -> str:
        low = m.group(1).lower()
        return "deux " + PED_LETTER_SPOKEN.get(low, low.upper())

    s = re.sub(r"(?:deux|2|double)\s+«\s*([lnmrstpfcai])\1\s*»", repl_double, s, flags=re.I)
    s = re.sub(r"«\s*([lnmrstpfcai])\1\s*»", repl_double, s, flags=re.I)

    s = re.sub(
        r"(^|[^A-Za-zÀ-ÖØ-öø-ÿœŒæÆ])([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{1,6}(?:-[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{1,8}){1,12})(?=[^A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]|$)",
        lambda m: m.group(1) + _convert_hyphen_spelling(m.group(2)),
        s,
    )

    s = re.sub(r"(^|[\s«(])-ées(?=$|[\s»).,;!?])", r"\1e accent aigu, e, s", s)
    s = re.sub(r"(^|[\s«(])-ée(?=$|[\s»).,;!?])", r"\1e accent aigu, e", s)
    s = re.sub(r"(^|[\s«(])-és(?=$|[\s»).,;!?])", r"\1e accent aigu, s", s)
    s = re.sub(r"(^|[\s«(])-é(?=$|[\s»).,;!?])", lambda m: m.group(1) + aigu_phrase(), s)
    for suf, rep in [
        ("-er", "e r"), ("-ir", "i r"), ("-re", "r e"), ("-ger", "g e r"), ("-cer", "c e r"),
        ("-ier", "i e r"), ("-dre", "d r e"), ("-aient", "a i e n t"), ("-ait", "a i t"),
        ("-ais", "a i s"), ("-ai", "a i"), ("-rons", "r o n s"), ("-rez", "r e z"),
        ("-ront", "r o n t"), ("-ras", "r a s"), ("-ra", "r a"), ("-as", "a s"),
        ("-èrent", "e accent grave, r e n t"), ("-ère", "e accent grave, r e"),
        ("-âmes", "a accent circonflexe, m e s"), ("-ons", "o n s"), ("-ez", "e z"),
        ("-ent", "e n t"), ("-es", "e s"), ("-ds", "d s"), ("-iss-", "i, deux S"),
    ]:
        s = re.sub(rf"(^|[\s«(]){re.escape(suf)}(?=$|[\s»).,;!?])", rf"\1{rep}", s)
    s = re.sub(r"(^|[\s«(])-([stxd])(?=$|[\s»).,;!?])", lambda m: f"{m.group(1)}{m.group(2).upper()}", s, flags=re.I)
    s = re.sub(r"(^|[\s«(])([A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]{2,})-(?=$|[\s»),.;!?])", r"\1\2", s)

    s = re.sub(r"en\s+3\s+lettres\s+«\s*eau\s*»", "en 3 lettres e, a, u", s, flags=re.I)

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
    s = re.sub(r"([.!?:])\s*,+\s*", r"\1 ", s)
    s = re.sub(r"^\s*,\s*", "", s)
    s = re.sub(r"\s+([,.;:!?])", r"\1", s)
    s = re.sub(r"\s{2,}", " ", s).strip()
    s = re.sub(r",+\s*([.!?]|$)", r"\1", s)
    return s


def safe_slug(val: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]", "_", val)


async def synth_one(sem: asyncio.Semaphore, text: str, out_path: Path) -> bool:
    if out_path.is_file() and out_path.stat().st_size > 512:
        return False
    out_path.parent.mkdir(parents=True, exist_ok=True)
    async with sem:
        last_err = None
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text=text, voice=VOICE, rate=RATE, pitch=PITCH)
                await comm.save(str(out_path))
                if out_path.is_file() and out_path.stat().st_size > 512:
                    return True
            except Exception as exc:  # noqa: BLE001
                last_err = exc
                await asyncio.sleep(0.8 * (attempt + 1))
        raise RuntimeError(f"Failed TTS for {out_path.name}: {last_err}")


async def main() -> None:
    words_data = json.loads((DATA_DIR / "words.json").read_text(encoding="utf-8"))
    manifest = {"voice": VOICE, "words": {}, "tips": {}, "rules": {}, "fx": {}}
    jobs: list[tuple[str, Path]] = []

    for lst in words_data["lists"]:
        for w in lst["words"]:
            wid = w["id"]
            slug = safe_slug(wid)
            w_rel = f"audio/w/{slug}.mp3"
            t_rel = f"audio/t/{slug}.mp3"
            manifest["words"][wid] = w_rel
            manifest["tips"][wid] = t_rel

            w_phrase = unicodedata.normalize("NFC", (w.get("det", "") + w["word"]) + (f", ou {w['fem']}" if w.get("fem") else ""))
            tip_phrase = "Astuce : " + prepare_french_for_tts(w["tip"])
            jobs.append((w_phrase, ROOT / w_rel))
            jobs.append((tip_phrase, ROOT / t_rel))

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
            jobs.append((prepare_french_for_tts(rule_text), ROOT / r_rel))

    for fx_id, fx_text in FX_CLIPS.items():
        fx_rel = f"audio/fx/{fx_id}.mp3"
        manifest["fx"][fx_id] = fx_rel
        jobs.append((fx_text, ROOT / fx_rel))

    sem = asyncio.Semaphore(6)
    created = 0
    for i in range(0, len(jobs), 40):
        batch = jobs[i:i + 40]
        res = await asyncio.gather(*(synth_one(sem, txt, path) for txt, path in batch))
        created += sum(1 for r in res if r)
        print(f"[TTS] Progress: {min(i + 40, len(jobs))}/{len(jobs)} (created={created})", flush=True)

    (DATA_DIR / "audio_manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"[OK] Audio manifest generated: {len(manifest['words'])} words, {len(manifest['tips'])} tips, {len(manifest['rules'])} rules, {len(manifest['fx'])} fx")


if __name__ == "__main__":
    asyncio.run(main())
