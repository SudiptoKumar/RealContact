import { NextRequest, NextResponse } from "next/server";
import { COUNTRY_CODES, resolvePostalCode } from "@/lib/postal";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function GET(request:NextRequest){
  const zip=request.nextUrl.searchParams.get("zip")?.trim()??"";
  const country=(request.nextUrl.searchParams.get("country")??"US").toUpperCase();
  if(!zip||zip.length>16||!COUNTRY_CODES[country])return NextResponse.json({error:"Postal code or country is invalid."},{status:400});
  try {
    const place=await resolvePostalCode(zip,country);
    if(!place)return NextResponse.json({error:"Postal code not found."},{status:404});
    return NextResponse.json({zip,country,city:place.city,state:place.state,latitude:place.lat,longitude:place.lon},
      {headers:{"Cache-Control":"private, max-age=3600"}});
  } catch {
    return NextResponse.json({error:"Postal lookup unavailable. Retry shortly."},{status:503});
  }
}
