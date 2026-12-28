#!/usr/bin/env python3
# Strict numeric-string diff: ignore numbers inside className="", style={}, and
# pure-color/rgba contexts (CSS tokens). Diff only numbers that would render.
import subprocess, re, sys

FILES = [
    "components/PilotLadder.tsx",
    "app/page.tsx",
    "components/EducationContent.tsx",
    "app/funding/page.tsx",
]

def scrub(t):
    # Drop JSX comments {/* ... */} - never rendered.
    t = re.sub(r'\{/\*.*?\*/\}', ' ', t, flags=re.S)
    # Drop className="..." (double-quoted attribute values) - Tailwind tokens.
    t = re.sub(r'className="[^"]*"', ' ', t)
    # Drop style={{...}} blocks - hex/rgba colors.
    t = re.sub(r'style=\{\{[^}]*\}\}', ' ', t)
    # Drop TH/px/etc tailwind-ish tokens and rgba() blocks
    t = re.sub(r'rgba\([^)]*\)', ' ', t)
    return t

# Data numbers: digit groups possibly with separators + decimals, also % and unit
# suffixes only if directly attached (e.g. "10%"), but not class fragments.
pat = re.compile(r'(?<![\w.])-?\d[\d,]{0,12}(?:\.\d+)?(?:%|\s*(?:×|gwp|BTC|kg|MW|kW|TH|sats|EH|/day|GWP))?')

def numbers(t):
    return set(m.group(0).strip() for m in pat.finditer(t))

bad = []
for f in FILES:
    head = subprocess.run(["git","show",f"HEAD:{f}"], capture_output=True, text=True,
                          cwd="/root/projects/stranded").stdout
    with open(f"/root/projects/stranded/{f}") as fh:
        work = fh.read()
    hnum, wnum = numbers(scrub(head)), numbers(scrub(work))
    added = sorted(wnum - hnum)
    removed = sorted(hnum - wnum)
    if added or removed:
        bad.append(f)
        print(f"CHANGED  {f}")
        if added:   print(f"   + {added}")
        if removed: print(f"   - {removed}")
    else:
        print(f"CLEAN    {f}")

if not bad:
    print("\nPASS - no displayed numeric string changed across edited files")
    sys.exit(0)
print("\nFAIL - numeric strings changed")
sys.exit(2)
