import { Bot, ChevronRight, FileText } from "lucide-react";
import type { ReactNode } from "react";
import { VendorMark } from "../components";
import { agentName, assessment, vendorName } from "../data";
import { count, inline } from "../lib/format";
import { CHOICES, unfinished, unreviewed, type State } from "../lib/review";
import { hrefFor, pages, type Page } from "../lib/route";
import { Activity } from "./Activity";
import { AgentRun } from "./AgentRun";
import { SourceTable } from "./SourceTable";

export function Pages({ page, state }: { page: Exclude<Page, "review">; state: State }) {
  const { vendor } = assessment;
  const done = state.signedAt !== null;
  const outcome = done
    ? CHOICES[state.choice!].record
    : unreviewed(state).length
      ? `${count(unreviewed(state).length, "finding")} left to review`
      : "Ready to decide";
  const item = (href: string, left: ReactNode, title: string, text: string, right?: string) => (
    <a className="item" href={href}>
      {left}
      <span>
        <b>{title}</b>
        <small>{text}</small>
      </span>
      {right && <em>{right}</em>}
      <ChevronRight size={16} />
    </a>
  );
  const waiting = item(
    hrefFor("review", unfinished.id),
    <FileText size={18} />,
    "Subprocessor list",
    `Requested from ${vendorName} on Oct 5`,
    "No reply yet",
  );
  const assessed = item(
    hrefFor("review"),
    <VendorMark size={32} choice={done ? state.choice : null} />,
    vendor.name,
    `Assessed Oct 5, 2026. The agent recommends ${assessment.recommendation.toLowerCase()}.`,
    outcome,
  );
  const body: Record<typeof page, ReactNode> = {
    overview: (
      <>
        <h2>{done ? "Latest decision" : "Waiting for your decision"}</h2>
        {assessed}
        <h2>Waiting on a vendor</h2>
        {waiting}
      </>
    ),
    vendors: item(
      hrefFor("review"),
      <VendorMark size={32} choice={done ? state.choice : null} />,
      vendor.name,
      inline(vendor.dataAccess),
      `${vendor.tier} vendor`,
    ),
    run: (
      <>
        <p className="muted">Ran overnight on {vendor.name}. Times in UTC.</p>
        <AgentRun state={state} />
      </>
    ),
    sources: (
      <>
        <p className="muted">What the agent read about {vendor.name}</p>
        <SourceTable state={state} />
      </>
    ),
    activity: (
      <>
        <p className="muted">Who did what, and when. Times in UTC.</p>
        <Activity state={state} />
      </>
    ),
  };
  return (
    <main className="page-body">
      <h1>
        {page === "run" ? (
          <>
            <i className="tile">
              <Bot size={17} />
            </i>
            {agentName}
          </>
        ) : (
          pages[page]
        )}
      </h1>
      {body[page]}
    </main>
  );
}
