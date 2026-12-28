"""Build rubix/data/assessment-us-pay.js from the BLS OEWS national file.

Download "National" from https://www.bls.gov/oes/tables.htm (e.g. oesm24nat.zip), unzip it, then run:
    python3 rubix/scripts/build_us_pay.py path/to/national_M2024_dl.xlsx "May 2024"
Uses detailed occupations, plus broad groups for codes BLS combines. A_MEDIAN '#' (top-coded) becomes BLS's published cap; '*' falls back to A_MEAN.
"""
import json, re, sys
from openpyxl import load_workbook

src, release = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ""
ws = load_workbook(src, read_only=True).worksheets[0]
rows = ws.iter_rows(values_only=True)
head = [str(h).strip().upper() if h else "" for h in next(rows)]
ix = {k: head.index(k) for k in ("OCC_CODE", "O_GROUP", "A_MEDIAN", "A_MEAN")}
cap = 239200  # BLS top-code for annual wages in recent releases; checked against the file's notes
pay = {}
for r in rows:
    grp = str(r[ix["O_GROUP"]]).strip().lower()
    if grp not in ("detailed", "broad"):   # broad groups (codes ending in 0) back up older O*NET codes
        continue
    code = str(r[ix["OCC_CODE"]]).strip()
    if not re.fullmatch(r"\d\d-\d{4}", code):
        continue
    med, mean = r[ix["A_MEDIAN"]], r[ix["A_MEAN"]]
    v = cap if str(med).strip() == "#" else med
    if not isinstance(v, (int, float)):
        v = mean if isinstance(mean, (int, float)) else None
    if v and (grp == "detailed" or code not in pay):
        pay[code] = int(round(v))
out = "rubix/data/assessment-us-pay.js"
with open(out, "w") as f:
    f.write("/* US median annual pay by detailed SOC 2018 occupation: BLS OEWS national estimates, "
            + release + ". Public domain. Built by rubix/scripts/build_us_pay.py. */\n")
    f.write("window.RUBIX_US_PAY = " + json.dumps({"release": release, "pay": pay}, separators=(",", ":")) + ";\n")
print(len(pay), "occupations written to", out)
