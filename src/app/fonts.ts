import {
  DM_Mono,
  Fira_Code,
  IBM_Plex_Mono,
  JetBrains_Mono,
  Red_Hat_Mono,
  Space_Mono,
} from "next/font/google";

// Typing fonts of the themes. Not preloaded: only the chosen one downloads.
// next/font needs every option written out in each call.
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-jetbrains",
});
const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: ["400", "500"],
  variable: "--font-plex",
});
const redhat = Red_Hat_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-redhat",
});
const dm = DM_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: ["400", "500"],
  variable: "--font-dm",
});
const fira = Fira_Code({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-fira",
});
const space = Space_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: ["400", "700"],
  variable: "--font-space",
});

export const themeFonts = [jetbrains, plex, redhat, dm, fira, space]
  .map((font) => font.variable)
  .join(" ");
