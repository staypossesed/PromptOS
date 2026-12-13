import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {rules:{userAgent:"*",allow:"/",disallow:["/api/","/admin","/dashboard","/builder","/account","/auth/"]},sitemap:"https://www.umprompt.com/sitemap.xml"};
}