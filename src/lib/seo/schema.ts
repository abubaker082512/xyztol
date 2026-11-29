import { SITE_CONFIG } from "@/config/site";
import type { ToolDefinition } from "@/config/tools";

export function buildHomeJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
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
      url: SITE_CONFIG.url,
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
