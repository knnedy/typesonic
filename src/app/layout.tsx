import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/features/themes/theme-provider";
import "./globals.css";

const description =
  "Timed typing tests with live feedback, history and personal bests. Practise with prose or real code.";

export const metadata: Metadata = {
  metadataBase: new URL("https://typesonic.vercel.app"),
  title: { default: "TypeSonic: typing speed test", template: "%s | TypeSonic" },
  description,
  openGraph: { siteName: "TypeSonic", type: "website", description },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // next-themes sets the class on <html> before React loads.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SiteHeader />
          {children}
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
