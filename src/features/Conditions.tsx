import type { Dispatch } from "react";
import { Icon } from "../components";
import { vendorName } from "../data";
import { now } from "../lib/clock";
import type { Action } from "../lib/reducer";
import type { Condition } from "../lib/review";

interface Props {
  conditions: Condition[];
  dispatch: Dispatch<Action>;
  onOpen: (findingId: string) => void;
}

function origin({ from, text, original }: Condition) {
  if (from === "suggested") return "Suggested by your correction";
  if (from === "reviewer") return "Yours";
  return text === original ? "Agent's" : "Agent's, edited by you";
}

export function Conditions({ conditions, dispatch, onOpen }: Props) {
  return (
    <section className="conditions" aria-labelledby="conditions-title">
      <h3 id="conditions-title">Conditions</h3>
      <ul>
        {conditions.map(c => (
          <li key={c.id} data-off={!c.on || undefined}>
            <input
              type="checkbox"
              checked={c.on}
              aria-label={`Include: ${c.text || "new condition"}`}
              onChange={e => dispatch({ type: "condition", id: c.id, on: e.target.checked })}
            />
            <div>
              <textarea
                rows={2}
                value={c.text}
                aria-label="Condition"
                placeholder={`What must ${vendorName} do, and by when?`}
                autoFocus={c.from === "reviewer" && !c.text}
                onChange={e => dispatch({ type: "condition", id: c.id, text: e.target.value })}
              />
              <span className="muted">
                {c.findingId && (
                  <button type="button" className="num" onClick={() => onOpen(c.findingId)}>
                    {c.findingId}
                  </button>
                )}
                {origin(c)}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <button
        className="btn small"
        type="button"
        onClick={() => dispatch({ type: "addCondition", at: now() })}
      >
        <Icon name="plus" />
        Add a condition
      </button>
    </section>
  );
}
