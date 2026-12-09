import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { DEVELOPER_DEMO_SOURCE, DEVELOPER_TRIAL_PATH } from "@/lib/developer-demo";

export const metadata: Metadata = {
  title: "Developer Demo — Umprompt",
  description: "Turn a rough client request into an actionable brief for your coding agent.",
  robots: { index: false, follow: false },
};

export default function DeveloperDemoPage() {
  return (
    <div className="min-h-screen bg-paper text-ink-900">
      <PageViewTracker event="landing_view" source={DEVELOPER_DEMO_SOURCE} />
      <header className="border-b border-ink-100/70">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link href="/" aria-label="Umprompt home"><Logo size={44} /></Link>
          <span className="rounded-full border border-clay-200 bg-cream-50 px-3 py-1 text-xs font-medium text-ink-700">Developer demo</span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-12 sm:px-8 sm:pt-20">
        <div className="max-w-3xl">
          <h1 className="text-balance font-serif text-4xl leading-tight tracking-tight sm:text-6xl">
            Turn a messy client request into a task your coding agent can ship.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-600">
            Get an editable brief with the repo constraints, missing decisions, and checks that tell Cursor, Claude Code, or Codex what done looks like.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Button asChild><Link href={DEVELOPER_TRIAL_PATH}>Try it with your task <ArrowRight aria-hidden="true" className="size-4" /></Link></Button>
            <span className="text-sm text-ink-600">One task free. No account needed.</span>
          </div>
        </div>
        <section aria-labelledby="brief-example" className="mt-14 border-t border-ink-100 pt-8">
          <h2 id="brief-example" className="font-serif text-2xl sm:text-3xl">One request, before and after</h2>
          <p className="mt-2 text-sm text-ink-600">Illustrative example, not a measured result.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-[1fr_1.65fr]">
            <article className="min-w-0 rounded-2xl border border-ink-100 bg-cream-50/60 p-6">
              <h3 className="text-sm font-semibold text-ink-700">What the client says</h3>
              <blockquote className="mt-4 font-serif text-2xl leading-snug">“Can you add an account settings page?”</blockquote>
              <p className="mt-4 text-sm leading-relaxed text-ink-600">The request doesn’t say what users can change, how saving should work, or how to verify it.</p>
            </article>
            <article className="min-w-0 rounded-2xl border border-clay-200 bg-white p-6">
              <h3 className="text-sm font-semibold text-ink-700">The brief you give your agent</h3>
              <p className="mt-3 leading-relaxed">Add a page for signed-in customers to edit their display name and email preferences.</p>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-700">
                <li className="flex gap-3"><Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-clay-700" /><span><strong>Use the existing repo.</strong> Inspect auth and form patterns first. Reuse the current components and dependencies.</span></li>
                <li className="flex gap-3"><Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-clay-700" /><span><strong>Define done.</strong> A saved change survives reload. Invalid names show an inline error. Signed-out users can’t edit settings.</span></li>
                <li className="flex gap-3"><Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-clay-700" /><span><strong>Verify it.</strong> Run the repo’s relevant tests and report which files changed and what passed.</span></li>
              </ul>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
