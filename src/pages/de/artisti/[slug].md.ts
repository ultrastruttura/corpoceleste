import type { APIRoute } from "astro";
import { buildArtistMd, mdGet, artistMdPaths } from "../../../lib/page-md";
export const prerender = true;
export const getStaticPaths = artistMdPaths;
export const GET: APIRoute = ({ params }) => mdGet(buildArtistMd("de", String(params.slug || "")));
