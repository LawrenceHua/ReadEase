#!/usr/bin/env python3
"""Fail-closed static & Pages build guard for LawrenceHua/ReadEase."""
from __future__ import annotations

import argparse
from html.parser import HTMLParser
from pathlib import Path
import re
import tempfile

BASE = "/ReadEase"
USES_RE = re.compile(r"^\s*-?\s*uses:\s*([^\s#]+)", re.M)
SHA_RE = re.compile(r"^[\w.-]+/[\w./-]+@[0-9a-f]{40}$")
SECRETS = (
    ("env-key", re.compile(r"GEMINI_" + r"API_KEY")),
    ("proc-key", re.compile(r"process\.env\." + r"API_KEY")),
    ("g-key", re.compile(r"AIza[0-9A-Za-z_-]{35}")),
    ("priv-key", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
)
BAD_CDN = ("cdn.tailwindcss.com", "aistudiocdn.com")
SRC = ("vite.config.ts", "index.html", "index.tsx", "App.tsx", "types.ts",
       "services/geminiService.ts", "components/ControlPanel.tsx", "components/ReaderView.tsx")


class AssetParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.prefixed = 0
        self.bad: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for k, v in attrs:
            if k not in ("href", "src") or not v:
                continue
            if f"{BASE}/assets/" in v:
                self.prefixed += 1
            if v.startswith("/") and not v.startswith("//"):
                if not (v == BASE or v.startswith((f"{BASE}/", f"{BASE}?", f"{BASE}#"))):
                    self.bad.append(f"<{tag} {k}={v!r}>")


def scan(lbl: str, txt: str, errs: list[str]) -> None:
    errs.extend(f"{lbl}: secret ({n})" for n, p in SECRETS if p.search(txt))


def check_repo(root: Path) -> list[str]:
    errs: list[str] = []
    vc = root / "vite.config.ts"
    if not vc.is_file():
        errs.append("missing vite.config.ts")
    else:
        vt = vc.read_text("utf-8")
        if f"'{BASE}/'" not in vt and f'"{BASE}/"' not in vt:
            errs.append(f"vite.config.ts: missing {BASE}/ base")
        scan("vite.config.ts", vt, errs)
    for rel in SRC:
        fp = root / rel
        if fp.is_file():
            t = fp.read_text("utf-8")
            scan(rel, t, errs)
            errs.extend(f"{rel}: CDN ({c})" for c in BAD_CDN if c in t)
    for name in ("ci.yml", "deploy.yml"):
        p = root / ".github/workflows" / name
        if not p.is_file():
            errs.append(f"missing .github/workflows/{name}")
            continue
        t = p.read_text("utf-8")
        refs = USES_RE.findall(t)
        if not refs:
            errs.append(f"{name}: no uses:")
        errs.extend(f"{name}: unpinned {r}" for r in refs if not SHA_RE.match(r))
        if "persist-credentials: false" not in t:
            errs.append(f"{name}: missing persist-credentials: false")
        if "self-hosted" in t:
            errs.append(f"{name}: self-hosted forbidden")
    dp = root / ".github/workflows/deploy.yml"
    if dp.is_file():
        dt = dp.read_text("utf-8")
        if re.search(r"^\s*pull_request(?:_target)?\s*:", dt, re.M):
            errs.append("deploy.yml: pull_request forbidden")
        if "github.ref == 'refs/heads/main'" not in dt:
            errs.append("deploy.yml: missing main ref guard")
        if ".nojekyll" not in dt:
            errs.append("deploy.yml: missing .nojekyll")
        if "deploy:" in dt and any(k in dt.split("deploy:", 1)[0] for k in ("pages: write", "id-token: write")):
            errs.append("deploy.yml: write perms deploy-job only")
    return errs


def check_dist(dist: Path) -> list[str]:
    idx = dist / "index.html"
    if not idx.is_file() or idx.stat().st_size == 0:
        return ["dist/index.html missing or empty"]
    errs: list[str] = [] if (dist / ".nojekyll").is_file() else ["dist/.nojekyll missing"]
    pref = 0
    for hf in sorted(dist.rglob("*.html")):
        t = hf.read_text("utf-8")
        p = AssetParser()
        p.feed(t)
        pref += p.prefixed
        rel = hf.relative_to(dist).as_posix()
        errs.extend(f"{rel}: unprefixed {b}" for b in p.bad)
        errs.extend(f"{rel}: CDN ({c})" for c in BAD_CDN if c in t)
    if pref < 1:
        errs.append(f"dist/index.html: missing {BASE}/assets/")
    for f in sorted(dist.rglob("*")):
        if f.is_file() and f.suffix in (".html", ".js", ".css", ".svg", ".json"):
            scan(f"dist/{f.relative_to(dist).as_posix()}", f.read_text("utf-8", errors="ignore"), errs)
    return errs


def fixture(r: Path) -> None:
    s = "1" * 40
    (r / ".github/workflows").mkdir(parents=True)
    (r / "dist/assets").mkdir(parents=True)
    (r / "vite.config.ts").write_text("export default { base: '/ReadEase/' };\n", "utf-8")
    (r / ".github/workflows/ci.yml").write_text(
        f"on: [pull_request]\njobs:\n  v:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@{s}\n        with:\n          persist-credentials: false\n", "utf-8")
    (r / ".github/workflows/deploy.yml").write_text(
        f"on:\n  push:\n    branches: [main]\n  workflow_dispatch:\npermissions:\n  contents: read\njobs:\n  build:\n    if: github.ref == 'refs/heads/main'\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@{s}\n        with:\n          persist-credentials: false\n      - run: ': > dist/.nojekyll'\n  deploy:\n    if: github.ref == 'refs/heads/main'\n    permissions:\n      pages: write\n      id-token: write\n    steps:\n      - uses: actions/deploy-pages@{s}\n", "utf-8")
    (r / "dist/.nojekyll").write_text("", "utf-8")
    (r / "dist/index.html").write_text('<link rel="stylesheet" href="/ReadEase/assets/a.css"><script src="/ReadEase/assets/a.js"></script>', "utf-8")


def run_selftest() -> int:
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        ok = tmp / "ok"
        fixture(ok)
        if check_repo(ok) or check_dist(ok / "dist"):
            raise SystemExit("positive control failed")
        dp = lambda p: p / ".github/workflows/deploy.yml"
        nc = (
            ("missing /ReadEase/ base path", lambda p: (p / "vite.config.ts").write_text("export default { base: '/' };", "utf-8"), False),
            ("unpinned action in deploy.yml", lambda p: dp(p).write_text(dp(p).read_text("utf-8").replace("@" + "1" * 40, "@v4", 1), "utf-8"), False),
            ("pull_request trigger in deploy.yml", lambda p: dp(p).write_text("on:\n  pull_request:\n" + dp(p).read_text("utf-8"), "utf-8"), False),
            ("unprefixed asset in dist/index.html", lambda p: (p / "dist/index.html").write_text('<script src="/assets/a.js"></script><link rel="stylesheet" href="/ReadEase/assets/a.css">', "utf-8"), True),
            ("leaked GEMINI_API_KEY pattern", lambda p: (p / "dist/assets/x.js").write_text("const k='" + "GEMINI_" + "API_KEY';", "utf-8"), True),
        )
        for i, (lbl, mut, is_d) in enumerate(nc, 1):
            c = tmp / f"c{i}"
            fixture(c)
            mut(c)
            if not (check_dist(c / "dist") if is_d else check_repo(c)):
                raise SystemExit(f"negative control failed: {lbl}")
            print(f"SELFTEST_OK [rejected]: negative control: {lbl}")
    print("SELFTEST_PASS: 1 positive + 5 negative controls verified")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", type=Path, default=Path("."))
    ap.add_argument("--dist", type=Path, default=None)
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return run_selftest()
    errs = check_repo(a.root) + (check_dist(a.dist) if a.dist else [])
    if errs:
        print("\n".join(f"GUARD_FAIL: {e}" for e in errs))
        return 1
    print(f"GUARD_PASS: root={a.root} dist={a.dist or 'skipped'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
