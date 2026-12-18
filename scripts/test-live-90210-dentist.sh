#!/usr/bin/env bash
set -euo pipefail
BASE_URL="${BASE_URL:-http://127.0.0.1:3000}"
OUT="$(mktemp)"
STATUS="$(curl -sS --max-time 45 -o "$OUT" -w '%{http_code}' \
  "$BASE_URL/api/contacts?zip=90210&category=dentist&radiusMiles=5&kind=Business&section=health-medical")"
echo "HTTP_STATUS=$STATUS"
if [[ "$STATUS" != "200" ]]; then cat "$OUT"; exit 1; fi
node - "$OUT" <<'NODE'
const fs=require("fs");
const data=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
const records=data.records||[];
const counts=records.reduce((a,r)=>(a[r.source]=(a[r.source]||0)+1,a),{});
console.log("ZIP=90210 CATEGORY=Dentist");
console.log("TOTAL_RECORDS="+records.length);
console.log("SOURCE_COUNTS="+JSON.stringify(counts));
console.log("LIVE_STATUS="+(data.liveStatus||"not reported"));
console.log("CHECKED_AT="+(data.checkedAt||"not reported"));
console.log("CACHE_HIT="+Boolean(data.cached));
if (records.some(r=>!r.name||!r.source||!r.lastChecked)) process.exit(2);
if (records.some(r=>!Number.isFinite(r.distanceKm))) process.exit(3);
NODE
rm -f "$OUT"
