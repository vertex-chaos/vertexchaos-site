import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// Canonical, indexable routes only. Add new pages here.
const routes = ["/", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({ url: r === "/" ? site.url : `${site.url}${r}` }));
}
