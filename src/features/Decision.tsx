import { useState, type Dispatch } from "react";
import { assessment, reviewer, vendorName } from "../data";
import { now } from "../lib/clock";
import { count } from "../lib/format";
import type { Action } from "../lib/reducer";
import { CHOICES, exposed, missing, RISKS, unreviewed, type Choice, type State } from "../lib/review";
import { Panel } from "../shell/Panel";
import { BeforeDeciding } from "./BeforeDeciding";
import { Conditions } from "./Conditions";
import { OpenFindings } from "./OpenFindings";

interface Props {
  state: State;
  dispatch: Dispatch<Action>;
  onOpen: (id: string) => void;
  close: () => void;
  onSigned: () => void;
}

export function DecisionDialog({ state, dispatch, onOpen, close, onSigned }: Props) {
  const [tried, setTried] = useState(false);
  const left = missing(state);
  const bare = exposed(state);
  const waiting = unreviewed(state);
  // Escalating is the only option until every finding is reviewed.
  const early = waiting.length > 0;
  const record = () => {
    setTried(true);
    if (!left.length) {
      dispatch({ type: "sign", at: now() });
      onSigned();
    }
  };
  if (early && state.choice !== "escalate")
    return (
      <BeforeDeciding
        state={state}
        onOpen={onOpen}
        onEscalate={() => dispatch({ type: "choose", choice: "escalate" })}
        close={close}
      />
    );
  return (
    <Panel key="decide" title={early ? "Escalate to the CISO" : `Decide on ${vendorName}`} close={close} side>
      <div className="decide">
        {early ? (
          <p>{count(waiting.length, "finding")} not reviewed yet. The CISO will decide with what's here.</p>
        ) : (
          <fieldset className="choices">
            <legend className="sr">Decision</legend>
            {(Object.keys(CHOICES) as Choice[]).map(key => (
              <label key={key} className="choice">
                <input
                  type="radio"
                  name="choice"
                  checked={state.choice === key}
                  onChange={() => dispatch({ type: "choose", choice: key })}
                />
                <span>
                  <b>{CHOICES[key].label}</b>
                  {CHOICES[key].agent === assessment.recommendation && <em>Agent's pick</em>}
                  <span className="muted">{CHOICES[key].note}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}

        {state.choice === "conditions" && (
          <Conditions
            conditions={state.conditions}
            dispatch={dispatch}
            onOpen={id => {
              close();
              onOpen(id);
            }}
          />
        )}
        {bare.length > 0 && !waiting.length && (
          <OpenFindings items={bare} state={state} dispatch={dispatch} />
        )}

        {state.choice && (
          <fieldset className="risk">
            <legend>
              {early ? "Risk rating" : "Final risk rating"}
              {state.choice === "escalate" && <span className="muted"> (optional)</span>}
            </legend>
            <div className="pills">
              {RISKS.map(r => (
                <label key={r} className="pill">
                  <input
                    type="radio"
                    name="risk"
                    checked={state.risk === r}
                    onChange={() => dispatch({ type: "risk", risk: r })}
                  />
                  {r}
                </label>
              ))}
              <span className="muted">The agent said {assessment.overallRisk.toLowerCase()}</span>
            </div>
          </fieldset>
        )}

        <label className="field">
          Your reason
          <textarea
            rows={3}
            value={state.rationale}
            onChange={e => dispatch({ type: "rationale", text: e.target.value })}
            placeholder={early ? "What should the CISO know?" : "Why this decision?"}
          />
        </label>
      </div>
      <footer className="sign">
        <p id="left" className="left" data-tried={(tried && left.length > 0) || undefined} role="status">
          {left.length ? (
            <>To finish: {left.map(l => l[0]!.toLowerCase() + l.slice(1)).join("; ")}.</>
          ) : (
            <>
              Signing as {reviewer.name}, {reviewer.role}
            </>
          )}
        </p>
        <button
          className="btn"
          type="button"
          onClick={early ? () => dispatch({ type: "choose", choice: null }) : close}
        >
          {early ? "Back" : "Cancel"}
        </button>
        <button className="btn primary" type="button" aria-describedby="left" onClick={record}>
          {early ? "Escalate" : "Record decision"}
        </button>
      </footer>
    </Panel>
  );
}
