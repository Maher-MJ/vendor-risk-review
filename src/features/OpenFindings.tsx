import type { Dispatch } from "react";
import { Icon } from "../components";
import { now } from "../lib/clock";
import type { Action } from "../lib/reducer";
import type { State } from "../lib/review";
import type { Finding } from "../lib/types";

interface Props {
  items: Finding[];
  state: State;
  dispatch: Dispatch<Action>;
}

export function OpenFindings({ items, state, dispatch }: Props) {
  // Reuse the condition already written for this finding, if there is one.
  const cover = (findingId: string) => {
    const ready = state.conditions.find(c => c.findingId === findingId && c.text.trim());
    dispatch(
      ready ? { type: "condition", id: ready.id, on: true } : { type: "addCondition", at: now(), findingId },
    );
  };
  return (
    <section className="bare" aria-labelledby="bare-title">
      <h3 id="bare-title">
        <Icon name="gap" />
        {state.choice === "approve" ? "These stay open if you approve" : "Open with no condition"}
      </h3>
      <ul>
        {items.map(f => {
          const accepted = state.accepted.includes(f.id);
          return (
            <li key={f.id}>
              <span>
                <span className="num">{f.id}</span> {f.control}
              </span>
              {state.choice === "conditions" && !accepted && (
                <button className="btn small" type="button" onClick={() => cover(f.id)}>
                  <Icon name="plus" />
                  Add its condition
                </button>
              )}
              <button
                className="btn small"
                type="button"
                aria-pressed={accepted}
                onClick={() => dispatch({ type: "accept", ids: [f.id], on: !accepted })}
              >
                {accepted ? (
                  <>
                    <Icon name="check" />
                    Risk accepted
                  </>
                ) : (
                  "Accept the risk"
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
