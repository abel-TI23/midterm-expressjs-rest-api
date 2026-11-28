#!/usr/bin/env python3
"""Reproducible Playwright recorder for the live Coffee Shop Express 5 API demo."""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEMO_DIR = Path(__file__).resolve().parent
RECORDINGS_DIR = DEMO_DIR / ".recordings"
DEMO_HTML_PATH = DEMO_DIR / "api-walkthrough.html"
OUTPUT_MP4_PATH = DEMO_DIR / "coffee-shop-api-demo.mp4"
POSTER_PATH = DEMO_DIR / "coffee-shop-api-demo-poster.jpg"
VERIFICATION_PATH = DEMO_DIR / "api-test-results.json"
CHROME_EXECUTABLE = "/usr/bin/google-chrome"

INTRO_PAUSE_SEC = 4.5
SCENARIO_PACE_SEC = 8.0
OUTRO_PAUSE_SEC = 6.0


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def extract_demo_token(middleware_path: Path) -> str:
    src = middleware_path.read_text(encoding="utf-8")
    match = re.search(
        r"req\.headers\['x-auth-token'\][\s\S]*?token\s*!==\s*['\"]([^'\"]+)['\"]",
        src,
    )
    if not match:
        raise RuntimeError("Could not locate static demo token pattern in middleware.js")
    return match.group(1)


def find_free_loopback_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def wait_for_server(port: int, timeout_sec: float = 15.0) -> None:
    deadline = time.monotonic() + timeout_sec
    url = f"http://127.0.0.1:{port}/menus"
    while time.monotonic() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.5) as resp:
                if resp.status == 200:
                    return
        except (urllib.error.URLError, ConnectionError, TimeoutError):
            time.sleep(0.2)
    raise TimeoutError(f"Node server did not become ready at {url} within {timeout_sec}s")


def terminate_process(proc: subprocess.Popen[bytes] | subprocess.Popen[str]) -> None:
    if proc.poll() is not None:
        return
    proc.terminate()
    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait(timeout=5)


def redact_text(text: str, secret: str) -> str:
    if not secret:
        return text
    return text.replace(secret, "[REDACTED]")


def ensure_playwright_ffmpeg() -> None:
    """Point PLAYWRIGHT_BROWSERS_PATH to existing system ffmpeg if Playwright's cache lacks it."""
    if os.environ.get("PLAYWRIGHT_BROWSERS_PATH"):
        return

    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        raise FileNotFoundError("System ffmpeg binary not found on PATH")

    rev = "1011"
    try:
        import playwright

        browsers_json = Path(playwright.__file__).resolve().parent / "driver" / "package" / "browsers.json"
        if browsers_json.exists():
            data = json.loads(browsers_json.read_text(encoding="utf-8"))
            for item in data.get("browsers", []):
                if item.get("name") == "ffmpeg" and item.get("revision"):
                    rev = str(item["revision"])
                    break
    except Exception:
        pass

    default_ffmpeg = Path.home() / ".cache" / "ms-playwright" / f"ffmpeg-{rev}" / "ffmpeg-linux"
    if default_ffmpeg.exists():
        return

    pw_dir = RECORDINGS_DIR / ".pw-browsers" / f"ffmpeg-{rev}"
    pw_dir.mkdir(parents=True, exist_ok=True)
    link_path = pw_dir / "ffmpeg-linux"
    if link_path.exists() or link_path.is_symlink():
        link_path.unlink()
    link_path.symlink_to(ffmpeg_bin)
    os.environ["PLAYWRIGHT_BROWSERS_PATH"] = str(RECORDINGS_DIR / ".pw-browsers")


def convert_to_mp4(webm_path: Path, mp4_path: Path) -> None:
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(webm_path),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "medium",
        "-crf",
        "20",
        "-movflags",
        "+faststart",
        str(mp4_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg failed ({res.returncode}): {res.stderr}")


def inspect_video(mp4_path: Path) -> dict:
    cmd = [
        "ffprobe",
        "-v",
        "quiet",
        "-print_format",
        "json",
        "-show_format",
        "-show_streams",
        str(mp4_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    probe = json.loads(res.stdout)
    streams = probe.get("streams", [])
    vstream = next((s for s in streams if s.get("codec_type") == "video"), {})
    fmt = probe.get("format", {})
    return {
        "path": str(mp4_path.relative_to(PROJECT_ROOT)),
        "sizeBytes": int(fmt.get("size", 0)),
        "durationSec": round(float(fmt.get("duration", 0.0)), 3),
        "bitRate": int(fmt.get("bit_rate", 0)) if fmt.get("bit_rate") else None,
        "codec": vstream.get("codec_name"),
        "pixFmt": vstream.get("pix_fmt"),
        "width": vstream.get("width"),
        "height": vstream.get("height"),
        "rFrameRate": vstream.get("r_frame_rate"),
    }


def main() -> int:
    if not Path(CHROME_EXECUTABLE).exists():
        raise FileNotFoundError(f"Chrome executable not found at {CHROME_EXECUTABLE}")

    demo_html = DEMO_HTML_PATH.read_text(encoding="utf-8")
    demo_token = extract_demo_token(PROJECT_ROOT / "middleware.js")

    if RECORDINGS_DIR.exists():
        shutil.rmtree(RECORDINGS_DIR)
    RECORDINGS_DIR.mkdir(parents=True, exist_ok=True)
    ensure_playwright_ffmpeg()

    port = find_free_loopback_port()
    env = os.environ.copy()
    env["PORT"] = str(port)

    node_proc = subprocess.Popen(
        ["node", "index.js"],
        cwd=str(PROJECT_ROOT),
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )

    walkthrough_state: dict = {}
    recorded_webm: Path | None = None

    try:
        wait_for_server(port, timeout_sec=15.0)
        print(f"Node server ready on http://127.0.0.1:{port}")

        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=CHROME_EXECUTABLE,
                headless=True,
                args=["--no-sandbox", "--disable-dev-shm-usage"],
            )
            context = browser.new_context(
                viewport={"width": 1280, "height": 720},
                record_video_dir=str(RECORDINGS_DIR),
                record_video_size={"width": 1280, "height": 720},
            )
            page = context.new_page()

            # Establish same-origin on the running Node server before setting walkthrough HTML
            page.goto(f"http://127.0.0.1:{port}/menus", wait_until="domcontentloaded")
            page.set_content(demo_html, wait_until="domcontentloaded")

            # Inject runtime demo token strictly into browser JS closure memory
            injected = page.evaluate("(tok) => window.__setDemoAuthToken(tok)", demo_token)
            if not injected:
                raise RuntimeError("Failed to inject demo token into browser JS memory")

            # Intro pause so initial READY state is readable
            time.sleep(INTRO_PAUSE_SEC)

            for step_num in range(1, 16):
                step_start = time.monotonic()
                page.click("#nextStepBtn")
                page.wait_for_function(
                    "(n) => window.__demoWalkthroughState().completed >= n",
                    arg=step_num,
                    timeout=15000,
                )
                state = page.evaluate("() => window.__demoWalkthroughState()")
                latest = state["steps"][-1]
                print(
                    f"Scenario {latest['step']:02d}/15: "
                    f"{latest['method']} {latest['path']} -> "
                    f"HTTP {latest['actualStatus']} (passed={latest['passed']})"
                )
                if not latest["passed"]:
                    raise RuntimeError(
                        f"Scenario {step_num} assertion failed: {latest.get('error')}"
                    )

                elapsed = time.monotonic() - step_start
                remaining = max(0.0, SCENARIO_PACE_SEC - elapsed)
                time.sleep(remaining)

            time.sleep(OUTRO_PAUSE_SEC)
            walkthrough_state = page.evaluate("() => window.__demoWalkthroughState()")

            video_handle = page.video
            page.close()
            context.close()
            browser.close()

            if video_handle is not None:
                recorded_webm = Path(video_handle.path())
    finally:
        terminate_process(node_proc)

    if recorded_webm is None or not recorded_webm.exists():
        raise RuntimeError("Playwright did not produce a recorded video file")

    convert_to_mp4(recorded_webm, OUTPUT_MP4_PATH)
    video_meta = inspect_video(OUTPUT_MP4_PATH)
    video_meta["sha256"] = sha256_file(OUTPUT_MP4_PATH)
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-ss", "12", "-i", str(OUTPUT_MP4_PATH),
        "-frames:v", "1", "-q:v", "2", str(POSTER_PATH)
    ], check=True, capture_output=True)

    if video_meta.get("codec") != "h264" or video_meta.get("pixFmt") != "yuv420p":
        raise RuntimeError(f"Unexpected output video encoding: {video_meta}")
    if video_meta.get("width") != 1280 or video_meta.get("height") != 720:
        raise RuntimeError(f"Unexpected output video dimensions: {video_meta}")
    if video_meta.get("durationSec", 0) <= 0:
        raise RuntimeError(f"Invalid video duration: {video_meta}")

    report = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "server": {
            "entry": "index.js",
            "port": port,
            "origin": f"http://127.0.0.1:{port}",
        },
        "authCaveat": (
            "Header x-auth-token disamarkan [REDACTED]; autentikasi statis "
            "bersifat demo-only di middleware.js dan bukan keamanan produksi."
        ),
        "sourceHashes": {
            "index.js": sha256_file(PROJECT_ROOT / "index.js"),
            "middleware.js": sha256_file(PROJECT_ROOT / "middleware.js"),
            "routes/menus.js": sha256_file(PROJECT_ROOT / "routes/menus.js"),
            "package.json": sha256_file(PROJECT_ROOT / "package.json"),
            "package-lock.json": sha256_file(PROJECT_ROOT / "package-lock.json"),
            "demo/record-api-demo.py": sha256_file(Path(__file__).resolve()),
            "demo/api-walkthrough.html": sha256_file(DEMO_HTML_PATH),
        },
        "allPassed": walkthrough_state.get("allPassed", False),
        "totalScenarios": walkthrough_state.get("totalScenarios", 0),
        "completed": walkthrough_state.get("completed", 0),
        "steps": walkthrough_state.get("steps", []),
        "video": video_meta,
    }

    report_json = redact_text(json.dumps(report, indent=2, ensure_ascii=False), demo_token)
    if demo_token in report_json:
        raise RuntimeError("Redaction check failed: secret token detected in verification report")

    VERIFICATION_PATH.write_text(report_json + "\n", encoding="utf-8")

    # Clean up intermediate .recordings after successful MP4 conversion and verification
    if RECORDINGS_DIR.exists():
        shutil.rmtree(RECORDINGS_DIR)

    print(
        f"Demo recording complete: {OUTPUT_MP4_PATH} "
        f"({video_meta['durationSec']}s, {video_meta['width']}x{video_meta['height']} {video_meta['codec']})"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
