import { describe, expect, it } from "vitest";
import { TOOL_CATEGORIES } from "@/config/site";
import { TOOLS, TOOLS_BY_ID, getToolsByCategory } from "@/config/tools";
import {
  buildCategoryJsonLd,
  buildCategoryMetadata,
  buildHomeJsonLd,
  buildToolJsonLd,
} from "@/lib/seo/schema";
import sitemap from "@/app/sitemap";

describe("TOOLS catalog and SEO schemas", () => {
  it("has 25 unique tool slugs and IDs", () => {
    expect(TOOLS.length).toBe(25);
    const slugs = new Set(TOOLS.map((t) => t.slug));
    const ids = new Set(TOOLS.map((t) => t.id));
    expect(slugs.size).toBe(TOOLS.length);
    expect(ids.size).toBe(TOOLS.length);
  });

  it("has valid relatedIds referencing existing tools", () => {
    for (const tool of TOOLS) {
      for (const rel of tool.relatedIds) {
        expect(TOOLS_BY_ID[rel], `${tool.id} references missing ${rel}`).toBeDefined();
      }
    }
  });

  it("generates complete JSON-LD schemas for home, categories, and every tool", () => {
    const home = buildHomeJsonLd();
    expect(home.length).toBe(2);

    for (const cat of TOOL_CATEGORIES) {
      const catMeta = buildCategoryMetadata(cat.id);
      expect(catMeta.alternates?.canonical).toBe(`https://freetechtools.online/${cat.slug}`);
      const catLd = buildCategoryJsonLd(cat, getToolsByCategory(cat.id));
      expect(catLd.length).toBe(2);
      expect(catLd[0]["@type"]).toBe("CollectionPage");
      expect(catLd[1]["@type"]).toBe("BreadcrumbList");
    }

    for (const tool of TOOLS) {
      const ld = buildToolJsonLd(tool);
      expect(ld.length).toBe(4);
      expect(ld[0]["@type"]).toBe("WebApplication");
      expect(ld[3]["@type"]).toBe("FAQPage");
    }
  });

  it("generates 34 unique canonical URLs in sitemap.xml", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(entries.length).toBe(34);
    expect(new Set(urls).size).toBe(34);
    expect(urls).toContain("https://freetechtools.online/");
    expect(urls).toContain("https://freetechtools.online/merge-pdf");
    expect(urls).toContain("https://freetechtools.online/qr-code-generator");
  });
});
