import type { IconName } from "../components/Icon";
import type { Severity } from "./types";

export interface StatusRule {
  label: string;
  tone: "good" | "bad" | "wait" | "info";
  icon: IconName;
  /** A person has to review it before approving. */
  needsReview: boolean;
  /** Needs a condition or an accepted risk. */
  open: boolean;
  reviewerCanSet: boolean;
  hasSeverity: boolean;
  agreeLabel: string;
  correctLabel: string;
  /** The second button says the agent is wrong, so it is red. */
  verdict?: boolean;
}

const define = <K extends string>(rules: Record<K, StatusRule>) => rules;

/** To add a status, add an entry here. */
export const STATUS = define({
  Pass: {
    label: "Pass",
    tone: "good",
    icon: "shield",
    needsReview: false,
    open: false,
    reviewerCanSet: true,
    hasSeverity: false,
    agreeLabel: "The agent is right",
    correctLabel: "The agent is wrong",
    verdict: true,
  },
  Gap: {
    label: "Gap",
    tone: "bad",
    icon: "gap",
    needsReview: true,
    open: true,
    reviewerCanSet: true,
    hasSeverity: true,
    agreeLabel: "The agent is right",
    correctLabel: "The agent is wrong",
    verdict: true,
  },
  Unresolved: {
    label: "Unresolved",
    tone: "wait",
    icon: "open",
    needsReview: true,
    open: true,
    reviewerCanSet: true,
    hasSeverity: false,
    agreeLabel: "Leave it open",
    correctLabel: "I can answer this",
  },
});

export type Status = keyof typeof STATUS;
export const statuses = Object.keys(STATUS) as Status[];

export function statusText(status: Status, severity?: string) {
  const { label, hasSeverity } = STATUS[status];
  return hasSeverity && severity && severity !== "None" && severity !== "Unknown"
    ? `${severity} severity ${label.toLowerCase()}`
    : label;
}

export const severities: Severity[] = ["Low", "Medium", "High"];

export function severityFor(status: Status, picked: Severity | null): Severity {
  const { hasSeverity, open } = STATUS[status];
  if (hasSeverity && picked) return picked;
  return open ? "Unknown" : "None";
}
