import Generator from "@/components/target-generator";
import {Logo} from "@/components/brand/logo";
import Link from "next/link";
export const metadata={title:"Claude Code Prompt Generator | Umprompt",description:"Plan a fix, reproduce the issue and verify the change."};
export default function Page(){return <div className="beginner-shell"><header className="beginner-header" style={{flexWrap:"wrap"}}><Link href="/" aria-label="Umprompt home"><Logo size={46} className="beginner-brand"/></Link><Link href="/developers.html">For developers</Link></header><main className="beginner-main"><div className="beginner-intro"><h1>Claude Code prompt generator</h1><p className="beginner-subtitle">Plan a fix, reproduce the issue and verify the change.</p></div><Generator initial={3}/></main></div>}