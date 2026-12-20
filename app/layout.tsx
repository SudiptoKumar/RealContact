import { SearchSettings } from "@/components/search-settings";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "RealContact",
  description: "A business and professional contact directory.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body><SearchSettings>{children}</SearchSettings></body></html>;
}
