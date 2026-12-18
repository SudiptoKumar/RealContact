const base=(process.env.APP_BASE_URL??"http://127.0.0.1:3000").replace(/\/$/,"");
const token=process.env.COLLECTOR_TOKEN;
if(!process.env.DATABASE_URL){console.error("DATABASE_URL is required.");process.exit(1);}
if(!token){console.error("COLLECTOR_TOKEN is required.");process.exit(1);}
const zips=(process.env.COLLECTOR_ZIPS??"90210,10001,60601").split(",").map(x=>x.trim()).filter(Boolean);
const country=(process.env.COLLECTOR_COUNTRY??"US").toUpperCase();
const categories=(process.env.COLLECTOR_CATEGORIES??"dentist,restaurant,attorney,beauty-salon").split(",").map(x=>x.trim()).filter(Boolean);
const sections=(process.env.COLLECTOR_SECTIONS??"health-medical,food-drink,legal-professional-services,beauty-personal-care").split(",").map(x=>x.trim());
let total=0;
for(const zip of zips) for(let i=0;i<categories.length;i++){
 const category=categories[i],section=sections[i]??"";
 const response=await fetch(`${base}/api/collector/refresh`,{method:"POST",headers:{"Authorization":`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify({zip,country,category,section,radiusMiles:Number(process.env.COLLECTOR_RADIUS_MILES??5)})});
 const data=await response.json();
 console.log(JSON.stringify({zip,category,status:response.status,...data}));
 if(!response.ok) process.exitCode=1; else total+=Number(data.upserted??0);
}
console.log(`collector_total_upserted=${total}`);
