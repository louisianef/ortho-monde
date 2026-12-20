#!/usr/bin/env python3
"""Assemble modular Azuria 2.5D sources and databases into offline HTML, PWA, and Capacitor bundles."""
from __future__ import annotations

import base64
import json
import os
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"
DATA_DIR = ROOT / "data"
AUDIO_DIR = ROOT / "audio"
ICONS_DIR = ROOT / "icons"
ASSETS_DIR = ROOT / "assets"
ANDROID_WWW_DIR = ROOT / "android-app" / "www"

PWA_META = '<link rel="manifest" href="manifest.webmanifest">'
SW_REGISTER = """if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    }"""


def load_json_inline(path: Path) -> tuple[dict, str]:
    obj = json.loads(path.read_text(encoding="utf-8"))
    raw = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return obj, raw


def escape_inline_script(code: str) -> str:
    """Escape literal </script> closing sequences without mangling JS regexes like /</g."""
    return re.sub(r"</(?=script)", r"<\/", code, flags=re.IGNORECASE)


def load_data_uri(path: Path, mime: str) -> str:
    """Encode a binary asset file as a base64 Data URI."""
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def load_artworks_inline(words_obj: dict) -> tuple[dict[str, str], str]:
    """Encode list artwork JPEGs from assets/artworks/ into compact JSON."""
    artworks: dict[str, str] = {}
    artworks_dir = ASSETS_DIR / "artworks"
    for lst in words_obj.get("lists", []):
        list_id = lst.get("id")
        if not list_id:
            continue
        img_path = artworks_dir / f"{list_id}.jpg"
        if img_path.is_file():
            artworks[list_id] = load_data_uri(img_path, "image/jpeg")
    raw = json.dumps(artworks, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return artworks, raw


def load_vocab_artworks_inline(vocab_obj: dict) -> tuple[dict[str, str], str]:
    """Encode vocabulary imagier JPEGs from assets/vocab/ into compact JSON."""
    artworks: dict[str, str] = {}
    vocab_dir = ASSETS_DIR / "vocab"
    for theme in vocab_obj.get("themes", []):
        for it in theme.get("items", []):
            item_id = it.get("id")
            if not item_id:
                continue
            img_path = vocab_dir / f"{item_id}.jpg"
            if img_path.is_file():
                artworks[item_id] = load_data_uri(img_path, "image/jpeg")
    raw = json.dumps(artworks, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return artworks, raw


def sync_capacitor_assets() -> int:
    mp3_files = list(AUDIO_DIR.rglob("*.mp3")) if AUDIO_DIR.is_dir() else []
    audio_dst = ANDROID_WWW_DIR / "audio"
    if mp3_files:
        if audio_dst.exists():
            shutil.rmtree(audio_dst)
        shutil.copytree(AUDIO_DIR, audio_dst)
    elif audio_dst.exists():
        shutil.rmtree(audio_dst)
    return len(mp3_files)


def build() -> None:
    app_version = os.environ.get("AZURIA_APP_VERSION", "1.0.18").strip() or "1.0.18"
    template = (SRC_DIR / "template.html").read_text(encoding="utf-8")
    styles = (SRC_DIR / "styles.css").read_text(encoding="utf-8")

    pedagogy_js = escape_inline_script((SRC_DIR / "pedagogy.js").read_text(encoding="utf-8"))
    avatar_js = escape_inline_script((SRC_DIR / "avatar.js").read_text(encoding="utf-8"))
    world25d_js = escape_inline_script((SRC_DIR / "world25d.js").read_text(encoding="utf-8"))
    house_js = escape_inline_script((SRC_DIR / "house.js").read_text(encoding="utf-8"))
    belts_js = escape_inline_script((SRC_DIR / "belts_engine.js").read_text(encoding="utf-8"))
    vocab_js = escape_inline_script((SRC_DIR / "vocab.js").read_text(encoding="utf-8"))
    cloud_sync_js = escape_inline_script((SRC_DIR / "cloud_sync.js").read_text(encoding="utf-8"))
    app_js = escape_inline_script((SRC_DIR / "app.js").read_text(encoding="utf-8"))

    words_obj, words_raw = load_json_inline(DATA_DIR / "words.json")
    artworks_obj, artworks_raw = load_artworks_inline(words_obj)
    vocab_obj, vocab_raw = load_json_inline(DATA_DIR / "vocab.json")
    vocab_artworks_obj, vocab_artworks_raw = load_vocab_artworks_inline(vocab_obj)
    favicon_data_uri = load_data_uri(ICONS_DIR / "favicon-64.png", "image/png")
    homo_obj, homo_raw = load_json_inline(DATA_DIR / "belts_homophones.json")
    conj_obj, conj_raw = load_json_inline(DATA_DIR / "belts_conjugaison.json")
    gram_obj, gram_raw = load_json_inline(DATA_DIR / "belts_grammaire.json")
    lessons_obj, lessons_raw = load_json_inline(DATA_DIR / "lessons.json")
    shop_obj, shop_raw = load_json_inline(DATA_DIR / "shop_items.json")
    house_obj, house_raw = load_json_inline(DATA_DIR / "house_items.json")
    audio_obj, audio_raw = load_json_inline(DATA_DIR / "audio_manifest.json")
    firebase_path = DATA_DIR / "firebase_config.json"
    if firebase_path.is_file():
        _fb_obj, firebase_raw = load_json_inline(firebase_path)
    else:
        firebase_raw = '{"enabled":false}'

    base_html = (
        template
        .replace("/*__APP_VERSION__*/", app_version)
        .replace("/*__FIREBASE_CONFIG__*/null", firebase_raw)
        .replace("/*__FAVICON_DATA__*/", favicon_data_uri)
        .replace("/*__STYLES__*/", styles)
        .replace("/*__WORDS_DATA__*/null", words_raw)
        .replace("/*__ARTWORKS_DATA__*/null", artworks_raw)
        .replace("/*__HOMOPHONES_DATA__*/null", homo_raw)
        .replace("/*__CONJUGAISON_DATA__*/null", conj_raw)
        .replace("/*__GRAMMAIRE_DATA__*/null", gram_raw)
        .replace("/*__LESSONS_DATA__*/null", lessons_raw)
        .replace("/*__VOCAB_DATA__*/null", vocab_raw)
        .replace("/*__VOCAB_ARTWORKS_DATA__*/null", vocab_artworks_raw)
        .replace("/*__SHOP_DATA__*/null", shop_raw)
        .replace("/*__HOUSE_DATA__*/null", house_raw)
        .replace("/*__AUDIO_MANIFEST__*/null", audio_raw)
        .replace("/*__PEDAGOGY_JS__*/", pedagogy_js)
        .replace("/*__AVATAR_JS__*/", avatar_js)
        .replace("/*__WORLD_25D_JS__*/", world25d_js)
        .replace("/*__HOUSE_JS__*/", house_js)
        .replace("/*__BELTS_JS__*/", belts_js)
        .replace("/*__VOCAB_JS__*/", vocab_js)
        .replace("/*__CLOUD_SYNC_JS__*/", cloud_sync_js)
        .replace("/*__APP_JS__*/", app_js)
    )

    # 1. Standalone single-file HTML (works directly via file:// with 0 external dependencies)
    standalone_html = (
        base_html
        .replace("<!--__PWA_META__-->", "")
        .replace("/*__SW_REGISTER__*/", "")
    )

    # 2. PWA index.html (manifest + guarded Service Worker)
    pwa_html = (
        base_html
        .replace("<!--__PWA_META__-->", PWA_META)
        .replace("/*__SW_REGISTER__*/", SW_REGISTER)
    )

    # 3. Capacitor Android www/index.html (no PWA meta/SW)
    capacitor_html = (
        base_html
        .replace("<!--__PWA_META__-->", "")
        .replace("/*__SW_REGISTER__*/", "")
    )

    placeholder_re = re.compile(r"/\*__[A-Z0-9_]+__\*/|<!--__[A-Z0-9_]+__-->")
    outputs = [
        (ROOT / "Azuria.html", standalone_html),
        (ROOT / "OrthoMonde.html", standalone_html),
        (ROOT / "index.html", pwa_html),
        (ANDROID_WWW_DIR / "index.html", capacitor_html),
    ]
    for out_path, content in outputs:
        leftover = placeholder_re.findall(content)
        if leftover:
            raise RuntimeError(f"Unreplaced placeholder(s) in {out_path}: {sorted(set(leftover))}")
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(content, encoding="utf-8")

    mp3_count = sync_capacitor_assets()

    total_words = sum(len(lst["words"]) for lst in words_obj["lists"])
    total_homo = sum(len(b["exercises"]) for b in homo_obj["belts"])
    total_conj = sum(len(b["exercises"]) for b in conj_obj["belts"])
    total_gram = sum(len(b["exercises"]) for b in gram_obj["belts"])
    total_lessons = len(lessons_obj.get("lessons", []))
    total_lesson_quizzes = sum(len(les.get("quiz", [])) for les in lessons_obj.get("lessons", []))
    total_vocab_themes = len(vocab_obj.get("themes", []))
    total_vocab_items = sum(len(t.get("items", [])) for t in vocab_obj.get("themes", []))
    total_vocab_imagier = sum(
        1 for t in vocab_obj.get("themes", []) for it in t.get("items", []) if it.get("kind") == "imagier"
    )
    total_pet_styles = (
        len(house_obj.get("petColors", []))
        + len(house_obj.get("petPatterns", []))
        + len(house_obj.get("petAccessories", []))
    )
    manifest_clips = sum(len(audio_obj.get(k, {})) for k in ("words", "tips", "rules", "lessons", "vocab", "fx"))
    print(f"[OK] Built Azuria Atlas 2.5D (v{app_version}):")
    print(f"  - Dictées     : {len(words_obj['lists'])} listes, {total_words} mots ({len(artworks_obj)} illustrations embarquées)")
    print(f"  - Homophones  : {len(homo_obj['belts'])} ceintures, {total_homo} exercices")
    print(f"  - Conjugaison : {len(conj_obj['belts'])} ceintures, {total_conj} exercices")
    print(f"  - Grammaire   : {len(gram_obj['belts'])} ceintures, {total_gram} exercices")
    print(f"  - Leçons      : {total_lessons} fiches (G1–G7, O.1–O.17), {total_lesson_quizzes} questions de quiz")
    print(
        f"  - Vocabulaire : {total_vocab_themes} thème(s), {total_vocab_items} mots "
        f"({total_vocab_imagier} imagier, {len(vocab_artworks_obj)} illustrations embarquées)"
    )
    print(f"  - Boutique    : {len(shop_obj['items'])} objets avatar")
    print(f"  - Maison 2.5D : {len(house_obj['items'])} objets maison (4 pièces, emplacements indépendants), {total_pet_styles} styles familiers")
    print(f"  - Trophées    : {len(house_obj['trophies'])} trophées exclusifs")
    print(f"  - Médias      : {len(artworks_obj)} illustrations + icons/favicon-64.png")
    print(f"  - Audio MP3   : {mp3_count} fichiers copiés ({manifest_clips} entrées dans audio_manifest.json)")
    print("  - Sorties     : Azuria.html, OrthoMonde.html, index.html, android-app/www/index.html")


if __name__ == "__main__":
    build()
