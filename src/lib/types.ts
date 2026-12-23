import type { Status } from "./status";

export type Severity = "None" | "Low" | "Medium" | "High" | "Unknown";

export interface Finding {
  id: string;
  control: string;
  status: Status;
  severity: Severity;
  confidence: number;
  evidence: { doc: string; quote: string };
  reasoning?: string;
}

export interface Person {
  name: string;
  role: string;
  permission: "Viewer" | "Reviewer" | "Approver";
}

export interface Assessment {
  vendor: { name: string; tier: string; dataAccess: string[] };
  agentRun: { startedAt: string; completedAt: string; documentsReviewed: number; controlsEvaluated: number };
  overallRisk: string;
  recommendation: string;
  confidence: number;
  findings: Finding[];
  proposedConditions: string[];
}

/** Drawn by the component of the same name in components/scenes.tsx. */
export type Scene =
  | {
      kind: "timeline";
      from: string;
      until: string;
      today: string;
      covered: number;
      days: number;
      pin: string;
      claim?: { text: string; from: number };
    }
  | {
      kind: "gate";
      closed: { who: string; gate: string };
      open: { who: string; gate: string };
      place: string;
    }
  | { kind: "mail"; from: string; to: string; sent: string; reply: string }
  | { kind: "year"; found: string; span: string }
  | { kind: "search"; found: string; span: string; hidden: string };

export interface Picture {
  title: string;
  text: string;
  alt: string;
  tag: "Date check" | "From the source" | "From the run";
  scene: Scene;
}

export type SourceId = "soc2" | "questionnaire" | "public";

export interface Source {
  id: SourceId;
  name: string;
  match: string;
  kind: string;
  kindNote: string;
  about: string;
}
