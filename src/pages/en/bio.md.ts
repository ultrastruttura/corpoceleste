import type { APIRoute } from "astro";
import { buildBioMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(buildBioMd("en"));
