#!/usr/bin/env python3
"""Assemble modular OrthoMonde sources and databases into offline HTML, PWA, and Capacitor bundles."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"
DATA_DIR = ROOT / "data"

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


def build() -> None:
    template = (SRC_DIR / "template.html").read_text(encoding="utf-8")
    styles = (SRC_DIR / "styles.css").read_text(encoding="utf-8")
    pedagogy_js = escape_inline_script((SRC_DIR / "pedagogy.js").read_text(encoding="utf-8"))
    avatar_js = escape_inline_script((SRC_DIR / "avatar.js").read_text(encoding="utf-8"))
    house_js = escape_inline_script((SRC_DIR / "house.js").read_text(encoding="utf-8"))
    belts_js = escape_inline_script((SRC_DIR / "belts_engine.js").read_text(encoding="utf-8"))
    app_js = escape_inline_script((SRC_DIR / "app.js").read_text(encoding="utf-8"))

    words_obj, words_raw = load_json_inline(DATA_DIR / "words.json")
    homo_obj, homo_raw = load_json_inline(DATA_DIR / "belts_homophones.json")
    conj_obj, conj_raw = load_json_inline(DATA_DIR / "belts_conjugaison.json")
    gram_obj, gram_raw = load_json_inline(DATA_DIR / "belts_grammaire.json")
    shop_obj, shop_raw = load_json_inline(DATA_DIR / "shop_items.json")
    house_obj, house_raw = load_json_inline(DATA_DIR / "house_items.json")

    base_html = (
        template
        .replace("/*__STYLES__*/", styles)
        .replace("/*__WORDS_DATA__*/null", words_raw)
        .replace("/*__HOMOPHONES_DATA__*/null", homo_raw)
        .replace("/*__CONJUGAISON_DATA__*/null", conj_raw)
        .replace("/*__GRAMMAIRE_DATA__*/null", gram_raw)
        .replace("/*__SHOP_DATA__*/null", shop_raw)
        .replace("/*__HOUSE_DATA__*/null", house_raw)
        .replace("/*__PEDAGOGY_JS__*/", pedagogy_js)
        .replace("/*__AVATAR_JS__*/", avatar_js)
        .replace("/*__HOUSE_JS__*/", house_js)
        .replace("/*__BELTS_JS__*/", belts_js)
        .replace("/*__APP_JS__*/", app_js)
    )

    # 1. Standalone single-file HTML (works directly via file:// on PC/tablet/mobile)
    standalone_html = (
        base_html
        .replace("<!--__PWA_META__-->", "")
        .replace("/*__SW_REGISTER__*/", "")
    )

    # 2. PWA index.html (with manifest + guarded Service Worker)
    pwa_html = (
        base_html
        .replace("<!--__PWA_META__-->", PWA_META)
        .replace("/*__SW_REGISTER__*/", SW_REGISTER)
    )

    placeholder_re = re.compile(r"/\*__[A-Z0-9_]+__\*/|<!--__[A-Z0-9_]+__-->")
    outputs = [
        (ROOT / "OrthoMonde.html", standalone_html),
        (ROOT / "index.html", pwa_html),
        (ROOT / "android-app" / "www" / "index.html", standalone_html),
    ]
    for out_path, content in outputs:
        leftover = placeholder_re.findall(content)
        if leftover:
            raise RuntimeError(f"Unreplaced placeholder(s) in {out_path}: {sorted(set(leftover))}")
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(content, encoding="utf-8")

    total_words = sum(len(lst["words"]) for lst in words_obj["lists"])
    total_homo = sum(len(b["exercises"]) for b in homo_obj["belts"])
    total_conj = sum(len(b["exercises"]) for b in conj_obj["belts"])
    total_gram = sum(len(b["exercises"]) for b in gram_obj["belts"])
    total_pet_styles = (
        len(house_obj.get("petColors", []))
        + len(house_obj.get("petPatterns", []))
        + len(house_obj.get("petAccessories", []))
    )
    print(f"[OK] Built OrthoMonde RPG:")
    print(f"  - Dictées     : {len(words_obj['lists'])} listes, {total_words} mots")
    print(f"  - Homophones  : {len(homo_obj['belts'])} ceintures, {total_homo} exercices")
    print(f"  - Conjugaison : {len(conj_obj['belts'])} ceintures, {total_conj} exercices")
    print(f"  - Grammaire   : {len(gram_obj['belts'])} ceintures, {total_gram} exercices")
    print(f"  - Boutique    : {len(shop_obj['items'])} objets avatar")
    print(f"  - Maison      : {len(house_obj['items'])} objets maison, {total_pet_styles} styles familiers")
    print(f"  - Trophées    : {len(house_obj['trophies'])} trophées exclusifs")


if __name__ == "__main__":
    build()
