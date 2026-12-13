"use client";
import {useRef,useState} from "react";
import Link from "next/link";
import {ArrowUpRight,Copy,Check,Search,RotateCcw} from "lucide-react";
import {track} from "@/lib/analytics";
import {prompts} from "@/lib/prompt-library";

export function Library(){
 const [query,setQuery]=useState(""),[cat,setCat]=useState("All");
 const shown=prompts.filter(p=>(cat==="All"||cat===p.category)&&[p.title,p.summary,p.tool,p.body].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return <>
 <div className="beginner-intro"><p className="beginner-eyebrow">Umprompt / Free templates</p><h1>Prompt library</h1><p className="beginner-subtitle">Pick a task, replace the details in brackets and copy the prompt. No account required.</p></div>
 <div className="flex flex-wrap items-center gap-3 mb-6">
 <label className="flex flex-1 min-w-[200px] items-center gap-3 bg-white rounded-xl border border-[#d9dfd2] p-3"><Search size={18}/><input aria-label="Search prompts" className="bg-transparent w-full min-w-0" type="search" placeholder="Search tasks or tools" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by task">{["All","Build","Debug","Review","Plan","Design"].map(c=><button key={c} aria-pressed={cat===c} onClick={()=>setCat(c)} className={"px-4 py-2 rounded-full text-sm font-medium border "+(cat===c?"bg-[#245746] border-[#245746] text-white":"bg-white border-[#d9dfd2]")}>{c}</button>)}</div></div>
 <p className="text-sm mb-4" role="status">{shown.length} {shown.length===1?"template":"templates"}</p>
 {!shown.length&&<button className="beginner-secondary" onClick={()=>{setCat("All");setQuery("")}}>Clear filters</button>}
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map(p=><Link key={p.slug} href={"/prompts/"+p.slug} className="group flex flex-col rounded-2xl p-6 bg-white border border-[#d9dfd2] hover:border-[#80a68e] motion-safe:transition-shadow hover:shadow-md">
 <span className="flex items-center justify-between text-sm text-[#476a54]">{p.category} · {p.tool}<ArrowUpRight size={18} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"/></span>
 <h2 className="text-xl font-semibold mt-6 mb-2">{p.title}</h2><p className="text-base text-[#5d7064]">{p.summary}</p></Link>)}</div></>
}

export function Editor({slug}:{slug:string}){
 const p=prompts.find(item=>item.slug===slug)!;
 const [value,setValue]=useState(p.body),[status,setStatus]=useState("");
 const ref=useRef<HTMLTextAreaElement>(null);
 async function copy(){
 try{await navigator.clipboard.writeText(value);setStatus("Copied");track("prompt_copied",{source_page:"library",template_id:slug,target_tool:p.tool})}
 catch{ref.current?.select();setStatus("Selected. Use your device’s copy command.")}
 }
 return <div className="mx-auto max-w-3xl">
 <Link href="/prompts" className="text-sm underline">← All prompts</Link>
 <div className="beginner-intro mt-7"><p className="beginner-eyebrow">{p.category} · {p.tool}</p><h1>{p.title}</h1><p className="beginner-subtitle">{p.summary}</p></div>
 <div className="beginner-composer">
 <label htmlFor="brief">Replace the bracketed details with your own</label>
 <textarea ref={ref} id="brief" maxLength={8000} rows={10} value={value} onChange={e=>{setValue(e.target.value);setStatus("")}}/>
 <div className="flex items-center justify-between gap-3 py-3 text-sm"><span role="status">{status||"Edits stay in this tab."}</span><button className="flex items-center gap-1" onClick={()=>{setValue(p.body);setStatus("")}}><RotateCcw size={14}/> Reset</button></div>
 <button disabled={!value.trim()} className="beginner-primary" onClick={copy}>{status==="Copied"?<Check size={18}/>:<Copy size={18}/>}Copy prompt</button></div>
 <p className="mt-6 text-base">Need a custom prompt? <Link className="underline" href="/developers.html">Open the generator</Link></p></div>
}