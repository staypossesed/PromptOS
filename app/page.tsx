import { publicMetadata, origin } from "@/lib/public-seo";
import { StartExperience } from "@/components/builder/start-experience";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { Suspense } from "react";

export const metadata = publicMetadata("/");

export default function LandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Umprompt",
          url: origin + "/",
          description: metadata.description,
        }),
      }} />
      <PageViewTracker event="landing_view" />
      <Suspense><StartExperience /></Suspense>
    </>
  );
}
