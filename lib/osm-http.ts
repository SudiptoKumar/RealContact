const agent = process.env.OSM_USER_AGENT || "RealContact/0.7 (postal business directory)";
const shared = globalThis as typeof globalThis & { realContactNextLookup?: number };

export function providerDetail(body:string) {
  // Read text only. Do not evaluate DTDs, entity references or markup.
  const fragment = body.slice(0,8192);
  const message = fragment.match(/<(?:remark|error)\b[^>]*>([\s\S]*?)<\/(?:remark|error)>/i)?.[1]
    ?? fragment.split(/<p\b[^>]*>/i).find(p=>/runtime error|rate limit|too many requests|<strong[^>]*>error/i.test(p))
    ?? fragment;
  return message.replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"')
    .replace(/\s+/g," ").trim().slice(0,180);
}

export async function providerJSON<T>(url:string, ms:number):Promise<T> {
  const response = await fetch(url, {cache:"no-store", signal:AbortSignal.timeout(ms),
    headers:{"User-Agent":agent,Accept:"application/json"}});
  const mime=(response.headers.get("content-type")??"").split(";")[0].trim().toLowerCase();
  const body=(await response.text()).trimStart();
  if (!response.ok || !(mime==="application/json" || mime.endsWith("+json")) || body.startsWith("<")) {
    throw new Error(`HTTP ${response.status} ${mime}: ${providerDetail(body)}`);
  }
  try { return JSON.parse(body); }
  catch { throw new Error("Malformed provider JSON"); }
}

export async function nominatim<T>(params:URLSearchParams):Promise<T[]> {
  const now=Date.now(), slot=Math.max(now,shared.realContactNextLookup??0);
  if (slot-now>4500) throw new Error("Geocoder busy");
  shared.realContactNextLookup=slot+1050;
  if (slot>now) await new Promise(resolve=>setTimeout(resolve,slot-now));
  const rows=await providerJSON<T[]>("https://nominatim.openstreetmap.org/search?"+params,8500);
  if (!Array.isArray(rows)) throw new Error("Invalid geocoder response");
  return rows;
}
