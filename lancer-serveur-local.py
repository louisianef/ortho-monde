#!/usr/bin/env python3
"""Petit serveur local sans dépendance pour utiliser Azuria – L'Atlas du Français sur PC, tablette ou mobile en Wi-Fi."""

from __future__ import annotations

import argparse
import http.server
import os
import socket
import socketserver
import threading
import webbrowser

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def get_local_ip() -> str:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Serveur local Azuria")
    default_port = os.environ.get("AZURIA_PORT", os.environ.get("ORTHOMONDE_PORT", "8080"))
    parser.add_argument("--port", type=int, default=int(default_port))
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()

    local_ip = get_local_ip()
    print("=" * 62)
    print("  Azuria – L'Atlas du Français (Serveur Wi-Fi local)")
    print("=" * 62)
    print(f"  Sur cet ordinateur : http://localhost:{args.port}")
    print(f"  Sur tablette/mobile: http://{local_ip}:{args.port}")
    print()
    print("  1. Connecte la tablette / le mobile au même Wi-Fi.")
    print("  2. Ouvre Chrome/Safari et tape l'adresse ci-dessus.")
    print("  3. Appuie sur Ctrl+C ici pour arrêter le serveur.")
    print("=" * 62)

    if not args.no_browser:
        threading.Timer(0.6, lambda: webbrowser.open(f"http://localhost:{args.port}/index.html")).start()

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("0.0.0.0", args.port), QuietHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServeur arrêté.")
