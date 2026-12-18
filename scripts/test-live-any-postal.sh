#!/usr/bin/env bash
set -euo pipefail
BASE_URL="${BASE_URL:-http://127.0.0.1:3000}"
for spec in "90210 dentist health-medical" "90211 dentist health-medical" "10002 restaurant food-drink"; do
  read -r ZIP CATEGORY SECTION <<< "$spec"
  TMP="$(mktemp)"
  STATUS="$(curl -sS --max-time 55 -o "$TMP" -w '%{http_code}' \
    "$BASE_URL/api/contacts?$(printf 'zip=%s&country=US&category=%s&section=%s&radiusMiles=5&kind=Business' "$ZIP" "$CATEGORY" "$SECTION")")"
  echo "ZIP=$ZIP CATEGORY=$CATEGORY HTTP_STATUS=$STATUS"
  if [[ "$STATUS" != "200" ]]; then cat "$TMP"; rm -f "$TMP"; exit 1; fi
  node - "$TMP" <<'NODE'
const fs=require("fs"),data=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
const rows=data.records||[],counts=rows.reduce((a,r)=>(a[r.source]=(a[r.source]||0)+1,a),{});
console.log("TOTAL_RECORDS="+rows.length);
console.log("SOURCE_COUNTS="+JSON.stringify(counts));
console.log("LIVE_STATUS="+(data.liveStatus||""));
console.log("CHECKED_AT="+(data.checkedAt||""));
console.log("COVERAGE="+(data.coverageNote||""));
console.log("EMPTY_REASON="+(data.emptyReason||""));
if(rows.some(r=>!r.name||!r.source||!r.lastChecked||!Number.isFinite(r.distanceKm)))process.exit(2);
NODE
  rm -f "$TMP"
done
