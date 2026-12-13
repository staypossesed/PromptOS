import Generator from "@/components/target-generator";
import {Logo} from "@/components/brand/logo";
import Link from "next/link";
export const metadata={title:"Cursor Prompt Generator | Umprompt",description:"Define edit boundaries and review a focused diff."};
export default function Page(){return <div className="beginner-shell"><header className="beginner-header" style={{flexWrap:"wrap"}}><Link href="/" aria-label="Umprompt home"><Logo size={46} className="beginner-brand"/></Link><Link href="/developers.html">For developers</Link></header><main className="beginner-main"><div className="beginner-intro"><h1>Cursor prompt generator</h1><p className="beginner-subtitle">Define edit boundaries and review a focused diff.</p></div><Generator initial={2}/></main></div>}