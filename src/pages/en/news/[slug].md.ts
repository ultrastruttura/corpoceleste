import type { APIRoute } from "astro";
import { buildNewsMd, mdGet, newsMdPaths } from "../../../lib/page-md";
export const prerender = true;
export const getStaticPaths = newsMdPaths;
export const GET: APIRoute = ({ params }) => mdGet(buildNewsMd("en", String(params.slug || "")));
