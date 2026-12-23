import { assessment, conditionFinding, sources, vendorName, vouchesFor } from "../data";
import { checkPeriod } from "./checks";
import { list } from "./format";
import { STATUS, type Status } from "./status";
import type { Finding, Person, Severity, Source } from "./types";

export type Choice = "approve" | "conditions" | "escalate";

export const CHOICES: Record<Choice, { label: string; note: string; record: string; agent: string }> = {
  approve: {
    label: `Approve ${vendorName}`,
    note: "It can sign as is.",
    record: "Approved",
    agent: "Approve",
  },
  conditions: {
    label: "Approve with conditions",
    note: `${vendorName} must meet them.`,
    record: "Approved with conditions",
    agent: "Approve with conditions",
  },
  escalate: {
    label: "Escalate to the CISO",
    note: "Hand the decision up.",
    record: "Escalated to the CISO",
    agent: "Escalate",
  },
};

export const RISKS = ["Low", "Medium", "High"] as const;
export type Risk = (typeof RISKS)[number];

export interface Review {
  kind: "agreed" | "corrected";
  at: number;
  status?: Status;
  severity?: Severity;
  cause?: string;
  reason?: string;
}

export interface Condition {
  id: string;
  findingId: string;
  text: string;
  on: boolean;
  from: "agent" | "suggested" | "reviewer";
  original?: string;
}

export interface TrailEvent {
  at: number;
  who: "Human" | "Agent" | "System";
  by?: Person;
  text: string;
  act: string;
  note?: string;
  findings?: string[];
}

export interface State {
  selected: string;
  reviews: Record<string, Review>;
  pulledBack: Record<
    string,
    { at: number; cause: string; reason: string; before: { review?: Review; conditions: Condition[] } }
  >;
  conditions: Condition[];
  choice: Choice | null;
  risk: Risk | null;
  accepted: string[];
  sentBack: string[];
  rationale: string;
  nudged: boolean;
  trail: TrailEvent[];
  signedAt: number | null;
}

export const findings = assessment.findings;
const orderedFindings = [...findings].sort((a, b) => Number(!!vouchesFor[b.id]) - Number(!!vouchesFor[a.id]));
export const firstFinding = orderedFindings[0]!;
export const unfinished = findings.find(f => f.status === "Unresolved")!;
export const findingById = (id: string) => findings.find(f => f.id === id)!;
export const sourceOf = (finding: Finding): Source =>
  sources.find(s => finding.evidence.doc.startsWith(s.match))!;
export const periodCheck = (finding: Finding) => checkPeriod(finding, assessment.agentRun.completedAt);

export const initial = (): State => ({
  selected: firstFinding.id,
  reviews: {},
  pulledBack: {},
  conditions: assessment.proposedConditions.map((text, i) => ({
    id: `C-${i + 1}`,
    findingId: conditionFinding[i]!,
    text,
    on: true,
    from: "agent",
    original: text,
  })),
  choice: null,
  risk: null,
  accepted: [],
  sentBack: [],
  rationale: "",
  nudged: false,
  trail: [
    {
      at: Date.parse(assessment.agentRun.startedAt),
      who: "Agent",
      text: `Started assessing ${assessment.vendor.name}`,
      act: "Started the assessment",
    },
    {
      at: Date.parse(assessment.agentRun.completedAt),
      who: "Agent",
      text: `Finished the assessment and recommended "${assessment.recommendation}"`,
      act: "Finished the assessment",
      note: `Recommended ${assessment.recommendation.toLowerCase()}`,
    },
  ],
  signedAt: null,
});

/** The agent's result, or the reviewer's correction. */
export function standing(state: State, finding: Finding): { status: Status; severity: Severity } {
  const review = state.reviews[finding.id];
  return review?.kind === "corrected"
    ? { status: review.status!, severity: review.severity! }
    : { status: finding.status, severity: finding.severity };
}

export const badgeFor = (state: State, finding: Finding) => ({
  ...standing(state, finding),
  claim: !state.reviews[finding.id] && !STATUS[finding.status].needsReview && !!queueReason(state, finding),
});

/** Sources ruled out by a correction. */
export const doubtedSources = (state: State) =>
  Object.entries(vouchesFor)
    .filter(([id]) => state.reviews[id]?.kind === "corrected" && state.reviews[id]?.status !== "Pass")
    .map(([, source]) => source);

/** The finding that vouches for the source of this one. */
export const voucherOf = (finding: Finding) =>
  Object.keys(vouchesFor).find(id => id !== finding.id && vouchesFor[id] === sourceOf(finding).id);

/** The finding this one depends on, while its dates fail the check and nobody has reviewed it. */
export function waitsOn(state: State, finding: Finding) {
  const id = voucherOf(finding);
  return id && !state.reviews[id] && periodCheck(findingById(id))?.ok === false ? id : undefined;
}

export function restsOn(state: State, finding: Finding) {
  const id = voucherOf(finding);
  if (!id || periodCheck(findingById(id))?.ok !== false || queueReason(state, finding)) return null;
  return { id, confirmed: !!state.reviews[id] };
}

export const outdated = (state: State, finding: Finding) =>
  doubtedSources(state).includes(sourceOf(finding).id) ||
  findings.some(f => sourceOf(f).id === sourceOf(finding).id && periodCheck(f)?.ok === false);

export const dependents = (id: string) =>
  vouchesFor[id] ? findings.filter(f => f.id !== id && sourceOf(f).id === vouchesFor[id]) : [];

/** Why a finding needs review, or null. Confidence is not part of it. */
export function queueReason(state: State, finding: Finding): string | null {
  if (!vouchesFor[finding.id] && doubtedSources(state).includes(sourceOf(finding).id))
    return `Relies on ${voucherOf(finding)}`;
  const check = periodCheck(finding);
  if (check && !check.ok) return "Out of date";
  if (state.pulledBack[finding.id]) return "You're reviewing this";
  if (state.reviews[finding.id]?.kind === "corrected") return "You changed this";
  if (!STATUS[finding.status].needsReview) return null;
  return finding.status === "Unresolved" ? "Couldn't finish" : "Needs your answer";
}

export const queue = (state: State) => orderedFindings.filter(f => queueReason(state, f));
export const cleared = (state: State) => findings.filter(f => !queueReason(state, f));
export const unreviewed = (state: State) => queue(state).filter(f => !state.reviews[f.id]);
export const openFindings = (state: State) => findings.filter(f => STATUS[standing(state, f).status].open);
export const corrections = (state: State) => findings.filter(f => state.reviews[f.id]?.kind === "corrected");

export const activeConditions = (state: State) =>
  state.choice === "conditions" ? state.conditions.filter(c => c.on && c.text.trim()) : [];

export const uncovered = (state: State) =>
  openFindings(state).filter(f => !state.conditions.some(c => c.on && c.text.trim() && c.findingId === f.id));

/** Open findings that the current decision doesn't cover. */
export const exposed = (state: State) =>
  state.choice === "approve" ? openFindings(state) : state.choice === "conditions" ? uncovered(state) : [];

/** What is left to do before the decision can be recorded. */
export function missing(state: State): string[] {
  const left: string[] = [];
  if (!state.choice) return ["Choose a decision"];
  const waiting = unreviewed(state).map(f => f.id);
  if (state.choice !== "escalate" && waiting.length) left.push(`Review ${list(waiting)}`);
  if (state.choice === "conditions" && !state.conditions.some(c => c.on && c.text.trim()))
    left.push("Keep at least one condition");
  const bare = exposed(state)
    .map(f => f.id)
    .filter(id => !state.accepted.includes(id));
  if (bare.length && !waiting.length)
    left.push(
      `${state.choice === "approve" ? "Accept the risk of" : "Add a condition or accept the risk for"} ${list(bare)}`,
    );
  if (state.choice !== "escalate" && !state.risk) left.push("Rate the risk");
  if (state.rationale.trim().length < 12) left.push("Give your reason");
  return left;
}
