import { nominatim, providerJSON } from "./osm-http";
type ZipCenter = { city: string; state: string; country: string; lat: number; lon: number };
const shared=globalThis as typeof globalThis & { realContactPostal?: Map<string,{expires:number; value:ZipCenter}> };
const ZIP_CACHE = shared.realContactPostal ??= new Map<string,{expires:number; value:ZipCenter}>();
const ZIP_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
export const COUNTRY_CODES: Record<string,string> = {
  US:"us", CA:"ca", GB:"gb", UK:"gb", AU:"au", IN:"in", BD:"bd", ID:"id",
  DE:"de", FR:"fr", SG:"sg", MY:"my", PH:"ph", PK:"pk", NL:"nl", NZ:"nz",
  IE:"ie", IT:"it", ES:"es", BR:"br", MX:"mx", ZA:"za", JP:"jp", KR:"kr",
};
export async function resolvePostalCode(zip:string,country:string):Promise<ZipCenter|null> {
  const code=COUNTRY_CODES[country.toUpperCase()];
  if (!code || !zip.trim()) return null;
  const key=`${country.toUpperCase()}:${zip.trim().toLowerCase()}`, now=Date.now(), cached=ZIP_CACHE.get(key);
  if (cached && cached.expires>now) return cached.value;
  let rows:{lat:string;lon:string;address?:Record<string,string>}[]=[];
  try {
    rows=await nominatim(new URLSearchParams({
      postalcode:zip.trim(),countrycodes:code,format:"jsonv2",addressdetails:"1",limit:"1"
    }));
  } catch { rows=[]; }
  const firstRow=rows[0];
  if (!firstRow) return postcodeDogFallback(zip.trim(),country.toUpperCase(),key,now);
  const a=firstRow.address??{};
  const value:ZipCenter={lat:Number(firstRow.lat),lon:Number(firstRow.lon),country:country.toUpperCase(),
    city:a.city??a.town??a.village??a.municipality??a.county??"",state:a.state??a.state_district??"",
  };
  if (!Number.isFinite(value.lat)||!Number.isFinite(value.lon)) return null;
  if (ZIP_CACHE.size>=2000) ZIP_CACHE.delete(ZIP_CACHE.keys().next().value ?? "");
  ZIP_CACHE.set(key,{expires:now+ZIP_CACHE_TTL_MS,value});
  return value;
}

// PostcodeDog (postcode.dog, GeoNames CC BY 4.0) — fallback only, when Nominatim
// finds nothing or fails. Cached like Nominatim results; attribution in README.
type DogHit = { country?:string; country_code?:string; place?:string; city?:string; name?:string;
  state?:string; region?:string; lat?:number|string; lng?:number|string; lon?:number|string; latitude?:number|string; longitude?:number|string };
async function postcodeDogFallback(zip:string,country:string,key:string,now:number):Promise<ZipCenter|null> {
  try {
    const data=await providerJSON<{results?:DogHit[];matches?:DogHit[]}|DogHit[]>(
      `https://postcode.dog/api/v1/lookup?q=${encodeURIComponent(zip)}&prefer=${country}`,6000);
    const hits=Array.isArray(data)?data:(data.results??data.matches??[]);
    const hit=hits.find(h=>(h.country_code??h.country??"").toUpperCase()===country)??hits[0];
    if (!hit) return null;
    const lat=Number(hit.lat??hit.latitude), lon=Number(hit.lng??hit.lon??hit.longitude);
    if (!Number.isFinite(lat)||!Number.isFinite(lon)) return null;
    const value:ZipCenter={lat,lon,country,city:hit.place??hit.city??hit.name??"",state:hit.state??hit.region??""};
    if (ZIP_CACHE.size>=2000) ZIP_CACHE.delete(ZIP_CACHE.keys().next().value ?? "");
    ZIP_CACHE.set(key,{expires:now+ZIP_CACHE_TTL_MS,value});
    return value;
  } catch { return null; }
}
