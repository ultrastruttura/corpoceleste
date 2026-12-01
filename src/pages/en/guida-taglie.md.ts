import type { APIRoute } from "astro";
import { buildGuidaTaglieMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(buildGuidaTaglieMd("en"));
