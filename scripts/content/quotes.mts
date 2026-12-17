/** Sections whose quotes are doubtful, or not by the person at all. */
const SKIPPED =
  /misattribut|disputed|dubious|spurious|unsourced|attributed|about|external|see also|references|notes|sources|criticism|last words/i;

/**
 * The quotes on a Wikiquote page. They are first-level bullets, with the
 * source in a bullet below or in the heading above.
 */
export function toQuotes(wikitext: string): string[] {
  const lines = wikitext.replace(/<!--[\s\S]*?-->/g, "").split("\n");
  const quotes: string[] = [];
  let skipLevel = 0;
  let level = 0;
  lines.forEach((line, i) => {
    const heading = line.match(/^(=+)\s*(.+?)\s*=+\s*$/);
    if (heading) {
      level = heading[1].length;
      if (skipLevel === 0 || level <= skipLevel) {
        skipLevel = SKIPPED.test(heading[2]) ? level : 0;
      }
      return;
    }
    const quote = line.match(/^\*(?![*:])\s*(.+)$/)?.[1];
    const sourced = level > 2 || /^\*[*:]/.test(lines[i + 1] ?? "");
    if (!quote || skipLevel > 0 || !sourced) return;
    // Line breaks mean verse, which reads badly on one line.
    if (/<br|<poem|\{\{/i.test(quote)) return;
    quotes.push(withoutMarkup(quote));
  });
  return quotes;
}

function withoutMarkup(text: string): string {
  return text
    .replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/\[https?:\S+ ([^\]]*)\]/g, "$1")
    .replace(/'{2,}/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&mdash;/g, "\u2014")
    .replace(/&ndash;/g, "\u2013")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}
