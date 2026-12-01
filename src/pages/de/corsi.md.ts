import type { APIRoute } from "astro";
import { buildCorsiMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(buildCorsiMd("de"));
