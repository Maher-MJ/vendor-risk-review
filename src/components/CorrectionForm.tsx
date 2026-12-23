import { useState, type FormEvent } from "react";
import { severities, severityFor, STATUS, statuses, type Status } from "../lib/status";
import type { Finding, Severity } from "../lib/types";
import { Pills } from "./Pills";
import { StatusBadge } from "./StatusBadge";

export interface Correction {
  status: Status;
  severity: Severity;
  cause: string;
  reason: string;
}
interface Props {
  finding: Finding;
  onSave: (correction: Correction) => void;
  onCancel: () => void;
}

const causes = ["Misread the evidence", "Evidence is out of date", "Missing context", "Wrong severity"];

export function CorrectionForm({ finding, onSave, onCancel }: Props) {
  const [status, setStatus] = useState<Status | null>(null);
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [cause, setCause] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);

  const needsSeverity = !!status && STATUS[status].hasSeverity;
  const unchanged = status === finding.status && (!needsSeverity || severity === finding.severity);
  const problem = () => {
    if (!status) return "Pick what it should be.";
    if (needsSeverity && !severity) return "Pick a severity.";
    if (unchanged) return "That's what the agent already said.";
    if (!cause) return "Pick what went wrong.";
    if (reason.trim().length < 8) return "Add your reason.";
    return null;
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (problem() || !status || !cause) return;
    onSave({ status, severity: severityFor(status, severity), cause, reason: reason.trim() });
  };
  return (
    <form className="correct" onSubmit={submit}>
      <div className="correct-body">
        <div className="correct-what">
          <b>{finding.control}</b>
          <span className="muted">The agent said</span>
          <StatusBadge status={finding.status} severity={finding.severity} />
        </div>
        <Pills
          legend="It should be"
          options={statuses.filter(s => STATUS[s].reviewerCanSet)}
          label={s => STATUS[s].label}
          value={status}
          onChange={setStatus}
        />
        {needsSeverity && (
          <Pills legend="Severity" options={severities} value={severity} onChange={setSeverity} />
        )}
        <Pills legend="What went wrong" options={causes} value={cause} onChange={setCause} />
        <label className="field">
          Your reason
          <textarea
            rows={3}
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="What did you see?"
          />
        </label>
      </div>
      <footer>
        <span className="problem" role="alert">
          {tried && problem()}
        </span>
        <button className="btn" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn primary" type="submit">
          Save correction
        </button>
      </footer>
    </form>
  );
}
