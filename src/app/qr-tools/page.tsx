import type { Metadata } from "next";
import { buildCategoryMetadata } from "@/lib/seo/schema";
import { CategoryHubView } from "@/components/seo/CategoryHubView";

export const metadata: Metadata = buildCategoryMetadata("qr");

export default function QrToolsPage() {
  return <CategoryHubView categoryId="qr" />;
}
