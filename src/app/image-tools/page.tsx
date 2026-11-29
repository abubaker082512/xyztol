import type { Metadata } from "next";
import { buildCategoryMetadata } from "@/lib/seo/schema";
import { CategoryHubView } from "@/components/seo/CategoryHubView";

export const metadata: Metadata = buildCategoryMetadata("image");

export default function ImageToolsPage() {
  return <CategoryHubView categoryId="image" />;
}
