import { publicMetadata } from "@/lib/public-seo";
import Generator from "@/components/target-generator";
import {Logo} from "@/components/brand/logo";
import Link from "next/link";
export const metadata = publicMetadata("/cursor-prompt-generator");

export default function Page() {
  return (
    <div className="beginner-shell">
      <header className="beginner-header" style={{ flexWrap: "wrap" }}>
        <Link href="/" aria-label="Umprompt home"><Logo size={46} className="beginner-brand" /></Link>
        <Link href="/developers.html">For developers</Link>
      </header>
      <main className="beginner-main">
        <div className="beginner-intro">
          <h1>Cursor prompt generator</h1>
          <p className="beginner-subtitle">Define edit boundaries and review a focused diff.</p>
        </div>
        <Generator initial={2} />
        <section className="mx-auto mt-10 max-w-3xl pb-10 leading-relaxed">
          <h2 className="text-2xl font-semibold">Limit a React form change to two files</h2>
          <p className="mt-4 font-medium">Example prompt for Cursor</p>
          <blockquote className="my-4 border-l-2 border-current pl-4">
            Add an inline error when a user submits an empty display name. Edit only ProfileForm.tsx and ProfileForm.test.tsx. Reuse the existing error component and keep the API payload unchanged. Test whitespace-only input and a valid name. Show the diff and flag any changes you would need outside these files.
          </blockquote>
          <p>Replace the filenames with paths from your project. If the fix needs a shared component, decide whether to expand the scope before accepting the diff.</p>
          <nav aria-label="Other prompt generators" className="mt-6 flex flex-wrap gap-5 underline">
            <Link href="/claude-code-prompt-generator">Claude Code prompt generator</Link>
            <Link href="/codex-prompt-generator">Codex prompt generator</Link>
          </nav>
        </section>
      </main>
    </div>
  );
}
