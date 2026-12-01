import type { APIRoute } from "astro";
import { buildHomeMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(buildHomeMd("en"));
