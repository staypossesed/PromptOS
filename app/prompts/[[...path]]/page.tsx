import Link from "next/link";
import {notFound} from "next/navigation";
import {Logo} from "@/components/brand/logo";
import {prompts} from "@/lib/prompt-library";
import {Library,Editor} from "../tools";

type Props={params:Promise<{path?:string[]}>};
async function entry({params}:Props){
 const {path=[]}=await params;
 if(!path.length)return null;
 const item=prompts.find(p=>p.slug===path[0]);
 if(!item||path.length>1)notFound();
 return item;
}
export async function generateMetadata(props:Props){
 const item=await entry(props);
 return {title:item?item.title+" — "+item.tool+" prompt | Umprompt":"Free AI prompt library | Umprompt",description:item?.summary??"Search, customize and copy prompts for building, testing and reviewing software. No account needed.",alternates:{canonical:"https://www.umprompt.com/prompts"+(item?"/"+item.slug:"")}};
}
export default async function Page(props:Props){
 const item=await entry(props);
 return <div className="beginner-shell">
 <header className="beginner-header" style={{flexWrap:"wrap"}}><Link href="/" aria-label="Umprompt home"><Logo size={46} className="beginner-brand"/></Link><Link className="beginner-signin" href="/developers.html">Prompt generator</Link></header>
 <main className="beginner-main">{item?<Editor key={item.slug} slug={item.slug}/>:<Library/>}</main></div>;
}