# Vendor risk review

Maya, Head of Third-Party Risk, reviews what an AI agent concluded about a vendor, corrects it where it's wrong, and records her decision.

**Live:** https://steady-khapse-80862e.netlify.app

React, TypeScript and plain CSS. No backend.

## Run it

```bash
npm install
npm run dev
npm run check    # types, formatting, tests
npm run build
```

## Try it

1. Open F-03. The agent says the report covers the last 12 months. The source says otherwise.
2. Click **The agent is wrong**, choose Gap, and give a reason.
3. F-01 and F-05 cite the same report, so they need a review again.
4. Click **Decide on Northwind** to approve or escalate.

## Design decisions

- **Show the problem.** Every finding has a small picture. What's proven is green and still. What's missing is striped or dashed, and moves.
- **One thing at a time.** The list shows a name and a result. The evidence opens with the finding. The full record comes at the end.
- **Confidence is shown, but doesn't decide anything.** The agent was 88% sure about the finding it got wrong. The queue is built from facts: out of date, unfinished, or a gap.
- **Corrections spread.** If a finding is wrong, everything that relies on the same source comes back for review.
- **The agent's words stay.** A correction sits next to the original, so the record shows what changed and why.

## Structure

```
src/
  components/   reusable, props only
  features/     screens
  lib/          review logic, no React
  shell/        navigation, search, panels
  styles/       tokens and styles
  data/         sample data and additions
```

## Components

| Component         | Purpose                                                    |
| ----------------- | ---------------------------------------------------------- |
| `StatusBadge`     | A finding's status and severity                            |
| `ConfidenceMeter` | How sure the agent is                                      |
| `EvidenceViewer`  | The quote, highlighted on its page                         |
| `FindingRow`      | A finding in a list                                        |
| `ProofScene`      | The picture of the problem: timeline, gate, mail and so on |
| `CorrectionForm`  | Replaces the agent's result, with a required reason        |

Color, type and spacing tokens are in `src/styles/tokens.css`, for light and dark.

## Add a finding status

Add an entry to `STATUS` in `src/lib/status.ts`:

```ts
"Needs vendor input": {
  label: "Needs vendor input",
  tone: "info",
  icon: "mail",
  needsReview: true,
  open: true,
  reviewerCanSet: true,
  hasSeverity: false,
  agreeLabel: "Ask the vendor",
  correctLabel: "I can answer this",
},
```

The badge, the queue, the forms and the decision record all read from it.

## What's mocked

- The document pages around each quote. The quotes are from the sample data.
- The pictures for F-02, F-04, F-05 and F-06. The timelines for F-01 and F-03 are calculated from the dates in the quote.
- **Chase Northwind** only adds a line to the activity log. No email is sent.
- The two notifications, the signed-in user and the current date (October 5, 2026).
- Nothing is saved. A refresh starts over.

## Added to the sample data

`src/data/assessment.json` is unchanged. `src/data/index.ts` adds the type of each source, which finding vouches for the SOC 2 report, which finding each condition belongs to, a suggested condition for F-03, and the pictures.

## Assumptions

- A SOC 2 report should cover most of the last 12 months, with about three months allowed for it to be issued.
- Maya can approve only after reviewing every finding that needs her. She can escalate at any time.
- To approve, every open finding needs a condition or an accepted risk.
- The agent's recommendation isn't recalculated after a correction. It's marked as made before it.
- 6 of the 64 controls have a result in the data. The other 58 are not counted as passed.
- Designed for laptops and desktops.
