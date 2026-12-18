import { neon } from "@neondatabase/serverless";
import { readFile } from "node:fs/promises";
const url=process.env.DATABASE_URL;
if(!url){console.error("DATABASE_URL is required.");process.exit(1);}
const sql=neon(url);
const migration=await readFile(new URL("../db/migrations/0001_contacts.sql",import.meta.url),"utf8");
const statements=migration.split("--> statement-breakpoint").map(s=>s.trim()).filter(Boolean);
for(const statement of statements) await sql.query(statement);
console.log(`Neon contacts + suppression schema migration applied (${statements.length} statements).`);
