"""Genera el QR del grupo de WhatsApp de socios para el cartel.
    python navidad-2026/hacer-qr.py
Si cambia el enlace de invitación del grupo, actualiza URL y vuelve a ejecutar.
"""
import re
from pathlib import Path

import segno

URL = "https://chat.whatsapp.com/IqYKfw8q4bnICbQ02xbK09"

destino = Path(__file__).resolve().parent / "qr-grupo.svg"
# Corrección de errores alta: se sigue leyendo aunque el cartel se ensucie o le dé el sol.
qr = segno.make(URL, error="h")
qr.save(destino, scale=10, border=0, dark="#141414", light=None)
svg = destino.read_text(encoding="utf-8")
svg = re.sub(r'width="(\d+)" height="(\d+)"', r'viewBox="0 0 \1 \2"', svg, count=1)
destino.write_text(svg, encoding="utf-8")
print("qr-grupo.svg ->", URL, f"(version {qr.version})")
