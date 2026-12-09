"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ArrowRight, ArrowLeft, BookOpen, Mail, CalendarDays, Lightbulb, BriefcaseBusiness, Sparkles, Check, Copy, PenLine, Save, Globe, Loader2, ShieldCheck } from "lucide-react";
import { Examples, FounderNote } from "@/components/public/examples";
import { publicExamples } from "@/lib/public-examples";
import { LandingGuide } from "@/components/builder/landing-guide";
import { Logo } from "@/components/brand/logo";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useIdeaQuestions } from "@/hooks/useIdeaQuestions";
import { clarificationCopy, parseQuestionSnapshot } from "@/lib/idea-questions";
import { beginnerCopy, beginnerQuestions, type BeginnerQuestion } from "@/lib/beginner-copy";
import { BEGINNER_DRAFT_KEY, parseBeginnerDraft, type BeginnerResult } from "@/lib/beginner-draft";
import { createClient } from "@/lib/supabase/client";
import { canExpandIdea } from "@/lib/prompt-editing";
import { languageLabels, type AppLanguage } from "@/types/language";
import { outputMatchesLanguage } from "@/lib/ai/output-policy";
import { assistantLinks, beginnerFeedback, handoffSteps } from "@/lib/beginner-feedback";
import { ScorePanel } from "@/components/builder/score-panel";
import { OutcomeFeedback } from "@/components/builder/outcome-feedback";
import { PromptRenderer } from "@/components/builder/prompt-output";
import { IdeaPlaceholder } from "@/components/builder/idea-placeholder";
import { WritingAssistant } from "@/components/builder/writing-assistant";
import { IdeaReview } from "@/components/builder/idea-review";
import { composerCopy } from "@/lib/composer-copy";
import { rememberVersion, type WorkspaceItem, type ContextProfile } from "@/lib/workspace";
import { dailyCopy } from "@/lib/daily-copy";
import { dailyTaskKind } from "@/lib/daily-tasks";
import { parsePromptContext } from "@/lib/prompt-context";
import { ProfileChooser, SavedTaskDetails, DailyResultTools } from "@/components/workspace/daily-task-tools";
import type { PromptContext, PromptScore } from "@/types/prompt";
import { track } from "@/lib/analytics";
import { nextTaskMetric, type TaskMetric } from "@/lib/task-metrics";

const focusedStart = {
  en: {
    title: "Turn a rough idea into a prompt you can use",
    subtitle: "Describe the task in your own words. Umprompt helps you add the details an AI assistant needs.",
    label: "Your task", placeholder: "What are you trying to get done?", action: "Next: add details", examples: "See other tasks",
    example: { title: "A follow-up email, before and after", beforeLabel: "What you type", afterLabel: "Example prompt", input: "Help me follow up with a client who hasn’t replied.", output: "Write a follow-up under 80 words. Mention my last email without sounding impatient. Ask if they’d rather reply by email or pick a time for a quick call.", use: "Try this example" },
  },
  ru: {
    title: "Превратите черновую идею в понятный запрос для ИИ",
    subtitle: "Опишите задачу своими словами. Umprompt поможет уточнить детали, которые нужны ИИ.",
    label: "Ваша задача", placeholder: "Что вы хотите сделать?", action: "Дальше: уточнить задачу", examples: "Посмотреть другие задачи",
    example: { title: "Письмо клиенту: до и после", beforeLabel: "Что вы пишете", afterLabel: "Пример запроса для ИИ", input: "Помоги написать клиенту, который ещё не ответил.", output: "Напиши письмо до 80 слов. Напомни о предыдущем письме без давления. Спроси, удобнее ли клиенту ответить по почте или выбрать время для короткого звонка.", use: "Попробовать на примере" },
  },
  es: {
    title: "Convierte una idea en una instrucción que puedas usar",
    subtitle: "Describe la tarea con tus propias palabras. Umprompt te ayuda a añadir los detalles que necesita la IA.",
    label: "Tu tarea", placeholder: "¿Qué quieres hacer?", action: "Siguiente: añadir detalles", examples: "Ver otras tareas",
    example: { title: "Un correo de seguimiento, antes y después", beforeLabel: "Lo que escribes", afterLabel: "Ejemplo de instrucción", input: "Ayúdame a escribirle a un cliente que aún no ha respondido.", output: "Escribe un seguimiento de menos de 80 palabras. Menciona mi correo anterior sin presionar. Pregunta si prefiere responder por correo o elegir una hora para una llamada breve.", use: "Probar este ejemplo" },
  },
} satisfies Record<AppLanguage, {
  title: string; subtitle: string; label: string; placeholder: string; action: string; examples: string;
  example: { title: string; beforeLabel: string; afterLabel: string; input: string; output: string; use: string };
}>;

const icons = [BookOpen, Mail, CalendarDays, Lightbulb, BriefcaseBusiness, Sparkles];
export function StartExperience({ campaign }: {campaign?: "email"} = {}) {
  const { language, setLanguage } = useTranslations(); const c = beginnerCopy(language); const router = useRouter();
  const feedback = beginnerFeedback(language);
  const [improving, setImproving] = useState(false);
  const [continuing, startContinue] = useTransition();
  const d = dailyCopy(language); const params = useSearchParams(); const pathname = usePathname();
  const sourceId=params.get("id"); const routineId=params.get("routine") ?? params.get("playbook"); const taskId=params.get("task"); const profileId=params.get("profile"); const fresh=params.has("fresh");
  const explicitSource=!!(sourceId||routineId||taskId||profileId||fresh); const initialExplicitSource=useRef(explicitSource);
  const [routine,setRoutine]=useState<WorkspaceItem|null>(null); const [appliedProgress,setAppliedProgress]=useState(""); const [detailsApplied,setDetailsApplied]=useState(false);
  const [profile,setProfile]=useState<(ContextProfile&{id:string;name:string})|null>(null);
  const [profileChoiceId,setProfileChoiceId]=useState(profileId??undefined);
  const [sourceError,setSourceError]=useState(false); const [sourceLoading,setSourceLoading]=useState(false); const [sourceRetry,setSourceRetry]=useState(0);
  const sourceLoaded=useRef(""); const restoreRoutineId=useRef<string|undefined>(undefined);
  const [step, setStep] = useState(0); const [idea, setIdea] = useState("");
  const [ideaEditing, setIdeaEditing] = useState(false);
  const [questionSnapshot, setQuestionSnapshot] = useState<{idea: string; questions: BeginnerQuestion[]} | undefined>();
  const [answers, setAnswers] = useState<Record<string, string>>({}); const [custom, setCustom] = useState<Record<string, boolean>>({});
  const [extra, setExtra] = useState(""); const [delivery, setDelivery] = useState<"prompt" | "answer">("prompt");
  const [result, setResult] = useState<BeginnerResult | null>(null); const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const [draftReady, setDraftReady] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [limited, setLimited] = useState(false); const [weeklyLimited, setWeeklyLimited] = useState(false); const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false); const [editText, setEditText] = useState(""); const [score, setScore] = useState<PromptScore | null>(null);
  const [qualityOpen, setQualityOpen] = useState(false); const [qualityError, setQualityError] = useState<string | null>(null); const [outcome, setOutcome] = useState<boolean | null>(null); const [metric, setMetric] = useState<TaskMetric | null>(null);
  const panel = useRef<HTMLDivElement>(null); const ideas = useRef<HTMLElement>(null); const controller = useRef<AbortController | null>(null); const inFlight = useRef(false);
  const tailored = useIdeaQuestions({ idea, language, userId, enabled: step === 1 && !ideaEditing && !busy && !sourceLoading && !sourceError, ready: authReady, answers, snapshot: questionSnapshot });
  const questions = tailored.questions;
  const qc = clarificationCopy[language];
  const ec = publicExamples[language];
  const preview = campaign === "email" ? ec.cases[0] : null;
  const questionDraft = parseQuestionSnapshot(questions);
  const previousLanguage = useRef(language);
  useEffect(() => {
    if (previousLanguage.current === language) return;
    const previous = beginnerQuestions(idea, previousLanguage.current);
    const current = beginnerQuestions(idea, language);
    setAnswers((values) => Object.fromEntries(Object.entries(values).map(([id, value]) => {
      const index = previous.find((q) => q.id === id)?.options.indexOf(value) ?? -1;
      return [id, index >= 0 ? current.find((q) => q.id === id)?.options[index] ?? value : value];
    })));
    previousLanguage.current = language;
  }, [language, idea]);
  useEffect(() => {
    let draft: ReturnType<typeof parseBeginnerDraft> = null;
    const restore = (value: NonNullable<typeof draft>) => { setQuestionSnapshot(value.questions ? {idea:value.idea,questions:value.questions} : undefined); setIdea(value.idea); setAnswers(value.answers); setExtra(value.extra); setDelivery(value.delivery); setResult(value.result); setStep(value.result ? 2 : value.idea ? 1 : 0); setMetric(value.metric); setOutcome(value.outcome);restoreRoutineId.current=value.routineId; };
    try { draft = initialExplicitSource.current ? null : parseBeginnerDraft(sessionStorage.getItem(BEGINNER_DRAFT_KEY)); if (draft && !draft.owner) restore(draft); } catch {}
    const supabase = createClient(); let active = true; let changed = false; let account: string | null = null;
    const resolveUser = (id: string | null) => {
      if (!active) return;
      if ((draft?.owner && draft.owner !== id) || (account && account !== id)) {
        setQuestionSnapshot(undefined); setIdea(""); setIdeaEditing(false); setAnswers({}); setExtra(""); setResult(null); setStep(0); setScore(null); setMetric(null);setProfile(null);setRoutine(null);setAppliedProgress("");sourceLoaded.current="";
        try { sessionStorage.removeItem(BEGINNER_DRAFT_KEY); } catch {}
      } else if (draft?.owner === id && draft) restore(draft);
      draft = null; account = id; setUserId(id); setAuthReady(true); setDraftReady(true);
    };
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => { if (event === "INITIAL_SESSION") return; changed = true; resolveUser(session?.user?.id ?? null); });
    void supabase.auth.getUser().then(({ data }) => { if (!changed) resolveUser(data.user?.id ?? null); }).catch(() => { if (active) setAuthReady(true); });
    return () => { active = false; listener.subscription.unsubscribe(); controller.current?.abort(); };
  }, []);
  useEffect(() => {
    if(!authReady)return;
    const key=[userId,sourceId,routineId,taskId,profileId,fresh,sourceRetry,language].join("|"); if(sourceLoaded.current===key)return; sourceLoaded.current=key;
    if(!explicitSource)return;
    const abort=new AbortController(); setSourceError(false);setIdeaEditing(false);setRoutine(null);setDetailsApplied(false);setProfile(null);setAppliedProgress("");setError("");
    if(fresh){setIdea("");setAnswers({});setExtra("");setResult(null);setStep(0);router.replace(pathname === "/" ? "/" : "/builder");return;}
    if(taskId){const task=beginnerCopy(language).tasks.find(t=>t.id===taskId);if(task){setIdea(task.idea);setAnswers({});setExtra("");setResult(null);setStep(1);router.replace("/builder");}else setSourceError(true);return;}
    if(profileId&&!routineId&&!sourceId){setProfileChoiceId(profileId);router.replace("/builder");return;}
    if(!userId)return;
    const id=sourceId||routineId; if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)){setSourceError(true);return;}
    setSourceLoading(true);
    void (async()=>{try{
      const response=await fetch(sourceId?`/api/prompts/${id}`:"/api/workspace",{signal:abort.signal});const json=await response.json();if(!response.ok)throw new Error();
      if(sourceId){const item=json.data;const parsed=parsePromptContext(item?.context);if(!parsed.data||typeof item.idea!=="string"||typeof item.generated_prompt!=="string")throw new Error();
        const input=parsed.data.preferences;setIdea(item.idea);setAnswers(input?.answers??{});setExtra(input?.extra??"");setDelivery(parsed.data.delivery??"prompt");setResult({idea:item.idea,text:item.generated_prompt,context:parsed.data,savedId:item.id,saved:true});setScore(item.score??null);setStep(2);setCopied(false);setEditing(false);setMetric(nextTaskMetric(null,false));router.replace("/builder");
      }else{const item=(json.data as WorkspaceItem[]).find(item=>item.id===id&&item.kind==="playbook");if(!item||item.kind!=="playbook")throw new Error();setRoutine(item);setIdea(item.payload.idea);setAnswers({});setExtra("");setDelivery(item.payload.context.delivery??"prompt");setResult(null);setStep(1);router.replace("/builder");}
    }catch{if(!abort.signal.aborted)setSourceError(true);}finally{if(!abort.signal.aborted)setSourceLoading(false);}})();
    return()=>abort.abort();
  },[authReady,userId,sourceId,routineId,taskId,profileId,fresh,sourceRetry,explicitSource,language,router,pathname]);
  useEffect(() => { if (!step) return; panel.current?.focus({ preventScroll: true }); panel.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }, [step]);
  useEffect(()=>{if(!authReady||!userId||!restoreRoutineId.current)return;const id=restoreRoutineId.current;restoreRoutineId.current=undefined;const abort=new AbortController();void fetch("/api/workspace",{signal:abort.signal}).then(r=>r.ok?r.json():null).then(json=>{if(!abort.signal.aborted){const item=json?.data?.find((item:WorkspaceItem)=>item.id===id&&item.kind==="playbook");if(item)setRoutine(item);}}).catch(()=>{});return()=>abort.abort();},[authReady,userId]);
  function preserve(nextResult = result) {
    try { sessionStorage.setItem(BEGINNER_DRAFT_KEY, JSON.stringify({ owner: userId, ...(questionDraft?.length ? {questions:questionDraft}:{}), ...(routine ? {routineId:routine.id}:{}), idea, answers, extra, delivery, result: nextResult, metric, outcome, createdAt: Date.now() })); return true; } catch { setError(c.storageError); return false; }
  }
  function signIn() { if (preserve()) router.push("/login?next=" + encodeURIComponent(explicitSource ? "/builder?" + params.toString() : "/")); }
  useEffect(() => {
    if (!draftReady) return;
    if (!idea && !result) { try { sessionStorage.removeItem(BEGINNER_DRAFT_KEY); } catch {} return; }
    const draftQuestions = parseQuestionSnapshot(questions);
    const timer = setTimeout(() => { try { sessionStorage.setItem(BEGINNER_DRAFT_KEY, JSON.stringify({ owner: userId, ...(draftQuestions?.length ? {questions:draftQuestions}:{}), ...(routine ? {routineId:routine.id}:{}), idea, answers, extra, delivery, result, metric, outcome, createdAt: Date.now() })); } catch {} }, 250);
    return () => clearTimeout(timer);
  }, [draftReady, userId, idea, answers, extra, delivery, result, metric, outcome, routine, questions]);
  function begin(value = idea) { if (!canExpandIdea(value)) { setError(c.invalid); return; } setIdea(value); startContinue(() => setStep(1)); track("task_started", {language, user_segment:userId ? "account" : "guest", source:campaign ?? "general"}); setError(""); setLimited(false); setWeeklyLimited(false); }
  function pick(value: string) { setQuestionSnapshot(undefined); setIdea(value); setAnswers({}); setCustom({}); setExtra(""); setDelivery("prompt"); setError(""); if (value) {setStep(1);track("task_started", {language, user_segment:userId ? "account" : "guest", source:campaign ?? "example"});} else document.getElementById("beginner-idea")?.focus(); }
  function updateReviewedIdea(value: string) {
    if (value === idea) return;
    setQuestionSnapshot(undefined);
    const relevant = new Set(beginnerQuestions(value, language).map(question => question.id));
    setAnswers(values => Object.fromEntries(Object.entries(values).filter(([id]) => relevant.has(id))));
    setCustom(values => Object.fromEntries(Object.entries(values).filter(([id]) => relevant.has(id))));
    if (dailyTaskKind(value) !== dailyTaskKind(idea)) { setRoutine(null); setDetailsApplied(false); setAppliedProgress(""); }
    setIdea(value); setResult(null); setScore(null); setMetric(null); setOutcome(null); setCopied(false); setError("");
  }
  function taskContext(): PromptContext {
    const details = Object.entries(answers).filter(([id, value]) => value.trim() && (id.startsWith("detail:") || beginnerQuestions(idea, language).some(q => q.id === id))).map(([id, value]) => (id.startsWith("detail:") ? id.slice(7) : beginnerQuestions(idea, language).find(q => q.id === id)?.label ?? id) + ": " + value.trim());
    if (extra.trim()) details.push(c.extra + ": " + extra.trim());
    if(routine?.kind==="playbook"&&dailyTaskKind(routine.payload.idea)==="study")details.unshift(d.nextSession+". "+d.needsTopic);
    if(appliedProgress)details.push(d.sourceProgress+": "+appliedProgress);
    return { universal: true, category: "auto", delivery, preferences: {answers,extra,language}, clarifications: details.join("\n"), ...(profile ? {profile,profileConsent:true} : {}) };
  }
  async function generate(mode = delivery) {
    if (inFlight.current || ideaEditing || tailored.loading || !authReady || !canExpandIdea(idea)) return;
    inFlight.current = true; setBusy(true); setError(""); setLimited(false); setWeeklyLimited(false);
    const abort = new AbortController(); controller.current = abort; const timer = setTimeout(() => abort.abort(), 60000);
    try {
      const context = { ...taskContext(), delivery: mode }; if((context.clarifications?.length??0)>1800){setError(d.detailLimit);return;}
      const response = await fetch(userId ? "/api/prompts/generate" : "/api/guest/generate", { method: "POST", headers: { "Content-Type": "application/json" }, signal: abort.signal, body: JSON.stringify({ idea, target_tool: "claude", context, outputLanguage: language }) });
      if (!response.ok) {
        const json = await response.json().catch(() => ({}));
        if (response.status === 401) { signIn(); return; }
        if (json.error === "GUEST_LIMIT_REACHED") { setLimited(true); setError(c.limit); return; }
        if (json.error === "GUEST_BUSY") { setError(c.generatingHelp); return; }
        if (json.upgradeRequired) { setWeeklyLimited(true); setError(c.usageLimit); return; }
        throw new Error();
      }
      const text = userId ? await response.text() : (await response.json()).data;
      if (typeof text !== "string" || !text.trim() || text.length > 16000) throw new Error();
      if (!outputMatchesLanguage(text, language)) { setError(feedback.languageError); return; }
      const next = { idea, text, context }; setResult(next); setScore(null); setQualityOpen(false); setCopied(false); setOutcome(null); setEditing(false); setStep(2);
      const isNewTask = !metric; const nextMetric = nextTaskMetric(metric, isNewTask); setMetric(nextMetric); track("prompt_generated", { ...nextMetric, new_task: isNewTask, action_type:mode, source:campaign ?? "general", user_segment:userId ? "account" : "guest" }); preserve(next);
    } catch { setError(c.unavailable); } finally { clearTimeout(timer); inFlight.current = false; controller.current = null; setBusy(false); }
  }
  async function copy() {
    if (!result?.text.trim()) { setError(c.empty); return; }
    try { await navigator.clipboard.writeText(result.text); setCopied(true); track("prompt_copied", { ...metric }); } catch { setError(c.copyError); }
  }
  async function save() {
    if (!result?.text.trim() || inFlight.current) return; if (!userId) { signIn(); return; }
    inFlight.current = true; setBusy(true); setError("");
    try {
      const response = await fetch(result.savedId ? "/api/prompts/" + result.savedId : "/api/prompts", { method: result.savedId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idea: result.idea, context: result.context, generated_prompt: result.text, target_tool: "claude", score }) });
      if (response.status === 401) { signIn(); return; } const json = await response.json(); if (!response.ok || !json.data?.id) throw new Error();
      const next = { ...result, savedId: json.data.id, saved: true }; setResult(next); preserve(next); track("prompt_saved");
    } catch { setError(c.saveError); } finally { inFlight.current = false; setBusy(false); }
  }
  async function readScore(text: string, signal?: AbortSignal) {
    if (!result) throw new Error();
    const response = await fetch("/api/prompts/score", { signal, method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idea: result.idea, generated_prompt: text, target_tool: "claude", universal: true }) });
    const json = await response.json(); if (!response.ok || !json.data || !Array.isArray(json.data.dimensions)) throw new Error(); return json.data as PromptScore;
  }
  async function improve() {
    if (!result || inFlight.current || result.context.delivery === "answer") return; if (!userId) { signIn(); return; }
    inFlight.current = true; setBusy(true); setError(""); setQualityOpen(true); setQualityError(null); setImproving(true); let applied = false;
    const abort = new AbortController(); controller.current = abort;
    const timer = setTimeout(() => abort.abort(new DOMException("Improvement timed out", "TimeoutError")), 60000);
    try {
      const currentScore = score ?? await readScore(result.text, abort.signal); setScore(currentScore);
      const response = await fetch("/api/prompts/optimize", { signal: abort.signal, method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idea: result.idea, context: result.context, generated_prompt: result.text, target_tool: "claude", score: currentScore, outputLanguage: language }) });
      const json = await response.json(); if (json.upgradeRequired) { setWeeklyLimited(true); setError(c.usageLimit); return; }
      const text = json.data?.improved_prompt; if (!response.ok || typeof text !== "string" || !text.trim() || text.length > 16000) throw new Error();
      if (!outputMatchesLanguage(text, language)) { setError(feedback.languageError); return; }
      const next = { ...result, text, saved: false, context: { ...result.context, versions: rememberVersion(result.context.versions, result.text, "Optimized") } };
      setResult(next); preserve(next); setCopied(false); setOutcome(null); setScore(null); applied = true; setMetric(nextTaskMetric(metric, false)); setScore(await readScore(text, abort.signal));
    } catch { if (!abort.signal.aborted || abort.signal.reason?.name === "TimeoutError") { if (!applied) setError(c.unavailable); else setQualityError(composerCopy(language).optimizeRescoreError); } } finally { clearTimeout(timer); controller.current = null; inFlight.current = false; setBusy(false); setImproving(false); }
  }
  function finishEdit() {
    if (!result || !editText.trim()) { setError(c.empty); return; }
    const next = { ...result, text: editText, saved: false }; setResult(next); preserve(next); setEditing(false); setScore(null); setCopied(false); setOutcome(null); setError(""); setMetric(nextTaskMetric(metric, false));
  }
  function prepareNewTask() {
    if (result && !result.saved && !window.confirm(d.replace)) return false;
    try { sessionStorage.removeItem(BEGINNER_DRAFT_KEY); } catch {}
    return true;
  }
  function reset() {
    if (!prepareNewTask()) return;
    // A new document also cancels old async UI work and bypasses draft restoration.
    window.location.assign("/?fresh=1");
  }
  function applySavedDetails(){if(routine?.kind!=="playbook")return;const settings=routine.payload.routine;const previous=beginnerQuestions(routine.payload.idea,settings?.language??language);const current=beginnerQuestions(idea,language);setAnswers(Object.fromEntries(Object.entries(settings?.answers??{}).map(([id,value])=>{const index=previous.find(q=>q.id===id)?.options.indexOf(value)??-1;return[id,index>=0?current.find(q=>q.id===id)?.options[index]??value:value];})));setExtra(settings?.extra??"");setAppliedProgress(settings?.progress??"");setDetailsApplied(true);}
  function nextTask(value:string){if(!result)return;if(!result.saved&&!window.confirm(d.replace))return;setIdea(value);setAnswers({});setCustom({});setExtra("");setResult(null);setStep(1);setScore(null);setMetric(null);setOutcome(null);setProfile(null);setRoutine(null);setDetailsApplied(false);setAppliedProgress("");setCopied(false);setEditing(false);setError("");router.replace("/builder");}
  const firstTask = campaign ? null : focusedStart[language];
  return <div className="beginner-shell">
    <header className="beginner-header"><Link href="/?fresh=1" prefetch={false} aria-label="Umprompt" title={c.next} onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); reset(); }}><Logo size={46} className="beginner-brand" /></Link><nav className="beginner-nav" aria-label={c.language}>
      <label className="beginner-language"><Globe size={17} aria-hidden="true" /><span className="sr-only">{c.language}</span><select aria-label={c.language} disabled={busy} value={language} onChange={(e) => setLanguage(e.target.value as AppLanguage)}>{(["en", "ru", "es"] as const).map((lang) => <option key={lang} value={lang}>{languageLabels[lang]}</option>)}</select></label>
      <Link className="beginner-nav-plans" href="/plan?returnTo=%2F%3Fresume%3Dcheckout" onClick={(e) => { if (!preserve()) e.preventDefault(); }}>{c.plans}</Link>{userId ? <Link className="beginner-signin" href="/dashboard">{c.workspace}<ArrowRight size={16} /></Link> : <button className="beginner-signin" onClick={signIn}>{c.signIn}<ArrowRight size={16} /></button>}
    </nav></header>
    <main className="beginner-main">{step > 0 && <ol className="beginner-steps" aria-label={c.eyebrow}>{c.steps.map((label, i) => <li key={label} aria-current={step === i ? "step" : undefined} data-active={step >= i}><span>{step > i ? <Check size={15} /> : i + 1}</span>{label}</li>)}</ol>}
      <div ref={panel} tabIndex={-1} className="beginner-focus" aria-busy={busy || sourceLoading}>
      {sourceLoading && <p role="status">{d.loading}</p>}{sourceError && <div role="alert" className="beginner-error"><p>{d.loadError}</p><button className="beginner-secondary" onClick={()=>{sourceLoaded.current="";setSourceRetry(n=>n+1);}}>{d.retry}</button><Link href="/dashboard">{d.back}</Link></div>}
      {!sourceLoading&&!sourceError&&(sourceId||routineId)&&authReady&&!userId&&<div className="daily-memory"><p>{d.signin}</p><button className="beginner-primary" onClick={signIn}>{c.signIn}</button></div>}
      {!sourceLoading&&!sourceError&&(!(sourceId||routineId)||!!userId)&&<>
      {step === 0 && <><section className={firstTask ? "beginner-hero beginner-hero-focused" : "beginner-hero"}><div className="beginner-intro">{!firstTask && <p className="beginner-eyebrow"><Sparkles size={16} />{c.eyebrow}</p>}<h1>{firstTask?.title ?? ec.emailTitle}</h1><p className="beginner-subtitle">{firstTask?.subtitle ?? ec.emailSubtitle}</p>
        <form className="beginner-composer" onSubmit={(e) => { e.preventDefault(); begin(); }}>
          <label htmlFor="beginner-idea">{firstTask?.label ?? c.ideaLabel}</label>
          <WritingAssistant id="beginner-idea" value={idea} language={language} owner={userId ?? "guest"}
            onChange={value => { setIdea(value); setAnswers({}); setCustom({}); setError(""); }}
            onFocusChange={setInputFocused} placeholder={firstTask?.placeholder ?? c.placeholder}>
            {!firstTask && <IdeaPlaceholder key={language} active={!idea && !inputFocused} examples={[c.tasks[1].idea]} pauseLabel={composerCopy(language).pauseExamples} resumeLabel={composerCopy(language).resumeExamples} />}
          </WritingAssistant>
          {!firstTask && <p className="beginner-reassurance"><Sparkles size={15} />{c.reassurance}</p>}
          {/* Keep focus until click: hiding a suggestion on pointer-down otherwise moves Continue before pointer-up. */}
          <button className="beginner-primary" type="submit" aria-busy={continuing} onPointerDown={event => event.preventDefault()} disabled={continuing || !canExpandIdea(idea)}>{firstTask?.action ?? c.continue}{continuing ? <Loader2 className="animate-spin" size={19} /> : <ArrowRight size={19} />}</button>{!firstTask && <p className="beginner-next-step">{ec.next}</p>}
        </form>
        <p className="beginner-provider beginner-clarify-disclosure">{qc.notice}</p><div className="beginner-below"><p><ShieldCheck size={15} />{c.free}</p><button type="button" onClick={() => { ideas.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); ideas.current?.focus({ preventScroll: true }); }}>{firstTask?.examples ?? c.browse}<ArrowRight size={15} /></button></div>
      </div>{firstTask ? (
        <aside className="first-task-example" aria-labelledby="first-task-example-title">
          <h2 id="first-task-example-title">{firstTask.example.title}</h2>
          <dl>
            <div><dt>{firstTask.example.beforeLabel}</dt><dd>{firstTask.example.input}</dd></div>
            <div><dt>{firstTask.example.afterLabel}</dt><dd>{firstTask.example.output}</dd></div>
          </dl>
          <button type="button" disabled={!!idea.trim()} onClick={() => {
            if (idea.trim()) return;
            setIdea(firstTask.example.input); setAnswers({}); setCustom({}); setError("");
            document.getElementById("beginner-idea")?.focus();
          }}>{firstTask.example.use}<ArrowRight size={16} aria-hidden="true" /></button>
        </aside>
      ) : <aside className="beginner-preview" aria-label={c.previewLabel}><p className="beginner-preview-label">{c.previewLabel}</p><StudyIllustration /><p className="beginner-preview-from">{preview ? preview.idea : c.previewFrom}</p><div className="beginner-preview-line"><ArrowRight size={20} /></div><div className="beginner-preview-to"><span className="beginner-check"><Check size={18} /></span><h2>{preview ? ec.prompt : c.previewTo}</h2><p>{preview ? preview.prompt : c.previewDetails}</p></div><button type="button" onClick={() => pick(c.tasks[campaign ? 1 : 0].idea)}>{c.useIdea}<ArrowRight size={17} /></button><small>{preview ? ec.sampleNote : c.previewNote}</small></aside>}</section>
        <section ref={ideas} className="beginner-ideas" tabIndex={-1} aria-labelledby="beginner-ideas-title"><div className="beginner-section-heading"><div><h2 id="beginner-ideas-title">{c.ideasTitle}</h2><p>{c.ideasSubtitle}</p></div><Sparkles size={23} aria-hidden="true" /></div><div className="beginner-task-grid">{c.tasks.map((task, i) => { const Icon = icons[i]; return <button type="button" className={"beginner-task beginner-task-" + i} key={task.id} onClick={() => pick(task.idea)}><span className="beginner-task-icon"><Icon size={23} /></span><h3>{task.title}</h3><p>{task.description}</p><span className="beginner-task-arrow"><ArrowRight size={18} /></span></button>; })}</div></section>
        {!firstTask && <Examples language={language} onTry={pick}/>}<FounderNote language={language}/>
        <LandingGuide language={language} onStart={() => { document.getElementById("beginner-idea")?.focus(); document.getElementById("beginner-idea")?.scrollIntoView({ behavior: "auto", block: "center" }); }} />
      </>}
      {step === 1 && <section className="beginner-panel"><button className="beginner-back" disabled={busy} onClick={() => { setIdeaEditing(false); setStep(0); }}><ArrowLeft size={17} />{c.back}</button><h1>{c.detailsTitle}</h1><p className="beginner-panel-subtitle">{c.detailsSubtitle}</p><IdeaReview value={idea} language={language} disabled={busy} editing={ideaEditing} onEditingChange={setIdeaEditing} onCommit={updateReviewedIdea} />
        {routine && <SavedTaskDetails key={routine.id+language} item={routine} applied={detailsApplied} onApply={applySavedDetails} onSaved={item=>{setRoutine(item);setDetailsApplied(false);setAppliedProgress("");}} />}
        <form onSubmit={(e) => { e.preventDefault(); void generate(); }}>{tailored.loading && <div className="beginner-questions-status"><p role="status"><Loader2 className="animate-spin" size={18} />{qc.loading}</p><button type="button" className="beginner-back" onClick={tailored.skip}>{qc.skip}</button></div>}{tailored.failed && <div className="beginner-questions-status"><p role="status">{qc.failed}</p><button type="button" className="beginner-back" onClick={tailored.retry}>{qc.retry}</button></div>}<div className="beginner-question-grid">{questions.map((q) => <fieldset key={q.id} disabled={busy}><legend>{q.label}</legend>{q.help && <p className="beginner-question-help">{q.help}</p>}<select aria-label={q.label} value={custom[q.id] || (answers[q.id] && !q.options.includes(answers[q.id])) ? "__custom" : answers[q.id] ?? ""} onChange={(e) => { const own = e.target.value === "__custom"; setCustom({ ...custom, [q.id]: own }); setAnswers({ ...answers, [q.id]: own ? "" : e.target.value }); }}><option value="">{c.chooseOption}</option>{q.options.map((option) => <option key={option} value={option}>{option}</option>)}<option value="__custom">{c.custom}</option></select>{(custom[q.id] || (answers[q.id] && !q.options.includes(answers[q.id]))) && <input aria-label={c.customLabel + ": " + q.label} maxLength={600} value={answers[q.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} autoFocus />}</fieldset>)}</div>
          <label className="beginner-extra">{c.extra}<textarea disabled={busy} value={extra} maxLength={1200} onChange={(e) => setExtra(e.target.value)} placeholder={c.extraPlaceholder} rows={3} /></label>{userId && <ProfileChooser initialId={profileChoiceId} applied={profile} onApply={setProfile}/>}<fieldset className="beginner-delivery" disabled={busy}><legend>{c.choose}</legend><div>{(["prompt", "answer"] as const).map((mode) => <label key={mode} data-selected={delivery === mode}><input type="radio" name="delivery" checked={delivery === mode} onChange={() => setDelivery(mode)} /><span><strong>{mode === "prompt" ? c.prompt : c.answer}</strong><small>{mode === "prompt" ? c.promptHelp : c.answerHelp}</small></span></label>)}</div></fieldset>
          <button type="submit" className="beginner-primary" disabled={busy || ideaEditing || tailored.loading || !authReady}>{busy ? <Loader2 className="animate-spin" size={19} /> : <Sparkles size={19} />}{busy ? c.generating : delivery === "answer" ? c.answer : c.generate}{!busy && <ArrowRight size={18} />}</button>{busy && <p role="status" className="beginner-loading">{c.generatingHelp}</p>}<p className="beginner-provider">{c.providerNote}</p></form>
      </section>}
      {step === 2 && result && <section className="beginner-panel beginner-result"><div className="beginner-original"><span>{c.yourIdea}</span><button disabled={busy} onClick={() => { setEditing(false); setStep(0); setError(""); }}><PenLine size={15} />{c.editIdea}</button><p>{result.idea}</p></div><div className="beginner-result-heading"><span className="beginner-check"><Check size={20} /></span><div><h1>{result.context.delivery === "answer" ? c.answerTitle : c.resultTitle}</h1><p>{result.context.delivery === "answer" ? c.answerResultHelp : c.resultHelp}</p></div></div>
        {result.context.delivery !== "answer" && <div><button className="beginner-improve" disabled={busy} aria-busy={improving} aria-describedby={improving ? "beginner-improve-status" : undefined} onClick={() => void improve()}>{improving ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}{improving ? feedback.improving : c.improve}</button>{improving && <div id="beginner-improve-status" role="status" aria-live="polite"><p>{feedback.estimate}</p><button type="button" className="beginner-secondary" onClick={() => controller.current?.abort()}>{feedback.cancel}</button></div>}</div>}<div className="beginner-output-top"><span>{result.context.delivery === "answer" ? c.steps[2] : c.prompt}</span><button disabled={busy} onClick={() => { setEditText(result.text); setEditing(true); setError(""); }}><PenLine size={15} />{c.edit}</button></div>{editing ? <div className="beginner-editing"><textarea aria-label={c.edit} value={editText} maxLength={16000} rows={15} onChange={(e) => setEditText(e.target.value)} /><div><button className="beginner-secondary" onClick={() => { setEditing(false); setError(""); }}>{c.cancel}</button><button className="beginner-primary" disabled={!editText.trim()} onClick={finishEdit}>{c.done}<Check size={16} /></button></div></div> : <div className="beginner-output" tabIndex={0}><PromptRenderer text={result.text} /></div>}
        {!editing && <><div className="beginner-result-actions"><button className="beginner-primary" onClick={() => void copy()}>{copied ? <Check size={19} /> : <Copy size={19} />}{copied ? c.copied : result.context.delivery === "answer" ? c.copyAnswer : c.copy}</button><button className="beginner-secondary" disabled={busy || result.saved} onClick={() => void save()}>{busy ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}{result.saved ? c.saved : userId ? c.save : c.signInSave}</button></div>
          {result.context.delivery !== "answer" && <><div className="beginner-handoff"><h2>{c.handoffTitle}</h2><ol>{handoffSteps(result.idea, language).map((line, i) => <li key={line}><span>{i + 1}</span>{line}</li>)}</ol><div className="beginner-result-actions">{assistantLinks.map(assistant => <a key={assistant.name} className="beginner-secondary" href={assistant.url} target="_blank" rel="noopener noreferrer">{feedback.open} {assistant.name}<ArrowRight size={16} /></a>)}</div><button type="button" className="beginner-primary" disabled={busy} onClick={() => { setDelivery("answer"); void generate("answer"); }}>{busy && !improving ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}{busy && !improving ? c.generating : feedback.here}</button><p>{feedback.hereHelp}</p></div>{qualityOpen && <ScorePanel score={score} isScoring={busy} error={qualityError} onRetry={async () => { if (inFlight.current) return; inFlight.current = true; setBusy(true); try { setScore(await readScore(result.text)); setQualityError(null); } catch { setQualityError(composerCopy(language).optimizeScoreError); } finally { inFlight.current = false; setBusy(false); } }} onOptimize={() => void improve()} isOptimizing={busy} />}</>}
          {userId && <DailyResultTools key={result.savedId??result.idea} idea={result.idea} answers={result.context.preferences?.answers??answers} extra={result.context.preferences?.extra??extra} context={result.context} routine={routine} onSaved={setRoutine} onNext={nextTask} disabled={busy} />}
          {(copied || result.context.delivery === "answer") && metric && <OutcomeFeedback key={metric.result_id} value={outcome} question={result.context.delivery === "answer" ? ({ en: "Was this result useful?", ru: "Результат оказался полезным?", es: "¿Te resultó útil?" })[language] : undefined} onFeedback={(value) => { track("answer_outcome_feedback", { ...metric, outcome: value }); if (value !== "not_tried") { setOutcome(value === "useful"); if (value === "useful") track("prompt_result_confirmed", { ...metric, outcome: value }); } }} />}{!userId && <aside className="beginner-signup"><h2>{c.signupTitle}</h2><p>{c.signup}</p><button className="beginner-secondary" onClick={signIn}>{c.signIn}<ArrowRight size={17} /></button></aside>}<button className="beginner-back beginner-new" disabled={busy} onClick={reset}>{c.next}<ArrowRight size={17} /></button></>}
      </section>}
      {error && <div role="alert" className="beginner-error"><p>{error}</p>{limited && <button className="beginner-secondary" onClick={signIn}>{c.signIn}<ArrowRight size={17} /></button>}{weeklyLimited && <Link className="beginner-secondary" href="/plan?returnTo=%2F%3Fresume%3Dcheckout" onClick={(e) => { if (!preserve()) e.preventDefault(); }}>{c.plans}<ArrowRight size={17} /></Link>}</div>}
      </>}
      </div></main><footer className="beginner-footer"><p>{c.footer}</p><nav><Link href="/help">{c.help}</Link><Link href="/privacy">{c.privacy}</Link><Link href="/terms">{c.terms}</Link></nav></footer>
  </div>;
}
function StudyIllustration() {
  return <svg className="beginner-illustration" viewBox="0 0 340 216" fill="none" aria-hidden="true"><ellipse cx="173" cy="186" rx="130" ry="14" fill="#DCE5D7" /><circle cx="171" cy="100" r="83" fill="#EAF0DE" /><path d="M51 173C39 157 36 129 43 119C62 128 61 154 51 173Z" fill="#8DA888"/><path d="M53 171C60 146 75 138 82 140C82 158 65 171 53 171Z" fill="#B3C7A5"/><path d="M42 173H68L64 190H47L42 173Z" fill="#D6B995"/><rect x="97" y="40" width="141" height="145" rx="15" fill="#FDFCF7" stroke="#B2C4AD" strokeWidth="2" transform="rotate(-6 97 40)"/><rect x="118" y="29" width="71" height="22" rx="7" fill="#54785D" transform="rotate(-6 118 29)"/><path d="M119 77L126 83L138 68M123 108L130 114L142 99M127 139L134 145L146 130" stroke="#54785D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><path d="M153 73L207 67M157 105L211 99M161 137L204 133" stroke="#D0DBCA" strokeWidth="6" strokeLinecap="round"/><path d="M198 160C211 151 229 152 242 163V191C229 180 211 179 198 187V160Z" fill="#F3D5B4" stroke="#C39D76" strokeWidth="2"/><path d="M242 163C255 152 275 151 288 160V187C275 179 255 180 242 191V163Z" fill="#FFF0DA" stroke="#C39D76" strokeWidth="2"/><path d="M261 56L265 45L269 56L280 60L269 64L265 75L261 64L250 60L261 56Z" fill="#D9A06E"/><circle cx="76" cy="83" r="5" fill="#CFD8BE"/><path d="M282 111V123M276 117H288" stroke="#9AAB86" strokeWidth="3" strokeLinecap="round"/></svg>;
}
