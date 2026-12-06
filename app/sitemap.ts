import type { MetadataRoute } from "next";
import { navigation } from "@/lib/ranch/content";
import { siteOrigin } from "@/lib/ranch/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...navigation.map(({ href }) => href), "/order"].map(path => ({
    url: new URL(path, siteOrigin).href,
  }));
}
