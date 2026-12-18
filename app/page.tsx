import RealContactApp from "@/components/real-contact-app";
import { categories, sections, popularCategories } from "@/lib/data";

const featuredNames = ["Dentist", "Restaurant", "Attorney", "Beauty salon"];

export default function HomePage() {
  const featured = featuredNames.flatMap((name) => {
    const category = categories.find((item) => item.name === name);
    return category ? [category] : [];
  });
  return <RealContactApp taxonomySections={sections} taxonomyCategories={featured} popular={popularCategories(8)} />;
}
