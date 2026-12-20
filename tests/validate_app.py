#!/usr/bin/env python3
"""Comprehensive automated validation for Azuria 2.5D data, artworks, house/pets, 2.5D world/house modules, audio, DOM IDs, HTML bundles, PWA, workflows, and icons."""
from __future__ import annotations

import importlib.util
import json
import re
import shutil
import struct
import subprocess
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BELT_ORDER = [
    "blanche", "jaune", "orange", "rose",
    "vert-clair", "vert-fonce", "bleu-clair", "bleu-fonce",
    "violette", "marron", "noire",
]
JS_MODULES = [
    "pedagogy.js",
    "avatar.js",
    "world25d.js",
    "house.js",
    "belts_engine.js",
    "vocab.js",
    "cloud_sync.js",
    "app.js",
]
REQUIRED_SCREENS = [
    "screen-map", "screen-avatar", "screen-dojo", "screen-belt-map",
    "screen-belt-play", "screen-dictees", "screen-list", "screen-learn", "screen-quiz",
    "screen-scramble", "screen-dictation", "screen-results", "screen-lessons", "screen-defis",
    "screen-vocab", "screen-vocab-play",
]
REQUIRED_KEY_DOM_IDS = {
    "top-loc-pill",
    "world-25d-stage",
    "house-25d-stage",
    "hud-house-bar",
    "house-toast",
    "btn-house-mode-decorate",
    "house-editor-drawer",
    "house-drawer-wallet",
    "btn-house-done",
    "exercise-ok-toast",
    "bp-sticky-footer",
    "qz-sticky-footer",
    "sc-sticky-footer",
    "dc-sticky-footer",
    "ld-callout",
    "mbm-pc-astuce",
    "av-preview-box",
    "pet-studio-preview",
    "mbm-speak-rule",
    "mbm-cards-tracker",
    "mbm-lesson-link",
    "mbm-btn-lesson-done",
    "mbm-step-cta",
    "bm-current-banner",
    "bm-disc-tabs",
    "bp-rule-speak",
    "btn-back",
    "btn-hud-settings",
    "hud-settings-dot",
    "settings-version-label",
    "btn-check-update",
    "btn-download-update",
    "btn-toggle-fullscreen",
    "mobile-bottom-nav",
    "mbn-quests-dot",
    "hud-coach-wrap",
    "hud-coach-go",
    "hud-coach-close",
    "hud-coach-toggle",
    "hud-geo-toast",
    "map-region-bar",
    "atlas-map-pane",
    "atlas-sheet",
    "atlas-sheet-handle",
    "atlas-sheet-summary",
    "atlas-sheet-snap-btn",
    "atlas-cards-pane",
    "btn-atlas-back-map",
    "screen-defis",
    "defis-coach-card",
    "defis-quests-list",
    "defis-wishlist-wrap",
    "defis-profile-strip",
    "defis-profile-meta",
    "defis-avatar-btn",
    "defis-badges-btn",
    "welcome-guide-overlay",
    "btn-welcome-start",
    "btn-open-linked-lesson",
    "hub-artwork-banner",
    "hub-options-disclosure",
    "hub-options-summary",
    "parcours-tabs",
    "parcours-in-progress-list",
    "parcours-todo-list",
    "parcours-belts-rack",
    "parcours-badges-grid",
    "modal-settings",
    "settings-voice-btn",
    "lessons-next-banner",
    "lessons-grid",
    "lesson-detail-pane",
    "ld-quiz-wrap",
    "ld-quiz-result",
    "top-streak-pill",
    "top-streak-days",
    "defis-streak-card",
    "house-drawer-handle",
    "house-drawer-summary",
    "house-drawer-snap-btn",
    "house-slot-context",
    "azerty-kbd",
    "azerty-kbd-label",
    "azerty-sys-toggle",
    "azerty-kbd-submit",
    "azerty-restore-btn",
    "hub-review-banner",
    "hub-dictee-trail",
    "fc-pack-pill",
    "fc-written-count",
    "fc-word-dots",
    "fc-pack-complete-pane",
    "fc-hide-write-btn",
    "fc-write-form",
    "fc-write-input",
    "fc-write-fem",
    "fc-peek-btn",
    "fc-write-submit",
    "res-threshold-box",
    "res-journey-mini",
    "cloud-account-box",
    "cloud-auth-form",
    "cloud-email",
    "cloud-password",
    "cloud-sync-now-btn",
    "settings-safety-note",
    "dc-paper-pane",
    "dc-catchup-banner",
    "res-paper-bonus",
    "res-catchup-badge",
    "res-retry-errors-paper",
    "gemini-key-box",
    "settings-gemini-key",
    "btn-save-gemini-key",
    "settings-gemini-status",
}
REQUIRED_LESSON_IDS = {
    "screen-lessons", "lessons-next-banner", "lessons-progress-text", "lessons-progress-fill",
    "lessons-tabs", "lessons-list-pane", "lessons-grid", "lesson-detail-pane",
    "ld-back", "ld-code", "ld-domain", "ld-title", "ld-summary", "ld-speak",
    "ld-points", "ld-examples", "ld-tip", "ld-link-btn", "ld-quiz-rule", "ld-quiz-wrap", "ld-quiz-result",
}
REQUIRED_VOCAB_IDS = {
    "screen-vocab", "screen-vocab-play", "modal-vocab-custom",
    "vocab-home-pane", "vocab-theme-pane", "vocab-themes-grid", "vocab-review-banner",
    "vocab-global-progress-text", "vocab-global-progress-fill", "vocab-btn-new-theme",
    "vocab-theme-back", "vocab-theme-title", "vocab-theme-sub", "vocab-theme-progress-text",
    "vocab-theme-progress-fill", "vocab-filter-chips", "vocab-activities-grid",
    "vocab-gallery-imagier", "vocab-gallery-lexique",
    "vp-counter", "vp-combo", "vp-progress", "vp-catchup-banner",
    "vp-flashcards-pane", "vp-quiz-pane", "vp-match-pane", "vp-results-pane",
    "vp-catchup-badge", "vp-res-stars", "vp-res-title", "vp-res-summary",
    "vp-res-xp", "vp-res-recap", "vp-res-retry-errors", "vp-res-replay", "vp-res-back-theme",
    "vc-theme-title", "vc-theme-emoji", "vc-items-text", "vc-save-btn", "vc-cancel-btn", "vc-msg",
}
FORBIDDEN_LEGACY_TOKENS = (
    "World3D",
    "House3D",
    "VoxelLib",
    "mountStudioPreview3D",
    "unmountStudioPreview3D",
    "hud-jump-btn",
    "canvas-3d",
    "av-3d-canvas",
    "pet-3d-canvas",
    "house-svg-stage",
    "webgl-fallback-nav",
)
DATASET_VARS = [
    "FIREBASE_CONFIG", "WORDS_DATA", "ARTWORKS_DATA", "HOMOPHONES_DATA", "CONJUGAISON_DATA",
    "GRAMMAIRE_DATA", "LESSONS_DATA", "VOCAB_DATA", "VOCAB_ARTWORKS_DATA", "SHOP_DATA", "HOUSE_DATA", "AUDIO_MANIFEST",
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
    assert data.get("appTitle") == "Azuria", f"Expected appTitle 'Azuria', got {data.get('appTitle')!r}"
    lists = data["lists"]
    assert len(lists) == 10, f"Expected 10 lists, found {len(lists)}"
    expected_counts = [42, 46, 44, 45, 48, 43, 48, 44, 45, 40]
    actual_counts = [len(lst["words"]) for lst in lists]
    assert actual_counts == expected_counts, f"Count mismatch: {actual_counts} != {expected_counts}"
    seen_ids: set[str] = set()
    list_ids: set[str] = set()
    tier_checks: dict[str, int] = {}
    for lst in lists:
        list_ids.add(lst["id"])
        art_path = ROOT / "assets" / "artworks" / f"{lst['id']}.jpg"
        assert art_path.is_file(), f"Missing artwork JPEG: {art_path}"
        art_bytes = art_path.read_bytes()
        assert len(art_bytes) > 5000 and art_bytes[:3] == b"\xff\xd8\xff", f"Invalid JPEG artwork: {art_path}"
        assert isinstance(lst.get("code"), str) and lst["code"].strip(), f"Missing code on list {lst['id']}"
        assert isinstance(lst.get("lessonId"), str) and lst["lessonId"].strip(), f"Missing lessonId on list {lst['id']}"
        assert isinstance(lst.get("continent"), str) and lst["continent"].strip(), f"Missing continent on list {lst['id']}"
        mc = lst.get("mapCoord")
        assert isinstance(mc, dict) and isinstance(mc.get("x"), (int, float)) and isinstance(mc.get("y"), (int, float)), (
            f"Missing/invalid mapCoord on list {lst['id']}"
        )
        for w in lst["words"]:
            wid = w["id"]
            assert wid not in seen_ids, f"Duplicate word id: {wid}"
            seen_ids.add(wid)
            if wid in {"l4-legendaire", "l5-symboliser"}:
                tier_checks[wid] = w["tier"]
            word = w["word"]
            assert w["cat"] in {"nom", "verbe", "adjectif", "invariable"}
            det_val = w.get("det") or ""
            if w["cat"] != "nom":
                assert det_val == "", f"Non-nom word {wid} ({w['cat']}) must have empty det, got {det_val!r}"
            elif det_val:
                assert det_val.strip().lower() != word.strip().lower(), f"Word {wid} has det == word ({det_val!r})"
                assert det_val.endswith((" ", "'", "’")), f"Nom word {wid} det {det_val!r} must end with space or apostrophe"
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
    assert tier_checks.get("l4-legendaire") == 1, f"Expected l4-legendaire tier=1, got {tier_checks.get('l4-legendaire')}"
    assert tier_checks.get("l5-symboliser") == 2, f"Expected l5-symboliser tier=2, got {tier_checks.get('l5-symboliser')}"
    print(f"[PASS] data/words.json ({len(lists)} lists, {sum(actual_counts)} words, {len(lists)} artwork JPEGs + Atlas geo/lesson metadata)")
    return list_ids


def validate_lessons_data(word_list_ids: set[str]) -> None:
    lessons_path = ROOT / "data" / "lessons.json"
    assert lessons_path.is_file(), "Missing data/lessons.json"
    data = json.loads(lessons_path.read_text(encoding="utf-8"))
    lessons = data.get("lessons", [])
    assert len(lessons) == 24, f"Expected 24 lessons in data/lessons.json, found {len(lessons)}"

    expected_ids = [f"G{i}" for i in range(1, 8)] + [f"O.{i}" for i in range(1, 18)]
    actual_ids = [les.get("id") for les in lessons]
    assert len(set(actual_ids)) == 24 and set(actual_ids) == set(expected_ids), (
        f"Lesson IDs mismatch: got {actual_ids}"
    )

    total_quiz = 0
    for les in lessons:
        lid = les["id"]
        assert isinstance(les.get("code"), str) and les["code"].strip(), f"Missing code on lesson {lid}"
        expected_domain = "grammaire" if lid.startswith("G") else "orthographe"
        assert les.get("domain") == expected_domain, f"Invalid domain on {lid}: {les.get('domain')}"
        assert isinstance(les.get("title"), str) and les["title"].strip(), f"Missing title on {lid}"
        assert isinstance(les.get("summary"), str) and les["summary"].strip(), f"Missing summary on {lid}"
        points = les.get("points", [])
        assert isinstance(points, list) and len(points) >= 2 and all(isinstance(p, str) and p.strip() for p in points), (
            f"Invalid points on {lid}"
        )
        examples = les.get("examples", [])
        assert isinstance(examples, list) and len(examples) >= 2 and all(isinstance(ex, str) and ex.strip() for ex in examples), (
            f"Invalid examples on {lid}"
        )
        assert isinstance(les.get("tip"), str) and les["tip"].strip(), f"Missing tip on {lid}"
        assert les.get("linkedDisc") in {"grammaire", "conjugaison", "homophones", None}, (
            f"Invalid linkedDisc on {lid}: {les.get('linkedDisc')}"
        )
        linked_list_id = les.get("linkedListId")
        assert linked_list_id is None or linked_list_id in word_list_ids, (
            f"Invalid linkedListId on {lid}: {linked_list_id}"
        )
        quiz = les.get("quiz", [])
        assert isinstance(quiz, list) and len(quiz) == 3, f"Expected 3 quiz questions on {lid}, got {len(quiz)}"
        for qidx, q in enumerate(quiz):
            assert isinstance(q.get("q"), str) and q["q"].strip(), f"Empty quiz question {qidx} on {lid}"
            opts = q.get("options", [])
            assert isinstance(opts, list) and 3 <= len(opts) <= 4 and len(set(opts)) == len(opts), (
                f"Invalid quiz options on {lid} #{qidx}"
            )
            assert q.get("answer") in opts, f"Quiz answer missing from options on {lid} #{qidx}"
            assert isinstance(q.get("explain"), str) and q["explain"].strip(), f"Missing quiz explain on {lid} #{qidx}"
            total_quiz += 1

    assert total_quiz == 72, f"Expected 72 total lesson quiz questions, got {total_quiz}"

    words_data = json.loads((ROOT / "data" / "words.json").read_text(encoding="utf-8"))
    lesson_id_set = set(actual_ids)
    for lst in words_data["lists"]:
        assert lst["lessonId"] in lesson_id_set, f"words.json list {lst['id']} lessonId '{lst['lessonId']}' not in lessons.json"

    print(f"[PASS] data/lessons.json verified (24 lessons: G1..G7 + O.1..O.17, {total_quiz} mini-quiz questions)")


def _belt_ex_key(disc: str, ex: dict) -> str:
    def norm(val: object) -> str:
        return re.sub(r"\s+", " ", str(val or "")).strip().lower()

    if disc == "homophones":
        return f"h|{norm(ex.get('before'))}|{norm(ex.get('answer'))}|{norm(ex.get('after'))}"
    if disc == "conjugaison":
        return (
            f"c|{norm(ex.get('infinitive'))}|{norm(ex.get('tense'))}|"
            f"{norm(ex.get('before'))}|{norm(ex.get('answer'))}|{norm(ex.get('after'))}"
        )
    if ex.get("kind") == "pick":
        idx = ",".join(str(i) for i in (ex.get("answerIndices") or []))
        return f"gp|{' '.join(norm(t) for t in (ex.get('tokens') or []))}|{idx}"
    return (
        f"gc|{norm(ex.get('sentenceBefore'))}|{norm(ex.get('highlight'))}|"
        f"{norm(ex.get('answer'))}|{norm(ex.get('sentenceAfter'))}"
    )


def validate_belts_data() -> set[tuple[str, str]]:
    belt_pairs: set[tuple[str, str]] = set()
    aux_glue_re = re.compile(r"^(?:a|as|ai|avons|avez|ont|est|es|suis|sommes|êtes|sont)\s+\S+", re.I)
    total_train = 0
    total_exam = 0
    min_train = 30

    # 1. Homophones
    homo = json.loads((ROOT / "data" / "belts_homophones.json").read_text(encoding="utf-8"))
    assert [b["belt"] for b in homo["belts"]] == BELT_ORDER, "Homophones belt order mismatch"
    h_char, h_gen, h_train = 0, 0, 0
    for b in homo["belts"]:
        belt_pairs.add(("homophones", b["belt"]))
        assert b["rule"].strip() and b["examples"], f"Missing rule/examples on {b['id']}"
        train_ex = b["exercises"]
        exam_ex = b.get("examExercises") or []
        assert len(train_ex) >= min_train, f"Too few exercises in {b['id']} ({len(train_ex)} < {min_train})"
        assert len(exam_ex) >= 10, f"Too few examExercises in {b['id']}"
        train_keys = [_belt_ex_key("homophones", ex) for ex in train_ex]
        exam_keys = [_belt_ex_key("homophones", ex) for ex in exam_ex]
        assert len(set(train_keys)) == len(train_keys), f"Duplicate training exercise key in {b['id']}"
        assert len(set(exam_keys)) == len(exam_keys), f"Duplicate exam exercise key in {b['id']}"
        assert not (set(train_keys) & set(exam_keys)), f"Overlap between exercises and examExercises in {b['id']}"
        h_train += len(train_ex)
        total_train += len(train_ex)
        total_exam += len(exam_ex)
        for idx, ex in enumerate(train_ex + exam_ex):
            opts = ex["options"]
            assert 2 <= len(opts) <= 4 and len(set(opts)) == len(opts), f"Bad options on {b['id']} #{idx}"
            assert ex["answer"] in opts, f"Answer '{ex['answer']}' not in options on {b['id']} #{idx}"
            assert ex.get("tip", "").strip(), f"Empty tip on {b['id']} #{idx}"
            assert ex.get("origin") in {"charivari", "generated"}, f"Missing/invalid origin on {b['id']} #{idx}: {ex.get('origin')}"
            if ex["origin"] == "charivari":
                h_char += 1
            else:
                h_gen += 1
    assert h_train == 330, f"Expected 330 Homophones training exercises, found {h_train}"

    # 2. Conjugaison
    conj = json.loads((ROOT / "data" / "belts_conjugaison.json").read_text(encoding="utf-8"))
    assert [b["belt"] for b in conj["belts"]] == BELT_ORDER, "Conjugaison belt order mismatch"
    c_char, c_gen, c_train = 0, 0, 0
    for b in conj["belts"]:
        belt_pairs.add(("conjugaison", b["belt"]))
        assert b["rule"].strip() and b["examples"], f"Missing rule/examples on {b['id']}"
        train_ex = b["exercises"]
        exam_ex = b.get("examExercises") or []
        assert len(train_ex) >= min_train, f"Too few exercises in {b['id']} ({len(train_ex)} < {min_train})"
        assert len(exam_ex) >= 10, f"Too few examExercises in {b['id']}"
        train_keys = [_belt_ex_key("conjugaison", ex) for ex in train_ex]
        exam_keys = [_belt_ex_key("conjugaison", ex) for ex in exam_ex]
        assert len(set(train_keys)) == len(train_keys), f"Duplicate training exercise key in {b['id']}"
        assert len(set(exam_keys)) == len(exam_keys), f"Duplicate exam exercise key in {b['id']}"
        assert not (set(train_keys) & set(exam_keys)), f"Overlap between exercises and examExercises in {b['id']}"
        c_train += len(train_ex)
        total_train += len(train_ex)
        total_exam += len(exam_ex)
        for idx, ex in enumerate(train_ex + exam_ex):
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
    assert c_train == 330, f"Expected 330 Conjugaison training exercises, found {c_train}"

    # 3. Grammaire
    gram = json.loads((ROOT / "data" / "belts_grammaire.json").read_text(encoding="utf-8"))
    assert [b["belt"] for b in gram["belts"]] == BELT_ORDER, "Grammaire belt order mismatch"
    g_char, g_gen, g_train = 0, 0, 0
    for b in gram["belts"]:
        belt_pairs.add(("grammaire", b["belt"]))
        assert b["rule"].strip() and b["examples"], f"Missing rule/examples on {b['id']}"
        train_ex = b["exercises"]
        exam_ex = b.get("examExercises") or []
        assert len(train_ex) >= min_train, f"Too few exercises in {b['id']} ({len(train_ex)} < {min_train})"
        min_exam = 12 if b["id"] == "gram-blanche" else 10
        assert len(exam_ex) >= min_exam, f"Too few examExercises in {b['id']}"
        train_keys = [_belt_ex_key("grammaire", ex) for ex in train_ex]
        exam_keys = [_belt_ex_key("grammaire", ex) for ex in exam_ex]
        assert len(set(train_keys)) == len(train_keys), f"Duplicate training exercise key in {b['id']}"
        assert len(set(exam_keys)) == len(exam_keys), f"Duplicate exam exercise key in {b['id']}"
        assert not (set(train_keys) & set(exam_keys)), f"Overlap between exercises and examExercises in {b['id']}"
        g_train += len(train_ex)
        total_train += len(train_ex)
        total_exam += len(exam_ex)
        if b["id"] == "gram-blanche":
            train_pc = sum(1 for ex in train_ex if ex.get("isPasseCompose") is True and len(ex.get("answerIndices") or []) == 2)
            exam_pc = sum(1 for ex in exam_ex if ex.get("isPasseCompose") is True and len(ex.get("answerIndices") or []) == 2)
            assert train_pc >= 8, f"Expected >= 8 2-token passe compose training items in gram-blanche, got {train_pc}"
            assert exam_pc >= 6, f"Expected >= 6 2-token passe compose exam items in gram-blanche, got {exam_pc}"
        for idx, ex in enumerate(train_ex + exam_ex):
            assert ex.get("tip", "").strip() and ex["question"].strip()
            assert ex.get("origin") in {"charivari", "generated"}, f"Missing/invalid origin on {b['id']} #{idx}: {ex.get('origin')}"
            if ex["kind"] == "pick":
                toks = ex["tokens"]
                assert toks and all(isinstance(t, str) and t.strip() for t in toks), f"Empty token on {b['id']} #{idx}"
                ai = ex["answerIndices"]
                assert ai and len(set(ai)) == len(ai), f"Bad answerIndices on {b['id']} #{idx}"
                assert all(0 <= k < len(toks) for k in ai), f"Out of range answerIndices on {b['id']} #{idx}"
                if b["id"] == "gram-blanche":
                    for k in ai:
                        assert not aux_glue_re.match(toks[k].strip()), f"Glued auxiliary+participle token in gram-blanche #{idx}: {toks[k]!r}"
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
    assert g_train == 330, f"Expected 330 Grammaire training exercises, found {g_train}"

    assert total_train == 990, f"Expected 990 training belt exercises, found {total_train}"
    assert total_exam == 332, f"Expected 332 exam belt exercises, found {total_exam}"
    total_ex = h_char + h_gen + c_char + c_gen + g_char + g_gen
    assert total_ex == 1322, f"Expected 1322 total belt exercises (990 train + 332 exam), found {total_ex}"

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
        f"[PASS] Belt packs & shop verified (Train={total_train} + Exam={total_exam} = {total_ex} ex across 33 belts: "
        f"Homophones {h_char}/{h_gen}, Conjugaison {c_char}/{c_gen}, Grammaire {g_char}/{g_gen}; Shop={len(seen_shop)} items)"
    )
    return belt_pairs


def validate_house_data(word_list_ids: set[str], belt_pairs: set[tuple[str, str]]) -> None:
    house = json.loads((ROOT / "data" / "house_items.json").read_text(encoding="utf-8"))

    # Pet colors (12 colors including sky blue #38BDF8 starter)
    pet_colors = house.get("petColors", [])
    assert len(pet_colors) == 12, f"Expected 12 petColors, got {len(pet_colors)}"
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

    # Pet patterns & accessories
    pet_patterns = house.get("petPatterns", [])
    pet_accessories = house.get("petAccessories", [])
    assert len(pet_patterns) == 6, f"Expected 6 petPatterns, got {len(pet_patterns)}"
    assert len(pet_accessories) == 9, f"Expected 9 petAccessories, got {len(pet_accessories)}"
    for st in pet_patterns + pet_accessories:
        assert st["id"] not in seen_style_ids, f"Duplicate pet style id: {st['id']}"
        seen_style_ids.add(st["id"])
        assert st.get("name", "").strip()
        assert st.get("coins", 0) >= 0 and st.get("gems", 0) >= 0
    assert any(p.get("starter") and p["id"] == "pat-ventre" for p in pet_patterns), "Missing starter pat-ventre"
    assert any(a.get("starter") and a["id"] == "pacc-none" for a in pet_accessories), "Missing starter pacc-none"

    # House categories & 41 items across 4 rooms and 12 slots
    expected_house_cats = {"shell", "furniture", "pet_spot", "decor", "trophies"}
    assert {c["id"] for c in house.get("categories", [])} == expected_house_cats, "Unexpected house categories"

    valid_rooms = {"salon", "chambre", "trophies", "jardin"}
    required_slots = {
        "wall", "floor", "window",
        "wall_left", "wall_right", "floor_left", "floor_center", "floor_right",
        "pet_spot", "decor_front", "room_bed", "room_desk",
    }
    seen_house: set[str] = set()
    slots_seen: set[str] = set()
    rooms_seen: set[str] = set()
    starters_found: set[str] = set()
    items = house.get("items", [])
    assert len(items) == 41, f"Expected 41 house items, got {len(items)}"
    for it in items:
        assert it["id"] not in seen_house, f"Duplicate house item: {it['id']}"
        seen_house.add(it["id"])
        assert it["cat"] in {"shell", "furniture", "pet_spot", "decor"}, f"Invalid house item cat on {it['id']}"
        assert it["slot"] in required_slots, f"Invalid slot '{it['slot']}' on {it['id']}"
        assert it.get("room") in valid_rooms, f"Invalid/missing room '{it.get('room')}' on {it['id']}"
        slots_seen.add(it["slot"])
        rooms_seen.add(it["room"])
        assert it.get("name", "").strip() and it.get("story", "").strip(), f"Missing name/story on {it['id']}"
        assert it.get("coins", 0) >= 0 and it.get("gems", 0) >= 0
        if it.get("starter"):
            assert it.get("coins", 0) == 0 and it.get("gems", 0) == 0, f"Starter {it['id']} must cost 0"
            starters_found.add(it["id"])
    assert slots_seen == required_slots, f"Missing house slots: {sorted(required_slots - slots_seen)}"
    assert rooms_seen == valid_rooms, f"Missing house rooms: {sorted(valid_rooms - rooms_seen)}"
    expected_starters = {
        "wall-ciel-doux", "floor-parquet-miel", "win-jardin",
        "furn-coussin-lecture", "furn-tapis-nuage", "furn-panier-douillet",
    }
    assert expected_starters.issubset(starters_found), f"Missing house starters: {sorted(expected_starters - starters_found)}"

    # Trophies (28 exclusive trophies: 10 dictées + 18 belts)
    trophies = house.get("trophies", [])
    assert len(trophies) == 28, f"Expected 28 trophies, got {len(trophies)}"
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
    house_js_src = (ROOT / "src" / "house.js").read_text(encoding="utf-8")
    valid_color_hexes = {c["color"].lower() for c in pet_colors}
    starter_patterns = {p["id"] for p in pet_patterns if p.get("starter")}
    starter_accessories = {a["id"] for a in pet_accessories if a.get("starter")}
    m_pc = re.search(r"petCustoms:\s*\{(.*?)\n\s*\},", app_src, flags=re.DOTALL)
    assert m_pc, "Could not locate petCustoms in defaultState() of src/app.js"
    for _sp, fur, pat, acc in re.findall(
        r'"(pet-[^"]+)":\s*\{[^}]*furColor:\s*"([^"]+)"[^}]*pattern:\s*"([^"]+)"[^}]*accessory:\s*"([^"]+)"',
        m_pc.group(1),
    ):
        assert fur.lower() in valid_color_hexes, f"app.js petCustoms furColor '{fur}' not in house_items.json petColors"
        assert pat in starter_patterns, f"app.js petCustoms pattern '{pat}' is not a starter pattern"
        assert acc in starter_accessories, f"app.js petCustoms accessory '{acc}' is not a starter accessory"

    # Verify per-room independent slot support and that all 28 furniture/pet_spot/decor items render in src/house.js
    assert "roomSlots" in app_src and "roomSlots" in house_js_src, "Per-room roomSlots must be supported in app.js and house.js"
    furn_items = [it for it in items if it["slot"] not in {"wall", "floor", "window"}]
    assert len(furn_items) == 28, f"Expected 28 non-shell house items, got {len(furn_items)}"
    missing_render = [it["id"] for it in furn_items if it["id"] not in house_js_src]
    assert not missing_render, f"House item(s) missing renderer branch in src/house.js: {missing_render}"

    print(
        f"[PASS] data/house_items.json verified ({len(seen_house)} items across 4 rooms & 12 slots, "
        f"{len(seen_trophies)} trophies, {len(pet_colors)} colors incl. #38BDF8 starter, "
        f"{len(pet_patterns)} patterns, {len(pet_accessories)} accessories, all 28 furniture renderers mapped)"
    )


def validate_vocab_data() -> set[str]:
    vocab_path = ROOT / "data" / "vocab.json"
    assert vocab_path.is_file(), "Missing data/vocab.json"
    data = json.loads(vocab_path.read_text(encoding="utf-8"))
    assert data.get("appTitle") == "Azuria", f"Expected appTitle 'Azuria' in vocab.json, got {data.get('appTitle')!r}"
    themes = data.get("themes", [])
    assert isinstance(themes, list) and themes, "data/vocab.json must define at least one theme"
    la_mer = next((t for t in themes if t.get("id") == "la-mer"), None)
    assert la_mer is not None, "Missing theme 'la-mer' in data/vocab.json"
    items = la_mer.get("items", [])
    assert len(items) == 26, f"Expected 26 items in theme 'la-mer', found {len(items)}"

    def norm_tok(txt: str) -> str:
        t = re.sub(r"\s+", " ", str(txt or "").strip().lower())
        return re.sub(r"^(?:un|une|des|le|la|les|l'|l’)\s*", "", t).strip()

    seen_ids: set[str] = set()
    by_id: dict[str, dict] = {}
    for th in themes:
        for it in th.get("items", []):
            iid = it.get("id")
            assert isinstance(iid, str) and iid.strip(), f"Missing vocab item id in theme {th.get('id')}"
            assert iid not in seen_ids, f"Duplicate vocab item id: {iid}"
            seen_ids.add(iid)
            by_id[iid] = it

    imagier_ids: set[str] = set()
    lexique_count = 0
    for it in items:
        iid = it["id"]
        kind = it.get("kind")
        assert kind in {"imagier", "lexique"}, f"Invalid kind '{kind}' on vocab item {iid}"
        assert isinstance(it.get("term"), str) and it["term"].strip(), f"Empty term on {iid}"
        assert isinstance(it.get("word"), str) and it["word"].strip(), f"Empty word on {iid}"
        assert it.get("cat") in {"nom", "verbe", "adjectif", "invariable"}, f"Invalid cat '{it.get('cat')}' on {iid}"
        assert isinstance(it.get("definition"), str) and it["definition"].strip(), f"Empty definition on {iid}"
        assert isinstance(it.get("exampleSentence"), str) and it["exampleSentence"].strip(), f"Empty exampleSentence on {iid}"
        if kind == "imagier":
            assert it.get("hasImage") is True, f"Imagier item {iid} must have hasImage=true"
            img_path = ROOT / "assets" / "vocab" / f"{iid}.jpg"
            assert img_path.is_file(), f"Missing vocab JPEG artwork: {img_path}"
            raw = img_path.read_bytes()
            assert len(raw) > 5000 and raw[:3] == b"\xff\xd8\xff", f"Invalid/too-small vocab JPEG: {img_path} ({len(raw)} bytes)"
            imagier_ids.add(iid)
        else:
            assert it.get("hasImage") is False, f"Lexique item {iid} must have hasImage=false"
            lexique_count += 1

        dists = it.get("distractors", [])
        assert isinstance(dists, list) and len(dists) == 3 and len(set(dists)) == 3, (
            f"Vocab item {iid} must have 3 unique distractors, got {dists}"
        )
        own_syns = {norm_tok(s) for s in (it.get("synonyms") or []) if norm_tok(s)}
        own_names = {norm_tok(it.get("term")), norm_tok(it.get("word"))}
        for d_id in dists:
            assert d_id != iid, f"Vocab item {iid} lists itself as distractor"
            assert d_id in by_id, f"Vocab item {iid} references unknown distractor '{d_id}'"
            d_it = by_id[d_id]
            assert d_it.get("cat") == it.get("cat"), (
                f"Vocab item {iid} ({it.get('cat')}) has distractor {d_id} of different cat ({d_it.get('cat')})"
            )
            d_names = {norm_tok(d_it.get("term")), norm_tok(d_it.get("word"))}
            d_syns = {norm_tok(s) for s in (d_it.get("synonyms") or []) if norm_tok(s)}
            assert not (own_syns & d_names) and not (d_syns & own_names), (
                f"Vocab item {iid} uses direct synonym '{d_id}' as distractor"
            )

    assert len(imagier_ids) == 12, f"Expected 12 imagier items in 'la-mer', found {len(imagier_ids)}"
    assert lexique_count == 14, f"Expected 14 lexique items in 'la-mer', found {lexique_count}"
    print(f"[PASS] data/vocab.json verified (la-mer: {len(items)} items = 12 imagier + 14 lexique, 12 JPEGs > 5 KB, distractors OK)")
    return imagier_ids


def validate_audio() -> None:
    manifest_path = ROOT / "data" / "audio_manifest.json"
    assert manifest_path.is_file(), "Missing data/audio_manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    assert isinstance(manifest, dict), "audio_manifest.json must be a JSON object"
    assert manifest.get("voice", "").strip(), "audio_manifest.json missing 'voice'"

    mp3_checked = 0
    for cat in ("words", "tips", "rules", "vocab", "fx"):
        assert cat in manifest and isinstance(manifest[cat], dict), f"audio_manifest.json missing '{cat}' object"
    for cat in ("words", "tips", "rules", "lessons", "vocab", "fx"):
        if cat not in manifest:
            continue
        assert isinstance(manifest[cat], dict), f"audio_manifest.json '{cat}' must be an object"
        for key, rel in manifest[cat].items():
            if isinstance(rel, str) and rel.lower().endswith(".mp3"):
                mp3_path = ROOT / rel
                assert mp3_path.is_file(), f"Missing MP3 file for audio_manifest[{cat}][{key}]: {rel}"
                size = mp3_path.stat().st_size
                assert size > 512, f"MP3 file too small ({size} bytes): {rel}"
                mp3_checked += 1

    audio_src = ROOT / "audio"
    src_mp3 = list(audio_src.rglob("*.mp3")) if audio_src.is_dir() else []
    if src_mp3:
        cap_audio = ROOT / "android-app" / "www" / "audio"
        assert cap_audio.is_dir(), "Missing android-app/www/audio/ while audio/ contains MP3 files"
        dst_mp3 = list(cap_audio.rglob("*.mp3"))
        assert len(dst_mp3) == len(src_mp3), (
            f"android-app/www/audio MP3 count mismatch: {len(dst_mp3)} != {len(src_mp3)}"
        )

    assert not (ROOT / "vendor").exists(), "Obsolete vendor/ directory must be removed"
    assert not (ROOT / "android-app" / "www" / "vendor").exists(), "Obsolete android-app/www/vendor/ directory must be removed"

    print(f"[PASS] data/audio_manifest.json ({mp3_checked} MP3 clips verified, Three.js vendor cleanly removed)")


def validate_dom_cross_check() -> None:
    tpl = (ROOT / "src" / "template.html").read_text(encoding="utf-8")
    screens_in_tpl = re.findall(r'<section\s+id="([^"]+)"\s+class="screen', tpl)
    assert len(screens_in_tpl) == len(REQUIRED_SCREENS), f"Expected {len(REQUIRED_SCREENS)} screens, found {len(screens_in_tpl)}: {screens_in_tpl}"
    assert set(screens_in_tpl) == set(REQUIRED_SCREENS), f"Screen mismatch: {screens_in_tpl}"

    static_ids = set(re.findall(r'id="([^"]+)"', tpl))
    missing_key_ids = REQUIRED_KEY_DOM_IDS - static_ids
    assert not missing_key_ids, f"Missing required key DOM IDs in template.html: {sorted(missing_key_ids)}"
    missing_lesson_ids = REQUIRED_LESSON_IDS - static_ids
    assert not missing_lesson_ids, f"Missing required lesson DOM IDs in template.html: {sorted(missing_lesson_ids)}"
    missing_vocab_ids = REQUIRED_VOCAB_IDS - static_ids
    assert not missing_vocab_ids, f"Missing required vocab DOM IDs in template.html: {sorted(missing_vocab_ids)}"

    dynamic_ids = {
        "bp-blank-slot", "bp-conj-input", "dc-retype-input", "dc-skip-retype",
        "house-hearts-layer", "house-hero-sprite", "house-pet-sprite", "house-svg-el",
        "house-tap-ring", "w25-hero-group", "w25-pet-group", "w25-svg",
    }

    referenced_ids: set[str] = set()
    for js_file in JS_MODULES:
        src = (ROOT / "src" / js_file).read_text(encoding="utf-8")
        referenced_ids.update(re.findall(r'document\.getElementById\(\s*["\']([^"\']+)["\']\s*\)', src))

    missing = referenced_ids - static_ids - dynamic_ids
    assert not missing, f"DOM IDs referenced in JS but missing from template.html: {sorted(missing)}"
    print(f"[PASS] DOM ID cross-check passed across all {len(JS_MODULES)} JS modules ({len(referenced_ids)} getElementById calls, {len(screens_in_tpl)} screens)")


def validate_js_and_css_modules() -> None:
    placeholder_re = re.compile(r"/\*__[A-Z0-9_]+__\*/|<!--__[A-Z0-9_]+__-->")

    css = (ROOT / "src" / "styles.css").read_text(encoding="utf-8")
    assert css.count("{") == css.count("}"), f"Unbalanced CSS braces in src/styles.css: {css.count('{')} vs {css.count('}')}"
    assert not placeholder_re.search(css), "Residual placeholder found in src/styles.css"
    assert ".screen:not(#" not in css, "CSS regression: .screen:not(#...) overrides .overlay-screen.active"
    assert ".overlay-screen {" in css and ".overlay-screen.active {" in css, "Missing .overlay-screen or .overlay-screen.active in src/styles.css"
    assert "is-in-house .topbar" not in css, "CSS regression: global .topbar must remain visible inside Ma Maison"
    assert "transition: height" not in css, "CSS regression: sheets/drawers must animate with GPU translate3d, not transition: height"
    assert "translate3d(" in css, "Missing GPU translate3d transform in src/styles.css"

    stripped_by_file: dict[str, str] = {}
    decls_owner: dict[str, str] = {}
    total_decls = 0

    for js_file in JS_MODULES:
        raw = (ROOT / "src" / js_file).read_text(encoding="utf-8")
        assert not placeholder_re.search(raw), f"Residual placeholder found in src/{js_file}"
        for tok in FORBIDDEN_LEGACY_TOKENS:
            assert tok not in raw, f"Legacy 3D token '{tok}' found in src/{js_file}"
        check_js_balanced(raw)
        stripped = strip_js_literals(raw)
        stripped_by_file[js_file] = stripped
        for sym in extract_top_level_decls(stripped):
            if sym in decls_owner:
                raise AssertionError(f"Duplicate top-level declaration '{sym}' in {decls_owner[sym]} and {js_file}")
            decls_owner[sym] = js_file
            total_decls += 1

    # Check bare function calls across all 6 JS files
    js_keywords_and_globals = {
        "if", "else", "for", "while", "do", "switch", "case", "catch", "try", "finally",
        "function", "async", "return", "typeof", "instanceof", "new", "delete", "void",
        "throw", "await", "of", "in",
        "Array", "Object", "String", "Number", "Boolean", "Set", "Map", "WeakMap", "WeakSet",
        "RegExp", "Date", "Math", "JSON", "Promise", "Blob", "FileReader", "SpeechSynthesisUtterance",
        "Audio", "Image", "Event", "CustomEvent", "KeyboardEvent", "HTMLCanvasElement", "HTMLElement",
        "Error", "TypeError", "SyntaxError", "URL", "Intl",
        "setTimeout", "clearTimeout", "setInterval", "clearInterval", "requestAnimationFrame",
        "cancelAnimationFrame", "confirm", "alert", "prompt", "parseInt", "parseFloat",
        "isNaN", "isFinite", "encodeURIComponent", "decodeURIComponent", "eval", "getComputedStyle",
        "window", "document", "console", "navigator", "localStorage", "performance",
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

    tpl_src = (ROOT / "src" / "template.html").read_text(encoding="utf-8")
    for tok in FORBIDDEN_LEGACY_TOKENS:
        assert tok not in tpl_src, f"Legacy 3D token '{tok}' found in src/template.html"
    for slow_tok in ("fc-speak-slow", "sc-speak-slow", "dc-speak-slow"):
        assert slow_tok not in tpl_src, f"Removed slow button '{slow_tok}' still present in src/template.html"
    for removed_fc in ("fc-photo-btn", "fc-mark-review", "fc-mark-known", "hub-next-step-banner", "fc-counter"):
        assert removed_fc not in tpl_src, f"Removed UI element '{removed_fc}' still present in src/template.html"
    assert "btn-toggle-speed" in tpl_src, "Missing #btn-toggle-speed in src/template.html"
    assert "azerty-kbd" in tpl_src, "Missing #azerty-kbd in src/template.html"

    world_src = (ROOT / "src" / "world25d.js").read_text(encoding="utf-8")
    assert "door_dojo" not in world_src, "Duplicate dojo node 'door_dojo' must be removed from src/world25d.js"
    for heavy_tok in ("w25-wrap-clone", "w25-bob", "w25-pulse", "w25-cloud-slow"):
        assert heavy_tok not in world_src, f"Heavy animated SVG token '{heavy_tok}' must not exist in src/world25d.js"
    for atlas_tok in ("atlas-card", "focusRegion", "euraf", "asiaoceania", "americas", "recommended"):
        assert atlas_tok in world_src, f"Missing Option 1 Atlas token '{atlas_tok}' in src/world25d.js"
    for med_tok in ("ARTWORKS_DATA", "<clipPath", "clip-path=", "<image "):
        assert med_tok in world_src, f"Missing circular artwork medallion token '{med_tok}' in src/world25d.js"
    assert "translate3d(" in world_src and ".style.height" not in world_src, (
        "src/world25d.js must animate sheet with translate3d and have 0 .style.height mutations"
    )

    house_src = (ROOT / "src" / "house.js").read_text(encoding="utf-8")
    assert "minY" in house_src and "maxY" in house_src, "src/house.js must implement 2D vertical panning (minY/maxY)"
    assert "targetZoom" in house_src and "data-house-zoom" in house_src, "src/house.js must implement zoom controls"
    assert "<filter" not in house_src and "feGaussianBlur" not in house_src, (
        "Heavy SVG <filter>/feGaussianBlur must not exist in src/house.js"
    )
    assert "translate3d(" in house_src and ".style.height" not in house_src, (
        "src/house.js must animate drawer with translate3d and have 0 .style.height mutations"
    )
    assert "function computeListRealProgress(" in house_src, "src/house.js must define computeListRealProgress"
    assert "listMistakeCount" in house_src, "src/house.js must compute and expose listMistakeCount"

    assert "getNextPedagogicalAction" in decls_owner, "Missing global getNextPedagogicalAction() declaration"
    app_src = (ROOT / "src" / "app.js").read_text(encoding="utf-8")
    m_def_state = re.search(r"function defaultState\(\)\s*\{(.*?)\n\}", app_src, flags=re.DOTALL)
    assert m_def_state, "Missing defaultState() in src/app.js"
    assert "tierFilter: 3" in m_def_state.group(1) and "tierDefaultMigratedV110: true" in m_def_state.group(1), (
        "defaultState() in src/app.js must set tierFilter: 3 and tierDefaultMigratedV110"
    )
    cloud_src = (ROOT / "src" / "cloud_sync.js").read_text(encoding="utf-8")
    for cloud_tok in ("AzuriaLocalVault", "CloudSync", "mergeAzuriaStates"):
        assert cloud_tok in cloud_src and cloud_tok in decls_owner, (
            f"src/cloud_sync.js must define top-level '{cloud_tok}'"
        )
    assert 'STORAGE_KEY = "orthomonde_state_v1"' in app_src, "STORAGE_KEY must remain 'orthomonde_state_v1' to preserve existing saves"
    assert '"EFFACER"' in app_src, "btn-reset-progress must enforce typing 'EFFACER' before local reset"
    for v1013_tok in ("aria-expanded", "Déplier ▾", "Replier ▴", "toggleDonePackPreserveScroll"):
        assert v1013_tok in app_src, f"Missing v1.0.13 pack toggle token '{v1013_tok}' in src/app.js"
    for slow_tok in ("fc-speak-slow", "sc-speak-slow", "dc-speak-slow"):
        assert slow_tok not in app_src, f"Removed slow button '{slow_tok}' still referenced in src/app.js"
    for removed_fc in ("fc-photo-btn", "fc-mark-review", "fc-mark-known"):
        assert removed_fc not in app_src, f"Removed v1.0.8 learn button '{removed_fc}' still referenced in src/app.js"
    for v109_tok in (
        "splitWordsIntoPacks",
        "ensureDicteeTierProgress",
        "wordMistakes",
        "dicteePackProgress",
        "grandDicteeSave",
        "startReviewMistakesMode",
        "enterLearnObservePhase",
        "enterLearnWritePhase",
        "recordWordMistake",
        "clearWordMistake",
    ):
        assert v109_tok in app_src, f"Missing v1.0.9 Formule A token '{v109_tok}' in src/app.js"
    assert "btn-toggle-speed" in app_src, "Missing btn-toggle-speed handler in src/app.js"
    assert "configureSpellingInput" in app_src and '"inputmode", isAzertyModeActive() ? "none"' in app_src, (
        "Missing integrated AZERTY inputmode='none' handling in src/app.js"
    )
    ped_src = (ROOT / "src" / "pedagogy.js").read_text(encoding="utf-8")
    assert "PED_AUXILIARIES" in ped_src, "Missing PED_AUXILIARIES helper in src/pedagogy.js"
    for tts_tok in ("prepareFrenchForTts", "_pedApplyOrderedPatterns", "comme dans fusée", "comme dans flèche"):
        assert tts_tok in ped_src, f"Missing TTS normalization token '{tts_tok}' in src/pedagogy.js"
    belts_src = (ROOT / "src" / "belts_engine.js").read_text(encoding="utf-8")
    assert "configureSpellingInput" in belts_src and "showAzertyKeyboard" in belts_src and "hideAzertyKeyboard" in belts_src, (
        "Missing integrated AZERTY wiring in src/belts_engine.js"
    )
    for tok in ("seenKeys", "missedKeys"):
        assert tok in app_src, f"Missing smart exam tracking '{tok}' in src/app.js"
        assert tok in belts_src, f"Missing smart exam tracking '{tok}' in src/belts_engine.js"
    for unlock_tok in ("manualUnlocked", "manualFinaleUnlocked"):
        assert unlock_tok in app_src, f"Missing v1.0.14 free-unlock field '{unlock_tok}' in src/app.js"
        assert unlock_tok in cloud_src, f"Missing v1.0.14 free-unlock sync field '{unlock_tok}' in src/cloud_sync.js"
    for v1015_app_tok in (
        "startPaperDictation",
        "dcCatchUp",
        "advanceKeyboardDictationAfterWord",
        "gemini-4-hydrogen",
        "generativelanguage.googleapis.com/v1beta/interactions",
        "extractGeminiApiError",
    ):
        assert v1015_app_tok in app_src, f"Missing v1.0.15 token '{v1015_app_tok}' in src/app.js"
    for v1015_cloud_tok in ("geminiApiKey", "paperMode"):
        assert v1015_cloud_tok in cloud_src, f"Missing v1.0.15 sync token '{v1015_cloud_tok}' in src/cloud_sync.js"
    assert "sliceSize = 10" in belts_src and "10 / 10" in belts_src, (
        "src/belts_engine.js must configure 10-question training cards (sliceSize = 10 and 10 / 10)"
    )
    for legacy_card_tok in ("5/5", "5 / 5", "(5 questions)"):
        assert legacy_card_tok not in belts_src, (
            f"Legacy 5-question token '{legacy_card_tok}' must not remain in src/belts_engine.js"
        )

    print(
        f"[PASS] Modular JS & CSS verified ({len(JS_MODULES)} JS files, {total_decls} unique top-level declarations, "
        f"0 duplicates, 0 undefined bare calls, 0 legacy 3D tokens)"
    )


def validate_html_outputs(word_list_ids: set[str], vocab_imagier_ids: set[str]) -> None:
    placeholder_re = re.compile(r"/\*__[A-Z0-9_]+__\*/|<!--__[A-Z0-9_]+__-->")

    for rel, expect_sw in [
        ("Azuria.html", False),
        ("OrthoMonde.html", False),
        ("index.html", True),
        ("android-app/www/index.html", False),
    ]:
        p = ROOT / rel
        assert p.is_file(), f"Missing output {rel}"
        html = p.read_text(encoding="utf-8")
        assert "<title>Azuria – L'Atlas du Français</title>" in html, f"Expected Azuria <title> in {rel}"
        assert 'const APP_VERSION = "' in html, f"Missing APP_VERSION constant in {rel}"
        assert "data:image/png;base64," in html, f"Missing base64 PNG favicon in {rel}"
        assert html.count("<script>") == 1 and html.count("</script>") == 1, (
            f"Expected 1 inline <script> tag in {rel}, got {html.count('<script>')}/{html.count('</script>')}"
        )
        assert "three.min.js" not in html, f"{rel} should not reference three.min.js"

        assert html.count("<style>") == 1 and html.count("</style>") == 1, f"Unbalanced <style> in {rel}"
        leftover = placeholder_re.findall(html)
        assert not leftover, f"Unreplaced placeholder(s) in {rel}: {sorted(set(leftover))}"
        assert "/*__" not in html, f"Residual '/*__' marker found in {rel}"

        for sid in REQUIRED_SCREENS:
            assert f'id="{sid}"' in html, f"Missing screen id '{sid}' in {rel}"
        for kid in REQUIRED_KEY_DOM_IDS | {"dc-input-main"}:
            assert f'id="{kid}"' in html, f"Missing key id '{kid}' in {rel}"
        for slow_tok in ("fc-speak-slow", "sc-speak-slow", "dc-speak-slow"):
            assert slow_tok not in html, f"Removed slow button '{slow_tok}' still present in {rel}"
        for removed_fc in ("fc-photo-btn", "fc-mark-review", "fc-mark-known"):
            assert removed_fc not in html, f"Removed v1.0.8 learn button '{removed_fc}' still present in {rel}"
        assert 'id="btn-toggle-speed"' in html, f"Missing #btn-toggle-speed in {rel}"
        assert 'autocomplete="off"' in html and 'spellcheck="false"' in html

        for var_name in DATASET_VARS:
            m = re.search(rf"const {var_name} = (\{{.*?\}});\r?\n", html, flags=re.DOTALL)
            assert m, f"Missing {var_name} in {rel}"
            parsed_ds = json.loads(m.group(1).replace("<\\/", "</"))
            if var_name == "ARTWORKS_DATA":
                assert word_list_ids.issubset(set(parsed_ds.keys())), (
                    f"ARTWORKS_DATA missing list artwork(s) in {rel}: {sorted(word_list_ids - set(parsed_ds.keys()))}"
                )
            elif var_name == "VOCAB_ARTWORKS_DATA":
                assert vocab_imagier_ids.issubset(set(parsed_ds.keys())), (
                    f"VOCAB_ARTWORKS_DATA missing imagier artwork(s) in {rel}: {sorted(vocab_imagier_ids - set(parsed_ds.keys()))}"
                )

        if expect_sw:
            assert 'rel="manifest"' in html and "navigator.serviceWorker.register" in html
        else:
            assert "navigator.serviceWorker.register" not in html

        script_start = html.rindex("<script>") + len("<script>")
        script_end = html.rindex("</script>")
        check_js_balanced(html[script_start:script_end])
        print(
            f"[PASS] {rel} verified ({len(REQUIRED_SCREENS)} screens, {len(DATASET_VARS)} JSON datasets, "
            f"{len(html) // 1024} KB, 0 placeholders, JS balanced)"
        )


def validate_workflows() -> None:
    apk_wf = ROOT / ".github" / "workflows" / "build-apk.yml"
    pages_wf = ROOT / ".github" / "workflows" / "deploy-pages.yml"
    for wf in (apk_wf, pages_wf):
        assert wf.is_file(), f"Missing workflow {wf}"
        txt = wf.read_text(encoding="utf-8")
        assert "\t" not in txt, f"YAML workflow must not contain tab characters: {wf}"
        assert "name:" in txt and "\non:" in txt and "\njobs:" in txt, f"Invalid workflow top-level keys in {wf}"
        assert "vendor" not in txt, f"Workflow {wf} should not reference obsolete vendor/ directory"

    apk_txt = apk_wf.read_text(encoding="utf-8")
    for token in ("Azuria.apk", "assets/**", "edge-tts", "generate_audio.py", "build_app.py", "fullSensor", "ACTUAL_ALIAS", "assembleRelease", "AndroidManifest.xml", "xml.etree.ElementTree", "android.permission.CAMERA"):
        assert token in apk_txt, f"build-apk.yml missing required token '{token}'"

    # Compile inline python heredocs in build-apk.yml to verify syntax
    heredocs = re.findall(r"python - << 'PYEOF'\n(.*?)\n\s*PYEOF", apk_txt, flags=re.DOTALL)
    assert len(heredocs) >= 3, f"Expected >= 3 Python heredocs in build-apk.yml, found {len(heredocs)}"
    for idx, block in enumerate(heredocs):
        compile(textwrap.dedent(block), f"build-apk.yml#py{idx}", "exec")

    pages_txt = pages_wf.read_text(encoding="utf-8")
    for token in ("assets/**", "edge-tts", "generate_audio.py", "build_app.py", "audio"):
        assert token in pages_txt, f"deploy-pages.yml missing required token '{token}'"


def validate_configs_and_icons() -> None:
    manifest_obj = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    assert manifest_obj.get("orientation") == "any", (
        f"manifest.webmanifest orientation must be 'any', got {manifest_obj.get('orientation')!r}"
    )
    assert str(manifest_obj.get("short_name", "")).startswith("Azuria"), "manifest.webmanifest must be rebranded to Azuria"
    assert manifest_obj.get("theme_color") == "#1B7A8C", "manifest.webmanifest theme_color must be #1B7A8C"

    for rel in ["android-app/package.json", "android-app/capacitor.config.json"]:
        p = ROOT / rel
        assert p.is_file(), f"Missing config {rel}"
        cfg = json.loads(p.read_text(encoding="utf-8"))
        if rel.endswith("capacitor.config.json"):
            assert cfg.get("appId") == "fr.orthomonde.app", "capacitor.config.json must preserve appId 'fr.orthomonde.app'"
            assert cfg.get("appName") == "Azuria", "capacitor.config.json appName must be 'Azuria'"

    sw_txt = (ROOT / "sw.js").read_text(encoding="utf-8")
    assert "azuria-v23" in sw_txt, "sw.js cache version must be bumped to azuria-v23"
    for stale in ("azuria-v22", "azuria-v21", "azuria-v20", "azuria-v19", "azuria-v18", "azuria-v17", "azuria-v16", "azuria-v15", "azuria-v14", "azuria-v13", "azuria-v12", "azuria-v11", "azuria-v10", "azuria-v9", "azuria-v8", "azuria-v7", "orthomonde-v6", "orthomonde-v5", "orthomonde-v4", "orthomonde-v3", "orthomonde-v2", "three.min.js"):
        assert stale not in sw_txt, f"sw.js must not reference stale token '{stale}'"
    assert "reqUrl.origin !== self.location.origin" in sw_txt, "sw.js must bypass cross-origin requests"
    assert "audio/" in sw_txt and ".mp3" in sw_txt, "sw.js must runtime-cache ./audio/*.mp3"

    fb_cfg_path = ROOT / "data" / "firebase_config.json"
    assert fb_cfg_path.is_file(), "Missing data/firebase_config.json"
    fb_cfg = json.loads(fb_cfg_path.read_text(encoding="utf-8"))
    for fb_key in ("enabled", "apiKey", "authDomain", "projectId", "appId", "databaseId"):
        assert fb_key in fb_cfg, f"data/firebase_config.json missing key '{fb_key}'"
    assert fb_cfg.get("enabled") is True, "data/firebase_config.json must have enabled=true"
    assert isinstance(fb_cfg.get("apiKey"), str) and len(fb_cfg["apiKey"]) > 10, "Missing live Firebase apiKey"
    assert isinstance(fb_cfg.get("projectId"), str) and fb_cfg["projectId"] == "azuria-famille", "Unexpected Firebase projectId"

    fb_json_path = ROOT / "firebase.json"
    rules_path = ROOT / "firestore.rules"
    assert fb_json_path.is_file(), "Missing firebase.json"
    assert rules_path.is_file(), "Missing firestore.rules"
    rules_txt = rules_path.read_text(encoding="utf-8")
    assert "request.auth != null" in rules_txt and "request.auth.uid == userId" in rules_txt, (
        "firestore.rules must enforce request.auth != null and request.auth.uid == userId"
    )
    assert "allow read, write: if true" not in rules_txt, "firestore.rules must NOT allow open read/write"

    validate_workflows()

    assert read_png_size(ROOT / "icons" / "favicon-64.png") == (64, 64)
    assert read_png_size(ROOT / "icons" / "icon-192.png") == (192, 192)
    assert read_png_size(ROOT / "icons" / "icon-512.png") == (512, 512)
    for wf in [
        "lancer-serveur-local.py",
        "lancer-serveur-local.bat",
        "generer-voix-neurale.bat",
        "scripts/generate_audio.py",
        "sw.js",
        "LISEZ-MOI.md",
    ]:
        assert (ROOT / wf).is_file(), f"Missing project file {wf}"
    print("[PASS] PWA manifest (Azuria adaptive any orientation), sw.js (azuria-v23 + audio/ + cross-origin bypass), Firebase rules/config, Capacitor config, GitHub workflows, and PNG icons (64/192/512) verified")


def validate_tts_tips_regression() -> None:
    ga_path = ROOT / "scripts" / "generate_audio.py"
    spec = importlib.util.spec_from_file_location("generate_audio", ga_path)
    assert spec and spec.loader, f"Unable to load {ga_path}"
    ga_mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ga_mod)

    # Unit regressions for phonetic brackets and quoted grapheme spelling
    unit_expected = {
        "[ER]": "son é, comme dans fusée",
        "« qu »": "Q, U",
        "« er »": "E, R",
        "« tion »": "T, I, O, N",
    }
    for raw_in, expected_out in unit_expected.items():
        actual_out = ga_mod.prepare_french_for_tts(raw_in)
        assert actual_out == expected_out, f"TTS unit mismatch for {raw_in!r}: {actual_out!r} != {expected_out!r}"

    words_data = json.loads((ROOT / "data" / "words.json").read_text(encoding="utf-8"))
    tips: list[tuple[str, str]] = []
    for lst in words_data["lists"]:
        for w in lst["words"]:
            tips.append((w["id"], w["tip"]))
    assert len(tips) == 445, f"Expected 445 word tips, got {len(tips)}"

    py_outputs: list[str] = []
    fusee_count = 0
    fleche_count = 0
    for wid, tip in tips:
        tts = ga_mod.prepare_french_for_tts(tip)
        py_outputs.append(tts)
        assert not re.search(r"\bmajuscule\b[^.!?]*\bmajuscule\b", tts, re.I), (
            f"Doubled 'majuscule' in TTS for {wid}: {tts!r}"
        )
        if "« é »" in tip and "É" not in tip and "majuscule" not in tip.lower():
            assert "majuscule" not in tts.lower(), f"Lowercase '« é »' triggered 'majuscule' on {wid}: {tts!r}"
        if re.search(r"«\s*-?é\s*»|\[é\]|«\s*É\s*»|(^|[\s«(])-é(?=$|[\s»).,;!?])", tip):
            assert "fusée" in tts.lower() and "comme dans été" not in tts.lower(), (
                f"Expected 'fusée' (not 'été') for é tip on {wid}: {tts!r}"
            )
            fusee_count += 1
        if re.search(r"«\s*è\s*»|\[[èê]\]", tip):
            assert "flèche" in tts.lower(), f"Expected 'flèche' for è/ê tip on {wid}: {tts!r}"
            fleche_count += 1

    # Check all 981 pre-generated audio jobs (words, tips, belt rules, lessons, vocab, fx)
    _manifest, all_jobs = ga_mod.build_all_jobs()
    assert len(all_jobs) == 981, f"Expected 981 total audio jobs, got {len(all_jobs)}"
    forbidden_leaks = ("son câlin", "son fatigué", "son la", "son lui")
    for kind, spoken, out_path in all_jobs:
        low_spoken = spoken.lower()
        for leak in forbidden_leaks:
            assert leak not in low_spoken, f"Grammar bracket leak '{leak}' in {kind} {out_path.name}: {spoken!r}"
        assert "+" not in spoken, f"Literal '+' leaked in {kind} {out_path.name}: {spoken!r}"
        assert not re.search(r"\bmajuscule\b[^.!?]*\bmajuscule\b", spoken, re.I), (
            f"Doubled 'majuscule' in {kind} {out_path.name}: {spoken!r}"
        )

    # Raw inputs for full Python-vs-JS parity across all 955 jobs + unit samples
    raw_parity_inputs: list[tuple[str, str]] = [("unit", k) for k in unit_expected]
    for wid, tip in tips:
        raw_parity_inputs.append((f"tip:{wid}", tip))
    for pack_file in ("belts_homophones.json", "belts_conjugaison.json", "belts_grammaire.json"):
        pack = json.loads((ROOT / "data" / pack_file).read_text(encoding="utf-8"))
        for belt in pack["belts"]:
            examples = ". ".join((belt.get("examples") or [])[:2])
            rule_text = f"{belt['label']}, {belt['shortTitle']}. {belt['rule']}"
            if examples:
                rule_text += f" Par exemple : {examples}."
            raw_parity_inputs.append((f"rule:{belt['id']}", rule_text))
    lessons_data = json.loads((ROOT / "data" / "lessons.json").read_text(encoding="utf-8"))
    for les in lessons_data.get("lessons", []):
        l_parts = [f"{les.get('code') or les['id']}. {les.get('title', '')}."]
        if les.get("summary"):
            l_parts.append(les["summary"])
        l_parts.extend(les.get("points") or [])
        if isinstance(les.get("callout"), dict) and les["callout"].get("text"):
            l_parts.append(les["callout"]["text"])
        if les.get("tip"):
            l_parts.append(f"Astuce : {les['tip']}")
        raw_parity_inputs.append((f"lesson:{les['id']}", " ".join(p for p in l_parts if p)))

    # Structural + optional Node runtime parity check against src/pedagogy.js prepareFrenchForTts
    ped_src = (ROOT / "src" / "pedagogy.js").read_text(encoding="utf-8")
    assert 'ctx.includes("majuscule")' in ped_src, "src/pedagogy.js missing majuscule context dedupe"
    assert "comme dans fusée" in ped_src and "comme dans flèche" in ped_src, (
        "src/pedagogy.js missing 'fusée'/'flèche' oral anchors"
    )
    for ped_tok in (
        "PED_PHONETIC_BRACKETS",
        "PED_GRAPHEME_TIER1B",
        "PED_GRAPHEME_TIER2",
        "PED_COMPOUND_HYPHEN_WORDS",
        "_pedSpellGrapheme",
        '" plus "',
    ):
        assert ped_tok in ped_src, f"src/pedagogy.js missing TTS token {ped_tok}"

    node_bin = shutil.which("node")
    parity_note = "structural parity"
    if node_bin:
        py_all = [ga_mod.prepare_french_for_tts(txt) for _k, txt in raw_parity_inputs]
        js_harness = (
            ped_src
            + "\nconst inputs = "
            + json.dumps([txt for _k, txt in raw_parity_inputs], ensure_ascii=False)
            + ";\nprocess.stdout.write(JSON.stringify(inputs.map((t) => prepareFrenchForTts(t))));\n"
        )
        res = subprocess.run([node_bin, "-"], input=js_harness, capture_output=True, text=True, encoding="utf-8", check=True)
        js_outputs = json.loads(res.stdout)
        diffs = [
            (raw_parity_inputs[i][0], py_all[i], js_outputs[i])
            for i in range(len(raw_parity_inputs))
            if py_all[i] != js_outputs[i]
        ]
        assert not diffs, f"Python/JS TTS parity mismatch on {len(diffs)} inputs, first={diffs[0]}"
        parity_note = f"full Node V8 {len(raw_parity_inputs)}/{len(raw_parity_inputs)} parity"

    print(
        f"[PASS] TTS regression verified (981 jobs, 445 tips, 0 leaks/+/doublings, "
        f"{fusee_count} fusée / {fleche_count} flèche anchors, {parity_note})"
    )


if __name__ == "__main__":
    w_list_ids = validate_words_data()
    validate_lessons_data(w_list_ids)
    v_imagier_ids = validate_vocab_data()
    b_pairs = validate_belts_data()
    validate_house_data(w_list_ids, b_pairs)
    validate_audio()
    validate_tts_tips_regression()
    validate_dom_cross_check()
    validate_js_and_css_modules()
    validate_html_outputs(w_list_ids, v_imagier_ids)
    validate_configs_and_icons()
    print("[ALL TESTS PASSED]")
