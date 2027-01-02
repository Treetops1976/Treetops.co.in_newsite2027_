#!/usr/bin/env python3
"""Copy site/ to _site/ for GitHub Pages. site/ itself is never changed.

The site expects to sit at the top of its address. On Pages it sits in a folder
(/<repository>/), so links that start with "/" get that folder put in front.
The copy is also marked so search engines leave it out.

    python3 tools/build-pages.py /repository-name
"""
import datetime, os, pathlib, re, shutil, sys

root = pathlib.Path(__file__).resolve().parent.parent
base = (sys.argv[1] if len(sys.argv) > 1 else "").rstrip("/")
src, out = root / "site", root / "_site"
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(src, out, ignore=shutil.ignore_patterns(".htaccess"))

# Version shown after "Higher, together": v1.01 is the second publish run, and each new run adds one.
run = os.environ.get("GITHUB_RUN_NUMBER")
version = os.environ.get("SITE_VERSION") or (f"v1.{int(run) - 1:02d}" if run else "v1.dev")
# Time of this publish, in India time (UTC+5:30, no daylight saving).
ist = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
stamp = os.environ.get("SITE_STAMP") or datetime.datetime.now(ist).strftime("%d %b %Y, %H:%M IST")
place = '<span class="head-place">Higher, together</span>'
# The version number is kept in the page for tracking but not shown (owner, 2 Jan 2027).
badge = place.replace("</span>", f' <small data-version="{version}" style="text-transform:none;opacity:.6;margin-left:.5em;white-space:nowrap">{stamp}</small></span>')

names = "|".join(re.escape(p.name) + ("/" if p.is_dir() else "") for p in src.iterdir() if not p.name.startswith("."))
# "/_astro/..., url(/drawings/..., srcset ", /_astro/...", meta refresh "url=/treks/", and the home link "/"
link = re.compile(r"""(?<=["'`(=\s])/(?=(?:%s)|["'`]|#)""" % names)

for f in out.rglob("*"):
    if not f.is_file() or f.suffix not in {".html", ".css", ".js", ".svg", ".json"} or f.name.startswith("three."):
        continue
    text = f.read_bytes().decode("utf-8")
    if f.suffix == ".js":
        # in scripts a lone "/" is usually not a link, so only rewrite real paths
        new = re.sub(r"""(?<=["'`(=\s])/(?=(?:%s))""" % names, base + "/", text)
        # the 3D loader builds addresses as "/" + "_astro/..."
        new = new.replace("return`/`+", f"return`{base}/`+")
    else:
        new = link.sub(base + "/", text) if base else text
        if f.suffix == ".html":
            new = new.replace(place, badge)
            new = new.replace("<head>", '<head><meta name="robots" content="noindex,nofollow">', 1)
    if new != text:
        f.write_bytes(new.encode("utf-8"))
(out / ".nojekyll").touch()
print(f"Built {out} {version} for base '{base or '/'}'")
