# n8n lead triage with no external accounts

Try a lead qualification rule on six fictional requests. A demo due in 14 days is ready for review. A duplicate with conflicting permission stops the entire ticket. The exercise uses a manual trigger and two Code nodes. It sends nothing.

**[Try the interactive example](https://wosenkeji-creator.github.io/n8n-lead-triage/)** · [Download the workflow JSON](https://github.com/wosenkeji-creator/n8n-lead-triage/releases/download/v1.0.0/workflow.json) · [Read the tests](./test.mjs)

## Import and verify the six-row example

1. Save [workflow.json](./docs/workflow.json) using the raw download button on GitHub. Inspect the two short JavaScript steps before importing.
2. In an empty n8n editor, choose **Import from File**. Keep the workflow inactive. No model, external connection, credentials, or community node is needed.
3. Run it once and open **Group and triage**. Compare the five output items with the table below.
4. In **Six fictional requests**, replace the missing day on A-04 with 7. Run again. It should move from CHECK to PRIORITY.

| Ticket | Expected | Why |
| --- | --- | --- |
| A-01 | PRIORITY | A demo is due in exactly 14 days. |
| A-02 | REVIEW | The demo is 15 days away. |
| A-03 | HOLD | Two rows share an ID. One denies permission. |
| A-04 | CHECK | The timeline is missing. |
| A-05 | REVIEW | This is an information request. |

The preview lets you change A-01. The downloaded workflow always starts with the original six rows.

## What if the buyer sends the same quote request twice?

A buyer asks for 300 units delivered to Germany. You already know the quantity and destination. What would you ask next?

[Try the three-row RFQ exercise in English](https://agentflowkits.com/quote-triage/?lang=en&src=en&utm_source=github&utm_medium=referral&utm_campaign=quote_triage&utm_content=readme_en) · [中文演示](https://agentflowkits.com/quote-triage/?lang=zh&src=cn&utm_source=github&utm_medium=referral&utm_campaign=quote_triage&utm_content=readme_zh)

We imported this separate workflow into n8n and ran it with fictional data. Three rows produced two drafts.

| Request | Result | What to check |
| --- | --- | --- |
| RFQ-101 | Missing details | The draft asks only for the model number and delivery date. |
| RFQ-102, twice | Ready for review | Both copies agree on 300 units of AX-12. Review one reply before quoting. |

**Try a conflicting update.** Change the quantity on just the first copy of RFQ-102 to 350. The two rows now disagree, so the draft disappears. A person needs to resolve the quantity first.

The demo includes a free n8n JSON download. It groups IDs within one run, drafts in English and Chinese, and sends nothing. The six-row workflow in this repository remains a separate exercise.

## Adapt the six-row lead qualification rule

Use a ticket ID that identifies one inquiry. Grouping uses the trimmed, uppercase ID within the current batch. The output keeps first-seen order. Each row in the output has an ID, a count, a lane and a reason.

- **HOLD** if any row lacks an explicit boolean `true` permission. A later row cannot override a denial.
- **CHECK** for anything except `demo` or `info`, or when days is missing, fractional, a string, or outside 0–365.
- **PRIORITY** if at least one valid demo request is due within 14 days.
- **REVIEW** for the rest.

An invalid ticket ID stops the batch to avoid merging unrelated requests. This exercise has no persistent storage, identity verification, or automatic outreach. Use synthetic rows while experimenting. An operator must review any real-world decisions. Your n8n instance may retain execution history.

## Test locally

Run `node --test test.mjs` with Node.js 20 or newer. The test runs the code embedded in the JSON, checks duplicate handling in both orders, and compares the browser example with the template. The tests require no packages. Review the code before running any changed workflow.

## Related resources

- [n8n's workflow import guide](https://docs.n8n.io/workflows/export-import/)
- [AgentFlowKits guide to a solo founder's automation stack](https://agentflowkits.com/blog/ai-automation-stack-for-solo-founders?utm_source=github&utm_medium=referral&utm_campaign=lead_triage)
- [Plan a workflow in plain English](https://wosenkeji.gumroad.com/l/uthhd?utm_source=github&utm_medium=readme&utm_campaign=workflow_brief) — an optional paid brief and a small three-node practice workflow from the author ($12 minimum). Use it to document your own inputs, decision rule and manual quality check. The free triage workflow above is complete without it.
- [Check IndexNow URLs offline](https://gist.github.com/wosenkeji-creator/c1426e2bb50202244de9cf6dd4abffcb) — a separate free example for people working on search automation.
