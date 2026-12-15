import { publicMetadata } from "@/lib/public-seo";
import { TermsContent } from "@/components/public/public-page";
export const metadata = publicMetadata("/terms");

export default function TermsPage(){return <TermsContent/>;}
