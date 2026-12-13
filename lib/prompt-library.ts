export const prompts = [
  {
    "slug": "filtered-csv",
    "title": "Export filtered orders",
    "category": "Build",
    "tool": "Cursor",
    "summary": "Decide which rows belong in a download, including page boundaries.",
    "body": "Add CSV export to [table]. Preserve filters, order and access rules. Export [all matching rows / visible page] and only [allowed columns]. Before editing, identify where the query and permissions are enforced. With 30 matching rows, page size 25, one hidden row and one excluded row, test the exact exported IDs on pages 1 and 2. Verify commas, quotes and newlines. Report changed files and checks."
  },
  {
    "slug": "api-pagination",
    "title": "Paginate an API",
    "category": "Build",
    "tool": "Codex",
    "summary": "Keep existing clients working when you split a response into pages.",
    "body": "Add pagination to [endpoint] following the repository conventions. Review its consumers first. Preserve filters, access checks and default behavior for existing callers. For the new mode use [page size] with a stable unique tie-breaker. Test identical timestamps, empty results, bad cursors and two consecutive pages. If compatibility requires a new version, outline the migration and wait before changing the contract."
  },
  {
    "slug": "dashboard",
    "title": "Prototype a dashboard",
    "category": "Build",
    "tool": "Lovable",
    "summary": "Turn a short product brief into screens with realistic states.",
    "body": "Build an interactive dashboard for [role] to decide [decision]. Use clearly labeled sample data and no external integrations. Put [primary metric] first, with a date range and a comparison period. Selecting a row opens a detail panel. Provide loading, empty and failed states, including a retry. On a phone keep the primary action visible. Show what changes when a filter is applied."
  },
  {
    "slug": "duplicate-orders",
    "title": "Stop duplicate orders",
    "category": "Debug",
    "tool": "Claude Code",
    "summary": "Separate an accidental retry from a legitimate second purchase.",
    "body": "Reproduce duplicate orders in [test checkout] using test data only. Trace the path from a double click to persistence. Show the root cause before editing. Ensure retries using the same submission key create one order, while a new purchase still works. Test simultaneous requests, timeouts and failed responses. Keep pricing and payment providers unchanged. Report the failing test before and after the fix."
  },
  {
    "slug": "flaky-test",
    "title": "Diagnose an intermittent test",
    "category": "Debug",
    "tool": "Codex",
    "summary": "Find the smallest repeatable failure before changing code.",
    "body": "Investigate [test name] using [failure log]. Compare isolated runs with the full suite. Check shared state, time assumptions and asynchronous cleanup. Record the run count and observed failures. Identify one falsifiable explanation and test it. Keep assertions intact. Do not hide the issue with retries or arbitrary sleeps. If the issue cannot be reproduced, provide a targeted diagnostic plan."
  },
  {
    "slug": "slow-screen",
    "title": "Trace a slow screen",
    "category": "Debug",
    "tool": "Cursor",
    "summary": "Locate the delay before choosing an optimization.",
    "body": "Investigate [slow interaction] on [page]. Establish the current timing using [test setup]. Separate network time, rendering and computation. Point to the most expensive step and the evidence for it. Propose one small change, run the same measurement again and report both values. If you cannot measure, explain exactly what to capture. Do not invent performance numbers."
  },
  {
    "slug": "review-diff",
    "title": "Review a pull request",
    "category": "Review",
    "tool": "Claude",
    "summary": "Find behavior changes and missing tests in a proposed diff.",
    "body": "Review [diff] against [expected behavior]. Trace what changes for existing callers. For each material issue, show the file, triggering input, observed or inferred behavior, user impact and a minimal test. Separate confirmed defects from questions. Skip formatting preferences. Finish with the one thing you would check before merge."
  },
  {
    "slug": "accessibility",
    "title": "Review keyboard navigation",
    "category": "Review",
    "tool": "ChatGPT",
    "summary": "Walk through a form without a mouse.",
    "body": "Review [form markup or description] for a keyboard-only user trying to [task]. List the expected tab sequence, focus movement after errors and the result of pressing Enter or Escape. Flag unlabeled controls and missing status feedback. Distinguish issues visible in the markup from checks that require a browser. Return fixes in priority order and a manual test for each."
  },
  {
    "slug": "launch-check",
    "title": "Check release readiness",
    "category": "Review",
    "tool": "Claude Code",
    "summary": "Prepare a go or hold recommendation with evidence.",
    "body": "Inspect [release diff] and [deployment notes] without deploying. Identify affected routes, environment assumptions and data migrations. Run available non-destructive local checks. Separate passing, failing and untested areas. Give a short smoke test, rollback triggers and a recommendation that names the remaining uncertainty."
  },
  {
    "slug": "client-brief",
    "title": "Turn a client note into a brief",
    "category": "Plan",
    "tool": "ChatGPT",
    "summary": "Capture boundaries and acceptance criteria before quoting work.",
    "body": "Convert this note into a one-page engineering brief: [client note]. Preserve the exact commitments. Separate the user goal, included behavior, exclusions and unresolved choices. Write three acceptance tests using Given, When, Then. Ask the single question that would most change the estimate. Do not invent a budget, delivery date or technology."
  },
  {
    "slug": "handoff",
    "title": "Hand off an unfinished task",
    "category": "Plan",
    "tool": "Claude",
    "summary": "Give the next developer enough context to resume safely.",
    "body": "Prepare a handoff from [notes and diff]. Start with the desired outcome, what works now and the next command or manual step. List touched files, failed attempts and checks with results. Mark unverified assumptions. Remove credentials and personal details. End with one bounded next task and its stop condition."
  },
  {
    "slug": "product-shot",
    "title": "Art direct a product image",
    "category": "Design",
    "tool": "Midjourney",
    "summary": "Specify subject, composition and light for a campaign image.",
    "body": "Write one image prompt for [product] in [setting]. Keep the product silhouette and materials faithful to [reference details]. Use [camera angle], soft directional light, natural texture and a restrained [palette]. Leave negative space on [side] for a headline added later. Exclude invented labels and extra products. Return a single compact visual description."
  }
];
