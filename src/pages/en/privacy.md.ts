import type { APIRoute } from "astro";
import { buildLegalStubMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const GET: APIRoute = () => mdGet(buildLegalStubMd("en", "privacy"));
