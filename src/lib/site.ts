import type { Metadata } from "next";

export const SITE = {
  name: "TypeSonic",
  url: "https://typesonic.vercel.app",
  title: "TypeSonic: a typing speed test with real books and code",
  description:
    "A free typing speed test and trainer. Type real books, quotes and code in six languages, hear recorded mechanical keyboards, and see which keys slow you down. No account needed.",
} as const;

// A page's own Open Graph replaces the root's, share image included.
const IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "TypeSonic: a typing test that feels good to type in, above a half-typed line",
};

/** Title, description and the matching canonical, Open Graph and X cards. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const shown = title ? `${title} | ${SITE.name}` : SITE.title;
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: "en_US",
      url: path,
      title: shown,
      description,
      images: [IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: shown,
      description,
      images: [IMAGE],
    },
  };
}
