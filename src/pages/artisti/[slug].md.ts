import type { APIRoute } from "astro";
import { artistMdPaths, buildArtistMd, mdGet } from "../../lib/page-md";
export const prerender = true;
export const getStaticPaths = artistMdPaths;
export const GET: APIRoute = ({ params }) => mdGet(buildArtistMd("it", String(params.slug || "")));
