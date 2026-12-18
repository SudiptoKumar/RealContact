import { notFound } from "next/navigation";
import RealContactApp from "@/components/real-contact-app";
import { sectionBySlug, categoriesForSection, popularCategories } from "@/lib/data";

export default async function SectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const section = sectionBySlug(slug);
  if (!section) notFound();
  return <RealContactApp view="section" sectionSlug={slug} taxonomySections={[section]} taxonomyCategories={categoriesForSection(slug)} popular={popularCategories(8)} />;
}
