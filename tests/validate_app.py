#!/usr/bin/env python3
"""Comprehensive automated validation for OrthoMonde RPG data, house/pets, JS modules, DOM IDs, HTML bundles, PWA, and icons."""
from __future__ import annotations

import json
import re
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BELT_ORDER = [
    "blanche", "jaune", "orange", "rose",
    "vert-clair", "vert-fonce", "bleu-clair", "bleu-fonce",
    "violette", "marron", "noire",
]
JS_MODULES = ["pedagogy.js", "avatar.js", "house.js", "belts_engine.js", "app.js"]
REQUIRED_SCREENS = [
    "screen-map", "screen-house", "screen-avatar", "screen-dojo", "screen-belt-map",
    "screen-belt-play", "screen-dictees", "screen-list", "screen-learn", "screen-quiz",
    "screen-scramble", "screen-dictation", "screen-results",
]
DATASET_VARS = [
    "WORDS_DATA", "HOMOPHONES_DATA", "CONJUGAISON_DATA",
    "GRAMMAIRE_DATA", "SHOP_DATA", "HOUSE_DATA",
]


def read_png_size(path: Path) -> tuple[int, int]:
    raw = path.read_bytes()
    assert raw[:8] == b"\x89PNG\r\n\x1a\n", f"{path} is not a valid PNG"
    w, h = struct.unpack(">II", raw[16:24])
    return w, h


def check_word_leak(text: str, word: str) -> bool:
    escaped = re.escape(word)
    pattern = rf"(?<![A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]){escaped}(?![A-Za-zÀ-ÖØ-öø-ÿœŒæÆ])"
    return bool(re.search(pattern, text, flags=re.IGNORECASE))


def check_js_balanced(js: str) -> None:
    """Walk JS code respecting strings, templates, regexes, and comments to verify balanced brackets."""
    stack: list[str] = []
    pairs = {"(": ")", "[": "]", "{": "}"}
    closing = {")": "(", "]": "[", "}": "{"}
    prev_non_ws = ""
    i = 0
    n = len(js)
    while i < n:
        c = js[i]
        nxt = js[i + 1] if i + 1 < n else ""
        if c.isspace():
            i += 1
            continue
        if c == "/" and nxt == "/":
            nl = js.find("\n", i)
            i = n if nl == -1 else nl + 1
            continue
        if c == "/" and nxt == "*":
            end = js.find("*/", i + 2)
            assert end != -1, "Unclosed JS block comment"
            i = end + 2
            continue
        if c == "/" and prev_non_ws in ("", "(", "[", "{", ",", ";", ":", "=", "!", "&", "|", "?", "~", "^", "+", "-", "*", "%", "<", ">"):
            i += 1
            in_class = False
            while i < n:
                rc = js[i]
                if rc == "\\":
                    i += 2
                    continue
                if rc == "[":
                    in_class = True
                elif rc == "]":
                    in_class = False
                elif rc == "/" and not in_class:
                    i += 1
                    while i < n and js[i].isalpha():
                        i += 1
                    break
                i += 1
            prev_non_ws = "/"
            continue
        if c in ("'", '"'):
            quote = c
            i += 1
            while i < n:
                if js[i] == "\\":
                    i += 2
                    continue
                if js[i] == quote:
                    i += 1
                    break
                i += 1
            prev_non_ws = quote
            continue
        if c == "`":
            i += 1
            while i < n:
                if js[i] == "\\":
                    i += 2
                    continue
                if js[i] == "$" and i + 1 < n and js[i + 1] == "{":
                    stack.append("${")
                    prev_non_ws = "{"
                    i += 2
                    break
                if js[i] == "`":
                    i += 1
                    prev_non_ws = "`"
                    break
                i += 1
            continue
        if c in pairs:
            stack.append(c)
        elif c in closing:
            assert stack, f"Unexpected closing {c} at offset {i}"
            top = stack.pop()
            if top == "${":
                assert c == "}", f"Expected }} for template interpolation, got {c}"
                i += 1
                while i < n:
                    if js[i] == "\\":
                        i += 2
                        continue
                    if js[i] == "$" and i + 1 < n and js[i + 1] == "{":
                        stack.append("${")
                        prev_non_ws = "{"
                        i += 2
                        break
                    if js[i] == "`":
                        i += 1
                        prev_non_ws = "`"
                        break
                    i += 1
                continue
            assert top == closing[c], f"Mismatched {top} with {c} at offset {i}"
        prev_non_ws = c
        i += 1
    assert not stack, f"Unclosed JS delimiters remaining: {stack}"


def strip_js_literals(code: str) -> str:
    """Replace comments, regex literals, strings, and static template segments while keeping ${expr}."""
    out: list[str] = []
    i = 0
    n = len(code)
    prev_non_ws = ""
    while i < n:
        c = code[i]
        nxt = code[i + 1] if i + 1 < n else ""
        if c == "/" and nxt == "/":
            nl = code.find("\n", i)
            if nl == -1:
                break
            out.append("\n")
            i = nl + 1
            continue
        if c == "/" and nxt == "*":
            end = code.find("*/", i + 2)
            i = n if end == -1 else end + 2
            out.append(" ")
            continue
        if c == "/" and prev_non_ws in ("", "(", "[", "{", ",", ";", ":", "=", "!", "&", "|", "?", "~", "^", "+", "-", "*", "%", "<", ">"):
            i += 1
            in_class = False
            while i < n:
                rc = code[i]
                if rc == "\\":
                    i += 2
                    continue
                if rc == "[":
                    in_class = True
                elif rc == "]":
                    in_class = False
                elif rc == "/" and not in_class:
                    i += 1
                    while i < n and code[i].isalpha():
                        i += 1
                    break
                i += 1
            out.append(" /re/ ")
            prev_non_ws = "/"
            continue
        if c in ("'", '"'):
            quote = c
            i += 1
            while i < n:
                if code[i] == "\\":
                    i += 2
                    continue
                if code[i] == quote:
                    i += 1
                    break
                i += 1
            out.append(' "" ')
            prev_non_ws = quote
            continue
        if c == "`":
            i += 1
            out.append(" ")
            while i < n:
                if code[i] == "\\":
                    i += 2
                    continue
                if code[i] == "$" and i + 1 < n and code[i + 1] == "{":
                    out.append(" ( ")
                    i += 2
                    brace = 1
                    sub: list[str] = []
                    while i < n and brace > 0:
                        if code[i] == "{":
                            brace += 1
                        elif code[i] == "}":
                            brace -= 1
                            if brace == 0:
                                i += 1
                                break
                        sub.append(code[i])
                        i += 1
                    out.append(strip_js_literals("".join(sub)))
                    out.append(" ) ")
                    continue
                if code[i] == "`":
                    i += 1
                    break
                if code[i] == "\n":
                    out.append("\n")
                i += 1
            prev_non_ws = "`"
            continue
        out.append(c)
        if not c.isspace():
            prev_non_ws = c
        i += 1
    return "".join(out)


def extract_top_level_decls(stripped_code: str) -> list[str]:
    decls: list[str] = []
    depth = 0
    for line in stripped_code.splitlines():
        if depth == 0:
            m_fn = re.match(r"^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(", line)
            if m_fn:
                decls.append(m_fn.group(1))
            m_var = re.match(r"^\s*(?:const|let|var)\s+(.+?)(?:;|$)", line)
            if m_var:
                lhs = m_var.group(1)
                d = 0
                cur: list[str] = []
                parts: list[str] = []
                for ch in lhs:
                    if ch in "([{":
                        d += 1
                    elif ch in ")]}":
                        d -= 1
                    if ch == "," and d == 0:
                        parts.append("".join(cur))
                        cur = []
                    else:
                        cur.append(ch)
                if cur:
                    parts.append("".join(cur))
                for part in parts:
                    vm = re.match(r"^\s*([A-Za-z_$][\w$]*)\s*(?:=|$)", part)
                    if vm:
                        decls.append(vm.group(1))
        for ch in line:
            if ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
    return decls


def validate_words_data() -> set[str]:
    data = json.loads((ROOT / "data" / "words.json").read_text(encoding="utf-8"))
    lists = data["lists"]
    assert len(lists) == 5, f"Expected 5 lists, found {len(lists)}"
    expected_counts = [43, 48, 44, 45, 40]
    actual_counts = [len(lst["words"]) for lst in lists]
    assert actual_counts == expected_counts, f"Count mismatch: {actual_counts} != {expected_counts}"
    seen_ids: set[str] = set()
    list_ids: set[str] = set()
    for lst in lists:
        list_ids.add(lst["id"])
        for w in lst["words"]:
            wid = w["id"]
            assert wid not in seen_ids, f"Duplicate word id: {wid}"
            seen_ids.add(wid)
            word = w["word"]
            assert w["cat"] in {"nom", "verbe", "adjectif", "invariable"}
            assert w["tier"] in {1, 2, 3}
            for trap in w["traps"]:
                assert trap.lower() in word.lower(), f"Trap '{trap}' not in '{word}' ({wid})"
            gap = w["gap"]
            assert gap["before"] + gap["answer"] + gap["after"] == word, f"Gap mismatch on {wid}"
            assert 3 <= len(gap["choices"]) <= 4 and len(set(gap["choices"])) == len(gap["choices"])
            assert gap["answer"] in gap["choices"]
            assert len(w["distractors"]) == 3 and len(set(w["distractors"])) == 3 and word not in w["distractors"]
            assert not check_word_leak(w["clue"], word), f"Clue leaks '{word}' on {wid}"
            assert not check_word_leak(w["sentence"], word), f"Sentence leaks '{word}' on {wid}"
    print("[PASS] data/words.json (5 lists, 220 words)")
    return list_ids


def validate_belts_data() -> set[tuple[str, str]]:
    belt_pairs: set[tuple[str, str]] = set()
    origin_counts: dict[str, dict[str, int]] = {}

    # 1. Homophones
    homo = json.loads((ROOT / "data" / "belts_homophones.json").read_text(encoding="utf-8"))
    assert [b["belt"] for b in homo["belts"]] == BELT_ORDER, "Homophones belt order mismatch"
    h_char, h_gen = 0, 0
    for b in homo["belts"]:
        belt_pairs.add(("homophones", b["belt"]))
        assert b["rule"].strip() and b["examples"], f"Missing rule/examples on {b['id']}"
        assert len(b["exercises"]) >= 15, f"Too few exercises in {b['id']}"
        for idx, ex in enumerate(b["exercises"]):
            opts = ex["options"]
            assert 2 <= len(opts) <= 4 and len(set(opts)) == len(opts), f"Bad options on {b['id']} #{idx}"
            assert ex["answer"] in opts, f"Answer '{ex['answer']}' not in options on {b['id']} #{idx}"
            assert ex.get("tip", "").strip(), f"Empty tip on {b['id']} #{idx}"
            assert ex.get("origin") in {"charivari", "generated"}, f"Missing/invalid origin on {b['id']} #{idx}: {ex.get('origin')}"
            if ex["origin"] == "charivari":
                h_char += 1
            else:
                h_gen += 1
    origin_counts["homophones"] = {"charivari": h_char, "generated": h_gen}

    # 2. Conjugaison
    conj = json.loads((ROOT / "data" / "belts_conjugaison.json").read_text(encoding="utf-8"))
    assert [b["belt"] for b in conj["belts"]] == BELT_ORDER, "Conjugaison belt order mismatch"
    c_char, c_gen = 0, 0
    for b in conj["belts"]:
        belt_pairs.add(("conjugaison", b["belt"]))
        assert b["rule"].strip() and b["examples"], f"Missing rule/examples on {b['id']}"
        assert len(b["exercises"]) >= 14, f"Too few exercises in {b['id']}"
        for idx, ex in enumerate(b["exercises"]):
            assert ex["infinitive"].strip() and ex["tense"].strip() and ex.get("tip", "").strip()
            assert ex.get("origin") in {"charivari", "generated"}, f"Missing/invalid origin on {b['id']} #{idx}: {ex.get('origin')}"
            if "source" in ex:
                assert ex["source"] not in {"charivari", "generated"}, f"Conjugaison 'source' sentence overwritten on {b['id']} #{idx}"
            d = ex["distractors"]
            assert len(d) == 3 and len(set(d)) == 3 and ex["answer"] not in d, f"Bad distractors on {b['id']} #{idx}"
            if ex["origin"] == "charivari":
                c_char += 1
            else:
                c_gen += 1
    origin_counts["conjugaison"] = {"charivari": c_char, "generated": c_gen}

    # 3. Grammaire
    gram = json.loads((ROOT / "data" / "belts_grammaire.json").read_text(encoding="utf-8"))
    assert [b["belt"] for b in gram["belts"]] == BELT_ORDER, "Grammaire belt order mismatch"
    g_char, g_gen = 0, 0
    for b in gram["belts"]:
        belt_pairs.add(("grammaire", b["belt"]))
        assert b["rule"].strip() and b["examples"], f"Missing rule/examples on {b['id']}"
        assert len(b["exercises"]) >= 14, f"Too few exercises in {b['id']}"
        for idx, ex in enumerate(b["exercises"]):
            assert ex.get("tip", "").strip() and ex["question"].strip()
            assert ex.get("origin") in {"charivari", "generated"}, f"Missing/invalid origin on {b['id']} #{idx}: {ex.get('origin')}"
            if ex["kind"] == "pick":
                toks = ex["tokens"]
                assert toks and all(isinstance(t, str) and t.strip() for t in toks), f"Empty token on {b['id']} #{idx}"
                ai = ex["answerIndices"]
                assert ai and len(set(ai)) == len(ai), f"Bad answerIndices on {b['id']} #{idx}"
                assert all(0 <= k < len(toks) for k in ai), f"Out of range answerIndices on {b['id']} #{idx}"
            elif ex["kind"] == "classify":
                assert ex["highlight"].strip(), f"Empty highlight on {b['id']} #{idx}"
                opts = ex["options"]
                assert 3 <= len(opts) <= 4 and len(set(opts)) == len(opts), f"Bad options on {b['id']} #{idx}"
                assert ex["answer"] in opts, f"Answer missing from options on {b['id']} #{idx}"
            else:
                raise AssertionError(f"Unknown grammar kind '{ex['kind']}' on {b['id']} #{idx}")
            if ex["origin"] == "charivari":
                g_char += 1
            else:
                g_gen += 1
    origin_counts["grammaire"] = {"charivari": g_char, "generated": g_gen}

    total_ex = h_char + h_gen + c_char + c_gen + g_char + g_gen
    assert total_ex == 506, f"Expected 506 total belt exercises, found {total_ex}"

    # 4. Shop items
    shop = json.loads((ROOT / "data" / "shop_items.json").read_text(encoding="utf-8"))
    expected_cats = {"skin", "hair", "hairColor", "outfit", "hat", "item", "pet", "bg"}
    assert {c["id"] for c in shop["categories"]} == expected_cats
    seen_shop: set[str] = set()
    free_by_cat: dict[str, int] = {c: 0 for c in expected_cats}
    for it in shop["items"]:
        assert it["id"] not in seen_shop, f"Duplicate shop item {it['id']}"
        seen_shop.add(it["id"])
        assert it["cat"] in expected_cats
        assert it.get("coins", 0) >= 0 and it.get("gems", 0) >= 0
        if it.get("starter") and it.get("coins", 0) == 0 and it.get("gems", 0) == 0:
            free_by_cat[it["cat"]] += 1
    assert all(cnt >= 1 for cnt in free_by_cat.values()), f"Missing starter items: {free_by_cat}"

    print(
        f"[PASS] Belt packs & shop verified (Total={total_ex} ex across 33 belts: "
        f"Homophones charivari={h_char}/generated={h_gen}, "
        f"Conjugaison charivari={c_char}/generated={c_gen}, "
        f"Grammaire charivari={g_char}/generated={g_gen}; Shop={len(seen_shop)} items)"
    )
    return belt_pairs


def validate_house_data(word_list_ids: set[str], belt_pairs: set[tuple[str, str]]) -> None:
    house = json.loads((ROOT / "data" / "house_items.json").read_text(encoding="utf-8"))

    # Pet colors (must include sky blue #38BDF8 starter)
    pet_colors = house.get("petColors", [])
    assert len(pet_colors) >= 10, f"Expected >= 10 petColors, got {len(pet_colors)}"
    seen_style_ids: set[str] = set()
    sky_blue = next((c for c in pet_colors if c["id"] == "pcol-bleu-ciel"), None)
    assert sky_blue is not None, "Missing starter sky-blue color pcol-bleu-ciel in house_items.json"
    assert sky_blue.get("color", "").upper() == "#38BDF8", f"pcol-bleu-ciel must be #38BDF8, got {sky_blue.get('color')}"
    assert sky_blue.get("starter") is True and sky_blue.get("coins", 0) == 0 and sky_blue.get("gems", 0) == 0
    for c in pet_colors:
        assert c["id"] not in seen_style_ids, f"Duplicate pet style id: {c['id']}"
        seen_style_ids.add(c["id"])
        assert re.match(r"^#[0-9A-Fa-f]{6}$", c.get("color", "")), f"Invalid hex color on {c['id']}"
        assert c.get("coins", 0) >= 0 and c.get("gems", 0) >= 0
    assert any(c.get("starter") for c in pet_colors), "Missing starter petColor"

    # Pet patterns & accessories
    pet_patterns = house.get("petPatterns", [])
    pet_accessories = house.get("petAccessories", [])
    assert len(pet_patterns) >= 4 and len(pet_accessories) >= 6
    for st in pet_patterns + pet_accessories:
        assert st["id"] not in seen_style_ids, f"Duplicate pet style id: {st['id']}"
        seen_style_ids.add(st["id"])
        assert st.get("name", "").strip()
        assert st.get("coins", 0) >= 0 and st.get("gems", 0) >= 0
    assert any(p.get("starter") and p["id"] == "pat-ventre" for p in pet_patterns), "Missing starter pat-ventre"
    assert any(a.get("starter") and a["id"] == "pacc-none" for a in pet_accessories), "Missing starter pacc-none"

    # House categories & items
    expected_house_cats = {"shell", "furniture", "pet_spot", "decor", "trophies"}
    assert {c["id"] for c in house.get("categories", [])} == expected_house_cats, "Unexpected house categories"

    required_slots = {
        "wall", "floor", "window",
        "wall_left", "wall_right", "floor_left", "floor_center", "floor_right", "pet_spot", "decor_front",
    }
    seen_house: set[str] = set()
    slots_seen: set[str] = set()
    starters_found: set[str] = set()
    for it in house.get("items", []):
        assert it["id"] not in seen_house, f"Duplicate house item: {it['id']}"
        seen_house.add(it["id"])
        assert it["cat"] in {"shell", "furniture", "pet_spot", "decor"}, f"Invalid house item cat on {it['id']}"
        assert it["slot"] in required_slots, f"Invalid slot '{it['slot']}' on {it['id']}"
        slots_seen.add(it["slot"])
        assert it.get("name", "").strip() and it.get("story", "").strip(), f"Missing name/story on {it['id']}"
        assert it.get("coins", 0) >= 0 and it.get("gems", 0) >= 0
        if it.get("starter"):
            assert it.get("coins", 0) == 0 and it.get("gems", 0) == 0, f"Starter {it['id']} must cost 0"
            starters_found.add(it["id"])
    assert slots_seen == required_slots, f"Missing house slots: {sorted(required_slots - slots_seen)}"
    expected_starters = {
        "wall-ciel-doux", "floor-parquet-miel", "win-jardin",
        "furn-coussin-lecture", "furn-tapis-nuage", "furn-panier-douillet",
    }
    assert expected_starters.issubset(starters_found), f"Missing house starters: {sorted(expected_starters - starters_found)}"

    # Trophies
    trophies = house.get("trophies", [])
    assert len(trophies) >= 20, f"Expected >= 20 trophies, got {len(trophies)}"
    seen_trophies: set[str] = set()
    for tr in trophies:
        assert tr["id"] not in seen_trophies, f"Duplicate trophy id: {tr['id']}"
        seen_trophies.add(tr["id"])
        assert tr.get("title", "").strip() and tr.get("emoji", "").strip() and tr.get("originLabel", "").strip()
        if "listId" in tr:
            assert tr["listId"] in word_list_ids, f"Trophy {tr['id']} references unknown listId '{tr['listId']}'"
        elif "disc" in tr and "belt" in tr:
            assert (tr["disc"], tr["belt"]) in belt_pairs, f"Trophy {tr['id']} references unknown belt {(tr['disc'], tr['belt'])}"
        else:
            raise AssertionError(f"Trophy {tr['id']} missing listId or disc/belt link")

    # Verify defaultState().petCustoms in app.js only uses valid petColors & starter patterns/accessories
    app_src = (ROOT / "src" / "app.js").read_text(encoding="utf-8")
    valid_color_hexes = {c["color"].lower() for c in pet_colors}
    starter_patterns = {p["id"] for p in pet_patterns if p.get("starter")}
    starter_accessories = {a["id"] for a in pet_accessories if a.get("starter")}
    m_pc = re.search(r"petCustoms:\s*\{(.*?)\n\s*\},", app_src, flags=re.DOTALL)
    assert m_pc, "Could not locate petCustoms in defaultState() of src/app.js"
    for sp, fur, pat, acc in re.findall(
        r'"(pet-[^"]+)":\s*\{[^}]*furColor:\s*"([^"]+)"[^}]*pattern:\s*"([^"]+)"[^}]*accessory:\s*"([^"]+)"',
        m_pc.group(1),
    ):
        assert fur.lower() in valid_color_hexes, f"app.js petCustoms[{sp}].furColor '{fur}' not in house_items.json petColors"
        assert pat in starter_patterns, f"app.js petCustoms[{sp}].pattern '{pat}' is not a starter pattern"
        assert acc in starter_accessories, f"app.js petCustoms[{sp}].accessory '{acc}' is not a starter accessory"

    print(
        f"[PASS] data/house_items.json verified ({len(seen_house)} house items across all 10 slots, "
        f"{len(seen_trophies)} trophies, {len(pet_colors)} colors incl. #38BDF8 starter, "
        f"{len(pet_patterns)} patterns, {len(pet_accessories)} accessories)"
    )


def validate_dom_cross_check() -> None:
    tpl = (ROOT / "src" / "template.html").read_text(encoding="utf-8")
    screens_in_tpl = re.findall(r'<section\s+id="([^"]+)"\s+class="screen', tpl)
    assert len(screens_in_tpl) == len(REQUIRED_SCREENS), f"Expected {len(REQUIRED_SCREENS)} screens, found {len(screens_in_tpl)}: {screens_in_tpl}"
    assert set(screens_in_tpl) == set(REQUIRED_SCREENS), f"Screen mismatch: {screens_in_tpl}"

    static_ids = set(re.findall(r'id="([^"]+)"', tpl))
    dynamic_ids = {"bp-blank-slot", "bp-conj-input", "dc-retype-input", "dc-skip-retype"}

    referenced_ids: set[str] = set()
    for js_file in JS_MODULES:
        src = (ROOT / "src" / js_file).read_text(encoding="utf-8")
        referenced_ids.update(re.findall(r'document\.getElementById\("([^"]+)"\)', src))

    missing = referenced_ids - static_ids - dynamic_ids
    assert not missing, f"DOM IDs referenced in JS but missing from template.html: {sorted(missing)}"
    print(f"[PASS] DOM ID cross-check passed across all 5 JS modules ({len(referenced_ids)} getElementById calls, {len(screens_in_tpl)} screens)")


def validate_js_and_css_modules() -> None:
    placeholder_re = re.compile(r"/\*__[A-Z0-9_]+__\*/|<!--__[A-Z0-9_]+__-->")

    css = (ROOT / "src" / "styles.css").read_text(encoding="utf-8")
    assert css.count("{") == css.count("}"), f"Unbalanced CSS braces in src/styles.css: {css.count('{')} vs {css.count('}')}"
    assert not placeholder_re.search(css), "Residual placeholder found in src/styles.css"

    stripped_by_file: dict[str, str] = {}
    decls_owner: dict[str, str] = {}
    total_decls = 0

    for js_file in JS_MODULES:
        raw = (ROOT / "src" / js_file).read_text(encoding="utf-8")
        assert not placeholder_re.search(raw), f"Residual placeholder found in src/{js_file}"
        check_js_balanced(raw)
        stripped = strip_js_literals(raw)
        stripped_by_file[js_file] = stripped
        for sym in extract_top_level_decls(stripped):
            if sym in decls_owner:
                raise AssertionError(f"Duplicate top-level declaration '{sym}' in {decls_owner[sym]} and {js_file}")
            decls_owner[sym] = js_file
            total_decls += 1

    # Check bare function calls across all 5 JS files
    js_keywords_and_globals = {
        "if", "else", "for", "while", "do", "switch", "case", "catch", "try", "finally",
        "function", "async", "return", "typeof", "instanceof", "new", "delete", "void",
        "throw", "await", "of", "in",
        "Array", "Object", "String", "Number", "Boolean", "Set", "Map", "WeakMap", "WeakSet",
        "RegExp", "Date", "Math", "JSON", "Promise", "Blob", "FileReader", "SpeechSynthesisUtterance",
        "Error", "TypeError", "SyntaxError", "URL", "Intl",
        "setTimeout", "clearTimeout", "setInterval", "clearInterval", "requestAnimationFrame",
        "cancelAnimationFrame", "confirm", "alert", "prompt", "parseInt", "parseFloat",
        "isNaN", "isFinite", "encodeURIComponent", "decodeURIComponent", "eval",
        "window", "document", "console", "navigator", "localStorage",
    }
    known_global = set(decls_owner.keys()) | set(DATASET_VARS) | {"INITIAL_DATA"} | js_keywords_and_globals

    for js_file, stripped in stripped_by_file.items():
        local_fns = set(re.findall(r"\bfunction\s+([A-Za-z_$][\w$]*)\s*\(", stripped))
        local_vars: set[str] = set()
        for m in re.finditer(r"\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)", stripped):
            local_vars.add(m.group(1))
        param_names: set[str] = set()
        for pm in re.finditer(r"\(([^)]*)\)\s*(?:=>|\{)", stripped):
            for p in pm.group(1).split(","):
                p = p.strip().split("=")[0].strip().lstrip(".")
                if re.match(r"^[A-Za-z_$][\w$]*$", p):
                    param_names.add(p)
        known = known_global | local_fns | local_vars | param_names

        unknown_calls: set[str] = set()
        for m in re.finditer(r"(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(", stripped):
            name = m.group(1)
            prefix = stripped[max(0, m.start() - 20):m.start()]
            if re.search(r"\bfunction\s+$", prefix):
                continue
            if name not in known:
                unknown_calls.add(name)
        assert not unknown_calls, f"Potentially undefined bare call(s) in src/{js_file}: {sorted(unknown_calls)}"

    print(f"[PASS] Modular JS & CSS verified (5 JS files, {total_decls} unique top-level declarations, 0 duplicates, 0 undefined bare calls)")


def validate_html_outputs() -> None:
    placeholder_re = re.compile(r"/\*__[A-Z0-9_]+__\*/|<!--__[A-Z0-9_]+__-->")

    for rel, expect_sw in [
        ("OrthoMonde.html", False),
        ("index.html", True),
        ("android-app/www/index.html", False),
    ]:
        p = ROOT / rel
        assert p.is_file(), f"Missing output {rel}"
        html = p.read_text(encoding="utf-8")
        assert html.count("<script>") == 1 and html.count("</script>") == 1, f"Unbalanced <script> in {rel}"
        assert html.count("<style>") == 1 and html.count("</style>") == 1, f"Unbalanced <style> in {rel}"
        leftover = placeholder_re.findall(html)
        assert not leftover, f"Unreplaced placeholder(s) in {rel}: {sorted(set(leftover))}"
        assert "/*__" not in html, f"Residual '/*__' marker found in {rel}"

        for sid in REQUIRED_SCREENS:
            assert f'id="{sid}"' in html, f"Missing screen id '{sid}' in {rel}"
        assert 'id="dc-input-main"' in html
        assert 'autocomplete="off"' in html and 'spellcheck="false"' in html

        for var_name in DATASET_VARS:
            m = re.search(rf"const {var_name} = (\{{.*?\}});\r?\n", html, flags=re.DOTALL)
            assert m, f"Missing {var_name} in {rel}"
            json.loads(m.group(1).replace("<\\/", "</"))

        if expect_sw:
            assert 'rel="manifest"' in html and "navigator.serviceWorker.register" in html
        else:
            assert "navigator.serviceWorker.register" not in html

        script_start = html.index("<script>") + len("<script>")
        script_end = html.index("</script>")
        check_js_balanced(html[script_start:script_end])
        print(f"[PASS] {rel} verified ({len(REQUIRED_SCREENS)} screens, {len(DATASET_VARS)} JSON datasets, 0 placeholders, JS balanced)")


def validate_configs_and_icons() -> None:
    for rel in ["manifest.webmanifest", "android-app/package.json", "android-app/capacitor.config.json"]:
        p = ROOT / rel
        assert p.is_file(), f"Missing config {rel}"
        json.loads(p.read_text(encoding="utf-8"))

    sw_txt = (ROOT / "sw.js").read_text(encoding="utf-8")
    assert "orthomonde-v3" in sw_txt and "orthomonde-v2" not in sw_txt, "sw.js cache version must be bumped to orthomonde-v3"

    assert read_png_size(ROOT / "icons" / "icon-192.png") == (192, 192)
    assert read_png_size(ROOT / "icons" / "icon-512.png") == (512, 512)
    for wf in [".github/workflows/build-apk.yml", ".github/workflows/deploy-pages.yml", "lancer-serveur-local.py", "lancer-serveur-local.bat", "sw.js", "LISEZ-MOI.md"]:
        assert (ROOT / wf).is_file(), f"Missing project file {wf}"
    print("[PASS] PWA manifest, sw.js (orthomonde-v3), Capacitor config, GitHub workflows, and PNG icons verified")


if __name__ == "__main__":
    w_list_ids = validate_words_data()
    b_pairs = validate_belts_data()
    validate_house_data(w_list_ids, b_pairs)
    validate_dom_cross_check()
    validate_js_and_css_modules()
    validate_html_outputs()
    validate_configs_and_icons()
    print("[ALL TESTS PASSED]")
