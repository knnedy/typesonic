import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { OfflineSupport } from "@/features/offline/offline-support";
import { ThemeProvider } from "@/features/themes/theme-provider";
import { pageMetadata, SITE } from "@/lib/site";
import { themeFonts } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  ...pageMetadata({ description: SITE.description, path: "/" }),
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  applicationName: SITE.name,
  keywords: [
    "typing test",
    "typing speed test",
    "WPM test",
    "typing practice",
    "touch typing",
    "code typing test",
    "keyboard heatmap",
  ],
  authors: [{ name: "Kennedy Mwendwa", url: "https://github.com/knnedy" }],
  creator: "Kennedy Mwendwa",
  category: "education",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  appleWebApp: { title: SITE.name, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0d" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // next-themes sets the class on <html> before React loads.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} ${themeFonts}`}>
      <head>
        {/* The saved theme, before the first paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=JSON.parse(localStorage.getItem("typesonic:settings")).state.theme;if(typeof t=="string")document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <SiteHeader />
          {children}
          <SiteFooter />
        </ThemeProvider>
        <OfflineSupport />
      </body>
    </html>
  );
}
