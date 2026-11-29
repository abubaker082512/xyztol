import { describe, expect, it } from "vitest";
import { TOOLS, TOOLS_BY_ID } from "@/config/tools";
import { buildHomeJsonLd, buildToolJsonLd } from "@/lib/seo/schema";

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

  it("generates complete JSON-LD schemas for home and every tool", () => {
    const home = buildHomeJsonLd();
    expect(home.length).toBe(2);

    for (const tool of TOOLS) {
      const ld = buildToolJsonLd(tool);
      expect(ld.length).toBe(4);
      expect(ld[0]["@type"]).toBe("WebApplication");
      expect(ld[3]["@type"]).toBe("FAQPage");
    }
  });
});
