import { publicMetadata } from "@/lib/public-seo";
import { Suspense } from "react";
import { StartExperience } from "@/components/builder/start-experience";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
export const metadata = publicMetadata("/write-a-message");

export default function MessagePage(){return <><PageViewTracker event="landing_view"/><Suspense><StartExperience campaign="email"/></Suspense></>;}
