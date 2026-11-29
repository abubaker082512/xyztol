import type { Metadata } from "next";
import { buildCategoryMetadata } from "@/lib/seo/schema";
import { CategoryHubView } from "@/components/seo/CategoryHubView";

export const metadata: Metadata = buildCategoryMetadata("pdf");

export default function PdfToolsPage() {
  return <CategoryHubView categoryId="pdf" />;
}
