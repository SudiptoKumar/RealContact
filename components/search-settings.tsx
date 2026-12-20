"use client";

import {createContext, useContext, useEffect, useState, type ReactNode} from "react";
import type {ContactKind} from "@/lib/contact-provider";

const initial = {zip:"90210",country:"US",kind:"Business" as ContactKind,chip:"dentist",dark:false};
type Settings = typeof initial;
const key="realcontact.search.v1";
const SettingsContext=createContext<{
  ready:boolean; settings:Settings; update:(patch:Partial<Settings>)=>void;
} | null>(null);

export function SearchSettings({children}:{children:ReactNode}) {
  const [settings,setSettings]=useState(initial);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    try {
      const saved=JSON.parse(sessionStorage.getItem(key)??"null");
      if(saved && typeof saved.zip==="string" && saved.zip.length<=16 &&
        ["US","CA","GB","BD","AU"].includes(saved.country) &&
        ["Business","Person"].includes(saved.kind) &&
        ["dentist","restaurant","attorney","beauty-salon"].includes(saved.chip)) {
        setSettings({zip:saved.zip,country:saved.country,kind:saved.kind,chip:saved.chip,dark:saved.dark===true});
      }
    } catch { /* Storage may be disabled. The layout still retains state across routes. */ }
    setReady(true);
  },[]);
  useEffect(()=>{
    if(ready) {
      try { sessionStorage.setItem(key,JSON.stringify(settings)); }
      catch { /* Keep the in-memory settings. */ }
    }
  },[settings,ready]);
  return <SettingsContext.Provider value={{settings,ready,update:patch=>setSettings(old=>({...old,...patch}))}}>
    {children}
  </SettingsContext.Provider>;
}
export function useSettings(){
  const context=useContext(SettingsContext);
  if(!context) throw new Error("SearchSettings missing");
  return context;
}
