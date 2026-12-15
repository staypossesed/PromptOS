import { publicMetadata } from "@/lib/public-seo";
import Generator from "@/components/target-generator";
import {Logo} from "@/components/brand/logo";
import Link from "next/link";
export const metadata = publicMetadata("/claude-code-prompt-generator");

export default function Page() {
  return (
    <div className="beginner-shell">
      <header className="beginner-header" style={{ flexWrap: "wrap" }}>
        <Link href="/" aria-label="Umprompt home"><Logo size={46} className="beginner-brand" /></Link>
        <Link href="/developers.html">For developers</Link>
      </header>
      <main className="beginner-main">
        <div className="beginner-intro">
          <h1>Claude Code prompt generator</h1>
          <p className="beginner-subtitle">Plan a fix, reproduce the issue and verify the change.</p>
        </div>
        <Generator initial={3} />
        <section className="mx-auto mt-10 max-w-3xl pb-10 leading-relaxed">
          <h2 className="text-2xl font-semibold">Reproduce a duplicate checkout request</h2>
          <p className="mt-4 font-medium">Example prompt for Claude Code</p>
          <blockquote className="my-4 border-l-2 border-current pl-4">
            In the local checkout test suite, mock the payment client. Simulate two quick clicks on Pay before the first request resolves. Confirm the failure with a test that expects one request. Trace the submit handler, make the smallest fix, then verify that a failed request still allows a retry. Report the tests you ran.
          </blockquote>
          <p>Include both the failure and a valid retry. Otherwise a change that permanently disables the button could pass the first test.</p>
          <nav aria-label="Other prompt generators" className="mt-6 flex flex-wrap gap-5 underline">
            <Link href="/cursor-prompt-generator">Cursor prompt generator</Link>
            <Link href="/codex-prompt-generator">Codex prompt generator</Link>
          </nav>
        </section>
      </main>
    </div>
  );
}
