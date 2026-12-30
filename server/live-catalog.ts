/** Live product stock/price snapshot from GitHub Contents API. */

import matter from "gray-matter";
import { parseProductFrontmatter } from "../src/lib/product-frontmatter.js";
import { getRuntimeStockMap } from "./stock/runtime-stock.js";

export type LiveCatalogProduct = {
  id: string;
  title: string;
  /** On-hand qty after Turso overlay (orders / holds). */
  stock: Record<string, number>;
  /** Seed qty from Tina frontmatter (pre-sale baseline). */
  tinaStock: Record<string, number>;
  status: string;
  price: number;
  artistSlug: string;
};

function repoParts() {
  const full = process.env.GITHUB_REPO || "ultrastruttura/corpoceleste";
  const [owner, name] = full.split("/");
  return { owner, name, branch: process.env.GITHUB_BRANCH || "main" };
}

function artistSlugFromRef(ref: unknown): string {
  if (ref == null || ref === "") return "";
  const s = String(ref).trim();
  if (!s || s === "null" || s === "undefined") return "";
  const match = s.match(/artists\/([^/]+?)(?:\.md)?$/);
  return match?.[1] ?? s;
}

const CATALOG_TTL_MS = 30_000;
let catalogCache: { at: number; products: Omit<LiveCatalogProduct, "stock">[] } | null = null;

async function loadGithubCatalog(): Promise<Omit<LiveCatalogProduct, "stock">[]> {
  if (catalogCache && Date.now() - catalogCache.at < CATALOG_TTL_MS) return catalogCache.products;
  const { owner, name, branch } = repoParts();
  const listRes = await fetch(
    `https://api.github.com/repos/${owner}/${name}/contents/content/products?ref=${encodeURIComponent(branch)}`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    },
  );
  if (!listRes.ok) throw new Error(`Could not list products (${listRes.status})`);
  const files = (await listRes.json()) as Array<{ name?: string; download_url?: string }>;
  const mdFiles = files.filter((f) => f.name?.endsWith(".md") && f.download_url);
  const products = await Promise.all(
    mdFiles.map(async (f) => {
      const id = String(f.name).replace(/\.md$/, "");
      const response = await fetch(String(f.download_url));
      if (!response.ok) throw new Error(`Product ${id} unavailable (${response.status})`);
      const raw = await response.text();
      const { data } = matter(raw);
      const core = parseProductFrontmatter(data as Record<string, unknown>, id);
      const hasStock = Object.keys(data).some((key) => /^stock(?:Qty|[A-Z]+)?$/.test(key));
      if (!data.title || !Number.isFinite(core.price) || core.price <= 0 || !hasStock) {
        throw new Error(`Invalid product data: ${id}`);
      }
      return {
        id,
        title: core.title || id,
        tinaStock: { ...core.stock },
        status: core.status,
        price: core.price,
        artistSlug: artistSlugFromRef((data as Record<string, unknown>).artist),
      };
    }),
  );
  catalogCache = { at: Date.now(), products };
  return products;
}

export async function listLiveCatalogProducts(): Promise<LiveCatalogProduct[]> {
  if (!(process.env.GITHUB_TOKEN || "").trim()) {
    throw new Error("GITHUB_TOKEN missing");
  }
  const cached = await loadGithubCatalog();
  return Promise.all(
    cached.map(async (product) => {
      const overlay = await getRuntimeStockMap(product.id, product.tinaStock);
      const stock = { ...product.tinaStock };
      for (const [size, qty] of Object.entries(overlay)) {
        stock[size] = qty;
      }
      return { ...product, stock };
    }),
  );
}
