import React from "react";
import { heroPhotoUrl, siteUrl } from "./data/home";
import { getVinylRoomPreviewData } from "./lib/vinyl-preview";
import HomePageClient from "./modules/home-page/HomePageClient";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Yanchenhao's Corner",
      description:
        "A scrapbook-style personal portfolio for Yanchenhao, a frontend engineer who loves building interactive web experiences, traveling, photography, and music.",
      inLanguage: "en",
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Yanchenhao",
      alternateName: ["Chenhao", "Yan Chenhao"],
      jobTitle: "Frontend Engineer",
      url: siteUrl,
      image: `${siteUrl}${heroPhotoUrl}`,
      sameAs: ["https://github.com/John516csd"],
      knowsAbout: [
        "Frontend development",
        "React",
        "Next.js",
        "Interactive web experiences",
        "Photography",
        "Travel",
        "Music",
      ],
    },
    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}/#profile`,
      url: siteUrl,
      name: "Yanchenhao's Corner",
      dateModified: "2026-07-02",
      mainEntity: {
        "@id": `${siteUrl}/#person`,
      },
    },
  ],
};

export default function Page() {
  const vinylPreview = getVinylRoomPreviewData();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <HomePageClient vinylPreview={vinylPreview} />
    </>
  );
}
