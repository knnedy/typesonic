import {
  Archivo,
  Courier_Prime,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Instrument_Sans,
  Lexend,
  Manrope,
  Martian_Mono,
  Newsreader,
  Nunito,
  Outfit,
  Space_Mono,
} from "next/font/google";

// The themes' interface and typing fonts. Not preloaded: only the chosen
// theme's fonts download. next/font needs every option written out.
const archivo = Archivo({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-archivo",
});
const martian = Martian_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-martian",
});
const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
});
const courier = Courier_Prime({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: ["400", "700"],
  variable: "--font-courier",
});
const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-manrope",
});
const lexend = Lexend({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-lexend",
});
const nunito = Nunito({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-nunito",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
});
const instrument = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-instrument",
});
const newsreader = Newsreader({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-newsreader",
});
const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-outfit",
});
const space = Space_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: ["400", "700"],
  variable: "--font-space",
});

export const themeFonts = [
  archivo,
  martian,
  plexSans,
  courier,
  manrope,
  lexend,
  nunito,
  plexMono,
  instrument,
  newsreader,
  outfit,
  space,
]
  .map((font) => font.variable)
  .join(" ");
