#!/usr/bin/env bash
# Checks / installs what the renderer needs. Run once per machine.
PIP(){ pip install "$@" 2>/dev/null || pip install --break-system-packages "$@"; }
command -v ffmpeg >/dev/null || { echo "Install ffmpeg first (apt-get install ffmpeg / brew install ffmpeg / winget install ffmpeg)"; exit 1; }
python3 -c "import numpy, PIL" 2>/dev/null || PIP numpy pillow
python3 -c "import playwright" 2>/dev/null || PIP playwright
CHECK='
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]);pg=b.new_page()
    assert pg.evaluate("!!document.createElement(\"canvas\").getContext(\"webgl2\")");b.close()'
python3 -c "$CHECK" 2>/dev/null || { python3 -m playwright install chromium; python3 -c "$CHECK"; } || { echo "3D (WebGL2) is not working on this machine"; exit 1; }
echo "ALL SET"
