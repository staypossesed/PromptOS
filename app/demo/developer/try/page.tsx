import type { Metadata } from "next";
import { Suspense } from "react";
import { StartExperience } from "@/components/builder/start-experience";

export const metadata: Metadata = {
  title: "Try a Developer Task — Umprompt",
  robots: { index: false, follow: false },
};

export default function DeveloperTrialPage() {
  return <Suspense><StartExperience campaign="developer_demo" /></Suspense>;
}
