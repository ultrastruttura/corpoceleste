import type { APIRoute } from "astro";
import { buildProductMd, mdGet, productMdPaths } from "../../../lib/page-md";
export const prerender = true;
export const getStaticPaths = productMdPaths;
export const GET: APIRoute = ({ params }) => mdGet(buildProductMd("de", String(params.slug || "")));
