import type { VercelRequest, VercelResponse } from "@vercel/node";
import { abuseLimit } from "../server/abuse-limit.js";
import { listLiveCatalogProducts } from "../server/live-catalog.js";
import { checkSiteOrigin, cors, json } from "../server/portal/http.js";

/**
 * Live on-hand stock for the shop UI (minimal payload — no titles).
 * Soft-fails bad Origin/Sec-Fetch with empty products (keeps build-time catalog; avoids PSI 403 noise).
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return json(res, 405, { error: "Method not allowed" });

  if (!checkSiteOrigin(req).ok) {
    res.setHeader("Cache-Control", "private, max-age=30");
    return json(res, 200, { products: [], at: new Date().toISOString() });
  }

  const limited = await abuseLimit(req, "live-stock", 30, 15 * 60);
  if (!limited.ok) {
    if (limited.unavailable) {
      return json(res, 503, { error: "Service unavailable", retryAfterSec: limited.retryAfterSec });
    }
    return json(res, 429, { error: "Too many requests", retryAfterSec: limited.retryAfterSec });
  }

  try {
    if (!(process.env.GITHUB_TOKEN || "").trim()) {
      return json(res, 503, { error: "Stock API unavailable" });
    }
    const products = (await listLiveCatalogProducts()).map((p) => ({
      id: p.id,
      stock: p.stock,
      status: p.status,
      price: p.price,
    }));
    res.setHeader("Cache-Control", "private, max-age=30");
    return json(res, 200, { products, at: new Date().toISOString() });
  } catch (err) {
    console.error("live-stock", err);
    return json(res, 500, { error: "Could not load stock" });
  }
}
