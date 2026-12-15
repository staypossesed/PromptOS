import { publicMetadata } from "@/lib/public-seo";

export const metadata = publicMetadata("/plan");

export default function PlanLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
