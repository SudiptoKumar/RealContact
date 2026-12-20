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

import { COUNTRY_CODES, resolvePostalCode } from "@/lib/postal";
import { providerJSON, nominatim } from "@/lib/osm-http";
const LABELS: Record<string,string> = {
  "pet-store":"Pet store", dentist:"Dentist", restaurant:"Restaurant", attorney:"Attorney", "beauty-salon":"Beauty salon",
};
const OVERTURE_KEYS: Record<string,string> = {
  dentist:"dentist", restaurant:"restaurant", attorney:"attorney", "beauty-salon":"beauty-salon",
};
const FREE_MAIL = new Set(["gmail.com","googlemail.com","yahoo.com","yahoo.co.uk","hotmail.com","outlook.com","live.com","msn.com","icloud.com","me.com","mac.com","aol.com","proton.me","protonmail.com","gmx.com","mail.com","yandex.com","comcast.net","sbcglobal.net","att.net","verizon.net"]);
const OSM_MAP: Record<string, Array<[string,string]>> = {
  "pet-store":[["shop","pet"]],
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
  "automotive":[["shop","car_repair"],["amenity","fuel"],["shop","car"]],
  "health-medical":[["amenity","clinic"],["amenity","hospital"],["amenity","doctors"],["amenity","dentist"]],
  "food-drink":[["amenity","restaurant"],["amenity","cafe"],["amenity","fast_food"],["shop","bakery"]],
  "beauty-personal-care":[["shop","beauty"],["shop","hairdresser"]],
  "legal-professional-services":[["office","lawyer"],["office","legal"]],
  "education-training":[["amenity","school"],["amenity","university"],["amenity","college"]],
  "travel-hotels-tourism":[["tourism","hotel"],["tourism","guest_house"],["shop","travel_agency"]],
  "retail-shops":[["shop","supermarket"],["shop","convenience"],["shop","clothes"]],
  "sports-fitness-recreation":[["leisure","fitness_centre"],["leisure","sports_centre"]],
  "financial-insurance":[["amenity","bank"],["office","insurance"]],
  "veterinary-pets-animals":[["amenity","veterinary"],["shop","pet"]],
  "real-estate-property":[["office","estate_agent"],["office","property_management"]],
  "home-garden-services":[["shop","garden_centre"],["craft","gardener"]],
  "wholesale-supply":[["shop","wholesale"]],
  "technology-telecom":[["shop","computer"],["shop","mobile_phone"],["office","it"],["office","telecommunication"]],
  "manufacturing-industrial":[["man_made","works"],["industrial","factory"]],
  "agriculture-farming-natural-resources":[["shop","farm"],["landuse","farmyard"]],
  "utilities-energy":[["amenity","charging_station"],["office","energy_supplier"],["power","substation"]],
  "transport-logistics":[["amenity","bus_station"],["amenity","taxi"],["office","logistics"],["amenity","ferry_terminal"]],
  "arts-culture-entertainment":[["amenity","theatre"],["amenity","cinema"],["amenity","arts_centre"],["tourism","museum"]],
  "religious-spiritual":[["amenity","place_of_worship"]],
  "nonprofits-associations-community":[["office","ngo"],["amenity","community_centre"],["office","association"]],
  "government-public-services":[["office","government"],["amenity","townhall"],["amenity","courthouse"],["amenity","police"],["amenity","fire_station"],["amenity","post_office"]],
  "places-landmarks":[["tourism","attraction"],["historic","monument"],["tourism","viewpoint"]],
  "construction-trades":[["office","construction_company"],["craft","carpenter"],["craft","electrician"],["craft","plumber"]],
};
const cache = new Map<string,{expires:number; payload:{records:ContactRow[];liveStatus:string;checkedAt:string;coverageNote:string;emptyReason?:string}}>();
const rate = new Map<string,{ start:number; count:number }>();

const CACHE_TTL_MS = 120_000;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 12;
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
  const exact=OSM_MAP[slug];
  if (exact?.length) return exact;
  // Legacy slug outside the 25-section taxonomy.
  if (sectionSlug==="repair-maintenance") return [["shop","repair"],["craft","electronics_repair"],["craft","shoemaker"],["craft","key_cutter"]];
  const section=SECTION_TAGS[sectionSlug];
  if (section?.length) return section;
  const normalized=slug.toLowerCase();
  const inferred:Array<[string,string]>=[];
  if (/dent|orthodont|dental/.test(normalized)) inferred.push(["amenity","dentist"]);
  if (/restaurant|food|dining/.test(normalized)) inferred.push(["amenity","restaurant"],["amenity","fast_food"]);
  if (/law|attorney|legal/.test(normalized)) inferred.push(["office","lawyer"]);
  if (/salon|beauty|hair|barber/.test(normalized)) inferred.push(["shop","beauty"],["shop","hairdresser"]);
  if (/doctor|medical|clinic/.test(normalized)) inferred.push(["amenity","doctors"],["amenity","clinic"]);
  if (/school|education|college|university/.test(normalized)) inferred.push(["amenity","school"],["amenity","college"]);
  if (/hotel|lodging|travel/.test(normalized)) inferred.push(["tourism","hotel"],["tourism","guest_house"]);
  if (/car|auto|vehicle/.test(normalized)) inferred.push(["shop","car_repair"],["shop","car"]);
  return inferred;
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
  const businessType=tags.shop==="pet"?"Pet store":first(tags,["shop","amenity","office","craft","tourism","leisure","healthcare"]) || label;
  const addr=fullAddress(tags,"");
  return {
    id:`osm-${el.type}-${el.id}`, name, category:label, businessType,
    subtitle:[tags["addr:city"],tags["addr:state"]].filter(Boolean).join(", "),
    phone:phone||"Not provided", email:email||"Not provided", website:website||"Not provided",
    address:addr, source:"Live OSM", lastChecked:checked,
    distanceKm:distanceKm(center,point), lat:point.lat, lon:point.lon, confidence:0.85, sample:false,
  };
}
function overtureRows(zip:string,slug:string,radiusKm:number):ContactRow[] {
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
type Tags=Array<[string,string]>;
async function overpass(tags:Tags,center:Point,radius:number):Promise<OSMElement[]> {
  const clauses=tags.map(([k,v])=>`nwr["${k}"="${v}"]["name"](around:${radius},${center.lat},${center.lon});`).join("");
  const query=`[out:json][timeout:5];(${clauses});out center 1500;`;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const data=await providerJSON<{elements?:OSMElement[];remark?:string}>(
        endpoint+"?"+new URLSearchParams({data:query}),6500);
      if (data.remark || !Array.isArray(data.elements)) throw new Error(data.remark || "Missing elements");
      return data.elements;
    } catch(error) {
      console.warn("Overpass",new URL(endpoint).hostname,error instanceof Error?error.message.slice(0,220):"unavailable");
    }
  }
  throw new Error("Overpass unavailable");
}

type PlaceHit={osm_type:string;osm_id:number;lat:string;lon:string;name?:string;display_name?:string;
  address?:Record<string,string>;extratags?:Record<string,string>;type?:string;category?:string;class?:string};
async function nominatimFallback(tags:Tags,country:string,center:Point,radiusKm:number):Promise<OSMElement[]> {
  const dy=radiusKm/110.5,dx=dy/Math.max(0.01,Math.cos(center.lat*Math.PI/180));
  const viewbox=[Math.max(-180,center.lon-dx),Math.min(90,center.lat+dy),
    Math.min(180,center.lon+dx),Math.max(-90,center.lat-dy)].join(",");
  const rows=await nominatim<PlaceHit>(new URLSearchParams({
    q:`[${tags[0][1]==="pet"?"pet shop":tags[0][1].replaceAll("_"," ")}]`,countrycodes:COUNTRY_CODES[country],
    bounded:"1",viewbox,format:"jsonv2",addressdetails:"1",extratags:"1",namedetails:"1",limit:"40"
  }));
  return rows.filter(row=>row?.osm_id && tags.some(([key,value])=>
    (row.category??row.class)===key && row.type===value || row.extratags?.[key]===value)).map(row=>{
    const tagsOut:Record<string,string>={...(row.extratags??{})};
    const address=row.address??{};
    const addressMap:Record<string,string>={"house_number":"addr:housenumber","road":"addr:street","neighbourhood":"addr:suburb","suburb":"addr:suburb","city":"addr:city","town":"addr:city","village":"addr:city","state":"addr:state","postcode":"addr:postcode","country":"addr:country"};
    for (const [key,value] of Object.entries(address)) if (addressMap[key] && value) tagsOut[addressMap[key]]=value;
    if (row.name) tagsOut.name=row.name;
    if (row.display_name && !tagsOut["addr:street"]) tagsOut["addr:full"]=row.display_name;
    if (row.type) tagsOut[row.category??row.class??"amenity"]=row.type;
    return {type:row.osm_type==="relation"?"relation":row.osm_type==="way"?"way":"node",id:row.osm_id,lat:Number(row.lat),lon:Number(row.lon),tags:tagsOut};
  }).filter(el=>Number.isFinite(el.lat)&&Number.isFinite(el.lon)&&distanceKm(center,el)<=radiusKm);
}

export async function GET(request:NextRequest) {
  const params=request.nextUrl.searchParams,zip=params.get("zip")??"",slug=params.get("category")??"",sectionSlug=params.get("section")??"";
  const country=(params.get("country")??"US").toUpperCase();
  const radiusMiles=Number(params.get("radiusMiles")??"5"),kind=params.get("kind")??"Business";
  if (!zip.trim()||zip.length>16||!Number.isFinite(radiusMiles)||radiusMiles<1||radiusMiles>50||!COUNTRY_CODES[country])
    return NextResponse.json({error:"Provide a valid postal code, supported country and radius."},{status:400});
  let postal;
  try { postal=await resolvePostalCode(zip,country); }
  catch { return NextResponse.json({error:"Postal-code lookup is temporarily unavailable. Please retry."},{status:503}); }
  if (!postal) return NextResponse.json({records:[],liveStatus:"Postal code not found",emptyReason:`${zip} could not be resolved in ${country}. Check the postal code and country.`,checkedAt:new Date().toISOString()},{status:200});
  if (kind==="Person") return NextResponse.json({records:[],liveStatus:"No professional person-data source configured",emptyReason:"No professionally published person records are available for this search. No sample or private-person records are used.",checkedAt:new Date().toISOString()});
  const refresh=params.get("refresh")==="1";
  const center={lat:postal.lat,lon:postal.lon};
  if (databaseConfigured() && !refresh) {
    const rows=await readContacts({country,zip,category:slug,section:sectionSlug});
    const records=rows.map((row) => {
      const lat=row.lat===null?null:Number(row.lat), lon=row.lon===null?null:Number(row.lon);
      const dist=lat!==null&&lon!==null?distanceKm(center,{lat,lon}):Number(row.distance_km??0);
      return {
        id:String(row.id),name:String(row.name),category:String(row.category),businessType:String(row.category),
        subtitle:String(row.city??""),phone:String(row.phone||"Not provided"),email:String(row.email||"Not provided"),
        website:String(row.website||"Not provided"),address:String(row.address||"Not provided"),
        source:String(row.source),lastChecked:new Date(String(row.last_checked)).toISOString(),
        distanceKm:dist,lat,lon,confidence:Number(row.confidence),sample:false as const,
      };
    }).filter((row)=>row.distanceKm<=Math.min(radiusMiles*1.609344,50));
    if (records.length) return NextResponse.json({
      records,liveStatus:"Neon Postgres · database read",checkedAt:new Date().toISOString(),
      coverageNote:"Results read from Neon Postgres. Collector updates are visible without redeploying the website.",
    },{headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
  }
  const label=LABELS[slug]??(slug||"Business");
  const tags=categoryTags(slug,sectionSlug);
  const maxRadiusMeters=25_000;
  const checked=new Date().toISOString(),clientIp=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()??"unknown";
  const now=Date.now(),state=rate.get(clientIp)??{start:now,count:0};
  if(now-state.start>RATE_WINDOW_MS){state.start=now;state.count=0;}
  state.count++;rate.set(clientIp,state);
  if(state.count>RATE_LIMIT)return NextResponse.json({error:"Search rate limit reached. Try again in one minute."},{status:429,headers:{"Retry-After":"60"}});
  const cacheKey=`${country}:${zip}:${slug}:${sectionSlug}:${maxRadiusMeters}:${kind}`;
  const hit=cache.get(cacheKey);
  if(!refresh&&hit&&hit.expires>now)return NextResponse.json({...hit.payload,cached:true});
  const base=(country==="US"?overtureRows(zip,slug,8):[]).map((row)=>({...row,source:"Overture seed fallback",lastChecked:"2026-12-16 · static seed snapshot"}));
  let live:ContactRow[]=[], searchedRadiusKm=0, fallback=false, unavailable=false;
  if (tags.length) {
    for (const radiusKm of [5,10,25]) {
      searchedRadiusKm=radiusKm;
      let elements:OSMElement[]=[];
      if (!fallback) {
        try { elements=await overpass(tags,center,radiusKm*1000); }
        catch { fallback=true; }
      }
      if (fallback) {
        try { elements=await nominatimFallback(tags,country,center,radiusKm); }
        catch { unavailable=true; break; }
      }
      live=elements.flatMap(el=>{
        const point=elementPoint(el);
        if (!point || !Number.isFinite(point.lat) || !Number.isFinite(point.lon)) return [];
        const row=fromOSM(el,point,center,label,checked);
        return row && row.distanceKm<=radiusKm ? [row] : [];
      });
      if (live.length) break;
    }
  }
  const provider=fallback?"Nominatim fallback":"Overpass";
  if (!Object.hasOwn(OSM_MAP,slug) && SECTION_TAGS[sectionSlug]) {
    live=live.map(row=>({...row,source:"Live OSM · Broader results",category:row.businessType}));
  }
  const records=live.length?merge(live,base):base;
  const liveStatus=unavailable?"Live sources unavailable":!tags.length?"No OSM mapping":
    `${provider} · ${live.length} mapped records · ${searchedRadiusKm} km`;
  const incomplete=unavailable || (fallback && !live.length);
  const emptyReason=records.length?undefined:incomplete?
    "Live search incomplete. Please retry shortly.":!tags.length?
    "No contacts available for this category.":
    `No matching OSM or Overture records within 25 km of ${zip}, ${country}.`;
  const coverageNote=[liveStatus,base.length?
    `${base.length} Overture seed rows${databaseConfigured()?"":" · DATABASE_URL missing"}`:""].filter(Boolean).join(" · ");
  const payload={records,liveStatus,checkedAt:checked,coverageNote,emptyReason};
  if (records.length && !incomplete) {
    if (cache.size>=200) cache.delete(cache.keys().next().value??"");
    cache.set(cacheKey,{expires:Date.now()+CACHE_TTL_MS,payload});
  }
  return NextResponse.json(payload,{status:incomplete&&!records.length?503:200,
    headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
