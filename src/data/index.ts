import type { Assessment, Person, Picture, Source, SourceId } from "../lib/types";
import raw from "./assessment.json";

/** The sample data from the brief, unchanged. */
export const assessment = raw as Assessment;

export const vendorName = assessment.vendor.name.split(" ")[0]!;

// Everything below was added for the prototype.

export const sources: Source[] = [
  {
    id: "soc2",
    name: "SOC 2 Type II report",
    match: "SOC 2",
    kind: "Auditor tested",
    kindNote: "Tested by an auditor",
    about: "An outside auditor's report on whether Northwind's security controls worked over a set period.",
  },
  {
    id: "questionnaire",
    name: "Security questionnaire",
    match: "Security questionnaire",
    kind: "Vendor's own answer",
    kindNote: "Northwind's own answers, not independently tested",
    about: "Northwind's written answers to security questions. No one outside Northwind has tested them.",
  },
  {
    id: "public",
    name: "Public records search",
    match: "Public records",
    kind: "Public search",
    kindNote: "Covers public records only",
    about:
      "A search for breaches that were publicly reported. It won't show incidents that were never made public.",
  },
];

/** F-03 decides whether the whole SOC 2 report can be relied on. */
export const vouchesFor: Record<string, SourceId> = { "F-03": "soc2" };

/** Same order as `proposedConditions`. */
export const conditionFinding = ["F-02", "F-04", "F-05"];

export const proposalFor = (id: string) => assessment.proposedConditions[conditionFinding.indexOf(id)];

export const suggestedCondition: Record<string, string> = {
  "F-03": "Provide a current SOC 2 Type II report before contract signature",
};

/** Highlighted in each quote. */
export const keyWords: Record<string, string> = {
  "F-01": "AES-256",
  "F-02": "excluding break-glass production accounts",
  "F-03": "September 30, 2025",
  "F-04": "attached subprocessor list",
  "F-05": "not performed",
  "F-06": "No reported breaches",
};

export const drawings: Record<string, Picture> = {
  "F-02": {
    title: "The most powerful accounts are left out",
    text: "Break-glass accounts are for emergencies. They get in without MFA.",
    tag: "From the source",
    alt: "Employees pass a lock, MFA through Okta, on their way to production. Break-glass accounts walk straight in.",
    scene: {
      kind: "gate",
      closed: { who: "All employees", gate: "MFA" },
      open: { who: "Break-glass", gate: "No MFA" },
      place: "Production",
    },
  },
  "F-04": {
    title: "The list never arrived",
    text: "The attachment isn't in any of the 3 sources, and the run ended before Northwind replied.",
    tag: "From the run",
    alt: "The agent emailed Northwind on Oct 5. Nothing has come back.",
    scene: { kind: "mail", from: "Agent", to: "Northwind", sent: "Emailed Oct 5", reply: "No reply yet" },
  },
  "F-05": {
    title: "A whole year without a test",
    text: "A tabletop exercise is a practice run for a security incident. It's due every year.",
    tag: "From the source",
    alt: "A hand goes around the 12 months of the review period and finds no test.",
    scene: { kind: "year", found: "No test found", span: "Oct 1, 2024 to Sep 30, 2025" },
  },
  "F-06": {
    title: "No reported breaches since 2019",
    text: "A public search only catches breaches that were reported.",
    tag: "From the source",
    alt: "Inside the search: no breaches reported from 2019 to 2026. Outside it: breaches nobody reported, which it can't see.",
    scene: {
      kind: "search",
      found: "None reported",
      span: "2019 to 2026",
      hidden: "Can't see unreported ones",
    },
  },
};

export const agentName = "Vendor Risk Agent";

export const reviewStart = "2026-10-05T09:02:00Z";
export const reviewer: Person = { name: "Maya", role: "Head of Third-Party Risk", permission: "Approver" };
