import { TEXT_LANGUAGES } from "@/features/content/choices";
import manifest from "@/features/content/manifest.json";
import { SAMPLE_NAMES, SOUND_PACK_IDS, sampleUrl } from "@/features/sounds/packs";

export const dynamic = "force-static";

const otherLanguage = new RegExp(`-(${Object.keys(TEXT_LANGUAGES).join("|")})$`);

/** What the service worker saves on the first visit, so the app works offline. */
export function GET() {
  const sounds = SOUND_PACK_IDS.flatMap((pack) =>
    SAMPLE_NAMES.map((name) => sampleUrl(pack, name))
  );
  // One file per English set; others are saved as they are used.
  const texts = Object.keys(manifest.chunks)
    .filter((set) => !otherLanguage.test(set))
    .map((set) => `/content/${set}/0.json`);
  return Response.json({ pages: ["/", "/history", "/about"], files: [...sounds, ...texts] });
}
