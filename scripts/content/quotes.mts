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

/**
 * Quotes on Spanish, French or German Wikiquote. Spanish and German pages put
 * each in quote marks at the start of a bullet, French ones in a template.
 */
export function toQuotesIn(wikitext: string, skipped: RegExp): string[] {
  const lines = wikitext.replace(/<!--[\s\S]*?-->/g, "").split("\n");
  const kept: string[] = [];
  let skipLevel = 0;
  for (const line of lines) {
    const heading = line.match(/^(=+)\s*(.+?)\s*=+\s*$/);
    if (heading) {
      const level = heading[1].length;
      if (skipLevel === 0 || level <= skipLevel) {
        skipLevel = skipped.test(heading[2]) ? level : 0;
      }
    } else if (skipLevel === 0) {
      kept.push(line);
    }
  }
  const quotes: string[] = [];
  for (const line of kept) {
    const bullet = line.match(/^\*(?![*:])\s*(?:'')?[«"„»](.+?)[»"“«](?:'')?(.*)$/);
    // A source after the quote: a reference, a dash or a title.
    if (bullet && /\S/.test(bullet[2])) quotes.push(bullet[1]);
  }
  for (const template of templates(kept.join("\n"), "citation")) {
    const named = template.find((part) => /^\s*citation\s*=/i.test(part));
    const text = named?.replace(/^\s*citation\s*=/i, "") ?? template[0];
    if (text) quotes.push(text);
  }
  return quotes
    .filter((quote) => !/<br|<poem|\{\{| \/\/ /i.test(quote))
    .map((quote) => withoutMarkup(quote).trim());
}

/** The parameters of each `{{name|...}}`, with nested templates kept whole. */
function templates(text: string, name: string): string[][] {
  const found: string[][] = [];
  const start = new RegExp(`\\{\\{\\s*${name}\\s*\\|`, "gi");
  for (const match of text.matchAll(start)) {
    const parts = [""];
    let depth = 0;
    for (let i = match.index + match[0].length; i < text.length; i++) {
      const pair = text.slice(i, i + 2);
      if (pair === "{{" || pair === "[[") depth++;
      if ((pair === "}}" || pair === "]]") && depth > 0) depth--;
      else if (pair === "}}") {
        found.push(parts);
        break;
      }
      if (text[i] === "|" && depth === 0) parts.push("");
      else parts[parts.length - 1] += text[i];
      if (pair === "{{" || pair === "[[" || pair === "}}" || pair === "]]") {
        parts[parts.length - 1] += text[i + 1];
        i++;
      }
    }
  }
  return found;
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
