import type { APIRoute } from "astro";
import { buildNewsIndexMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(buildNewsIndexMd("de"));
