import { NextRequest, NextResponse } from "next/server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const codes:Record<string,string>={US:"us",CA:"ca",GB:"gb",UK:"gb",AU:"au",IN:"in",BD:"bd",ID:"id",DE:"de",FR:"fr",SG:"sg",MY:"my",PH:"ph",PK:"pk",NL:"nl",NZ:"nz",IE:"ie",IT:"it",ES:"es",BR:"br",MX:"mx",ZA:"za",JP:"jp",KR:"kr"};
const cache=new Map<string,{expires:number;value:unknown}>();
export async function GET(request:NextRequest){
 const zip=request.nextUrl.searchParams.get("zip")?.trim()??"",country=(request.nextUrl.searchParams.get("country")??"US").toUpperCase(),cc=codes[country];
 if(!zip||zip.length>16||!cc)return NextResponse.json({error:"Postal code or country is invalid."},{status:400});
 const key=`${country}:${zip}`,hit=cache.get(key);
 if(hit&&hit.expires>Date.now())return NextResponse.json(hit.value,{headers:{"Cache-Control":"private, max-age=3600"}});
 const url=`https://nominatim.openstreetmap.org/search?${new URLSearchParams({postalcode:zip,countrycodes:cc,format:"jsonv2",addressdetails:"1",limit:"1"})}`;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{
  const response=await fetch(url,{signal:controller.signal,headers:{"Accept":"application/json","User-Agent":"RealContact/0.5 (postal-code geocoder)"},cache:"no-store"});
  if(!response.ok)return NextResponse.json({error:`Postal lookup unavailable (${response.status}).`},{status:503});
  const rows=await response.json() as Array<{lat:string;lon:string;address?:Record<string,string>}>;
  if(!rows.length)return NextResponse.json({error:`Postal code ${zip} was not found in ${country}.`},{status:404});
  const a=rows[0].address??{},value={zip,country,city:a.city??a.town??a.village??a.municipality??a.county??"",state:a.state??a.state_district??"",latitude:Number(rows[0].lat),longitude:Number(rows[0].lon)};
  cache.set(key,{expires:Date.now()+86400000,value});
  return NextResponse.json(value,{headers:{"Cache-Control":"private, max-age=3600"}});
 }catch{return NextResponse.json({error:"Postal geocoding timed out. Retry shortly."},{status:503});}
 finally{clearTimeout(timer);}
}
