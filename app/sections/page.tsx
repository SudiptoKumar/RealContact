import RealContactApp from "@/components/real-contact-app";
import { sections, popularCategories } from "@/lib/data";

export default function SectionsPage() {
  return <RealContactApp view="sections" taxonomySections={sections} taxonomyCategories={[]} popular={popularCategories(8)} />;
}
