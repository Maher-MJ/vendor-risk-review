import {
  Bot,
  CircleCheck,
  ClipboardCheck,
  FileText,
  Gauge,
  MessageSquareText,
  ScrollText,
  ShieldCheck,
  TriangleAlert,
  Undo2,
  UserRound,
  Copy,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type Dispatch } from "react";
import { StatusBadge } from "../components";
import { assessment, reviewer, vendorName } from "../data";
import { now } from "../lib/clock";
import { count, dateTime, percent } from "../lib/format";
import type { Action } from "../lib/reducer";
import { answerTo, recordText } from "../lib/record";
import {
  activeConditions,
  badgeFor,
  corrections,
  exposed,
  findings,
  openFindings,
  outdated,
  unreviewed,
  type State,
} from "../lib/review";
import type { Finding } from "../lib/types";
import { Activity } from "./Activity";
import { VendorHeader } from "./Outcome";
import { Table } from "./Table";

export function DecisionRecord({ state, dispatch }: { state: State; dispatch: Dispatch<Action> }) {
  const [copied, setCopied] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
    window.scrollTo(0, 0);
  }, []);
  const conditions = activeConditions(state);
  const accepted = exposed(state);
  const open = openFindings(state);
  const unconfirmed = findings.filter(f => badgeFor(state, f).claim);
  const passed = findings.filter(f => !open.includes(f) && !unconfirmed.includes(f));
  const extra = conditions.filter(c => !c.findingId);
  const facts: [LucideIcon, string, string, string?][] = [
    [
      Gauge,
      "Risk rating",
      state.risk ?? "Not rated",
      `The agent said ${assessment.overallRisk.toLowerCase()}`,
    ],
    [Bot, "Agent recommended", assessment.recommendation, `${percent(assessment.confidence)} sure`],
    [
      CircleCheck,
      "Reviewed by a human",
      `${Object.keys(state.reviews).length} of ${findings.length}`,
      count(corrections(state).length, "correction"),
    ],
    ...((state.choice === "escalate"
      ? [
          [TriangleAlert, "Still open", String(open.length), "Left to the CISO"],
          [ClipboardCheck, "Not reviewed", String(unreviewed(state).length), "When it was escalated"],
        ]
      : [
          [
            ScrollText,
            "Conditions",
            String(conditions.length),
            conditions.length ? `${vendorName} must meet them` : `Nothing asked of ${vendorName}`,
          ],
          [
            TriangleAlert,
            "Risks accepted",
            String(accepted.length),
            accepted.length ? "Open, with no condition" : "Every open finding is covered",
          ],
        ]) as [LucideIcon, string, string, string][]),
  ];
  const cover = (f: Finding) => {
    const own = conditions.filter(c => c.findingId === f.id);
    if (own.length) return <span>{own.map(c => c.text).join(". ")}</span>;
    return <em className="tag wait">{state.choice === "escalate" ? "Left to the CISO" : "Risk accepted"}</em>;
  };
  const row = (f: Finding) => {
    const review = state.reviews[f.id];
    const changed = review?.kind === "corrected";
    return (
      <div key={f.id} className="tr" role="row">
        <span role="cell">
          <em className="tag num">{f.id}</em>
          <b>{f.control}</b>
        </span>
        <span role="cell" className="wrap">
          {changed && <StatusBadge status={f.status} severity={f.severity} struck />}
          <StatusBadge {...badgeFor(state, f)} />
        </span>
        <span role="cell" className="wrap">
          {answerTo(state, f)}
          {changed && `. ${review.cause}. "${review.reason}"`}
        </span>
        <span role="cell" className="wrap">
          {open.includes(f) ? cover(f) : null}
        </span>
        <span role="cell" className="wrap">
          {f.evidence.doc}
          {outdated(state, f) && <em className="tag wait">Out of date</em>}
        </span>
      </div>
    );
  };
  const group = (name: string, n: number) => (
    <div className="tr-group" role="row">
      <span role="cell">
        {name}
        <span className="tab-count num">{n}</span>
      </span>
    </div>
  );
  const copy = () =>
    navigator.clipboard.writeText(recordText(state)).then(
      () => setCopied("Copied"),
      () => setCopied("Copying is blocked here"),
    );

  return (
    <main className="page-body record">
      <VendorHeader state={state} title={title}>
        <div className="record-acts">
          <span className="muted" role="status">
            {copied}
          </span>
          <button className="btn" type="button" onClick={() => dispatch({ type: "reopen", at: now() })}>
            <Undo2 size={15} />
            Reopen the review
          </button>
          <button className="btn second" type="button" onClick={copy}>
            <Copy size={15} />
            Copy the record
          </button>
        </div>
      </VendorHeader>

      <figure className="verdict">
        <blockquote>{state.rationale}</blockquote>
        <figcaption>
          <i>{reviewer.name[0]}</i>
          <b>{reviewer.name}</b>
          {reviewer.role}
          <em className="tag">{reviewer.permission}</em>
          <time>{dateTime(state.signedAt!)} UTC</time>
        </figcaption>
      </figure>

      <dl className="strip">
        {facts.map(([Icon, label, value, note]) => (
          <div key={label}>
            <dt>
              <Icon size={15} />
              {label}
            </dt>
            <dd>{value}</dd>
            {note && <dd className="note">{note}</dd>}
          </div>
        ))}
      </dl>

      <section>
        <h2>
          Findings<span className="tab-count num">{findings.length}</span>
          <small>
            {findings.length} of {assessment.agentRun.controlsEvaluated} controls reported
          </small>
        </h2>
        <Table
          label="Findings"
          plain
          cols="minmax(230px, 1.1fr) minmax(212px, .9fr) minmax(150px, 1fr) minmax(190px, 1.1fr) minmax(200px, 1.1fr)"
          heads={[
            [ShieldCheck, "Finding"],
            [CircleCheck, "Result"],
            [UserRound, "Review"],
            [ScrollText, "Covered by"],
            [FileText, "Evidence"],
          ]}
        >
          {open.length > 0 && group("Still open", open.length)}
          {open.map(row)}
          {unconfirmed.length > 0 && group("Not confirmed", unconfirmed.length)}
          {unconfirmed.map(row)}
          {passed.length > 0 && group("Passed", passed.length)}
          {passed.map(row)}
        </Table>
      </section>

      {extra.length > 0 && (
        <section>
          <h2>
            Other conditions<span className="tab-count num">{extra.length}</span>
          </h2>
          <ul className="extra">
            {extra.map(c => (
              <li key={c.id}>
                <MessageSquareText size={15} />
                {c.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2>
          How it was made<span className="tab-count num">{state.trail.length}</span>
        </h2>
        <Activity state={state} brief />
      </section>
    </main>
  );
}
