import {
  CalendarRange,
  ChevronRight,
  FileText,
  Files,
  Globe,
  Layers,
  MessageSquareText,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { Marked } from "../components";
import { keyWords, sources } from "../data";
import { count, shortDate } from "../lib/format";
import { doubtedSources, findings, periodCheck, sourceOf, type State } from "../lib/review";
import { hrefFor } from "../lib/route";
import type { Source, SourceId } from "../lib/types";
import { Panel } from "../shell/Panel";
import { Filters, Table } from "./Table";

const look: Record<SourceId, { tile: LucideIcon; type: LucideIcon }> = {
  soc2: { tile: FileText, type: ShieldCheck },
  questionnaire: { tile: MessageSquareText, type: MessageSquareText },
  public: { tile: Globe, type: Globe },
};
const heads: [LucideIcon, string][] = [
  [Files, "Source"],
  [Layers, "Used in"],
  [ShieldCheck, "Type"],
  [CalendarRange, "Covers"],
];
const OLD = "Out of date";

function facts(state: State, source: Source) {
  const cited = findings.filter(f => sourceOf(f).id === source.id);
  const period = cited.map(periodCheck).find(Boolean);
  const years = cited.map(f => /\((\d{4})–(\d{4})\)/.exec(f.evidence.quote)).find(Boolean);
  return {
    cited,
    period,
    old: doubtedSources(state).includes(source.id) || (!!period && !period.ok),
    covers: period
      ? `${shortDate(period.periodStart)} to ${shortDate(period.periodEnd)}`
      : years
        ? `${years[1]} to ${years[2]}`
        : "Not stated",
  };
}

export function SourceTable({ state, brief }: { state: State; brief?: boolean }) {
  const [open, setOpen] = useState<Source | null>(null);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const all = sources.map(source => ({ source, ...facts(state, source) }));
  const passes = (name: string) =>
    all.filter(r => name === "All" || (name === OLD ? r.old : r.source.kind === name));
  const words = query.trim().toLowerCase();
  const rows = passes(filter).filter(r =>
    `${r.source.name} ${r.source.kind} ${r.cited.map(f => `${f.id} ${f.control} ${f.evidence.quote}`).join(" ")}`
      .toLowerCase()
      .includes(words),
  );
  return (
    <>
      {!brief && (
        <Filters
          label="Filter sources"
          options={["All", ...new Set(sources.map(s => s.kind)), OLD].map(name => [
            name,
            passes(name).length,
          ])}
          value={filter}
          onChange={setFilter}
          search={{ query, onQuery: setQuery, placeholder: "Find a source" }}
        />
      )}
      <Table
        label="Sources"
        cols="minmax(220px, 1.3fr) minmax(170px, 1fr) minmax(170px, .8fr) minmax(280px, 1.3fr) 48px"
        heads={heads}
      >
        {rows.map(({ source, cited, covers, old }) => {
          const { tile: Tile, type: Type } = look[source.id];
          return (
            <div key={source.id} className="tr" role="row" data-open={open?.id === source.id || undefined}>
              <span role="cell">
                <i className="tile">
                  <Tile size={14} />
                </i>
                <b>{source.name}</b>
              </span>
              <span role="cell">
                {brief
                  ? count(cited.length, "finding")
                  : cited.map(f => (
                      <a
                        key={f.id}
                        className="tag num"
                        href={hrefFor("review", f.id)}
                        title={f.control}
                        aria-label={`${f.id}, ${f.control}`}
                      >
                        {f.id}
                      </a>
                    ))}
              </span>
              <span role="cell">
                <Type size={15} />
                {source.kind}
              </span>
              <span role="cell">
                {covers}
                {old && <em className="tag wait">{OLD}</em>}
              </span>
              <span role="cell">
                <button
                  className="go"
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`Open ${source.name}`}
                  onClick={() => setOpen(source)}
                >
                  <ChevronRight size={15} />
                </button>
              </span>
            </div>
          );
        })}
        {rows.length === 0 && <p className="tr-none">No sources match</p>}
      </Table>
      {open && <SourceDrawer state={state} source={open} close={() => setOpen(null)} />}
    </>
  );
}

function SourceDrawer({ state, source, close }: { state: State; source: Source; close: () => void }) {
  const { cited, old, covers } = facts(state, source);
  return (
    <Panel title={source.name} close={close} side>
      <div className="source">
        <p>{source.about}</p>
        <p className="muted">
          {covers === "Not stated" ? "No dates given" : `Covers ${covers}`}
          {old && <span className="tag wait">{OLD}</span>}
        </p>
        <ul>
          {cited.map(f => (
            <li key={f.id}>
              <figure>
                <figcaption>
                  <FileText size={14} />
                  {f.evidence.doc.includes(", ")
                    ? f.evidence.doc.slice(f.evidence.doc.indexOf(", ") + 2)
                    : "Search result"}
                </figcaption>
                <blockquote>
                  “<Marked text={f.evidence.quote} words={keyWords[f.id]!} />”
                </blockquote>
              </figure>
              <a href={hrefFor("review", f.id)}>
                {f.control}
                <ChevronRight size={14} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
