import type { Metadata } from "next";
import { SITE_CONFIG, TOOL_CATEGORIES } from "@/config/site";
import { CategoryHubView } from "@/components/seo/CategoryHubView";

const cat = TOOL_CATEGORIES.find((c) => c.id === "image")!;

export const metadata: Metadata = {
  title: cat.seoTitle,
  description: cat.seoDescription,
  alternates: { canonical: `${SITE_CONFIG.url}/${cat.slug}` },
};

export default function ImageToolsPage() {
  return <CategoryHubView categoryId="image" />;
}
