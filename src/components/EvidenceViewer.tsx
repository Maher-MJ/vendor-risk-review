import type { ReactNode } from "react";
import { Icon } from "./Icon";
import type { Finding, Source } from "../lib/types";

interface Props {
  finding: Finding;
  source: Source;
  number?: number;
  emphasis?: string;
  children?: ReactNode;
}

// Keeps "AES-256" and "2019–2026" on one line.
const whole = (text: string) =>
  text.split(/(\S+[-–]\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whole">
        {part}
      </span>
    ) : (
      part
    ),
  );
const lines = (widths: number[]) => widths.map((w, i) => <i key={i} style={{ width: `${w}%` }} />);

export function EvidenceViewer({ finding, source, number, emphasis, children }: Props) {
  const { doc, quote } = finding.evidence;
  const cut = emphasis ? quote.indexOf(emphasis) : -1;
  return (
    <figure className="evidence card">
      <figcaption className="card-head">
        {number ? <i className="source-n num">{number}</i> : <Icon name="file" />}
        <h3>The source says</h3>
        <span className="muted" title={source.name}>
          {doc.replace(/ \(.+\)$/, "")}
        </span>
      </figcaption>
      <div className="page">
        <div className="lines" aria-hidden="true">
          {lines([34, 92])}
        </div>
        <blockquote>
          <p>
            <mark>
              {cut < 0 ? (
                whole(quote)
              ) : (
                <>
                  {quote.slice(0, cut)}
                  <b>{emphasis}</b>
                  {quote.slice(cut + emphasis!.length)}
                </>
              )}
            </mark>
          </p>
        </blockquote>
        <div className="lines" aria-hidden="true">
          {lines([94, 62])}
        </div>
      </div>
      {children}
    </figure>
  );
}
