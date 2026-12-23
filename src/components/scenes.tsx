import type { CSSProperties } from "react";
import type { Scene } from "../lib/types";
import { Icon } from "./Icon";
import { VendorMark } from "./VendorMark";

type SceneOf<Kind extends Scene["kind"]> = Extract<Scene, { kind: Kind }>;

const at = (percent: number) => ({ "--at": `${percent}%` }) as CSSProperties;

// Proven is green and still. Missing is striped or dashed, and moves.
export function Timeline({ from, until, today, covered, days, pin, claim }: SceneOf<"timeline">) {
  return (
    <div className="line" style={at(covered)}>
      <div className="line-track">
        <i className="proven" />
        {days > 0 && <i className="missing" />}
      </div>
      <div className="line-pin">
        <b className="pin">
          {days > 0 ? (
            <>
              <i className="count" style={{ "--days": days } as CSSProperties} /> {pin}
            </>
          ) : (
            pin
          )}
        </b>
      </div>
      <div className="line-dates">
        <span>{from}</span>
        <span>{until}</span>
        <span>{today}</span>
      </div>
      {claim && (
        <div className="line-claim" style={at(claim.from)}>
          <span>
            <Icon name="agent" size={13} />
            {claim.text}
          </span>
        </div>
      )}
    </div>
  );
}

export function Gate({ closed, open, place }: SceneOf<"gate">) {
  return (
    <>
      <span className="lane-name">{closed.who}</span>
      <div className="lane proven">
        <span className="crowd">
          {[1, 2, 3].map(person => (
            <i key={person}>
              <Icon name="you" size={13} />
            </i>
          ))}
        </span>
        <b className="gate-lock">
          <Icon name="lock" size={13} />
          {closed.gate}
        </b>
      </div>
      <span className="lane-name">{open.who}</span>
      <div className="lane missing">
        <span className="walker">
          <i>
            <Icon name="key" size={16} />
          </i>
        </span>
        <b className="pin">{open.gate}</b>
      </div>
      <div className="place">
        <Icon name="server" size={20} />
        {place}
      </div>
    </>
  );
}

export function Mail({ from, to, sent, reply }: SceneOf<"mail">) {
  return (
    <>
      <div className="place">
        <Icon name="agent" size={20} />
        {from}
      </div>
      <div className="lane proven">
        <span className="walker">
          <i>
            <Icon name="mail" size={14} />
          </i>
        </span>
        <b>{sent}</b>
      </div>
      <div className="lane missing">
        <b className="pin">{reply}</b>
      </div>
      <div className="place">
        <VendorMark size={26} />
        {to}
      </div>
    </>
  );
}

export function Year({ found, span }: SceneOf<"year">) {
  return (
    <>
      <div className="dial">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <circle
              key={i}
              cx="50"
              cy="50"
              r="43"
              pathLength="120"
              strokeDasharray="8.600 111.400"
              transform={`rotate(${i * 30 - 88} 50 50)`}
            />
          ))}
        </svg>
        <i className="hand" />
        <span>
          <b>12</b>months
        </span>
      </div>
      <div className="dial-words">
        <b className="pin">{found}</b>
        <span>{span}</span>
      </div>
    </>
  );
}

const unreported = [
  [8, 24],
  [22, 80],
  [42, 16],
  [60, 84],
  [76, 22],
  [94, 76],
] as const;

export function Search({ found, span, hidden }: SceneOf<"search">) {
  return (
    <>
      <div className="seen">
        <Icon name="shield" size={20} />
        <b>{found}</b>
        <span>{span}</span>
      </div>
      <div className="unseen">
        {unreported.map(([x, y], i) => (
          <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * -0.9}s` }} />
        ))}
        <b className="pin">{hidden}</b>
      </div>
    </>
  );
}
