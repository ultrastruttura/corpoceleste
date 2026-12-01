import fs from "node:fs";
import path from "node:path";

function w(rel, body) {
  const p = path.join(process.cwd(), rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, `${body.trim()}\n`, "utf8");
}

const staticPages = [
  ["index.md.ts", "buildHomeMd"],
  ["bio.md.ts", "buildBioMd"],
  ["contatti.md.ts", "buildContattiMd"],
  ["corsi.md.ts", "buildCorsiMd"],
  ["guida-taglie.md.ts", "buildGuidaTaglieMd"],
  ["artisti.md.ts", "buildArtistiIndexMd"],
  ["news.md.ts", "buildNewsIndexMd"],
];

for (const [f, fn] of staticPages) {
  w(
    `src/pages/${f}`,
    `import type { APIRoute } from "astro";
import { ${fn}, mdGet } from "../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(${fn}("it"));`,
  );
}

for (const pathName of ["vendita", "privacy", "cookie", "recesso"]) {
  w(
    `src/pages/${pathName}.md.ts`,
    `import type { APIRoute } from "astro";
import { buildLegalStubMd, mdGet } from "../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(buildLegalStubMd("it", "${pathName}"));`,
  );
}

w(
  "src/pages/prodotto/[slug].md.ts",
  `import type { APIRoute } from "astro";
import { buildProductMd, mdGet, productMdPaths } from "../../lib/page-md";
export const prerender = true;
export const getStaticPaths = productMdPaths;
export const GET: APIRoute = ({ params }) => mdGet(buildProductMd("it", String(params.slug || "")));`,
);

w(
  "src/pages/artisti/[slug].md.ts",
  `import type { APIRoute } from "astro";
import { artistMdPaths, buildArtistMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const getStaticPaths = artistMdPaths;
export const GET: APIRoute = ({ params }) => mdGet(buildArtistMd("it", String(params.slug || "")));`,
);

w(
  "src/pages/news/[slug].md.ts",
  `import type { APIRoute } from "astro";
import { buildNewsMd, mdGet, newsMdPaths } from "../../lib/page-md";
export const prerender = true;
export const getStaticPaths = newsMdPaths;
export const GET: APIRoute = ({ params }) => mdGet(buildNewsMd("it", String(params.slug || "")));`,
);

for (const loc of ["en", "de"]) {
  const base = `src/pages/${loc}/`;
  for (const [f, fn] of staticPages) {
    w(
      `${base}${f}`,
      `import type { APIRoute } from "astro";
import { ${fn}, mdGet } from "../../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(${fn}("${loc}"));`,
    );
  }
  for (const pathName of ["vendita", "privacy", "cookie", "recesso"]) {
    w(
      `${base}${pathName}.md.ts`,
      `import type { APIRoute } from "astro";
import { buildLegalStubMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(buildLegalStubMd("${loc}", "${pathName}"));`,
    );
  }
  const dyn = [
    ["prodotto", "buildProductMd", "productMdPaths"],
    ["artisti", "buildArtistMd", "artistMdPaths"],
    ["news", "buildNewsMd", "newsMdPaths"],
  ];
  for (const [dir, fn, paths] of dyn) {
    w(
      `${base}${dir}/[slug].md.ts`,
      `import type { APIRoute } from "astro";
import { ${fn}, mdGet, ${paths} } from "../../../lib/page-md";
export const prerender = true;
export const getStaticPaths = ${paths};
export const GET: APIRoute = ({ params }) => mdGet(${fn}("${loc}", String(params.slug || "")));`,
    );
  }
}

const count = fs
  .readdirSync("src/pages", { recursive: true })
  .filter((f) => String(f).endsWith(".md.ts")).length;
console.log(`wrote ${count} md.ts routes`);
