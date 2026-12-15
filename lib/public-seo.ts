import type { Metadata } from "next";

export const origin = "https://www.umprompt.com";

const pages = {
  "/": [
    "AI Prompt Generator for Everyday Tasks | Umprompt",
    "Turn a rough idea into a clear AI prompt for writing, studying, planning or coding. Answer a few questions and try your first task without an account."
  ],
  "/developers.html": [
    "AI Prompt Generator for Developers | Umprompt",
    "Turn a feature or bug report into a brief for Cursor, Claude Code or Codex. Try editable examples for CSV exports, checkout retries and pagination."
  ],
  "/cursor-prompt-generator": [
    "Cursor Prompt Generator | Umprompt",
    "Create a Cursor prompt that names the files to change, protects existing behavior and specifies how to review the diff. See a worked example for a React form."
  ],
  "/claude-code-prompt-generator": [
    "Claude Code Prompt Generator | Umprompt",
    "Turn a bug report into a Claude Code prompt with reproduction steps, expected behavior and a regression test. Try an example for duplicate checkout requests."
  ],
  "/codex-prompt-generator": [
    "Codex Prompt Generator | Umprompt",
    "Write a Codex task with repository context, acceptance criteria and test commands. See how to specify a CSV export that respects filters and permissions."
  ],
  "/plan": [
    "Umprompt Pricing | Free and Paid Plans",
    "Compare free and paid Umprompt plans, usage limits and billing options. See what you can try without an account and when to upgrade."
  ],
  "/write-a-message": [
    "AI Prompt Generator for Emails and Messages | Umprompt",
    "Describe who you’re writing to and what you want to say. Create an AI prompt for a clear email or message in your own tone."
  ],
  "/help": [
    "How to Create and Save AI Prompts | Umprompt Help",
    "Follow your first task from a rough idea to a finished prompt. Learn how to answer questions, use the result and save work in Umprompt."
  ],
  "/privacy": [
    "Privacy Policy | Umprompt",
    "Learn how Umprompt handles your requests, saved work and account data, what service providers receive and how to contact us about privacy."
  ],
  "/terms": [
    "Terms of Service | Umprompt",
    "Read the terms for using Umprompt, including free and paid access, subscription billing, purchases and support."
  ]
} as const;

export const publicPaths = Object.keys(pages);

export function publicMetadata(path: keyof typeof pages): Metadata {
  const [title, description] = pages[path];
  const url = origin + path;
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "Umprompt", title, description, url },
    twitter: { card: "summary", title, description },
  };
}
