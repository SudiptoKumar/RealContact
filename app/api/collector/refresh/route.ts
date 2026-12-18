import { NextRequest, NextResponse } from "next/server";
import { GET as searchContacts } from "@/app/api/contacts/route";
import { databaseConfigured, upsertContacts, type DatabaseContact } from "@/lib/contact-database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request:NextRequest) {
  if (!databaseConfigured()) return NextResponse.json({error:"DATABASE_URL is not configured; collector cannot write."},{status:503});
  const secret=process.env.COLLECTOR_TOKEN;
  if (!secret) return NextResponse.json({error:"COLLECTOR_TOKEN is not configured."},{status:503});
  const auth=request.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) return NextResponse.json({error:"Unauthorized."},{status:401});

  const body=await request.json().catch(()=>null) as null|{zip?:string;country?:string;category?:string;section?:string;radiusMiles?:number};
  const zip=body?.zip??"",country=(body?.country??"US").toUpperCase(),category=body?.category??"",section=body?.section??"";
  const radiusMiles=Number(body?.radiusMiles??5);
  if (!zip||zip.length>16||!category||!section||!Number.isFinite(radiusMiles)||radiusMiles<1||radiusMiles>50)
    return NextResponse.json({error:"Provide valid zip, category, section and radiusMiles (1–50)."}, {status:400});

  const url=new URL(`/api/contacts?${new URLSearchParams({zip,country,category,section,radiusMiles:String(radiusMiles),kind:"Business",refresh:"1"})}`,request.nextUrl.origin);
  const result=await searchContacts(new NextRequest(url,{headers:request.headers}));
  if (!result.ok) return NextResponse.json({error:"Live collector query failed."},{status:502});
  const payload=await result.json() as {records?:Array<Record<string,unknown>>;liveStatus?:string};
  const now=new Date().toISOString();
  const rows=(payload.records??[]).map((r):DatabaseContact=>({
    id:`${zip}:${category}:${String(r.id)}`,name:String(r.name),category:String(r.category??category),businessType:String(r.businessType??r.category??category),
    section,country,zip,city:String(r.subtitle??""),address:String(r.address??""),
    phone:String(r.phone??""),email:String(r.email??""),website:String(r.website??""),
    lat:r.lat===null||r.lat===undefined?null:Number(r.lat),lon:r.lon===null||r.lon===undefined?null:Number(r.lon),
    source:String(r.source??"Unknown"),
    lastChecked:(Number.isNaN(Date.parse(String(r.lastChecked??""))) ? (String(r.source).includes("Overture") ? "2026-12-16T00:00:00.000Z" : now) : new Date(String(r.lastChecked)).toISOString()),
    confidence:Number(r.confidence??(r.source==="Live OSM"?0.85:0.6)),
    distanceKm:Number(r.distanceKm??0),sample:false,
  }));
  const written=await upsertContacts(rows);
  return NextResponse.json({ok:true,zip,category,section,sourceStatus:payload.liveStatus??"unknown",
    fetched:rows.length,upserted:written,updatedAt:now,visibleWithoutRedeploy:true});
}
