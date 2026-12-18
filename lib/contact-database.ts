import { neon } from "@neondatabase/serverless";

export type DatabaseContact = {
  id: string; name: string; category: string; businessType?: string; section: string;
  country: string; zip: string; city: string; address: string; phone: string;
  email: string; website: string; lat: number | null; lon: number | null;
  source: string; lastChecked: string; confidence: number; distanceKm: number;
  sample: false;
};

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}
function sqlClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured.");
  return neon(url);
}
export function contactUniqueKey(row: Pick<DatabaseContact,"name"|"country"|"zip"|"category"|"phone">) {
  const clean=(value:string)=>value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g,"");
  const phone=row.phone.replace(/\D/g,"");
  return [clean(row.country),row.zip,clean(row.category),clean(row.name),phone].join("|");
}
export async function readContacts(input:{country:string;zip:string;category:string;section:string}) {
  const sql=sqlClient();
  const rows=await sql`
    SELECT c.id,c.name,c.category,c.section,c.country,c.zip,c.city,c.address,c.phone,c.email,
      c.website,c.lat,c.lon,c.distance_km,c.source,c.last_checked,c.confidence
    FROM contacts c
    WHERE c.country=${input.country} AND c.zip=${input.zip}
      AND replace(lower(c.category),' ','-')=${input.category} AND c.section=${input.section}
      AND NOT EXISTS (SELECT 1 FROM contact_suppressions s WHERE s.unique_key=c.unique_key)
    ORDER BY c.distance_km ASC NULLS LAST, c.last_checked DESC
  ` as Array<Record<string,unknown>>;
  return rows;
}
export async function upsertContacts(rows:DatabaseContact[]) {
  const sql=sqlClient();
  let written=0;
  for (const row of rows) {
    const uniqueKey=contactUniqueKey(row);
    await sql`
      INSERT INTO contacts
        (id,name,category,section,country,zip,city,address,phone,email,website,lat,lon,distance_km,source,last_checked,confidence,unique_key)
      VALUES
        (${row.id},${row.name},${row.category},${row.section},${row.country},${row.zip},${row.city},
         ${row.address},${row.phone},${row.email},${row.website},${row.lat},${row.lon},${row.distanceKm},${row.source},
         ${row.lastChecked},${row.confidence},${uniqueKey})
      ON CONFLICT (unique_key) DO UPDATE SET
        name=EXCLUDED.name, category=EXCLUDED.category, section=EXCLUDED.section,
        city=EXCLUDED.city, address=EXCLUDED.address, phone=EXCLUDED.phone,
        email=EXCLUDED.email, website=EXCLUDED.website, lat=EXCLUDED.lat, lon=EXCLUDED.lon, distance_km=EXCLUDED.distance_km,
        source=EXCLUDED.source, last_checked=EXCLUDED.last_checked,
        confidence=GREATEST(contacts.confidence,EXCLUDED.confidence)
    `;
    written++;
  }
  return written;
}
export async function suppressContact(uniqueKey:string,reason:string) {
  const sql=sqlClient();
  await sql`
    INSERT INTO contact_suppressions (unique_key,reason)
    VALUES (${uniqueKey},${reason})
    ON CONFLICT (unique_key) DO UPDATE SET reason=EXCLUDED.reason, created_at=now()
  `;
}
