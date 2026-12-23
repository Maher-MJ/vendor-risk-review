import { STATUS, statusText, type Status } from "../lib/status";
import type { Severity } from "../lib/types";
import { Icon } from "./Icon";

interface Props {
  status: Status;
  severity?: Severity;
  struck?: boolean;
  claim?: boolean;
}

/** `struck`: replaced by the reviewer. `claim`: not confirmed by a person yet. */
export function StatusBadge({ status, severity, struck, claim }: Props) {
  if (claim) return <span className="badge">Agent says {statusText(status, severity)}</span>;
  const { tone, icon } = STATUS[status];
  const color = tone === "bad" && severity !== "High" ? "wait" : tone;
  return (
    <span
      className={`badge ${color}${status === "Unresolved" ? " open" : ""}`}
      data-struck={struck || undefined}
    >
      {tone === "good" ? <Icon name={icon} size={13} /> : <i />}
      {statusText(status, severity)}
    </span>
  );
}
