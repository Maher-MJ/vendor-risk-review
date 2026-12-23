import {
  Bot,
  ChevronRight,
  Clock,
  Layers,
  ScrollText,
  UserRound,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Fragment, useState } from "react";
import { day, time } from "../lib/format";
import { findingById, type State, type TrailEvent } from "../lib/review";
import { hrefFor } from "../lib/route";
import { Filters, Table } from "./Table";

const kinds: Record<TrailEvent["who"], LucideIcon> = { Human: UserRound, Agent: Bot, System: Workflow };
const target = (e: TrailEvent) =>
  e.findings ? hrefFor("review", e.findings[0]) : hrefFor(e.who === "Agent" ? "run" : "review");

export function Activity({ state, brief }: { state: State; brief?: boolean }) {
  const [who, setWho] = useState("All");
  const by = (name: string) => state.trail.filter(e => name === "All" || e.who === name);
  const days = new Map<string, TrailEvent[]>();
  by(who)
    .reverse()
    .forEach(e => days.set(day(e.at), [...(days.get(day(e.at)) ?? []), e]));
  return (
    <>
      {!brief && (
        <Filters
          label="Filter by who"
          options={["All", "Human", "Agent", "System"].map(name => [name, by(name).length])}
          value={who}
          onChange={setWho}
        />
      )}
      <Table
        label="Activity"
        plain={brief}
        cols={`84px 206px minmax(190px, 1fr) minmax(220px, 1.2fr) minmax(200px, .9fr)${brief ? "" : " 48px"}`}
        heads={[
          [Clock, "Time"],
          [UserRound, "Who"],
          [Zap, "What happened"],
          [ScrollText, "Details"],
          [Layers, "Finding"],
        ]}
      >
        {[...days].map(([name, events]) => (
          <Fragment key={name}>
            <div className="tr-group" role="row">
              <span role="cell">
                {name}
                <span className="tab-count num">{events.length}</span>
              </span>
            </div>
            {events.map((e, i) => (
              <div key={i} className="tr" role="row">
                <span role="cell">
                  <time className="num">{time(e.at)}</time>
                </span>
                <Who event={e} />
                <span role="cell">
                  <b>{e.act}</b>
                </span>
                <span role="cell" className="wrap">
                  {e.note}
                </span>
                <span role="cell">
                  {e.findings?.map(id => (
                    <a
                      key={id}
                      className="tag num"
                      href={hrefFor("review", id)}
                      title={findingById(id).control}
                    >
                      {id}
                    </a>
                  ))}
                  {e.findings?.length === 1 && (
                    <span className="cut">{findingById(e.findings[0]!).control}</span>
                  )}
                </span>
                {!brief && (
                  <span role="cell">
                    <a className="go" href={target(e)} aria-label={`Open: ${e.act}`}>
                      <ChevronRight size={15} />
                    </a>
                  </span>
                )}
              </div>
            ))}
          </Fragment>
        ))}
        {days.size === 0 && <p className="tr-none">Nothing yet</p>}
      </Table>
    </>
  );
}

function Who({ event: { who, by } }: { event: TrailEvent }) {
  const Kind = kinds[who];
  return (
    <span role="cell" title={by && `${by.name}, ${by.role}`}>
      <i className={who === "Human" ? "who you" : "who"}>
        <Kind size={13} />
      </i>
      <b>{who}</b>
      {by && (
        <>
          {by.name}
          <em className="tag">{by.permission}</em>
        </>
      )}
    </span>
  );
}
