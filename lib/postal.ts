import { nominatim } from "./osm-http";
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
  const rows=await nominatim<{lat:string;lon:string;address?:Record<string,string>}>(new URLSearchParams({
    postalcode:zip.trim(),countrycodes:code,format:"jsonv2",addressdetails:"1",limit:"1"
  }));
  const firstRow=rows[0];
  if (!firstRow) return null;
  const a=firstRow.address??{};
  const value:ZipCenter={lat:Number(firstRow.lat),lon:Number(firstRow.lon),country:country.toUpperCase(),
    city:a.city??a.town??a.village??a.municipality??a.county??"",state:a.state??a.state_district??"",
  };
  if (!Number.isFinite(value.lat)||!Number.isFinite(value.lon)) return null;
  if (ZIP_CACHE.size>=2000) ZIP_CACHE.delete(ZIP_CACHE.keys().next().value ?? "");
  ZIP_CACHE.set(key,{expires:now+ZIP_CACHE_TTL_MS,value});
  return value;
}
