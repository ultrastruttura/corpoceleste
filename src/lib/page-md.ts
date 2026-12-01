/**
 * Clean markdown mirrors of key public pages (llmstxt.org).
 * Served as /page.md next to /page/ HTML.
 */

import { artistName, artists } from "../data/artists";
import { bioField, bioPage } from "../data/bio";
import { news, newsField } from "../data/news";
import {
  productBySlug,
  productDescription,
  productSeoDescription,
  products,
} from "../data/products";
import { localizedSetting } from "../data/settings";
import { site } from "../data/site";
import { upcomingWorkshops } from "../data/workshops";
import type { Locale } from "../i18n/locales";
import { ui } from "../i18n/dict";
import { discoveryArtists, discoveryProducts } from "./discovery";
import { brandSummaryMarkdown, llmsTxtUrl, mdAbs, markdownResponse } from "./llms";
import { note, stripMarkdownLinks } from "./llms-format";

export { markdownResponse, mdAbs };

function htmlTwin(locale: Locale, path = "") {
  const clean = path.replace(/^\/+|\/+$/g, "");
  if (!clean) return `HTML: ${mdAbs(locale, "").replace(/index\.md$/, "")}`;
  return `HTML: ${mdAbs(locale, clean).replace(/\.md$/, "/")}`;
}

function pageHeader(locale: Locale, title: string, path = "") {
  return [
    `# ${title}`,
    "",
    htmlTwin(locale, path),
    `Markdown: ${mdAbs(locale, path)}`,
    "",
  ].join("\n");
}

export function buildHomeMd(locale: Locale) {
  const dict = ui[locale];
  const meta = localizedSetting("metaDescription", locale) || dict.meta.description;
  const homeLede = localizedSetting("homeLede", locale) || dict.home.lede;
  const listed = discoveryProducts().sort((a, b) =>
    a.title.localeCompare(b.title, locale),
  );
  return [
    pageHeader(locale, "Corpoceleste", ""),
    `> ${note(meta)}`,
    "",
    brandSummaryMarkdown(locale),
    "",
    note(homeLede),
    "",
    "## Shop",
    "",
    ...listed.map(
      (p) => `- [${p.title}](${mdAbs(locale, `prodotto/${p.slug}`)}) · ${p.price} €`,
    ),
    "",
    "## Links",
    "",
    `- [${dict.nav.bio}](${mdAbs(locale, "bio")})`,
    `- [${dict.nav.artists}](${mdAbs(locale, "artisti")})`,
    `- [${dict.nav.news}](${mdAbs(locale, "news")})`,
    `- [${dict.nav.contact}](${mdAbs(locale, "contatti")})`,
    `- [${dict.nav.workshops}](${mdAbs(locale, "corsi")})`,
    `- [llms.txt](${llmsTxtUrl(locale)})`,
    "",
  ].join("\n");
}

export function buildBioMd(locale: Locale) {
  const body = note(stripMarkdownLinks(bioField("body", locale)));
  return [
    pageHeader(locale, `Bio — ${bioPage.name}`, "bio"),
    body || "",
    "",
    brandSummaryMarkdown(locale),
    "",
    `Contact: ${site.email}`,
    "",
  ].join("\n");
}

export function buildContattiMd(locale: Locale) {
  const dict = ui[locale];
  return [
    pageHeader(locale, dict.contact.title, "contatti"),
    `- Email: ${site.email}`,
    site.indirizzo ? `- Studio: ${site.indirizzo}` : "",
    site.instagram ? `- Instagram: ${site.instagram}` : "",
    "",
    `## ${dict.contact.linksTitle}`,
    "",
    dict.contact.previousShop
      ? `- CORPOC (2012–2019): ${site.corpoc || "https://ccoorrppoocc.wordpress.com/"} — ${dict.contact.previousShop}`
      : "",
    dict.contact.paintings && site.ultrastruttura
      ? `- ${dict.contact.paintings}: ${site.ultrastruttura}`
      : "",
    "",
  ]
    .filter((l) => l !== "")
    .join("\n");
}

export function buildCorsiMd(locale: Locale) {
  const dict = ui[locale];
  const lines = [
    pageHeader(locale, dict.workshops.title, "corsi"),
    note(dict.workshops.intro.replace(/\n+/g, " ")),
    "",
    `## ${dict.workshops.upcoming}`,
    "",
  ];
  if (!upcomingWorkshops.length) {
    lines.push(note(dict.workshops.upcomingEmpty), "");
  } else {
    for (const w of upcomingWorkshops) {
      const noteBit = w.note ? ` — ${w.note}` : "";
      const link = w.signupUrl ? ` · ${w.signupUrl}` : "";
      lines.push(`- ${w.when} — ${w.where} (${w.organizer})${noteBit}${link}`);
    }
    lines.push("");
  }
  lines.push(
    `## ${dict.workshops.waitlist}`,
    "",
    note(dict.workshops.waitlistBody),
    "",
    `## ${dict.workshops.onSite}`,
    "",
    note(dict.workshops.onSiteBody),
    "",
  );
  return lines.join("\n");
}

export function buildGuidaTaglieMd(locale: Locale) {
  const dict = ui[locale];
  return [
    pageHeader(locale, dict.sizeGuide.title, "guida-taglie"),
    `## ${dict.sizeGuide.howTitle}`,
    "",
    note(dict.sizeGuide.howBody),
    "",
    `- ${dict.sizeGuide.howChest}`,
    `- ${dict.sizeGuide.howLength}`,
    "",
    note(dict.sizeGuide.tipLabel),
    note(dict.sizeGuide.tipRegular),
    "",
    `### ${dict.sizeGuide.faqMeasureQ}`,
    "",
    note(dict.sizeGuide.faqMeasureA),
    "",
    `### ${dict.sizeGuide.faqBetweenQ}`,
    "",
    note(dict.sizeGuide.faqBetweenA),
    "",
    `### ${dict.sizeGuide.faqUnitQ}`,
    "",
    note(dict.sizeGuide.faqUnitA),
    "",
  ].join("\n");
}

export function buildArtistiIndexMd(locale: Locale) {
  const listed = discoveryArtists();
  const dict = ui[locale];
  return [
    pageHeader(locale, dict.artists.title, "artisti"),
    ...listed.map((a) => {
      const desc = note(
        a.seoDescription[locale] || a.seoDescription.it || a.bio[locale] || a.name,
      );
      return `- [${a.name}](${mdAbs(locale, `artisti/${a.slug}`)}): ${desc}`;
    }),
    "",
  ].join("\n");
}

export function buildArtistMd(locale: Locale, slug: string) {
  const a = artists.find((x) => x.slug === slug);
  if (!a) return null;
  const bio = note(a.bio[locale] || a.bio.it || "");
  const seo = note(a.seoDescription[locale] || a.seoDescription.it || "");
  const linked = discoveryProducts().filter((p) => p.artistId === a.id);
  const lines = [
    pageHeader(locale, a.name, `artisti/${a.slug}`),
    seo && seo !== bio.slice(0, seo.length) ? `${seo}\n` : "",
    bio,
    "",
    a.instagram ? `Instagram: ${a.instagram}` : "",
    "",
    "## Products",
    "",
    ...(linked.length
      ? linked.map((p) => `- [${p.title}](${mdAbs(locale, `prodotto/${p.slug}`)})`)
      : ["(none)"]),
    "",
  ];
  return lines.filter((l) => l !== "").join("\n");
}

export function buildProductMd(locale: Locale, slug: string) {
  const p = productBySlug(slug);
  if (!p) return null;
  const artist = artistName(p.artistId);
  const seo = note(productSeoDescription(p, locale));
  const body = note(stripMarkdownLinks(productDescription(p, locale)));
  return [
    pageHeader(locale, p.title, `prodotto/${p.slug}`),
    seo,
    "",
    body && body !== seo ? `${body}\n` : "",
    `- Artist: ${artist}`,
    `- Price: ${p.price} €`,
    `- Status: ${p.status}`,
    p.composition ? `- Composition: ${p.composition}` : "",
    p.colorName ? `- Color: ${p.colorName}` : "",
    p.sizes?.length ? `- Sizes: ${p.sizes.join(", ")}` : "",
    "",
  ]
    .filter((l) => l !== "")
    .join("\n");
}

export function buildNewsIndexMd(locale: Locale) {
  const dict = ui[locale];
  const lines = [pageHeader(locale, dict.news.title, "news")];
  for (const n of [...news].sort((a, b) => b.date.localeCompare(a.date))) {
    const title = newsField(n, locale, "title");
    const excerpt = note(newsField(n, locale, "excerpt"));
    lines.push(`- [${title}](${mdAbs(locale, `news/${n.slug}`)}): ${n.date} — ${excerpt}`);
  }
  lines.push("");
  return lines.join("\n");
}

export function buildNewsMd(locale: Locale, slug: string) {
  const n = news.find((x) => x.slug === slug);
  if (!n) return null;
  const title = newsField(n, locale, "title");
  const excerpt = note(newsField(n, locale, "excerpt"));
  const body = note(stripMarkdownLinks(newsField(n, locale, "body")));
  return [
    pageHeader(locale, title, `news/${n.slug}`),
    `Date: ${n.date}`,
    "",
    excerpt,
    "",
    body,
    "",
  ].join("\n");
}

export function buildLegalStubMd(
  locale: Locale,
  path: "vendita" | "privacy" | "cookie" | "recesso",
) {
  const dict = ui[locale];
  const block =
    path === "vendita"
      ? dict.terms
      : path === "privacy"
        ? dict.privacy
        : path === "cookie"
          ? dict.cookiePolicy
          : dict.withdrawal;
  return [
    pageHeader(locale, block.title, path),
    note(block.lede || ""),
    "",
    `Full legal text: ${mdAbs(locale, path).replace(/\.md$/, "/")}`,
    "",
  ].join("\n");
}

export function mdGet(body: string | null) {
  if (!body) return new Response("Not found", { status: 404 });
  return markdownResponse(body);
}

export function productMdPaths() {
  return products.map((p) => ({ params: { slug: p.slug } }));
}

export function artistMdPaths() {
  return artists.map((a) => ({ params: { slug: a.slug } }));
}

export function newsMdPaths() {
  return news.map((n) => ({ params: { slug: n.slug } }));
}
