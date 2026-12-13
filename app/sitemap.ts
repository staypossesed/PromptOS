import { prompts } from "@/lib/prompt-library";
import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/","/developers.html","/cursor-prompt-generator","/claude-code-prompt-generator","/codex-prompt-generator","/plan","/privacy","/prompts",...prompts.map(p=>"/prompts/"+p.slug)].map(path=>({url:"https://www.umprompt.com"+path}));
}