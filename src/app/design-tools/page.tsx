import type { Metadata } from "next";
import { buildCategoryMetadata } from "@/lib/seo/schema";
import { CategoryHubView } from "@/components/seo/CategoryHubView";

export const metadata: Metadata = buildCategoryMetadata("design");

export default function DesignToolsPage() {
  return <CategoryHubView categoryId="design" />;
}
