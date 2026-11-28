#!/usr/bin/env python3
"""Read-only preflight for this midterm repository. Never commits or pushes."""
from __future__ import annotations

import argparse
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://github.com/abel-TI23/midterm-expressjs-rest-api.git"
REQUIRED = [
    "README.md", ".gitignore", ".gitattributes", ".nvmrc", ".nojekyll",
    "index.js", "middleware.js", "routes/menus.js", "package.json", "package-lock.json",
    "index.html", "404.html", "coffee-shop-api-presentation.html", "tests/api.test.js",
    "docs/midterm-study-guide.md", "docs/midterm-study-guide.html",
    "docs/midterm-study-guide-abel-hendrik-20230040075.pdf", "demo/README.md",
    "demo/api-walkthrough.html", "demo/record-api-demo.py", "demo/coffee-shop-api-demo.mp4",
    "demo/coffee-shop-api-demo-poster.jpg", "demo/api-test-results.json", "requirements-demo.txt",
]


def git(*args):
    proc = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    if proc.returncode:
        raise RuntimeError(f"git {' '.join(args)} failed: {proc.stderr.strip()}")
    return proc.stdout.strip()


def local_link(source, target):
    target = target.strip()
    parsed = urlsplit(target)
    if not target or parsed.scheme or target.startswith(("#", "/", "//")):
        return
    rel = unquote(parsed.path)
    if rel:
        resolved = (source.parent / rel).resolve()
        if not resolved.is_relative_to(ROOT) or not resolved.exists():
            raise RuntimeError(f"Broken local link: {source.relative_to(ROOT)} -> {target}")


class Links(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in ("src", "href", "poster") and value:
                local_link(self.source, value)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--require-clean", action="store_true")
    parser.add_argument("--require-synced", action="store_true")
    args = parser.parse_args()
    assert Path(git("rev-parse", "--show-toplevel")).resolve() == ROOT, "Wrong Git root"
    assert git("remote", "get-url", "origin") == ORIGIN, "Unexpected origin; inspect instead of overwriting"
    assert git("branch", "--show-current") == "main", "Submission branch is not main"
    assert git("rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{upstream}") == "origin/main", "Wrong upstream"
    assert git("config", "user.email") == "abel.hendrik_ti23@nusaputra.ac.id", "Inspect academic author identity"
    assert git("config", "user.name"), "Missing local author name"
    git("diff", "--check")
    git("diff", "--cached", "--check")
    for name in REQUIRED:
        assert (ROOT / name).is_file(), f"Missing submission file: {name}"
    pkg = json.loads((ROOT / "package.json").read_text())
    lock = json.loads((ROOT / "package-lock.json").read_text())
    assert pkg["name"] == lock["name"] == lock["packages"][""]["name"]
    assert pkg["version"] == lock["version"] == lock["packages"][""]["version"]
    assert pkg.get("dependencies", {}) == lock["packages"][""].get("dependencies", {}), "Lockfile dependency mismatch"
    assert pkg.get("engines", {}) == lock["packages"][""].get("engines", {}), "Lockfile engine mismatch"
    tracked = git("ls-files", "-z").split("\0")
    tracked = [x for x in tracked if x]
    assert set(REQUIRED).issubset(tracked), "Required files are not staged/tracked"
    collisions = [p for p, n in Counter(x.casefold() for x in tracked).items() if n > 1]
    assert not collisions, f"Case-insensitive filename collisions: {collisions}"
    bad_parts = {"node_modules", ".git", ".delivery", "__pycache__", ".recordings"}
    credential = re.compile(r"(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]{20,}")
    checked_links = 0
    for name in tracked:
        path = Path(name)
        assert not (set(path.parts) & bad_parts), f"Excluded generated/private path tracked: {name}"
        assert not name.startswith("demo/qa/"), f"Local QA tracked: {name}"
        assert not path.name.startswith(".env"), f"Environment file tracked: {name}"
        assert " " not in name, f"Whitespace in submission path: {name}"
        assert not name.startswith("midterm-20230040075-abel-hendrik/"), f"Duplicate nested app root: {name}"
        full = ROOT / path
        assert full.is_file(), f"Stale tracked path; stage removals first: {name}"
        assert full.stat().st_size < 25 * 1024 * 1024, f"Large artifact: {name}"
        if full.suffix.lower() in (".md", ".html", ".js", ".json", ".py", ".txt", ".yml", ".yaml"):
            text = full.read_text(encoding="utf-8")
            assert not credential.search(text), f"Possible GitHub credential in {name}; do not print the value"
            if full.suffix == ".html":
                Links(full).feed(text)
                checked_links += 1
            elif full.suffix == ".md":
                for href in re.findall(r"\[[^\]]*\]\(([^)]+)\)", text):
                    local_link(full, href)
                checked_links += 1
    git("merge-base", "--is-ancestor", "origin/main", "HEAD")
    status = git("status", "--porcelain")
    if args.require_clean:
        assert not status, "Working tree/index is not clean"
    local = git("rev-parse", "HEAD")
    remote = git("rev-parse", "origin/main")
    if args.require_synced:
        assert local == remote, "HEAD differs from origin/main; fetch before checking"
    print(json.dumps({
        "result": "PASS", "root": str(ROOT), "origin": ORIGIN, "branch": "main",
        "upstream": "origin/main", "tracked_files": len(tracked),
        "html_and_markdown_link_checks": checked_links, "dependency_lock_consistent": True,
        "no_tracked_secrets_caches_or_nested_root": True, "working_tree_clean": not status,
        "head": local, "origin_main": remote, "synchronized": local == remote
    }, indent=2))


if __name__ == "__main__":
    main()
