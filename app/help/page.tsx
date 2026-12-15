import { publicMetadata } from "@/lib/public-seo";
import { HelpContent } from "@/components/public/help-content";
export const metadata = publicMetadata("/help");

export default function HelpPage(){return <HelpContent/>;}
