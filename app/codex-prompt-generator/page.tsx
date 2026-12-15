import { publicMetadata } from "@/lib/public-seo";
import Generator from "@/components/target-generator";
import {Logo} from "@/components/brand/logo";
import Link from "next/link";
export const metadata = publicMetadata("/codex-prompt-generator");

export default function Page() {
  return (
    <div className="beginner-shell">
      <header className="beginner-header" style={{ flexWrap: "wrap" }}>
        <Link href="/" aria-label="Umprompt home"><Logo size={46} className="beginner-brand" /></Link>
        <Link href="/developers.html">For developers</Link>
      </header>
      <main className="beginner-main">
        <div className="beginner-intro">
          <h1>Codex prompt generator</h1>
          <p className="beginner-subtitle">Write a repository task with acceptance criteria and test commands.</p>
        </div>
        <Generator initial={4} />
        <section className="mx-auto mt-10 max-w-3xl pb-10 leading-relaxed">
          <h2 className="text-2xl font-semibold">Specify acceptance criteria for a CSV export</h2>
          <p className="mt-4 font-medium">Example prompt for Codex</p>
          <blockquote className="my-4 border-l-2 border-current pl-4">
            Read the repository instructions and find the orders list and its existing authorization checks. Add a CSV export for all filtered rows visible to the current user, across pages. Preserve the displayed sort order. Cover commas, quotes, empty results and another user’s orders. Run npm test and npm run build. Report failures and any skipped checks.
          </blockquote>
          <p>Use the test commands from your repository. Specify whether the export should include the current page or every matching row so the result can be checked.</p>
          <nav aria-label="Other prompt generators" className="mt-6 flex flex-wrap gap-5 underline">
            <Link href="/cursor-prompt-generator">Cursor prompt generator</Link>
            <Link href="/claude-code-prompt-generator">Claude Code prompt generator</Link>
          </nav>
        </section>
      </main>
    </div>
  );
}
