import { shortDate } from "../lib/format";
import { findings, outdated, periodCheck, sourceOf, type State } from "../lib/review";
import type { Finding, Source } from "../lib/types";

export function SourceList({
  state,
  finding,
  onOpen,
}: {
  state: State;
  finding: Finding;
  onOpen: (id: string) => void;
}) {
  // One source per finding in the sample data. The list supports more.
  const used: Source[] = [sourceOf(finding)];
  const note = /\((.+)\)$/.exec(finding.evidence.doc)?.[1];
  const remark = note && note[0]!.toUpperCase() + note.slice(1);
  return (
    <ol className="sources" aria-label={used.length === 1 ? "Source" : "Sources"}>
      {used.map((source, i) => {
        const sharing = findings.filter(f => sourceOf(f).id === source.id);
        const others = sharing.filter(f => f.id !== finding.id);
        const period = sharing.map(periodCheck).find(Boolean);
        const old = outdated(state, finding);
        return (
          <li key={source.id}>
            {used.length > 1 && <i className="num">{i + 1}</i>}
            <span>{source.kindNote}</span>
            {old && (
              <span className="tag wait" title={period ? `Ended ${shortDate(period.periodEnd)}` : undefined}>
                Out of date
              </span>
            )}
            {i === 0 && remark && <span className="tag">{remark}</span>}
            <span className="also">
              {others.length === 0 ? (
                "No other finding relies on it"
              ) : (
                <>
                  Also behind{" "}
                  {others.map(f => (
                    <button key={f.id} type="button" title={`Open ${f.id}`} onClick={() => onOpen(f.id)}>
                      {f.control}
                    </button>
                  ))}
                </>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
