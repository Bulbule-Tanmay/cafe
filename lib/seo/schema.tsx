import React from "react";
import { APP_CONFIG } from "@/lib/config";
import { safeJsonLd } from "@/lib/html";

// Base IDs for linked entity graph
export const SCHEMA_IDS = {
  organization: `${APP_CONFIG.baseUrl}/#organization`,
  website: `${APP_CONFIG.baseUrl}/#website`,
  software: `${APP_CONFIG.baseUrl}/#software`,
} as const;

export interface SchemaNode {
  "@context"?: string;
  "@type": string;
  "@id"?: string;
  [key: string]: unknown;
}

/**
 * Builds the canonical Organization entity for Cryemic.
 * Cryemic is not a registered legal entity yet, so no legalName is declared.
 */
export function buildOrganizationSchema(): SchemaNode {
  return {
    "@type": "Organization",
    "@id": SCHEMA_IDS.organization,
    name: "Cryemic",
    url: APP_CONFIG.baseUrl,
    founder: {
      "@type": "Person",
      name: APP_CONFIG.founder.name,
      sameAs: [APP_CONFIG.founder.linkedin, APP_CONFIG.founder.github],
    },
    logo: {
      "@type": "ImageObject",
      url: `${APP_CONFIG.baseUrl}/icons/icon-512.png`,
      width: 512,
      height: 512,
      caption: "Cryemic Logo",
    },
    email: APP_CONFIG.supportEmail,
    address: {
      "@type": "PostalAddress",
      addressLocality: APP_CONFIG.city,
      addressRegion: APP_CONFIG.region,
      addressCountry: "IN",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: APP_CONFIG.supportPhone,
        email: APP_CONFIG.supportEmail,
        contactType: "customer support",
        areaServed: "IN",
        availableLanguage: ["en", "hi"],
      },
    ],
    sameAs: [APP_CONFIG.founder.linkedin, APP_CONFIG.founder.github],
  };
}

/**
 * Builds the WebSite entity with search action and publisher link.
 */
export function buildWebSiteSchema(): SchemaNode {
  return {
    "@type": "WebSite",
    "@id": SCHEMA_IDS.website,
    url: APP_CONFIG.baseUrl,
    name: APP_CONFIG.name,
    description:
      "Modern POS and QR code table ordering platform tailored for Indian cafés and restaurants.",
    publisher: {
      "@id": SCHEMA_IDS.organization,
    },
    inLanguage: "en-IN",
  };
}

/**
 * Builds the SoftwareApplication entity reflecting the Starter plan (₹499/mo GST-inclusive).
 */
export function buildSoftwareApplicationSchema(): SchemaNode {
  return {
    "@type": "SoftwareApplication",
    "@id": SCHEMA_IDS.software,
    name: APP_CONFIG.name,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "Point of Sale & QR Table Ordering SaaS",
    operatingSystem: "Web Browser, iOS 16.4+, Android, macOS, Windows",
    url: APP_CONFIG.baseUrl,
    description:
      "All-in-one café and restaurant operating system in India offering lock-screen Web Push notification marketing, frictionless table QR ordering, statutory 50/50 CGST & SGST billing, and 0% commission dynamic UPI QR settlement.",
    offers: {
      "@type": "Offer",
      price: "499",
      priceCurrency: "INR",
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
      seller: {
        "@id": SCHEMA_IDS.organization,
      },
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: "499",
        priceCurrency: "INR",
        unitText: "MONTH",
        valueAddedTaxIncluded: true,
      },
    },
    featureList: [
      "Direct Web Push Marketing to Diner Lock-Screens",
      "Frictionless Table QR Code Ordering (No App Required)",
      "Statutory Indian GST Invoicing (50/50 CGST & SGST)",
      "Dynamic NPCI UPI QR Codes for 0% Commission Settlement",
      "Real-Time Kitchen Display System (KDS) with Audio Chimes",
      "Recipe Ingredient Deduction & Low-Stock Alerts",
      "Multi-Tenant PostgreSQL Row-Level Security Isolation",
    ],
    provider: {
      "@id": SCHEMA_IDS.organization,
    },
  };
}

/**
 * Builds FAQPage schema. Visible text on page MUST match exactly.
 */
export function buildFaqPageSchema(
  faqs: Array<{ question: string; answer: string }>,
  pageUrl: string
): SchemaNode {
  return {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * Builds BreadcrumbList schema with linked items.
 */
export function buildBreadcrumbSchema(
  items: Array<{ name: string; url?: string; href?: string }>,
  pageUrl: string
): SchemaNode {
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: items.map((item, index) => {
      const targetUrl = item.url || item.href || "";
      return {
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: targetUrl.startsWith("http")
          ? targetUrl
          : `${APP_CONFIG.baseUrl}${targetUrl.startsWith("/") ? targetUrl : `/${targetUrl}`}`,
      };
    }),
  };
}

/**
 * Builds BlogPosting schema for editorial articles.
 */
export function buildBlogPostingSchema({
  title,
  description,
  url,
  datePublished,
  dateModified,
  authorName = APP_CONFIG.founder.name,
  authorUrl = `${APP_CONFIG.baseUrl}/about`,
  image = `${APP_CONFIG.baseUrl}/og-image.png`,
}: {
  title: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  authorName?: string;
  authorUrl?: string;
  image?: string;
}): SchemaNode {
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: title,
    description: description,
    url: url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    datePublished: datePublished,
    dateModified: dateModified,
    inLanguage: "en-IN",
    image: image,
    author: {
      "@type": "Person",
      name: authorName,
      jobTitle: "Founder & Software Architect",
      url: authorUrl,
      worksFor: {
        "@id": SCHEMA_IDS.organization,
      },
    },
    publisher: {
      "@id": SCHEMA_IDS.organization,
    },
  };
}

/**
 * Builds HowTo schema for procedural guides.
 */
export function buildHowToSchema({
  name,
  description,
  url,
  steps,
  totalTime,
}: {
  name: string;
  description: string;
  url: string;
  steps: Array<{ name: string; text: string; url?: string }>;
  totalTime?: string;
}): SchemaNode {
  return {
    "@type": "HowTo",
    "@id": `${url}#howto`,
    name: name,
    description: description,
    totalTime: totalTime || "PT5M",
    step: steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
      url: step.url || `${url}#step-${index + 1}`,
    })),
  };
}

/**
 * Safe JSON-LD script component that serializes the schema graph.
 * Uses safeJsonLd from lib/html.ts to prevent HTML and script breakout vulnerabilities.
 */
export function JsonLd({
  graph,
}: {
  graph: SchemaNode | SchemaNode[];
}) {
  const nodes = Array.isArray(graph) ? graph : [graph];

  const payload = {
    "@context": "https://schema.org",
    "@graph": nodes,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLd(payload) }}
    />
  );
}