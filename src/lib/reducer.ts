import { reviewer, suggestedCondition, vendorName } from "../data";
import { list } from "./format";
import {
  CHOICES,
  dependents,
  exposed,
  findingById,
  missing,
  type Choice,
  type Risk,
  type State,
  type TrailEvent,
} from "./review";
import { STATUS, type Status } from "./status";
import type { Severity } from "./types";

export type Action =
  | { type: "select"; id: string }
  | { type: "agree"; id: string; at: number }
  | {
      type: "correct";
      id: string;
      at: number;
      status: Status;
      severity: Severity;
      cause: string;
      reason: string;
    }
  | {
      type: "pullBack";
      id: string;
      at: number;
      cause: string;
      reason: string;
      /** Not logged, because a correction follows. */
      quiet?: boolean;
    }
  | { type: "undo"; id: string; at: number }
  | { type: "nudge"; id: string; at: number }
  | { type: "choose"; choice: Choice | null }
  | { type: "condition"; id: string; on?: boolean; text?: string }
  | { type: "addCondition"; at: number; findingId?: string }
  | { type: "accept"; ids: string[]; on: boolean }
  | { type: "risk"; risk: Risk }
  | { type: "rationale"; text: string }
  | { type: "sign"; at: number }
  | { type: "reopen"; at: number };

export function reducer(state: State, action: Action): State {
  const log = (
    at: number,
    text: string,
    parts: Pick<TrailEvent, "act" | "note" | "findings">,
    who: TrailEvent["who"] = "Human",
  ): TrailEvent => ({ at, who, text, ...parts, ...(who === "Human" && { by: reviewer }) });
  const says = (cause: string, reason: string) => `${cause}.${reason ? ` "${reason}"` : ""}`;
  switch (action.type) {
    case "select":
      return { ...state, selected: action.id, sentBack: action.id === state.selected ? state.sentBack : [] };
    case "agree":
      return {
        ...state,
        reviews: { ...state.reviews, [action.id]: { kind: "agreed", at: action.at } },
        trail: [
          ...state.trail,
          log(action.at, `Agreed with the agent on ${action.id}, ${findingById(action.id).control}`, {
            act: "Agreed with the agent",
            findings: [action.id],
          }),
        ],
      };
    case "correct": {
      const { id, at, status, severity, cause, reason } = action;
      const { control, status: before } = findingById(id);
      const { label, open, hasSeverity } = STATUS[status];
      const rated = hasSeverity ? `, ${severity.toLowerCase()} severity` : "";
      const reviews = {
        ...state.reviews,
        [id]: { kind: "corrected" as const, at, status, severity, cause, reason },
      };
      const trail = [
        ...state.trail,
        log(at, `Corrected ${id}, ${control}: ${before} to ${status}${rated}. ${cause}. "${reason}"`, {
          act: `Changed ${before} to ${label}${rated}`,
          note: says(cause, reason),
          findings: [id],
        }),
      ];
      // Findings that cite the same source go back to the reviewer.
      const sentBack = open ? dependents(id).map(f => f.id) : [];
      if (sentBack.length) {
        sentBack.forEach(other => delete reviews[other]);
        const parts = { act: "Sent back for review", note: "They cite the same report", findings: sentBack };
        trail.push(
          log(at, `Sent ${list(sentBack)} back for review: they cite the same report`, parts, "System"),
        );
      }
      const suggestion = open && suggestedCondition[id];
      const conditions =
        suggestion && !state.conditions.some(c => c.findingId === id)
          ? [
              ...state.conditions,
              {
                id: `C-${state.conditions.length + 1}`,
                findingId: id,
                text: suggestion,
                on: false,
                from: "suggested" as const,
              },
            ]
          : state.conditions;
      return { ...state, reviews, conditions, trail, sentBack };
    }
    case "pullBack": {
      const { id, at, cause, reason } = action;
      const reviews = { ...state.reviews };
      const was = reviews[id];
      delete reviews[id];
      const conditions =
        was?.kind === "corrected"
          ? state.conditions.filter(c => !(c.from === "suggested" && c.findingId === id))
          : state.conditions;
      return {
        ...state,
        reviews,
        conditions,
        pulledBack: {
          ...state.pulledBack,
          [id]: { at, cause, reason, before: { review: was, conditions: state.conditions } },
        },
        trail: action.quiet
          ? state.trail
          : [
              ...state.trail,
              log(
                at,
                `Took ${id}, ${findingById(id).control}, back to review. ${cause}.${reason ? ` "${reason}"` : ""}`,
                { act: "Took it back to review", note: says(cause, reason), findings: [id] },
              ),
            ],
      };
    }
    case "undo": {
      const reviews = { ...state.reviews };
      const was = reviews[action.id];
      delete reviews[action.id];
      const pulledBack = { ...state.pulledBack };
      // Reopened and changed in one step: undo both.
      const whole = !!pulledBack[action.id] && (!was || was.at === pulledBack[action.id]!.at);
      const before = pulledBack[action.id]?.before;
      if (whole) {
        delete pulledBack[action.id];
        if (before?.review) reviews[action.id] = before.review;
      }
      return {
        ...state,
        reviews,
        pulledBack,
        conditions:
          whole && before
            ? before.conditions
            : was?.kind === "corrected"
              ? state.conditions.filter(c => !(c.from === "suggested" && c.findingId === action.id))
              : state.conditions,
        trail: [
          ...state.trail,
          log(
            action.at,
            whole ? `Took back the change to ${action.id}` : `Took back the review of ${action.id}`,
            { act: whole ? "Took back the change" : "Took back the review", findings: [action.id] },
          ),
        ],
      };
    }
    case "nudge":
      return {
        ...state,
        nudged: true,
        trail: [
          ...state.trail,
          log(action.at, `Asked the agent to chase ${vendorName} for the subprocessor list`, {
            act: "Asked the agent to follow up",
            note: "Subprocessor list",
            findings: [action.id],
          }),
        ],
      };
    case "choose":
      return { ...state, choice: action.choice };
    case "condition":
      return {
        ...state,
        conditions: state.conditions.map(c =>
          c.id === action.id ? { ...c, on: action.on ?? c.on, text: action.text ?? c.text } : c,
        ),
      };
    case "addCondition":
      return {
        ...state,
        conditions: [
          ...state.conditions,
          { id: `C-${action.at}`, findingId: action.findingId ?? "", text: "", on: true, from: "reviewer" },
        ],
      };
    case "accept":
      return {
        ...state,
        accepted: [
          ...state.accepted.filter(id => !action.ids.includes(id)),
          ...(action.on ? action.ids : []),
        ],
      };
    case "risk":
      return { ...state, risk: action.risk };
    case "rationale":
      return { ...state, rationale: action.text };
    case "sign": {
      if (missing(state).length) return state;
      const open = exposed(state).map(f => f.id);
      const without = open.length ? `Accepted ${list(open)} without a condition` : "";
      return {
        ...state,
        signedAt: action.at,
        trail: [
          ...state.trail,
          log(
            action.at,
            `Recorded the decision: ${CHOICES[state.choice!].record}${state.risk ? `, ${state.risk.toLowerCase()} risk` : ""}${without && `. ${without}`}`,
            {
              act: "Recorded the decision",
              note: `${CHOICES[state.choice!].record}${state.risk ? `, ${state.risk.toLowerCase()} risk` : ""}${without && `. ${without}`}`,
            },
          ),
        ],
      };
    }
    case "reopen":
      return {
        ...state,
        signedAt: null,
        trail: [...state.trail, log(action.at, "Reopened the review", { act: "Reopened the review" })],
      };
  }
}
