import type { Status } from "../lib/status";
import type { Finding, Severity } from "../lib/types";
import { Icon } from "./Icon";
import { StatusBadge } from "./StatusBadge";

interface Props {
  finding: Finding;
  status: Status;
  severity: Severity;
  claim?: boolean;
  review?: "agreed" | "corrected";
  under?: { text: string; hot: boolean } | null;
  fresh?: boolean;
  selected: boolean;
  onSelect: () => void;
}

export function FindingRow({
  finding,
  status,
  severity,
  claim,
  review,
  under,
  fresh,
  selected,
  onSelect,
}: Props) {
  return (
    <button
      type="button"
      className="row"
      aria-current={selected || undefined}
      data-done={review || undefined}
      data-fresh={fresh || undefined}
      onClick={onSelect}
    >
      <span className="row-text">
        <span className="row-line">
          <span className="num">{finding.id}</span>
          {review && (
            <span className="row-done">
              <Icon name="check" size={13} />
              {review === "agreed" ? "You agreed" : "You corrected"}
            </span>
          )}
        </span>
        <span className="row-name">{finding.control}</span>
        {under && (
          <span className="row-line" data-hot={under.hot || undefined}>
            <Icon name="link" size={12} />
            {under.text}
          </span>
        )}
      </span>
      <StatusBadge status={status} severity={severity} claim={claim} />
    </button>
  );
}
