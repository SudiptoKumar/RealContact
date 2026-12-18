"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin, Search, Moon, Sun, ArrowLeft, ChevronRight, Copy, Download, Phone, Mail,
  Globe, ShieldCheck, Clock3, LocateFixed, Utensils, HeartPulse, ShoppingCart,
  CarFront, Scale, Scissors, BedDouble, Sprout, Palette, GraduationCap,
  Landmark, Building2, House, Factory, Handshake, MapPinned, Church, Dumbbell,
  Laptop, Truck, Zap, PawPrint, Boxes, Wrench, BriefcaseBusiness,
  Building, UserRound, SlidersHorizontal, Stethoscope, Pill, Glasses,
} from "lucide-react";
import { contactProvider, type Contact, type ContactKind } from "@/lib/contact-provider";
import type { TaxonomyCategory, TaxonomySection } from "@/lib/taxonomy-types";

type Screen = "home" | "sections" | "section" | "category" | "results" | "contact" | "empty";
type Props = {
  view?: "home" | "section" | "category" | "sections";
  sectionSlug?: string;
  categorySlug?: string;
  taxonomySections: TaxonomySection[];
  taxonomyCategories: TaxonomyCategory[];
  popular: TaxonomyCategory[];
};

const SECTION_ICONS: Record<string, typeof Utensils> = {
  "agriculture-farming-natural-resources": Sprout,
  "arts-culture-entertainment": Palette,
  automotive: CarFront,
  "beauty-personal-care": Scissors,
  "construction-trades": Wrench,
  "education-training": GraduationCap,
  "financial-insurance": Landmark,
  "food-drink": Utensils,
  "government-public-services": Building2,
  "health-medical": HeartPulse,
  "home-garden-services": House,
  "legal-professional-services": Scale,
  "manufacturing-industrial": Factory,
  "nonprofits-associations-community": Handshake,
  "places-landmarks": MapPinned,
  "real-estate-property": Building,
  "religious-spiritual": Church,
  "retail-shops": ShoppingCart,
  "sports-fitness-recreation": Dumbbell,
  "technology-telecom": Laptop,
  "transport-logistics": Truck,
  "travel-hotels-tourism": BedDouble,
  "utilities-energy": Zap,
  "veterinary-pets-animals": PawPrint,
  "wholesale-supply": Boxes,
};

const SECTION_LABELS: Record<string, string> = {
  "food-drink": "Food",
  "health-medical": "Health",
  "retail-shops": "Retail",
  automotive: "Auto",
  "legal-professional-services": "Legal",
  "beauty-personal-care": "Beauty",
  "travel-hotels-tourism": "Travel",
  "education-training": "Study",
  "home-garden-services": "Home",
  "technology-telecom": "Tech",
  "veterinary-pets-animals": "Pets",
  "sports-fitness-recreation": "Fitness",
  "real-estate-property": "Property",
  "financial-insurance": "Finance",
  "construction-trades": "Repair",
  "arts-culture-entertainment": "Arts",
  "wholesale-supply": "Wholesale",
  "manufacturing-industrial": "Factory",
  "transport-logistics": "Transport",
  "government-public-services": "Government",
  "nonprofits-associations-community": "Nonprofit",
  "religious-spiritual": "Religion",
  "agriculture-farming-natural-resources": "Farming",
  "places-landmarks": "Places",
  "utilities-energy": "Utilities",
};

const HOME_SECTIONS = [
  ["food-drink", "Food"], ["health-medical", "Health"], ["retail-shops", "Retail"], ["automotive", "Auto"],
  ["legal-professional-services", "Legal"], ["beauty-personal-care", "Beauty"], ["travel-hotels-tourism", "Travel"],
  ["education-training", "Study"], ["home-garden-services", "Home"], ["technology-telecom", "Tech"],
  ["veterinary-pets-animals", "Pets"], ["sports-fitness-recreation", "Fitness"], ["real-estate-property", "Property"],
  ["financial-insurance", "Finance"], ["construction-trades", "Repair"], ["arts-culture-entertainment", "Arts"],
] as const;

const HOME_CHIPS = [
  ["Dentist", "Dentist"], ["Restaurant", "Restaurant"], ["Attorney", "Attorney"], ["Salon", "Beauty salon"],
] as const;

function count(value: number | null) {
  return value === null ? "—" : new Intl.NumberFormat("en-US").format(value);
}
function distanceMiles(aLat: number, aLon: number, bLat: number, bLon: number) {
  const rad = (n: number) => n * Math.PI / 180;
  const dLat = rad(bLat - aLat), dLon = rad(bLon - aLon);
  const v = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(v), Math.sqrt(1 - v));
}
function categoryIcon(category: TaxonomyCategory) {
  const key = `${category.name} ${category.overtureCategory}`.toLowerCase();
  if (/dentist|dental|doctor|chiropract|pediatric|medical/.test(key)) return Stethoscope;
  if (/pharmacy|drugstore/.test(key)) return Pill;
  if (/optomet|eyewear|optical/.test(key)) return Glasses;
  if (/therap|dermat|nutrition/.test(key)) return HeartPulse;
  if (/restaurant|cafe|food|bakery/.test(key)) return Utensils;
  if (/attorney|lawyer|legal/.test(key)) return Scale;
  if (/salon|beauty|barber/.test(key)) return Scissors;
  if (/veterinar|pet/.test(key)) return PawPrint;
  return SECTION_ICONS[category.sectionSlug] ?? BriefcaseBusiness;
}
function mapLabel(category: TaxonomyCategory) {
  if (category.mappingTier === "fuzzy") return "Mapping held for review";
  if (category.mappingTier === "parent" || category.mappingTier === "child") return "Broader category match";
  if (category.mappingTier === "section") return "Section-level broader results";
  return category.mappingTier === "manual" ? "Manual mapping" : "Exact category match";
}
function mapDetail(category: TaxonomyCategory) {
  const name = category.overtureCategory.split("_").map((v) => v ? v[0].toUpperCase() + v.slice(1) : "").join(" ");
  return `Overture category: ${name} (${category.overtureCategory}) · ${category.mappingTier}`;
}

function Brand() {
  return <Link href="/" className="brand" aria-label="RealContact home"><Image src="/logo.svg" alt="" width={42} height={42} className="brand-logo" priority unoptimized /><span className="brand-word"><b>Real</b><strong>Contact</strong></span></Link>;
}

export default function RealContactApp({ view = "home", sectionSlug, categorySlug, taxonomySections, taxonomyCategories, popular }: Props) {
  const section = sectionSlug ? taxonomySections.find((x) => x.slug === sectionSlug) : undefined;
  const category = categorySlug ? taxonomyCategories.find((x) => x.slug === categorySlug) : undefined;
  const [zip, setZip] = useState("90210");
  const [country, setCountry] = useState("US");
  const [kind, setKind] = useState<ContactKind>("Business");
  const [selectedSlug, setSelectedSlug] = useState(category?.slug ?? "dentist");
  const [radius, setRadius] = useState(5);
  const [dark, setDark] = useState(false);
  const [screen, setScreen] = useState<Screen>(view === "sections" ? "sections" : view === "section" ? "section" : view === "category" ? "category" : "home");
  const [records, setRecords] = useState<Contact[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [resultMeta, setResultMeta] = useState<{ location: string; category: string; mappingLabel: string; mappingDetail: string; provenance: string; coverageNote?: string } | null>(null);
  const [searchUnavailable,setSearchUnavailable]=useState(false);
  const [emptyReason, setEmptyReason] = useState("");
  const [notice, setNotice] = useState("");
  const [lastLocation, setLastLocation] = useState<{latitude:number;longitude:number}|null>(null);

  const selectedCategory = useMemo(() =>
    taxonomyCategories.find((x) => x.slug === selectedSlug) ??
    (category && category.slug === selectedSlug ? category : undefined) ??
    taxonomyCategories.find((x) => x.name === "Dentist") ?? popular[0]!,
    [taxonomyCategories, selectedSlug, category, popular]);
  const selected = records.find((x) => x.id === selectedId) ?? records[0];
  const sectionCategories = view === "section" ? taxonomyCategories : [];
  const homeSections = HOME_SECTIONS.flatMap(([slug, label]) => {
    const data = taxonomySections.find((x) => x.slug === slug);
    return data ? [{ ...data, label }] : [];
  });
  const chipCategories = HOME_CHIPS.flatMap(([label, categoryName]) => {
    const found = taxonomyCategories.find((x) => x.name === categoryName);
    return found ? [{ ...found, label }] : [];
  });

  const fields = selected ? [
    { label: "Business type", value: selected.businessType ?? selected.category, icon: Building2 },
    { label: "Phone", value: selected.phone, icon: Phone },
    { label: "Email", value: selected.email, icon: Mail },
    { label: "Website", value: selected.website, icon: Globe },
    { label: "Address", value: selected.address, icon: MapPin },
    { label: "Source", value: selected.source, icon: ShieldCheck },
    { label: "Last checked", value: selected.lastChecked, icon: Clock3 },
  ] : [];

  function setCategory(item: TaxonomyCategory) {
    setSelectedSlug(item.slug);
  }
  async function copyValue(value: string, label: string) {
    if (!value || value === "Not provided") return;
    try { await navigator.clipboard.writeText(value); setNotice(`${label} copied`); }
    catch { setNotice("Clipboard unavailable"); }
    window.setTimeout(() => setNotice(""), 1800);
  }
  async function search(categoryOverride?: TaxonomyCategory, radiusOverride?: number) {
    const chosen = categoryOverride ?? selectedCategory;
    const useRadius = radiusOverride ?? radius;
    setSearchUnavailable(false);
    const cleanZip = zip.trim();
    if (!cleanZip || cleanZip.length > 16) {
      setRecords([]); setResultMeta(null); setEmptyReason("Enter a valid postal code."); setScreen("empty"); return;
    }
    try {
    const location = await contactProvider.resolveZip(cleanZip, country);
    if (!location) {
      setRecords([]); setResultMeta(null);
      setEmptyReason(`Postal code ${cleanZip} could not be resolved in ${country}. Check the code and country, then retry.`);
      setScreen("empty"); return;
    }
    setLastLocation({ latitude: location.latitude, longitude: location.longitude });
      const result = await contactProvider.search({ zip: location, category: chosen, kind, radiusMiles: useRadius });
      setRecords(result.records);
      setSelectedId(result.records[0]?.id ?? "");
      setResultMeta({ location: `${location.city}, ${location.state}`, category: chosen.name,
        mappingLabel: result.mappingLabel, mappingDetail: result.mappingDetail,
        provenance: result.provenance, coverageNote: result.coverageNote });
      if (result.records.length) setScreen("results");
      else {
        setEmptyReason(result.emptyReason ?? `No real contacts found for ${chosen.name} in ${location.city}, ${location.state}.`);
        setScreen("empty");
      }
    } catch {
      setRecords([]); setResultMeta(null);
      setSearchUnavailable(true);
      setEmptyReason("The contact data service is temporarily unavailable. Please try again.");
      setScreen("empty");
    }
  }
  function downloadCsv() {
    if (!records.length) return;
    const header = ["name","business_type","category","phone","email","website","full_address","distance_km","source","last_checked"];
    const rows = records.map((record) => [
      record.name, record.businessType ?? record.category, record.category, record.phone, record.email, record.website, record.address,
      record.distanceKm === undefined ? "" : record.distanceKm.toFixed(2), record.source, record.lastChecked,
    ]);
    const csv = [header, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"','""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const a = document.createElement("a"); a.href=url;
    a.download=`realcontact-${zip}-${(resultMeta?.category ?? "contacts").toLowerCase().replace(/[^a-z0-9]+/g,"-")}.csv`;
    a.click(); URL.revokeObjectURL(url);
  }
  async function copyAll() {
    if (!selected) return;
    await copyValue([`${selected.name} · ${selected.businessType ?? selected.category}`,...fields.map((f)=>`${f.label}: ${f.value}`)].join("\n"),"Contact");
  }
  function backToHome() { setScreen("home"); }
  function startSearch(item?: TaxonomyCategory) {
    if (item) setCategory(item);
    void search(item);
  }

  const rootClass = dark ? "premium-shell dark" : "premium-shell";
  const isHome = screen === "home";

  return <main className={rootClass}>
    <div className="premium-frame">
      <header className="premium-header">
        <div className="header-brand"><Brand /></div>
        <div className="header-tools">
          {kind === "Person" && <span className="sample-tag">PROFESSIONALLY PUBLISHED ONLY</span>}
          <button className="theme-toggle" type="button" onClick={() => setDark((v)=>!v)} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
        </div>
      </header>

      {isHome && <section className="home-layout">
        <div className="home-search-card">
          <div className="zip-search-row">
            <div className="zip-entry"><MapPin size={18}/><input aria-label="ZIP code" inputMode="numeric" value={zip} maxLength={5} onChange={(e)=>setZip(e.target.value.replace(/\D/g,"").slice(0,5))}/></div>
            <select aria-label="Country" value={country} onChange={(e)=>setCountry(e.target.value)}><option value="US">US</option><option value="CA">CA</option><option value="GB">UK</option><option value="BD">BD</option><option value="AU">AU</option></select>
            <button className="search-square" type="button" aria-label="Search contacts" onClick={()=>startSearch()}><Search size={19}/></button>
          </div>
          <div className="kind-switch" role="group" aria-label="Contact type">
            <button type="button" className={kind==="Business"?"chosen":""} aria-pressed={kind==="Business"} onClick={()=>setKind("Business")}><Building2 size={14}/> Business</button>
            <button type="button" className={kind==="Person"?"chosen":""} aria-pressed={kind==="Person"} onClick={()=>setKind("Person")}><UserRound size={14}/> Person</button>
          </div>
          <div className="chip-row">
            {chipCategories.map((item)=><button type="button" key={item.slug} className={selectedSlug===item.slug?"category-chip active": "category-chip"} onClick={()=>setCategory(item)}><span>{item.label}</span><small>{count(item.worldCount)}</small></button>)}
          </div>
          <div className="home-section-grid">
            {homeSections.map((item)=>{
              const Icon=SECTION_ICONS[item.slug] ?? BriefcaseBusiness;
              return <Link className="home-section-tile" key={item.slug} href={`/section/${item.slug}`}>
                <Icon size={22} strokeWidth={1.9}/><b>{item.label}</b><small>{count(item.categoryCount)}</small>
              </Link>;
            })}
          </div>
          <Link href="/sections" className="all-sections-link">All 25 sections · 4,053 categories <ChevronRight size={15}/></Link>
        </div>

      </section>}

      {screen === "sections" && <section className="list-screen">
        <div className="screen-heading"><button className="icon-back" type="button" onClick={backToHome}><ArrowLeft size={18}/></button><div><h1>All Sections</h1><span>25 sections · 4,053 categories</span></div><span className="heading-spacer"/><Search size={19}/></div>
        <div className="section-search"><Search size={17}/><input aria-label="Search sections" placeholder="Search sections" onChange={(e)=>{const q=e.target.value.toLowerCase();document.querySelectorAll<HTMLElement>("[data-section-name]").forEach((el)=>{el.hidden=!el.dataset.sectionName?.includes(q);});}}/></div>
        <div className="all-sections-grid">
          {taxonomySections.map((item)=>{
            const Icon=SECTION_ICONS[item.slug] ?? BriefcaseBusiness;
            const label=SECTION_LABELS[item.slug] ?? item.name;
            return <Link key={item.slug} href={`/section/${item.slug}`} className="all-section-tile" data-section-name={`${label} ${item.name}`.toLowerCase()}>
              <span><Icon size={22} strokeWidth={1.9}/></span><b>{label}</b><small>{count(item.categoryCount)}</small>
            </Link>;
          })}
        </div>
      </section>}

      {screen === "section" && <section className="list-screen">
        <div className="screen-heading"><button className="icon-back" type="button" onClick={backToHome}><ArrowLeft size={18}/></button><div><h1>{section?.name ?? "Section"}</h1><span>{count(section?.categoryCount ?? null)} categories</span></div><span className="heading-spacer"/><SlidersHorizontal size={19}/></div>
        <div className="category-rows">
          {sectionCategories.map((item)=>{
            const Icon = categoryIcon(item);
            return <Link key={item.slug} href={`/category/${item.slug}`} className="premium-category-row">
              <span className="category-row-icon"><Icon size={19}/></span><span className="category-row-name"><b>{item.name}</b></span><span className="world-count">{count(item.worldCount)}</span><ChevronRight size={17}/>
            </Link>;
          })}
        </div>
      </section>}

      {screen === "category" && category && <section className="list-screen category-detail-screen">
        <div className="screen-heading"><Link className="icon-back" href={`/section/${category.sectionSlug}`}><ArrowLeft size={18}/></Link><div><h1>{category.name}</h1><span>{category.section}</span></div></div>
        <div className="mapping-panel"><b>{mapLabel(category)}</b><span>{mapDetail(category)}</span></div>
        <button type="button" className="main-action" onClick={()=>startSearch(category)}><Search size={18}/> Search this category</button>
      </section>}

      {screen === "results" && <section className="results-screen">
        <div className="screen-heading"><button className="icon-back" type="button" onClick={()=>setScreen("home")}><ArrowLeft size={18}/></button><div><h1>{resultMeta?.category ?? "Results"}</h1><span>{zip} · {resultMeta?.location} · {records.length} found</span></div><span className="heading-spacer"/><SlidersHorizontal size={19}/></div>
        <div className="mapping-panel"><b>{resultMeta?.mappingLabel}</b><span>{resultMeta?.mappingDetail}</span></div>
        <div className="result-list">
          {records.map((record)=>{
            const distanceLabel = record.distanceKm !== undefined
              ? `${record.distanceKm.toFixed(1)} km`
              : lastLocation && record.latitude !== undefined && record.longitude !== undefined
                ? `${distanceMiles(lastLocation.latitude,lastLocation.longitude,record.latitude,record.longitude).toFixed(1)} mi` : "";
            return <div className="premium-result-row" key={record.id}>
              <button type="button" className="result-open" onClick={()=>{setSelectedId(record.id);setScreen("contact");}}>
                <span className="result-avatar">{record.name.slice(0,1)}</span><span className="result-main"><b>{record.name}</b><small>{record.businessType ?? record.category} · {record.subtitle}</small><small>Phone: {record.phone} · Email: {record.email}</small><small>Website: {record.website}</small><small>Address: {record.address}</small><small>{record.source} · {record.lastChecked}</small><small className="distance">{distanceLabel}</small></span><ChevronRight size={18}/>
              </button>
              {record.phone !== "Not provided" && <a className="call-action" href={`tel:${record.phone.replace(/[^+\d]/g,"")}`} aria-label={`Call ${record.name}`}><Phone size={17}/></a>}
            </div>;
          })}
        </div>
        {resultMeta?.coverageNote && <p className="sample-footnote">{resultMeta.coverageNote}</p>}{records.some((record)=>record.source==="Live OSM") && <p className="sample-footnote">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a></p>}
      </section>}

      {screen === "contact" && selected && <section className="contact-screen">
        <div className="screen-heading"><button className="icon-back" type="button" onClick={()=>setScreen("results")}><ArrowLeft size={18}/></button><div><h1>Contact Card</h1><span>{selected.category} · {zip}</span></div><span className="heading-spacer"/><ShieldCheck size={19}/></div>
        <div className="contact-identity"><span className="contact-avatar">{selected.name.slice(0,1)}</span><div><h2>{selected.name}</h2><span>{selected.category} · {selected.subtitle}</span><small>{selected.source}</small></div></div>
        <div className="premium-contact-fields">
          {fields.map(({label,value,icon:Icon})=><div className="premium-contact-field" key={label}>
            <span className="contact-field-icon"><Icon size={20}/></span><span className="contact-field-text"><small>{label}</small><b>{value}</b></span>
            <button type="button" className="copy-one" aria-label={`Copy ${label}`} disabled={value==="Not provided"} onClick={()=>void copyValue(value,label)}><Copy size={17}/></button>
          </div>)}
        </div>
        <div className="contact-actions"><button type="button" className="main-action" onClick={()=>void copyAll()}><Copy size={17}/> Copy All</button><button type="button" className="outline-action" onClick={downloadCsv}><Download size={17}/> Download</button></div>
        <p className="sample-footnote">Source: {selected.source} · Last checked: {selected.lastChecked}</p>
      </section>}

      {screen === "empty" && <section className="empty-screen">
        <div className="screen-heading"><button className="icon-back" type="button" onClick={()=>setScreen("home")}><ArrowLeft size={18}/></button><div><h1>{searchUnavailable?"Search unavailable":"No Results"}</h1><span>{zip} · {resultMeta?.category ?? selectedCategory.name}</span></div><span className="heading-spacer"/><button className="theme-toggle" type="button" onClick={()=>setDark((v)=>!v)} aria-label="Toggle dark mode">{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div>
        <div className="empty-illustration"><span><MapPin size={38}/></span><Search size={27}/></div>
        <h2>{searchUnavailable?"Search incomplete":"No contacts found"}</h2><p>{emptyReason}</p>
        {resultMeta && <div className="mapping-panel"><b>{resultMeta.mappingLabel}</b><span>{resultMeta.mappingDetail}</span></div>}
        {searchUnavailable ? <button type="button" className="main-action" onClick={()=>void search()}><Search size={18}/> Retry search</button> : <>
        <div className="radius-panel"><div><b>Search radius</b><strong>{radius} mi</strong></div><input type="range" min="1" max="50" step="1" value={radius} onChange={(e)=>setRadius(Number(e.target.value))}/></div>
        {kind === "Business" && <p className="sample-footnote">Overture fallback coverage is capped at 8 km. Live OSM queries can search up to 25 km when mapped tags are available.</p>}
        <button type="button" className="main-action" onClick={()=>{const next=Math.min(50,radius+5);setRadius(next);void search(undefined,next);}}><LocateFixed size={18}/> Widen Search Radius</button></>}
        <button type="button" className="clear-action" onClick={()=>{setRadius(5);setZip("90210");setCountry("US");setScreen("home");}}>Clear filters</button>
      </section>}

      <footer className="premium-footer"><Brand/><span>REALCONTACT</span><i/> <span>CLEAN</span><i/> <span>TRUSTED</span><i/> <span>LOCAL</span></footer>
      <div className={notice?"premium-toast visible":"premium-toast"} role="status" aria-live="polite">{notice}</div>
    </div>
  </main>;
}
