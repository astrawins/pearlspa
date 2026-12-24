#!/usr/bin/env python3
"""Ετοιμάζει το site για GitHub Pages. Τρέχει ΜΕΤΑ το build.py:

    python3 _build/build.py && python3 _build/pages.py

Το GitHub Pages δεν διαβάζει vercel.json, οπότε:
  * κάθε παλιό URL του REDIRECTS γίνεται μικρή σελίδα ανακατεύθυνσης
    (meta refresh + canonical προς τη νέα διεύθυνση),
  * γράφεται το CNAME με το domain του site,
  * γράφεται το .nojekyll (σερβίρεται ό,τι υπάρχει, χωρίς επεξεργασία Jekyll).
"""
import html, os, sys, unicodedata
from urllib.parse import unquote, quote, urlsplit

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import content as C  # noqa: E402

MARK = "<!-- redirect-stub: φτιάχνεται από _build/pages.py -->"
HOST = urlsplit(C.SITE_URL).netloc


def stub(target):
    t = html.escape(target, quote=True)
    return (
        '<!doctype html>\n<html lang="el">\n<head>\n<meta charset="utf-8">\n'
        f"{MARK}\n"
        "<title>Η σελίδα μεταφέρθηκε</title>\n"
        f'<link rel="canonical" href="{t}">\n'
        '<meta name="robots" content="noindex, follow">\n'
        f'<meta http-equiv="refresh" content="0; url={t}">\n'
        "</head>\n<body>\n"
        f'<p>Η σελίδα μεταφέρθηκε: <a href="{t}">{t}</a></p>\n'
        "</body>\n</html>\n"
    )


def main():
    made, skipped = [], []
    seen = set()
    for src, dst in C.REDIRECTS:
        path = unicodedata.normalize("NFC", unquote(src))
        if any(ch in path for ch in "*:()[]?"):
            skipped.append((src, "μοτίβο, όχι σταθερή διεύθυνση"))
            continue
        rel = path.strip("/")
        if not rel or rel in seen:
            continue
        seen.add(rel)
        if os.path.splitext(rel)[1] and not path.endswith("/"):
            out = os.path.join(ROOT, rel)            # π.χ. /feed.xml
        else:
            out = os.path.join(ROOT, rel, "index.html")
        if os.path.exists(out):
            with open(out, encoding="utf-8", errors="replace") as f:
                if MARK not in f.read():
                    skipped.append((src, "υπάρχει κανονική σελίδα εκεί"))
                    continue
        if dst.startswith("http"):
            target = dst
        else:
            target = C.SITE_URL.rstrip("/") + quote(unquote(dst), safe="/#?=&")
        os.makedirs(os.path.dirname(out), exist_ok=True)
        with open(out, "w", encoding="utf-8") as f:
            f.write(stub(target))
        made.append(rel)

    with open(os.path.join(ROOT, "CNAME"), "w") as f:
        f.write(HOST + "\n")
    open(os.path.join(ROOT, ".nojekyll"), "w").close()

    print(f"  {len(made)} σελίδες ανακατεύθυνσης, CNAME = {HOST}")
    for src, why in skipped:
        print(f"  παραλείφθηκε {src}: {why}")


if __name__ == "__main__":
    main()
