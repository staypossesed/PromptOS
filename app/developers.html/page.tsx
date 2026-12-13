"use client";
import Generator from "@/components/target-generator";
import {useState,useRef,useEffect} from "react";
import Link from "next/link";
import {Logo} from "@/components/brand/logo";
import {ArrowRight,Copy,Sparkles,Check} from "lucide-react";

const tasks=[
["Add CSV export to my orders table.","Inspect the existing filters, pagination and permissions. Export only orders the current user is allowed to view. Preserve the active filters and sort order. Escape delimiters, quotes, line breaks and unsafe spreadsheet formulas.",[
["Export across all pages","Export every matching row across pages. With 30 matches and page size 25, expect the same 30 IDs from either page.","Export the visible page only. With 30 matches and page size 25, expect 25 rows on page one and 5 on page two."],
["Only include ID, date, status and total","Limit columns to ID, date, status and total. Exclude customer contact details.","Confirm the column list before implementing. Do not include personal information."],
["Check for missing or extra records","Test exact IDs with an unauthorized row, an excluded status, empty results and a quoted field."]]],
["Fix duplicate orders on double-click.","Trace the form, API and persistence path. Reproduce a double submission. Preserve legitimate repeat purchases. Do not change prices or the payment provider.",[
["Protect concurrent retries","Use existing server-side idempotency conventions so concurrent retries of one submission yield one order. If a schema change is needed, ask first.","Report server-side risks before proposing a UI-only fix."],
["Show a pending state","Disable submit while pending. Restore it on failure and preserve form input."],
["Test retries and new purchases","Test rapid clicks, a timeout and retry with the same key, and a separate new order with a fresh key."]]],
["Add pagination to the orders API.","Inspect existing consumers and the orders query. Preserve tenant boundaries, permissions and filters. Stop for confirmation if current clients would break.",[
["Use cursor pagination","Return a next cursor and hasMore flag. Sort by creation time and a unique ID as tie-breaker.","Use the existing page and offset conventions with a deterministic ordering."],
["Default to 20, cap at 100","Default to 20 items and reject sizes outside 1–100."],
["Check page boundaries","Test empty results, invalid parameters and equal timestamps. Check for gaps and duplicates on consecutive pages with a fixed dataset."]]]] as const;
const labels=["CSV export","Duplicate orders","API pagination"];
export default function DeveloperBrief(){
const [idx,setIdx]=useState(0);
const [flags,setFlags]=useState([true,true,true]);
const [status,setStatus]=useState("");
const [href,setHref]=useState("/");
const out=useRef<HTMLDivElement>(null);
useEffect(()=>{const src=new URLSearchParams(window.location.search).get("utm_source")||"";
setHref("/?utm_campaign=first10&utm_medium=organic&utm_source="+(["linkedin","reddit","partner","email"].includes(src)?src:"developer_demo"));},[]);
const [title,base,rules]=tasks[idx];
const details=rules.map((r,i)=>flags[i]?r[1]:r.length===3?r[2]:"").filter(Boolean);
const end="Run relevant tests and report failures. Stop after the requested change. Ask before adding dependencies or editing unrelated code.";
const brief=[title,base,...details,end].join("\n\n");
async function copy(){try{await navigator.clipboard.writeText(brief);setStatus("Copied")}catch{if(out.current){const range=document.createRange();range.selectNodeContents(out.current);const s=window.getSelection();s?.removeAllRanges();s?.addRange(range)}setStatus("Select and copy the brief")}}
return <div className="beginner-shell">
<header className="beginner-header"><Link href="/" aria-label="Umprompt home"><Logo size={46} className="beginner-brand"/></Link>
<nav className="beginner-nav"><Link className="beginner-nav-plans" href="/plan">Pricing</Link><Link className="beginner-signin" href={href}>Open Umprompt <ArrowRight size={16}/></Link></nav></header>
<main className="beginner-main">
<div className="beginner-intro"><p className="beginner-eyebrow"><Sparkles size={16}/>Umprompt for developers</p><h1 style={{maxWidth:900}}>One task. A prompt for your tool.</h1><p className="beginner-subtitle" style={{maxWidth:820}}>Tell us what you need. Umprompt writes the instructions for the app you choose.</p></div>
<Generator/>
<nav className="flex flex-wrap gap-5 mb-10 text-sm underline"><Link href="/prompts">Browse prompt library</Link><Link href="/cursor-prompt-generator">Cursor prompts</Link><Link href="/claude-code-prompt-generator">Claude Code prompts</Link><Link href="/codex-prompt-generator">Codex prompts</Link></nav>
<div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-16">
<div className="beginner-intro pt-2">
<p className="beginner-eyebrow"><Sparkles size={16}/>Interactive examples</p>
<h2 className="text-3xl font-semibold">Try a free example</h2>
<p className="beginner-subtitle">Pick an example and adjust the requirements. Copy the finished prompt into Cursor, Claude Code or Codex.</p>
<div role="group" aria-label="Example tasks" className="flex flex-wrap gap-2 mb-5">{labels.map((label,i)=><button type="button" key={label} aria-pressed={idx===i} onClick={()=>{setIdx(i);setFlags([true,true,true]);setStatus("")}} className={"rounded-full px-4 py-2 text-sm font-medium border "+(idx===i?"bg-[#245746] text-white border-[#245746]":"bg-white border-[#d9dfd2] hover:bg-[#eef2e9]")}>{label}</button>)}</div>
<div className="rounded-2xl bg-[#edf0e6] p-5"><h2 className="text-xl font-semibold mb-3">{title}</h2>
{rules.map((rule,i)=><label key={rule[0]} className="flex cursor-pointer items-center gap-3 py-2 text-base"><input type="checkbox" className="h-5 w-5 shrink-0 accent-[#245746]" checked={flags[i]} onChange={()=>{setFlags(flags.map((v,j)=>i===j?!v:v));setStatus("")}}/>{rule[0]}</label>)}</div>
</div>
<section className="beginner-composer lg:mt-2" aria-label="Your prompt">
<div className="flex justify-between items-center border-b border-[#e4e6dc] pb-4 mb-4"><h2 className="font-semibold text-xl">Your prompt</h2><span className="text-sm text-[#5d7064]">{brief.split(/\s+/).length} words</span></div>
<div className="whitespace-pre-line text-base leading-relaxed mb-6" ref={out} aria-live="polite">{brief}</div>
<button className="beginner-primary" onClick={copy}>{status==="Copied"?<Check size={18}/>:<Copy size={18}/>}{status||"Copy prompt"}</button>
<p className="text-center text-sm mt-3 text-[#5d7064]">Editable examples · No account needed</p></section>
</div>
<div className="flex flex-wrap gap-4 justify-between items-center border-t border-[#d9dfd2] pt-6 mt-10"><div><h2 className="text-xl font-semibold">Working on something else?</h2><p className="text-base text-[#5d7064]">Describe your own task and let Umprompt help you write it.</p></div><Link className="beginner-primary" href={href}>Start a free task <ArrowRight size={18}/></Link></div>
</main></div>
}