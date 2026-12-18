import { NextRequest, NextResponse } from "next/server";
import { databaseConfigured, suppressContact } from "@/lib/contact-database";
export const runtime="nodejs";
export async function POST(request:NextRequest) {
  if(!databaseConfigured()) return NextResponse.json({error:"DATABASE_URL is not configured."},{status:503});
  const secret=process.env.COLLECTOR_TOKEN;
  if(!secret) return NextResponse.json({error:"COLLECTOR_TOKEN is not configured."},{status:503});
  if(request.headers.get("authorization")!==`Bearer ${secret}`) return NextResponse.json({error:"Unauthorized."},{status:401});
  const body=await request.json().catch(()=>null) as null|{uniqueKey?:string;reason?:string};
  const uniqueKey=body?.uniqueKey?.trim()??"";
  if(!uniqueKey||uniqueKey.length>512) return NextResponse.json({error:"A valid uniqueKey is required."},{status:400});
  await suppressContact(uniqueKey,body?.reason?.slice(0,300)??"suppressed by operator");
  return NextResponse.json({ok:true,suppressed:true});
}
