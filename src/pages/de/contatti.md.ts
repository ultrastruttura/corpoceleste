import type { APIRoute } from "astro";
import { buildContattiMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(buildContattiMd("de"));
