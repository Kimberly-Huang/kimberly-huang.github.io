import { stories } from "../data/stories";
import type { APIRoute } from "astro";
import { featuredProjects } from "../data/projects";

const routes = [
  "/",
  ...[...stories, ...featuredProjects].map((project) => `/work/${project.slug}`),
];

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL("https://www.kimberlyhuang.dev");
  const urls = routes
    .map((route) => `  <url>\n    <loc>${new URL(route, origin)}</loc>\n    <lastmod>2026-12-12</lastmod>\n  </url>`)
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
