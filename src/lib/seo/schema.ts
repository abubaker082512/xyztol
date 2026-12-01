import type { Metadata } from "next";
import { SITE_CONFIG, TOOL_CATEGORIES, type CategoryMeta, type ToolCategoryId } from "@/config/site";
import type { ToolDefinition } from "@/config/tools";
import type { BlogPost } from "@/config/blog";

export function buildCategoryMetadata(categoryId: ToolCategoryId): Metadata {
  const cat = TOOL_CATEGORIES.find((c) => c.id === categoryId)!;
  const url = `${SITE_CONFIG.url}/${cat.slug}`;
  return {
    title: cat.seoTitle,
    description: cat.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: cat.seoTitle,
      description: cat.seoDescription,
      siteName: SITE_CONFIG.name,
      images: [
        {
          url: "/logo/logo-stacked.png",
          width: 1024,
          height: 507,
          alt: cat.label,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: cat.seoTitle,
      description: cat.seoDescription,
      images: ["/logo/logo-stacked.png"],
    },
  };
}

export function buildHomeJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_CONFIG.name,
      url: `${SITE_CONFIG.url}/`,
      description: SITE_CONFIG.description,
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_CONFIG.url}/?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
      creator: {
        "@type": "Organization",
        name: SITE_CONFIG.creator.name,
        url: SITE_CONFIG.creator.url,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${SITE_CONFIG.name} — All Free PDF, Image, Design & QR Tools`,
      url: `${SITE_CONFIG.url}/`,
      description: SITE_CONFIG.description,
      publisher: {
        "@type": "Organization",
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.url,
        logo: `${SITE_CONFIG.url}/logo/logo-icon.png`,
      },
    },
  ];
}

export function buildCategoryJsonLd(cat: CategoryMeta, tools: ToolDefinition[]) {
  const catUrl = `${SITE_CONFIG.url}/${cat.slug}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: cat.label,
      url: catUrl,
      description: cat.seoDescription,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: tools.map((t, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: t.name,
          url: `${SITE_CONFIG.url}/${t.slug}`,
        })),
      },
      publisher: {
        "@type": "Organization",
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.url,
        logo: `${SITE_CONFIG.url}/logo/logo-icon.png`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SITE_CONFIG.url}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: cat.label,
          item: catUrl,
        },
      ],
    },
  ];
}

export function buildToolJsonLd(tool: ToolDefinition) {
  const pageUrl = `${SITE_CONFIG.url}/${tool.slug}`;

  return [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: tool.name,
      url: pageUrl,
      description: tool.seoDescription,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (Web Browser)",
      browserRequirements: "Requires JavaScript and HTML5",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      creator: {
        "@type": "Organization",
        name: SITE_CONFIG.creator.name,
        url: SITE_CONFIG.creator.url,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.url,
        logo: `${SITE_CONFIG.url}/logo/logo-icon.png`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: SITE_CONFIG.url,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: tool.shortName,
          item: pageUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `How to use ${tool.name}`,
      description: tool.seoDescription,
      step: tool.howToSteps.map((s, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        name: s.name,
        text: s.text,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: tool.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ];
}

export function buildBlogIndexJsonLd(posts: BlogPost[]) {
  const blogUrl = `${SITE_CONFIG.url}/blog`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: `${SITE_CONFIG.name} Guides, Comparisons & Tutorials`,
      url: blogUrl,
      description:
        "Guides, benchmarks, and comparisons covering browser-based PDF editing, image compression, QR codes, PSD/SVG conversion, and Core Web Vitals.",
      blogPost: posts.map((p) => ({
        "@type": "BlogPosting",
        headline: p.title,
        url: `${SITE_CONFIG.url}/blog/${p.slug}`,
        datePublished: p.publishedAt,
        dateModified: p.updatedAt,
      })),
      publisher: {
        "@type": "Organization",
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.url,
        logo: `${SITE_CONFIG.url}/logo/logo-icon.png`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.url}/` },
        { "@type": "ListItem", position: 2, name: "Blog & Guides", item: blogUrl },
      ],
    },
  ];
}

export function buildBlogPostJsonLd(post: BlogPost) {
  const postUrl = `${SITE_CONFIG.url}/blog/${post.slug}`;
  const blocks: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.seoDescription,
      url: postUrl,
      mainEntityOfPage: postUrl,
      image: `${SITE_CONFIG.url}/logo/logo-stacked.png`,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: {
        "@type": "Organization",
        name: SITE_CONFIG.creator.name,
        url: SITE_CONFIG.creator.url,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.url,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_CONFIG.url}/logo/logo-icon.png`,
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.url}/` },
        { "@type": "ListItem", position: 2, name: "Blog & Guides", item: `${SITE_CONFIG.url}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: postUrl },
      ],
    },
  ];

  if (post.faqs.length > 0) {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  return blocks;
}
