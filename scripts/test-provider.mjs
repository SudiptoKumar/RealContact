import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
import {NextRequest} from "next/server.js";

// Compile the actual route and local imports in memory. Mock only the HTTP boundary.
const require=createRequire(import.meta.url);
function load(file) {
  const exports={};
  const code=ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{
    target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true
  }}).outputText;
  function resolve(id) {
    if (!id.startsWith("@/") && !id.startsWith(".")) return require(id);
    const local=path.resolve(id.startsWith("@/")?id.slice(2):path.join(path.dirname(file),id));
    return local.endsWith(".json")?require(local):load(local+".ts");
  }
  new Function("exports","require",code)(exports,resolve);
  return exports;
}
delete process.env.DATABASE_URL;
const {GET}=load("app/api/contacts/route.ts");
const {providerDetail}=load("lib/osm-http.ts");
const xml='<?xml version="1.0"?><osm><remark>Rate limit &amp; retry</remark></osm>';
assert.equal(providerDetail(xml),"Rate limit & retry");
const json=value=>Response.json(value);
const bad=(status,mime)=>new Response(xml,{status,headers:{"Content-Type":mime}});
const rows=[{type:"node",id:1,lat:1,lon:1,tags:{amenity:"dentist",name:"Test"}}];
const search=async(zip="90211")=>GET(new NextRequest("http://localhost/api/contacts?category=dentist&country=US&zip="+zip));
let queue=[],calls=[];
globalThis.fetch=async(url,init)=>{
  const u=new URL(url);
  calls.push([u,init]);
  if (u.searchParams.has("postalcode")) return json([{lat:"1",lon:"1"}]);
  return queue.shift();
};
queue=[bad(429,"text/xml"),json({elements:rows})];
let result=await (await search()).json();
assert.equal(result.records.length,1);
assert.notEqual(calls[1][0].hostname,calls[2][0].hostname);
for(const [u,init] of calls) {
  assert.equal(init.headers.Accept,"application/json");
  assert.ok(init.headers["User-Agent"]);
  assert.equal(u.protocol,"https:");
}
assert.equal((await (await search()).json()).cached,true);
console.log("429 XML -> alternate, headers and cache PASS");
calls=[];
queue=[bad(200,"application/json"),bad(200,"text/html"),json([
  {osm_type:"node",osm_id:2,name:"Test",lat:"1",lon:"1",category:"amenity",type:"dentist",extratags:{phone:"123456789",email:"office@test.invalid"}},
  {osm_type:"node",osm_id:3,name:"Wrong",lat:"1",lon:"1",category:"amenity",type:"bar"},
  {osm_type:"node",osm_id:4,name:"Far",lat:"30",lon:"1",category:"amenity",type:"dentist"}
])];
result=await (await search("90212")).json();
assert.equal(result.records.length,1);
assert.equal(result.records[0].phone,"123456789");
assert.equal(result.records[0].email,"office@test.invalid");
const params=calls.at(-1)[0].searchParams;
for(const key of ["extratags","bounded","addressdetails"]) assert.equal(params.get(key),"1");
assert.equal(params.get("countrycodes"),"us");
assert.match(result.liveStatus,/Nominatim/);
console.log("200 XML and HTML -> bounded Nominatim, contact fields and filtering PASS");
queue=[json({remark:"timeout",elements:[]}),new Response("{",{headers:{"Content-Type":"application/json"}}),bad(503,"text/xml")];
const failed=await search("90213");
assert.equal(failed.status,503);
assert.doesNotMatch(await failed.text(),/Unexpected token|<osm>/);
calls=[];
queue=[json({elements:[]}),json({elements:[]}),json({elements:rows})];
result=await (await search("90213")).json();
assert.equal(result.records.length,1);
assert.deepEqual(calls.map(([u])=>u.searchParams.get("data").match(/around:(\d+)/)[1]),["5000","10000","25000"]);
console.log("Remark, malformed JSON, XML outage, uncached recovery and widening PASS");
queue=[bad(503,"text/html"),bad(429,"text/xml"),bad(502,"text/xml")];
result=await (await search("90210")).json();
assert.ok(result.records.length && result.records.every(r=>r.source==="Overture seed fallback"));
console.log("Seed fallback during outage PASS");
