import { notFound } from "next/navigation";
import RealContactApp from "@/components/real-contact-app";
import { categoryBySlug, popularCategories } from "@/lib/data";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) notFound();
  return <RealContactApp view="category" categorySlug={slug} taxonomySections={[]} taxonomyCategories={[category]} popular={popularCategories(8)} />;
}
