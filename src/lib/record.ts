import { assessment, reviewer } from "../data";
import { dateTime, percent } from "./format";
import {
  activeConditions,
  CHOICES,
  exposed,
  findings,
  outdated,
  queueReason,
  standing,
  type State,
  type TrailEvent,
} from "./review";
import type { Finding } from "./types";

export function answerTo(state: State, finding: Finding) {
  const review = state.reviews[finding.id];
  if (review) return review.kind === "agreed" ? "Agreed" : "Corrected";
  return queueReason(state, finding) ? "Not reviewed" : "Cleared by the agent";
}

const actor = ({ who, by }: TrailEvent) => (by ? `${who}, ${by.name} (${by.permission.toLowerCase()})` : who);

const section = (title: string, lines: string[]) => (lines.length ? ["", title, ...lines] : []);

export function recordText(state: State) {
  const accepted = exposed(state).map(f => `- ${f.id} ${f.control}`);
  return [
    `${assessment.vendor.name}: ${CHOICES[state.choice!].record}`,
    `${reviewer.name}, ${reviewer.role}, ${dateTime(state.signedAt!)}`,
    "",
    `Reason: ${state.rationale}`,
    `Risk rating: ${state.risk ?? "not set"} (agent: ${assessment.overallRisk})`,
    ...section(
      "Conditions:",
      activeConditions(state).map(c => `- ${c.text}${c.findingId ? ` (${c.findingId})` : ""}`),
    ),
    ...section("Risk accepted without a condition:", accepted),
    ...section(
      "Findings:",
      findings.map(f => {
        const agent = `agent ${f.status} (${percent(f.confidence)})`;
        const evidence = `${f.evidence.doc}${outdated(state, f) ? " (out of date)" : ""}`;
        return `- ${f.id} ${f.control}: ${agent}, final ${standing(state, f).status}. ${answerTo(state, f)}. Evidence: ${evidence}`;
      }),
    ),
    ...section(
      "Trail:",
      state.trail.map(e => `- ${dateTime(e.at)} ${actor(e)}: ${e.text}`),
    ),
  ].join("\n");
}
