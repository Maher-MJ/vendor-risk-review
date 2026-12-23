import {
  CalendarCheck,
  CalendarClock,
  ChevronRight,
  CircleDot,
  Files,
  ListChecks,
  Mail,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Timer,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { assessment } from "../data";
import { dayTime, duration, percent } from "../lib/format";
import { findings, unfinished, type State } from "../lib/review";
import { hrefFor } from "../lib/route";
import { SourceTable } from "./SourceTable";
import { Table } from "./Table";

export function AgentRun({ state }: { state: State }) {
  const { agentRun: run, vendor, recommendation, overallRisk, confidence } = assessment;
  const facts: [LucideIcon, string, string][] = [
    [CalendarClock, "Started", dayTime(Date.parse(run.startedAt))],
    [CalendarCheck, "Finished", dayTime(Date.parse(run.completedAt))],
    [Timer, "Took", duration(run.startedAt, run.completedAt)],
    [Files, "Sources read", String(run.documentsReviewed)],
    [ShieldCheck, "Controls checked", String(run.controlsEvaluated)],
  ];
  const asked = state.nudged ? "Following up" : "Waiting";
  const steps: {
    icon: LucideIcon;
    step: string;
    result: string;
    tag: string;
    wait?: boolean;
    href: string;
  }[] = [
    {
      icon: Files,
      step: "Read the sources",
      result: `${run.documentsReviewed} sources`,
      tag: "Done",
      href: hrefFor("sources"),
    },
    {
      icon: ShieldCheck,
      step: "Checked the controls",
      result: `${findings.length} of ${run.controlsEvaluated} reported`,
      tag: "Done",
      href: hrefFor("review"),
    },
    {
      icon: Mail,
      step: "Asked for the subprocessor list",
      result: `Emailed ${vendor.name} on Oct 5, no reply yet`,
      tag: asked,
      wait: true,
      href: hrefFor("review", unfinished.id),
    },
    {
      icon: Sparkles,
      step: "Made a recommendation",
      result: `${recommendation}, ${overallRisk.toLowerCase()} risk, ${percent(confidence)} sure`,
      tag: "Done",
      href: hrefFor("review"),
    },
  ];
  return (
    <div className="run">
      <dl className="strip">
        {facts.map(([Icon, label, value]) => (
          <div key={label}>
            <dt>
              <Icon size={15} />
              {label}
            </dt>
            <dd className="num">{value}</dd>
          </div>
        ))}
      </dl>

      <Section title="Steps" count={steps.length}>
        <Table
          label="Steps"
          cols="minmax(260px, 1fr) minmax(300px, 1.5fr) 130px 48px"
          heads={[
            [ListChecks, "Step"],
            [ScrollText, "Result"],
            [CircleDot, "Status"],
          ]}
        >
          {steps.map(({ icon: Icon, ...s }) => (
            <div key={s.step} className="tr" role="row">
              <span role="cell">
                <i className="tile">
                  <Icon size={14} />
                </i>
                <b>{s.step}</b>
              </span>
              <span role="cell">{s.result}</span>
              <span role="cell">
                <em className={s.wait ? "tag wait" : "tag good"}>{s.tag}</em>
              </span>
              <span role="cell">
                <a className="go" href={s.href} aria-label={`Open: ${s.step}`}>
                  <ChevronRight size={15} />
                </a>
              </span>
            </div>
          ))}
        </Table>
      </Section>

      <Section title="What it read" count={run.documentsReviewed}>
        <SourceTable state={state} brief />
      </Section>
    </div>
  );
}

const Section = ({ title, count, children }: { title: string; count: number; children: ReactNode }) => (
  <section>
    <h2>
      {title}
      <span className="tab-count num">{count}</span>
    </h2>
    {children}
  </section>
);
