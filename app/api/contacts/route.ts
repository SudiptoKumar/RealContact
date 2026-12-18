import { NextRequest, NextResponse } from "next/server";
import places from "@/data/overture-places-2026-12-16.json";
import { databaseConfigured, readContacts } from "@/lib/contact-database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PlaceRow = {
  id: string; name: string; category: string; zip: string; distanceKm: number;
  phone: string | null; email: string | null; website: string | null; address: string | null;
  city: string; region: string; source: string;
};
type Point = { lat: number; lon: number };
type OSMElement = { type: string; id: number; lat?: number; lon?: number; center?: Point; tags?: Record<string,string> };
type ContactRow = {
  id: string; name: string; category: string; businessType: string; subtitle: string;
  phone: string; email: string; website: string; address: string; source: string;
  lastChecked: string; distanceKm: number; lat?: number | null; lon?: number | null;
  confidence?: number; sample: false;
};

const ZIP_CENTERS: Record<string, { city: string; state: string; lat: number; lon: number }> = {
  "90210": { city: "Beverly Hills", state: "CA", lat: 34.0901, lon: -118.4065 },
  "10001": { city: "New York", state: "NY", lat: 40.7506, lon: -73.9972 },
  "60601": { city: "Chicago", state: "IL", lat: 41.8864, lon: -87.6231 },
};
const LABELS: Record<string,string> = {
  dentist:"Dentist", restaurant:"Restaurant", attorney:"Attorney", "beauty-salon":"Beauty salon",
};
const OVERTURE_KEYS: Record<string,string> = {
  dentist:"dentist", restaurant:"restaurant", attorney:"attorney", "beauty-salon":"beauty-salon",
};
const FREE_MAIL = new Set(["gmail.com","googlemail.com","yahoo.com","yahoo.co.uk","hotmail.com","outlook.com","live.com","msn.com","icloud.com","me.com","mac.com","aol.com","proton.me","protonmail.com","gmx.com","mail.com","yandex.com","comcast.net","sbcglobal.net","att.net","verizon.net"]);
const OSM_MAP: Record<string, Array<[string,string]>> = {
  dentist:[["amenity","dentist"]],
  restaurant:[["amenity","restaurant"],["amenity","fast_food"],["amenity","food_court"]],
  attorney:[["office","lawyer"],["office","legal"]],
  "beauty-salon":[["shop","beauty"],["shop","hairdresser"],["craft","beautician"]],
  cafe:[["amenity","cafe"]], pharmacy:[["amenity","pharmacy"]], hospital:[["amenity","hospital"]],
  clinic:[["amenity","clinic"]], school:[["amenity","school"]], university:[["amenity","university"]],
  bank:[["amenity","bank"]], supermarket:[["shop","supermarket"]], hotel:[["tourism","hotel"]],
  "gas-station":[["amenity","fuel"]], "car-repair":[["shop","car_repair"]], "veterinary":[["amenity","veterinary"]],
  "real-estate-agency":[["office","estate_agent"]], "travel-agency":[["shop","travel_agency"]],
  "fitness-center":[["leisure","fitness_centre"]], "hair-salon":[["shop","hairdresser"]],
  "barber-shop":[["shop","hairdresser"]], bakery:[["shop","bakery"]], "clothing-store":[["shop","clothes"]],
  dentist_surgery:[["amenity","dentist"]],
};
const SECTION_TAGS: Record<string, Array<[string,string]>> = {
  "health-medical":[["amenity","clinic"],["amenity","hospital"],["amenity","doctors"],["amenity","dentist"]],
  "food-drink":[["amenity","restaurant"],["amenity","cafe"],["amenity","fast_food"],["shop","bakery"]],
  "beauty-personal-care":[["shop","beauty"],["shop","hairdresser"]],
  "legal-professional-services":[["office","lawyer"],["office","legal"]],
  "education-training":[["amenity","school"],["amenity","university"],["amenity","college"]],
  automotive:[["shop","car_repair"],["amenity","fuel"],["shop","car"]],
  "travel-hotels-tourism":[["tourism","hotel"],["tourism","guest_house"],["shop","travel_agency"]],
  "retail-shops":[["shop","supermarket"],["shop","convenience"],["shop","clothes"]],
  "sports-fitness-recreation":[["leisure","fitness_centre"],["leisure","sports_centre"]],
  "financial-insurance":[["amenity","bank"],["office","insurance"]],
  "veterinary-pets-animals":[["amenity","veterinary"],["shop","pet"]],
  "government-public-services":[["office","government"],["amenity","townhall"],["amenity","courthouse"],["amenity","police"],["amenity","fire_station"],["amenity","post_office"]],
  "nonprofits-associations-community":[["office","ngo"],["amenity","community_centre"],["office","association"]],
  "places-landmarks":[["tourism","attraction"],["historic","monument"],["tourism","viewpoint"]],
  "religious-spiritual":[["amenity","place_of_worship"]],
  "construction-trades":[["office","construction_company"],["craft","carpenter"],["craft","electrician"],["craft","plumber"]],
  "manufacturing-industrial":[["man_made","works"],["industrial","factory"]],
  "transport-logistics":[["amenity","bus_station"],["amenity","taxi"],["office","logistics"],["amenity","ferry_terminal"]],
  "utilities-energy":[["amenity","charging_station"],["office","energy_supplier"],["power","substation"]],
  "agriculture-farming-natural-resources":[["shop","farm"],["landuse","farmyard"]],
  "arts-culture-entertainment":[["amenity","theatre"],["amenity","cinema"],["amenity","arts_centre"],["tourism","museum"]],
  "wholesale-supply":[["shop","wholesale"]],
  "home-garden-services":[["shop","garden_centre"],["craft","gardener"]],
};
const cache = new Map<string,{ expires:number; records:ContactRow[]; source:"Live OSM"|"Overture snapshot"; checked:string; liveStatus:string }>();
const rate = new Map<string,{ start:number; count:number }>();
let lastNominatimRequest = 0;
const CACHE_TTL_MS = 120_000;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 12;
const MAX_RADIUS_METERS = 50_000;
const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

function distanceKm(a:Point,b:Point) {
  const rad=(v:number)=>v*Math.PI/180, dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon);
  const v=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;
  return 6371*2*Math.atan2(Math.sqrt(v),Math.sqrt(1-v));
}
function categoryTags(slug:string,sectionSlug:string):Array<[string,string]> {
  return OSM_MAP[slug] ?? SECTION_TAGS[sectionSlug] ?? [];
}
function elementPoint(el:OSMElement):Point|undefined {
  if (el.lat!==undefined && el.lon!==undefined) return {lat:el.lat,lon:el.lon};
  return el.center;
}
function first(tags:Record<string,string>, keys:string[]) {
  for (const key of keys) if (tags[key]?.trim()) return tags[key].trim();
  return "";
}
function isConsumerMailbox(value:string) {
  const domain=value.trim().toLowerCase().split("@").pop() ?? "";
  return FREE_MAIL.has(domain);
}
function fullAddress(tags:Record<string,string>, fallback:string) {
  const street=[tags["addr:housenumber"],tags["addr:street"]].filter(Boolean).join(" ");
  return [street,tags["addr:unit"],tags["addr:city"],tags["addr:state"],tags["addr:postcode"],tags["addr:country"]]
    .filter(Boolean).join(", ") || tags["addr:full"] || fallback || "Not provided";
}
function fromOSM(el:OSMElement, point:Point, center:Point, label:string, checked:string):ContactRow|undefined {
  const tags=el.tags ?? {}, name=first(tags,["name","official_name","short_name"]);
  if (!name) return undefined;
  const rawEmail=first(tags,["contact:email","email"]);
  const email=rawEmail && !isConsumerMailbox(rawEmail) ? rawEmail : "";
  const phone=first(tags,["contact:phone","phone","contact:mobile","mobile"]);
  const website=first(tags,["contact:website","website","url"]);
  const businessType=first(tags,["shop","amenity","office","craft","tourism","leisure","healthcare"]) || label;
  const addr=fullAddress(tags,"");
  return {
    id:`osm-${el.type}-${el.id}`, name, category:label, businessType,
    subtitle:[tags["addr:city"],tags["addr:state"]].filter(Boolean).join(", "),
    phone:phone||"Not provided", email:email||"Not provided", website:website||"Not provided",
    address:addr, source:"Live OSM", lastChecked:checked,
    distanceKm:distanceKm(center,point), lat:point.lat, lon:point.lon, confidence:0.85, sample:false,
  };
}
function overtureRows(zip:string,slug:string,center:Point,radiusKm:number,checked:string):ContactRow[] {
  const key=OVERTURE_KEYS[slug];
  if (!key) return [];
  return (places as PlaceRow[]).filter(r=>r.zip===zip&&r.category===key&&r.distanceKm<=radiusKm)
    .map((r): ContactRow => ({
      id:`overture-${r.id}`, name:r.name, category:LABELS[slug]??slug, businessType:LABELS[slug]??slug,
      subtitle:`${r.city}, ${r.region.replace(/^US-/,"")}`, phone:r.phone??"Not provided",
      email:r.email??"Not provided", website:r.website??"Not provided", address:r.address??"Not provided",
      source:"Overture snapshot", lastChecked:`${r.source} · dataset snapshot`,
      distanceKm:r.distanceKm, lat:null, lon:null, confidence:Number((r as PlaceRow & {confidence?:number}).confidence ?? 0.6), sample:false,
    })).sort((a,b)=>a.distanceKm-b.distanceKm);
}
function merge(live:ContactRow[],base:ContactRow[]) {
  const all=[...live,...base], kept:ContactRow[]=[];
  for (const row of all.sort((a,b)=>a.distanceKm-b.distanceKm)) {
    const keyName=row.name.toLowerCase().replace(/[^a-z0-9]/g,"");
    const duplicate=kept.some(old=>{
      const oldName=old.name.toLowerCase().replace(/[^a-z0-9]/g,"");
      const sameName=keyName===oldName || (keyName.length>5&&oldName.length>5&&(keyName.includes(oldName)||oldName.includes(keyName)));
      const p1=row.phone.replace(/\D/g,""),p2=old.phone.replace(/\D/g,"");
      const samePhone=p1.length>=7&&p2.length>=7&&p1===p2;
      const nearbyNoPhone = sameName && (!p1 || !p2) && Math.abs(row.distanceKm-old.distanceKm) < 0.15;
      return (sameName && samePhone) || nearbyNoPhone || samePhone;
    });
    if (!duplicate) kept.push(row);
  }
  return kept.sort((a,b)=>a.distanceKm-b.distanceKm);
}
async function fetchTimed(url:string,init:RequestInit,ms:number) {
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),ms);
  try { return await fetch(url,{...init,signal:controller.signal,cache:"no-store"}); }
  finally { clearTimeout(timer); }
}
async function overpass(tags:Array<[string,string]>,center:Point,radius:number):Promise<OSMElement[]> {
  const clauses=tags.map(([k,v])=>`nwr["${k}"="${v}"](around:${radius},${center.lat},${center.lon});`).join("");
  const body=`[out:json][timeout:12];(${clauses});out center tags;`;
  let lastError:unknown;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res=await fetchTimed(endpoint,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded","User-Agent":"RealContact/0.4 (public contact directory)"},body:`data=${encodeURIComponent(body)}`},14_000);
      if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);
      const data=await res.json() as {elements?:OSMElement[]};
      return data.elements ?? [];
    } catch(e) { lastError=e; }
  }
  throw lastError instanceof Error?lastError:new Error("Overpass unavailable");
}
async function nominatimFallback(tags:Array<[string,string]>,zip:string):Promise<OSMElement[]> {
  const tag=tags[0];
  const wait = 1000 - (Date.now() - lastNominatimRequest);
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  lastNominatimRequest = Date.now();
  if (!tag) return [];
  const center=ZIP_CENTERS[zip];
  const query=`${tag[1].replaceAll("_"," ")} near ${zip}, United States`;
  const url=`https://nominatim.openstreetmap.org/search?${new URLSearchParams({q:query,countrycodes:"us",format:"jsonv2",addressdetails:"1",extratags:"1",namedetails:"1",limit:"50"})}`;
  const res=await fetchTimed(url,{headers:{"Accept":"application/json","User-Agent":"RealContact/0.4 (public contact directory)"}},10_000);
  if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);
  const rows=await res.json() as Array<{osm_type:string;osm_id:number;lat:string;lon:string;name?:string;display_name?:string;address?:Record<string,string>;extratags?:Record<string,string>;type?:string;class?:string}>;
  return rows.map(row=>{
    const tagsOut:Record<string,string>={...(row.extratags??{})};
    const address=row.address??{};
    const addressMap:Record<string,string>={"house_number":"addr:housenumber","road":"addr:street","neighbourhood":"addr:suburb","suburb":"addr:suburb","city":"addr:city","town":"addr:city","village":"addr:city","state":"addr:state","postcode":"addr:postcode","country":"addr:country"};
    for (const [key,value] of Object.entries(address)) if (addressMap[key] && value) tagsOut[addressMap[key]]=value;
    if (row.name) tagsOut.name=row.name;
    if (row.display_name && !tagsOut["addr:street"]) tagsOut["addr:full"]=row.display_name;
    if (row.type) tagsOut[row.class??"amenity"]=row.type;
    return {type:row.osm_type==="relation"?"relation":row.osm_type==="way"?"way":"node",id:row.osm_id,lat:Number(row.lat),lon:Number(row.lon),tags:tagsOut};
  }).filter(el=>!!elementPoint(el)&&distanceKm(center,elementPoint(el)!)<=25);
}

export async function GET(request:NextRequest) {
  const params=request.nextUrl.searchParams,zip=params.get("zip")??"",slug=params.get("category")??"",sectionSlug=params.get("section")??"";
  const radiusMiles=Number(params.get("radiusMiles")??"5"),kind=params.get("kind")??"Business";
  if (!/^\d{5}$/.test(zip)||!ZIP_CENTERS[zip]||!Number.isFinite(radiusMiles)||radiusMiles<1||radiusMiles>50)
    return NextResponse.json({error:"Unsupported ZIP or radius."},{status:400});
  if (kind==="Person") return NextResponse.json({records:[],liveStatus:"No professional person-data source configured",emptyReason:"No professionally published person records are available for this search. No sample or private-person records are used.",checkedAt:new Date().toISOString()});
  const refresh=params.get("refresh")==="1";
  if (databaseConfigured() && !refresh) {
    const rows=await readContacts({country:"US",zip,category:slug,section:sectionSlug});
    const records=rows.map((row) => {
      const lat=row.lat===null?null:Number(row.lat), lon=row.lon===null?null:Number(row.lon);
      const dist=lat!==null&&lon!==null?distanceKm({lat:ZIP_CENTERS[zip].lat,lon:ZIP_CENTERS[zip].lon},{lat,lon}):Number(row.distance_km??0);
      return {
        id:String(row.id),name:String(row.name),category:String(row.category),businessType:String(row.category),
        subtitle:String(row.city??""),phone:String(row.phone||"Not provided"),email:String(row.email||"Not provided"),
        website:String(row.website||"Not provided"),address:String(row.address||"Not provided"),
        source:String(row.source),lastChecked:new Date(String(row.last_checked)).toISOString(),
        distanceKm:dist,lat,lon,confidence:Number(row.confidence),sample:false as const,
      };
    }).filter((row)=>row.distanceKm<=Math.min(radiusMiles*1.609344,50));
    return NextResponse.json({
      records,liveStatus:"Neon Postgres · database read",checkedAt:new Date().toISOString(),
      coverageNote:"Results read from Neon Postgres. Collector updates are visible without redeploying the website.",
      emptyReason:records.length?undefined:"No matching contacts are stored in the database yet. Run the collector or wait for its next refresh.",
    },{headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
  }
  if (!databaseConfigured() && !refresh) {
    const center={lat:ZIP_CENTERS[zip].lat,lon:ZIP_CENTERS[zip].lon};
    const radiusKm=Math.min(radiusMiles*1.609344,8);
    const rows=overtureRows(zip,slug,center,radiusKm,new Date().toISOString()).map((row)=>({...row,source:"Overture seed fallback",lastChecked:"2026-12-16 · static seed snapshot"}));
    return NextResponse.json({records:rows,liveStatus:"DATABASE_URL missing · static seed fallback",checkedAt:new Date().toISOString(),
      coverageNote:"DATABASE_URL is not configured. These records come from the bundled Overture seed snapshot, not a live database.",
      emptyReason:rows.length?undefined:"No seed records exist for this ZIP/category/radius."},
      {headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
  }
  const center={lat:ZIP_CENTERS[zip].lat,lon:ZIP_CENTERS[zip].lon},label=LABELS[slug]??(slug||"Business");
  const tags=categoryTags(slug,sectionSlug),radiusMeters=Math.min(radiusMiles*1609.344,MAX_RADIUS_METERS),radiusKm=radiusMeters/1000;
  const checked=new Date().toISOString(),clientIp=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()??"unknown";
  const now=Date.now(),state=rate.get(clientIp)??{start:now,count:0};
  if(now-state.start>RATE_WINDOW_MS){state.start=now;state.count=0;}
  state.count++;rate.set(clientIp,state);
  if(state.count>RATE_LIMIT)return NextResponse.json({error:"Search rate limit reached. Try again in one minute."},{status:429,headers:{"Retry-After":"60"}});
  const cacheKey=`${zip}:${slug}:${sectionSlug}:${radiusMeters}:${kind}`;
  const hit=cache.get(cacheKey);
  if(hit&&hit.expires>now)return NextResponse.json({records:hit.records,liveStatus:hit.liveStatus,checkedAt:hit.checked,cached:true});
  const base=overtureRows(zip,slug,center,Math.min(radiusKm,8),checked);
  let live:ContactRow[]=[],liveStatus="Live OSM unavailable";
  if(tags.length){
    try{
      const elements=await overpass(tags,center,radiusMeters);
      live=elements.flatMap(el=>{const point=elementPoint(el);if(!point)return[];const row=fromOSM(el,point,center,label,checked);return row?[row]:[];});
      liveStatus=`Live OSM · ${live.length} mapped records`;
    }catch{
      try{
        const elements=await nominatimFallback(tags,zip);
        live=elements.flatMap(el=>{const point=elementPoint(el);if(!point)return[];const row=fromOSM(el,point,center,label,checked);return row?[row]:[];});
        liveStatus=`Nominatim fallback · ${live.length} mapped records`;
      }catch{liveStatus="Live sources unavailable · Overture fallback";}
    }
  }else liveStatus="No OSM category mapping · Overture fallback";
  const sourceRows=live.length?merge(live,base):base;
  const records=sourceRows.map(r=>({...r,source:r.source,lastChecked:r.source==="Live OSM"?checked:r.lastChecked}));
  const source=live.length?"Live OSM":"Overture snapshot";
  cache.set(cacheKey,{expires:now+CACHE_TTL_MS,records,source,checked,liveStatus});
  return NextResponse.json({
    records,liveStatus,checkedAt:checked,cached:false,
    coverageNote:live.length?`${live.length} live OSM records retrieved; merged with available Overture snapshot rows.`:`Live lookup did not return records. ${base.length} Overture snapshot records are shown where available.`,
    emptyReason:records.length?undefined:"No live OSM or Overture records are available for this ZIP/category/radius.",
  },{headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
