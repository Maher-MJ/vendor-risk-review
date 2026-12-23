import { useState, type Dispatch, type FormEvent } from "react";
import { Pills, StatusBadge } from "../components";
import { now } from "../lib/clock";
import type { Action } from "../lib/reducer";
import { severities, severityFor, STATUS, statuses, type Status } from "../lib/status";
import type { Finding, Severity } from "../lib/types";
import { Panel } from "../shell/Panel";

const reasons = [
  "Misread the evidence",
  "Evidence is out of date",
  "Missing context",
  "New information",
  "Spot check",
] as const;

interface Props {
  finding: Finding;
  standing: { status: Status; severity: Severity };
  reviewed: boolean;
  dispatch: Dispatch<Action>;
  close: () => void;
}

export function ChangeDialog({ finding, standing, reviewed, dispatch, close }: Props) {
  const [plan, setPlan] = useState<"review" | "change" | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [cause, setCause] = useState<(typeof reasons)[number] | null>(null);
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);

  const change = plan === "change";
  const needsSeverity = change && !!status && STATUS[status].hasSeverity;
  const same = (to: { status: Status; severity: Severity }) =>
    status === to.status && (!needsSeverity || severity === to.severity);
  const problem = () => {
    if (!plan) return "Pick what you want to do.";
    if (change && !status) return "Pick what it should be.";
    if (needsSeverity && !severity) return "Pick a severity.";
    if (change && same(standing)) return "That's already the result.";
    if (!cause) return "Pick a reason.";
    if (change && reason.trim().length < 8) return "Add your reason.";
    return null;
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (problem() || !cause) return;
    const answer = { id: finding.id, at: now(), cause, reason: reason.trim() };
    dispatch({ type: "pullBack", ...answer, quiet: change });
    if (change && status) {
      dispatch(
        same(finding)
          ? { type: "agree", id: answer.id, at: answer.at }
          : { type: "correct", ...answer, status, severity: severityFor(status, severity) },
      );
    }
    close();
  };

  return (
    <Panel title={`Change ${finding.id}`} close={close} side>
      <form className="change" onSubmit={submit}>
        <div className="decide">
          <div className="change-what">
            <b>{finding.control}</b>
            <span className="muted">{reviewed ? "Now" : "The agent said"}</span>
            <StatusBadge {...standing} />
          </div>
          <fieldset className="choices">
            <legend>What do you want to do?</legend>
            <label className="choice">
              <input
                type="radio"
                name="plan"
                checked={plan === "review"}
                onChange={() => setPlan("review")}
              />
              <span>
                <b>{reviewed ? "Review it again" : "Review it myself"}</b>
                <span className="muted">{reviewed ? "Clears your answer" : "Moves to Needs you"}</span>
              </span>
            </label>
            <label className="choice">
              <input type="radio" name="plan" checked={change} onChange={() => setPlan("change")} />
              <span>
                <b>Change the result now</b>
                <span className="muted">
                  {reviewed ? "Replaces your answer" : "Replaces the agent's result"}
                </span>
              </span>
            </label>
          </fieldset>
          {change && (
            <Pills
              legend="It should be"
              options={statuses.filter(
                s => STATUS[s].reviewerCanSet && (s !== standing.status || STATUS[s].hasSeverity),
              )}
              label={s => STATUS[s].label}
              value={status}
              onChange={setStatus}
            />
          )}
          {needsSeverity && (
            <Pills legend="Severity" options={severities} value={severity} onChange={setSeverity} />
          )}
          <Pills legend="Why?" options={reasons} value={cause} onChange={setCause} />
          <label className="field">
            <span>In your words{!change && <span className="muted"> (optional)</span>}</span>
            <textarea
              rows={3}
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="What did you see?"
            />
          </label>
        </div>
        <footer className="sign">
          {tried && problem() && (
            <p className="left" data-tried role="alert">
              {problem()}
            </p>
          )}
          <button className="btn" type="button" onClick={close}>
            Cancel
          </button>
          <button className="btn primary" type="submit">
            {change ? "Save the change" : "Review it"}
          </button>
        </footer>
      </form>
    </Panel>
  );
}
