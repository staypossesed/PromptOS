import { publicMetadata } from "@/lib/public-seo";
export const metadata = publicMetadata("/developers.html");

export default function DevelopersLayout({children}:{children:React.ReactNode}){return <>{children}</>}