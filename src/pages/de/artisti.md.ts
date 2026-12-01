import type { APIRoute } from "astro";
import { buildArtistiIndexMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(buildArtistiIndexMd("de"));
