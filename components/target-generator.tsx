"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
import {useTranslations} from "@/lib/i18n/use-translations";
import {track} from "@/lib/analytics";
import {ArrowRight,Copy} from "lucide-react";
/* Logos from lobehub/lobe-icons
MIT License

Copyright (c) 2023 LobeHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
const tools=[
  {
    "name": "ChatGPT",
    "tip": "A clear question with context and a useful response format",
    "guide": "Specify the relevant context, goal, constraints, desired answer format and what to clarify if essential details are missing.",
    "example": "Compare two onboarding flows for a budgeting app.",
    "icon": "data:image/svg+xml,%3Csvg%20fill%3D%22currentColor%22%20fill-rule%3D%22evenodd%22%20height%3D%221em%22%20style%3D%22flex%3Anone%3Bline-height%3A1%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%221em%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EOpenAI%3C%2Ftitle%3E%3Cpath%20d%3D%22M9.205%208.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357%201.356-.523%202.117-.523%202.854%200%204.662%202.212%204.662%204.566%200%20.167%200%20.357-.024.547l-4.71-2.759a.797.797%200%2000-.856%200l-5.97%203.473zm10.609%208.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473%201.95-1.118a.433.433%200%2001.476%200l4.543%202.617c1.309.76%202.189%202.378%202.189%203.948%200%201.808-1.07%203.473-2.76%204.163zM7.802%2012.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545%201.95-4.472%204.591-4.472%201%200%201.927.333%202.712.928L8.23%205.067c-.285.166-.428.404-.428.737v6.898zM12%2015.128l-2.795-1.57v-3.33L12%208.658l2.795%201.57v3.33L12%2015.128zm1.796%207.23c-1%200-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974%201.142c.167.095.238.238.238.428v5.233c0%202.545-1.974%204.472-4.614%204.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482%204.482%200%20014.21%206.327v5.423c0%20.333.143.571.428.738l5.947%203.449-1.95%201.118a.432.432%200%2001-.476%200zm-.262%203.9c-2.688%200-4.662-2.021-4.662-4.519%200-.19.024-.38.047-.57l4.686%202.71c.286.167.571.167.856%200l5.97-3.448v2.26c0%20.19-.07.333-.237.428l-4.543%202.616c-.619.357-1.356.523-2.117.523zm5.899%202.83a5.947%205.947%200%20005.827-4.756C22.287%2018.339%2024%2015.84%2024%2013.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498%200-3.401-2.759-5.947-5.946-5.947-.642%200-1.26.095-1.88.31A5.962%205.962%200%200010.205%200a5.947%205.947%200%2000-5.827%204.757C1.713%205.447%200%207.945%200%2010.49c0%201.666.713%203.283%201.998%204.448-.119.5-.19%201-.19%201.499%200%203.401%202.759%205.946%205.946%205.946.642%200%201.26-.095%201.88-.309a5.96%205.96%200%20004.162%201.713z%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E"
  },
  {
    "name": "Claude",
    "tip": "A structured analysis with sources, assumptions and open questions",
    "guide": "Separate supplied material from instructions. Use descriptive XML tags when useful and ask to distinguish evidence from assumptions.",
    "example": "Review my research notes and separate evidence from assumptions.",
    "icon": "data:image/svg+xml,%3Csvg%20height%3D%221em%22%20style%3D%22flex%3Anone%3Bline-height%3A1%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%221em%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EClaude%3C%2Ftitle%3E%3Cpath%20d%3D%22M4.709%2015.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0%2011.784l.055-.352.48-.321.686.06%201.52.103%202.278.158%201.652.097%202.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686%201.908%201.476%202.491%201.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97%202.97%200%2001-.104-.729L6.283.134%206.696%200l.996.134.42.364.62%201.414%201.002%202.229%201.555%203.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286%201.851-.559%202.903-.364%201.942h.212l.243-.242.985-1.306%201.652-2.064.73-.82.85-.904.547-.431h1.033l.76%201.129-.34%201.166-1.064%201.347-.881%201.142-1.264%201.7-.79%201.36.073.11.188-.02%202.856-.606%201.543-.28%201.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061%201.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093%201.068%202.006%201.81%202.509%202.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649%202.345%203.521.122%201.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674%207.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434%201.967-2.18%202.945-1.726%201.845-.414.164-.717-.37.067-.662.401-.589%202.388-3.036%201.44-1.882.93-1.086-.006-.158h-.055L4.132%2018.56l-1.13.146-.487-.456.061-.746.231-.243%201.908-1.312-.006.006z%22%20fill%3D%22%23D97757%22%20fill-rule%3D%22nonzero%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E"
  },
  {
    "name": "Cursor",
    "tip": "A focused edit limited to relevant files and symbols",
    "guide": "Ask the editor to inspect referenced files and symbols, preserve local edits, keep a minimal diff and summarize changed files and tests.",
    "example": "Add CSV export to my orders table without changing the current filters.",
    "icon": "data:image/svg+xml,%3Csvg%20fill%3D%22currentColor%22%20fill-rule%3D%22evenodd%22%20height%3D%221em%22%20style%3D%22flex%3Anone%3Bline-height%3A1%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%221em%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3ECursor%3C%2Ftitle%3E%3Cpath%20d%3D%22M22.106%205.68L12.5.135a.998.998%200%2000-.998%200L1.893%205.68a.84.84%200%2000-.419.726v11.186c0%20.3.16.577.42.727l9.607%205.547a.999.999%200%2000.998%200l9.608-5.547a.84.84%200%2000.42-.727V6.407a.84.84%200%2000-.42-.726zm-.603%201.176L12.228%2022.92c-.063.108-.228.064-.228-.061V12.34a.59.59%200%2000-.295-.51l-9.11-5.26c-.107-.062-.063-.228.062-.228h18.55c.264%200%20.428.286.296.514z%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E"
  },
  {
    "name": "Claude Code",
    "tip": "A terminal workflow with a diagnosis and regression checks",
    "guide": "Inspect CLAUDE.md and existing scripts first, reproduce the issue when relevant, propose a plan before risky changes, run focused tests and report outcomes.",
    "example": "Fix duplicate orders when a customer retries checkout.",
    "icon": "data:image/svg+xml,%3Csvg%20height%3D%221em%22%20style%3D%22flex%3Anone%3Bline-height%3A1%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%221em%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EClaude%20Code%3C%2Ftitle%3E%3Cpath%20clip-rule%3D%22evenodd%22%20d%3D%22M20.998%2010.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6%2010.949h1.488V8.102H6v2.847zm10.51%200H18V8.102h-1.49v2.847z%22%20fill%3D%22%23D97757%22%20fill-rule%3D%22evenodd%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E"
  },
  {
    "name": "Codex",
    "tip": "A repository task with acceptance criteria and a review summary",
    "guide": "Check applicable AGENTS.md, identify constraints, implement only the requested change and run repository checks. Include testable acceptance criteria and a concise PR handoff. Do not publish changes.",
    "example": "Add pagination to my orders API without breaking existing clients.",
    "icon": "data:image/svg+xml,%3Csvg%20height%3D%221em%22%20style%3D%22flex%3Anone%3Bline-height%3A1%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%221em%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3ECodex%3C%2Ftitle%3E%3Cpath%20d%3D%22M19.503%200H4.496A4.496%204.496%200%20000%204.496v15.007A4.496%204.496%200%20004.496%2024h15.007A4.496%204.496%200%200024%2019.503V4.496A4.496%204.496%200%200019.503%200z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9.064%203.344a4.578%204.578%200%20012.285-.312c1%20.115%201.891.54%202.673%201.275.01.01.024.017.037.021a.09.09%200%2000.043%200%204.55%204.55%200%20013.046.275l.047.022.116.057a4.581%204.581%200%20012.188%202.399c.209.51.313%201.041.315%201.595a4.24%204.24%200%2001-.134%201.223.123.123%200%2000.03.115c.594.607.988%201.33%201.183%202.17.289%201.425-.007%202.71-.887%203.854l-.136.166a4.548%204.548%200%2001-2.201%201.388.123.123%200%2000-.081.076c-.191.551-.383%201.023-.74%201.494-.9%201.187-2.222%201.846-3.711%201.838-1.187-.006-2.239-.44-3.157-1.302a.107.107%200%2000-.105-.024c-.388.125-.78.143-1.204.138a4.441%204.441%200%2001-1.945-.466%204.544%204.544%200%2001-1.61-1.335c-.152-.202-.303-.392-.414-.617a5.81%205.81%200%2001-.37-.961%204.582%204.582%200%2001-.014-2.298.124.124%200%2000.006-.056.085.085%200%2000-.027-.048%204.467%204.467%200%2001-1.034-1.651%203.896%203.896%200%2001-.251-1.192%205.189%205.189%200%2001.141-1.6c.337-1.112.982-1.985%201.933-2.618.212-.141.413-.251.601-.33.215-.089.43-.164.646-.227a.098.098%200%2000.065-.066%204.51%204.51%200%2001.829-1.615%204.535%204.535%200%20011.837-1.388zm3.482%2010.565a.637.637%200%20000%201.272h3.636a.637.637%200%20100-1.272h-3.636zM8.462%209.23a.637.637%200%2000-1.106.631l1.272%202.224-1.266%202.136a.636.636%200%20101.095.649l1.454-2.455a.636.636%200%2000.005-.64L8.462%209.23z%22%20fill%3D%22url(%23lobe-icons-codex-_R_0_)%22%3E%3C%2Fpath%3E%3Cdefs%3E%3ClinearGradient%20gradientUnits%3D%22userSpaceOnUse%22%20id%3D%22lobe-icons-codex-_R_0_%22%20x1%3D%2212%22%20x2%3D%2212%22%20y1%3D%223%22%20y2%3D%2221%22%3E%3Cstop%20stop-color%3D%22%23B1A7FF%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%237A9DFF%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%233941FF%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3C%2Fsvg%3E"
  },
  {
    "name": "Lovable",
    "tip": "An app brief with screens, user flows and responsive states",
    "guide": "Describe a buildable interface with journeys, visual hierarchy, reusable components, mobile behavior, loading, error and empty states. Label mock data clearly.",
    "example": "Create a mobile dashboard for a neighborhood coffee shop.",
    "icon": "data:image/svg+xml,%3Csvg%20height%3D%221em%22%20style%3D%22flex%3Anone%3Bline-height%3A1%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%221em%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3ELovable%3C%2Ftitle%3E%3Cpath%20clip-rule%3D%22evenodd%22%20d%3D%22M7.082%200c3.91%200%207.081%203.179%207.081%207.1v2.7h2.357c3.91%200%207.082%203.178%207.082%207.1%200%203.923-3.17%207.1-7.082%207.1H0V7.1C0%203.18%203.17%200%207.082%200z%22%20fill%3D%22url(%23lobe-icons-lovable-_R_0_)%22%20fill-rule%3D%22evenodd%22%3E%3C%2Fpath%3E%3Cdefs%3E%3CradialGradient%20cx%3D%220%22%20cy%3D%220%22%20gradientTransform%3D%22matrix(-1%2022.49999%20-30.45394%20-1.3535%2014%203)%22%20gradientUnits%3D%22userSpaceOnUse%22%20id%3D%22lobe-icons-lovable-_R_0_%22%20r%3D%221%22%3E%3Cstop%20offset%3D%22.25%22%20stop-color%3D%22%23FE7B02%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%22.433%22%20stop-color%3D%22%23FE4230%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%22.548%22%20stop-color%3D%22%23FE529A%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%22.654%22%20stop-color%3D%22%23DD67EE%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%22.95%22%20stop-color%3D%22%234B73FF%22%3E%3C%2Fstop%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3C%2Fsvg%3E"
  },
  {
    "name": "Midjourney",
    "tip": "A visual prompt with composition, lighting and materials",
    "guide": "Produce just one concise visual description for direct use in Midjourney. Describe subject, composition, materials, lighting and art direction. Avoid assistant instructions and invented flags.",
    "example": "A ceramic cup in a quiet café with soft morning light.",
    "icon": "data:image/svg+xml,%3Csvg%20fill%3D%22currentColor%22%20fill-rule%3D%22evenodd%22%20height%3D%221em%22%20style%3D%22flex%3Anone%3Bline-height%3A1%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%221em%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EMidjourney%3C%2Ftitle%3E%3Cpath%20d%3D%22M22.369%2017.676c-1.387%201.259-3.17%202.378-5.332%203.417.044.03.086.057.13.083l.018.01.019.012c.216.123.42.184.641.184.222%200%20.426-.061.642-.184l.018-.011.019-.011c.14-.084.266-.178.492-.366l.178-.148c.279-.232.426-.342.625-.456.304-.174.612-.266.949-.266.337%200%20.645.092.949.266l.023.014c.188.109.334.219.602.442l.178.148c.221.184.346.278.483.36l.028.017.018.01c.21.12.407.181.62.185h.022a.31.31%200%20110%20.618c-.337%200-.645-.092-.95-.266a3.137%203.137%200%2001-.09-.054l-.022-.014-.022-.013-.02-.014a5.356%205.356%200%2001-.49-.377l-.159-.132a3.836%203.836%200%2000-.483-.36l-.027-.017-.019-.01a1.256%201.256%200%2000-.641-.185c-.222%200-.426.061-.641.184l-.02.011-.018.011c-.14.084-.266.178-.492.366l-.158.132a5.125%205.125%200%2001-.51.39l-.022.014-.022.014-.09.054a1.868%201.868%200%2001-.95.266c-.337%200-.644-.092-.949-.266a3.137%203.137%200%2001-.09-.054l-.022-.014-.022-.013-.026-.017a4.881%204.881%200%2001-.425-.325.308.308%200%2001-.12-.1l-.098-.081a3.836%203.836%200%2000-.483-.36l-.027-.017-.019-.01a1.256%201.256%200%2000-.641-.185c-.222%200-.426.061-.642.184l-.018.011-.019.011c-.14.084-.266.178-.492.366l-.158.132a5.125%205.125%200%2001-.51.39l-.023.014-.022.014-.09.054A1.868%201.868%200%200112%2022c-.337%200-.645-.092-.949-.266a3.137%203.137%200%2001-.09-.054l-.022-.014-.022-.013-.021-.014a5.356%205.356%200%2001-.49-.377l-.158-.132a3.836%203.836%200%2000-.483-.36l-.028-.017-.018-.01a1.256%201.256%200%2000-.642-.185c-.221%200-.425.061-.641.184l-.019.011-.018.011c-.141.084-.266.178-.492.366l-.158.132a5.125%205.125%200%2001-.511.39l-.022.014-.022.014-.09.054a1.868%201.868%200%2001-.986.264c-.746-.09-1.319-.38-1.89-.866l-.035-.03c-.047-.041-.118-.106-.192-.174l-.196-.181-.107-.1-.011-.01a1.531%201.531%200%2000-.336-.253.313.313%200%2000-.095-.03h-.005c-.119.022-.238.059-.361.11a.308.308%200%2001-.077.061l-.008.005a.309.309%200%2001-.126.034%205.66%205.66%200%2000-.774.518l-.416.324-.055.043a6.542%206.542%200%2001-.324.236c-.305.207-.552.315-.8.315a.31.31%200%2001-.01-.618h.01c.09%200%20.235-.062.438-.198l.04-.027c.077-.054.163-.117.27-.199l.385-.301.06-.047c.268-.206.506-.373.73-.505l-.633-1.21a.309.309%200%2001.254-.451l20.287-1.305a.309.309%200%2001.228.537zm-1.118.14L2.369%2019.03l.423.809c.128-.045.256-.078.388-.1a.31.31%200%2001.052-.005c.132%200%20.26.032.386.093.153.073.294.179.483.35l.016.015.092.086.144.134.097.089c.065.06.125.114.16.144.485.418.948.658%201.554.736h.011a1.25%201.25%200%2000.6-.172l.021-.011.019-.011.018-.011c.141-.084.266-.178.492-.366l.178-.148c.279-.232.426-.342.625-.456.305-.174.612-.266.95-.266.336%200%20.644.092.948.266l.023.014c.188.109.335.219.603.442l.177.148c.222.184.346.278.484.36l.027.017.019.01c.215.124.42.185.641.185.222%200%20.426-.061.641-.184l.019-.011.018-.011c.141-.084.267-.178.493-.366l.177-.148c.28-.232.427-.342.626-.456.304-.174.612-.266.949-.266.337%200%20.644.092.949.266l.025.015c.187.109.334.22.603.443%201.867-.878%203.448-1.811%204.73-2.832l.02-.016zM3.653%202.026C6.073%203.06%208.69%204.941%2010.8%207.258c2.46%202.7%204.109%205.828%204.637%209.149a.31.31%200%2001-.421.335c-2.348-.945-4.54-1.258-6.59-1.02-1.739.2-3.337.792-4.816%201.703-.294.182-.62-.182-.405-.454%201.856-2.355%202.581-4.99%202.343-7.794-.195-2.292-1.031-4.61-2.284-6.709a.31.31%200%2001.388-.442zM10.04%204.45c1.778.543%203.892%202.102%205.782%204.243%201.984%202.248%203.552%204.934%204.347%207.582a.31.31%200%2001-.401.38l-.022-.01-.386-.154a10.594%2010.594%200%2000-.291-.112l-.016-.006c-.68-.247-1.199-.291-1.944-.101a.31.31%200%2001-.375-.218C15.378%2011.123%2013.073%207.276%209.775%205c-.291-.201-.072-.653.266-.55zM4.273%202.996l.008.015c1.028%201.94%201.708%204.031%201.885%206.113.213%202.513-.31%204.906-1.673%207.092l-.02.031.003-.001c1.198-.581%202.47-.969%203.825-1.132l.055-.006c1.981-.23%204.083.029%206.309.837l.066.025-.007-.039c-.593-2.95-2.108-5.737-4.31-8.179l-.07-.078c-1.785-1.96-3.944-3.6-6.014-4.65l-.057-.028zm7.92%203.238l.048.048c2.237%202.295%203.885%205.431%204.974%209.191l.038.132.022-.004c.71-.133%201.284-.063%201.963.18l.027.01.066.024.046.018-.025-.073c-.811-2.307-2.208-4.62-3.936-6.594l-.058-.065c-1.02-1.155-2.103-2.132-3.15-2.856l-.015-.011z%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E"
  }
];
export default function Generator({initial=2}:{initial?:number}){
const [index,setIndex]=useState(initial),[idea,setIdea]=useState(""),[busy,setBusy]=useState(false),[result,setResult]=useState(""),[error,setError]=useState(""),[copied,setCopied]=useState(false);
const [login,setLogin]=useState(false);const {language}=useTranslations();
const tool=tools[index];const lock=useRef(false);
const box=useRef<HTMLTextAreaElement>(null);
const [ready,setReady]=useState(false);
useEffect(()=>{try{const value=JSON.parse(sessionStorage.getItem("ump:target:"+initial)||"null");if(value&&typeof value.idea==="string"&&Number.isInteger(value.index)&&tools[value.index]){setIdea(value.idea);setIndex(value.index)}}catch{}setReady(true)},[initial]);
useEffect(()=>{if(ready)try{sessionStorage.setItem("ump:target:"+initial,JSON.stringify({idea,index}))}catch{}},[ready,idea,index,initial]);
function clear(){setError("");setCopied(false);setLogin(false);setResult("")}
async function run(){
 if(lock.current)return;
 if((idea.match(/[\p{L}\p{N}]/gu)||[]).length<2){setError("Describe what you want to achieve first.");return}
 lock.current=true;setBusy(true);clear();
 const abort=new AbortController();const timer=setTimeout(()=>abort.abort(),60000);
 try{
 const {data:{session}}=await createClient().auth.getSession();
 const context={universal:true,delivery:"prompt",clarifications:"Target application: "+tool.name+". Write a prompt specifically for "+tool.name+". "+tool.guide};
 const meta={target_tool:tool.name,source_page:"developers"};
 track("task_started",meta);
 const response=await fetch(session?"/api/prompts/generate":"/api/guest/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idea:idea.trim(),outputLanguage:language,target_tool:index===2?"cursor":index===0?"chatgpt":"claude",context}),signal:abort.signal});
 if(!response.ok){
 const info=await response.json().catch(()=>({}));
 if(response.status===401||info.error==="GUEST_LIMIT_REACHED"){setLogin(true);setError("Sign in to continue with this task.");return}
 setError(response.status===429?"Usage limit reached. Check your plan or try later.":"Generation failed. Your draft is still here. Please try again.");return}
 const answer=session?await response.text():(await response.json()).data;
 if(typeof answer!=="string"||!answer.trim())throw Error();
 setResult(answer.trim());track("prompt_generated",meta)
 }catch{setError("Could not generate your prompt. Please retry.")}finally{clearTimeout(timer);lock.current=false;setBusy(false)}
}
async function copy(){try{await navigator.clipboard.writeText(result);setCopied(true);track("prompt_copied",{target_tool:tool.name,source_page:"developers"})}catch{box.current?.select();setError("Use your device’s copy command on the selected text.")}}
return <section className="beginner-composer mb-10">
<fieldset disabled={busy}><legend className="font-semibold mb-3">Where will you use the prompt?</legend>
<div className="flex flex-wrap gap-2">{tools.map((t,i)=><button type="button" key={t.name} aria-pressed={index===i} onClick={()=>{if(i!==index){clear();setIndex(i)}}} className={"flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium "+(i===index?"border-[#245746] bg-[#edf3e8] ring-1 ring-[#245746]":"border-[#d9dfd2] hover:bg-[#faf8f2]")}><Image unoptimized src={t.icon} width={21} height={21} alt=""/>{t.name}</button>)}</div>
<p className="mt-3 mb-5 text-base text-[#52695e]">{tool.tip}.</p>
<label htmlFor="idea" className="font-semibold">Your task</label>
<div className="my-3 border rounded-xl px-4 py-2 focus-within:ring-2 ring-[#245746]"><textarea id="idea" placeholder={tool.example} value={idea} maxLength={3200} onChange={e=>{setIdea(e.target.value);clear()}}/></div>
<div className="flex flex-wrap items-center justify-between gap-2 text-sm mb-4">{!idea?<button type="button" className="underline" onClick={()=>{setIdea(tool.example);clear()}}>Use example</button>:<button onClick={()=>{setIdea("");clear()}}>Clear task</button>}<span>Generates in Umprompt · Uses one generation</span></div>
<button className="beginner-primary" type="button" onClick={run}>{busy?"Generating…":"Generate for "+tool.name}<ArrowRight size={18}/></button></fieldset>
{error&&<p className="mt-3" role="alert">{error} {login&&<Link className="underline" href={"/login?next="+encodeURIComponent(window.location.pathname)}>Sign in</Link>}</p>}
{result&&<div className="mt-6 border-t pt-4"><div className="flex justify-between items-center"><strong>Prompt for {tool.name}</strong><button className="beginner-secondary" onClick={copy}><Copy size={15}/>{copied?"Copied":"Copy"}</button></div><textarea ref={box} aria-label="Generated prompt" readOnly rows={10} value={result}/></div>}
</section>}