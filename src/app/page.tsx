import type { Metadata } from "next";
import TypingTest from "@/features/typing-test/typing-test";
import { pageMetadata, SITE } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  description: SITE.description,
  path: "/",
});

// Tells search engines what the app is. Only facts the app backs up.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      name: SITE.name,
      url: SITE.url,
      inLanguage: "en",
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE.url}/#app`,
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "Typing speed and accuracy test from 15 to 120 seconds",
        "Prose from books and Wikipedia, quotes and code in six languages",
        "Recorded mechanical keyboard sounds",
        "Per-key accuracy and speed heatmap",
        "Practice on your weakest keys",
        "Race the ghost of your personal best",
        "Dvorak, Colemak and Workman layouts",
        "No account: results stay in your browser",
      ],
      image: `${SITE.url}/opengraph-image`,
    },
  ],
};

export default function HomePage() {
  return (
    <main className="flex-1 pt-[clamp(1.5rem,6vh,4rem)] pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <h1 className="sr-only">Typing speed test</h1>
      <TypingTest />
    </main>
  );
}
