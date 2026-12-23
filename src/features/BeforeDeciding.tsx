import { FindingRow, Icon } from "../components";
import { vendorName } from "../data";
import { queue, badgeFor, unreviewed, type State } from "../lib/review";
import { Panel } from "../shell/Panel";

interface Props {
  state: State;
  onOpen: (id: string) => void;
  onEscalate: () => void;
  close: () => void;
}

export function BeforeDeciding({ state, onOpen, onEscalate, close }: Props) {
  const all = queue(state);
  const next = unreviewed(state)[0]!;
  const done = all.length - unreviewed(state).length;
  const go = (id: string) => {
    close();
    onOpen(id);
  };
  return (
    <Panel title="Before you decide" close={close} side>
      <div className="before">
        <p>
          Go through the findings in Needs you first. Once they're all reviewed, you can decide on{" "}
          {vendorName} here.
        </p>
        <div className="progress">
          <span
            role="progressbar"
            aria-label="Findings reviewed"
            aria-valuemin={0}
            aria-valuenow={done}
            aria-valuemax={all.length}
          >
            <i style={{ width: `${(done / all.length) * 100}%` }} />
          </span>
          {done} of {all.length} reviewed
        </div>
        <ul>
          {all.map(f => (
            <li key={f.id}>
              <FindingRow
                finding={f}
                {...badgeFor(state, f)}
                review={state.reviews[f.id]?.kind}
                selected={false}
                onSelect={() => go(f.id)}
              />
            </li>
          ))}
        </ul>
      </div>
      <footer className="sign">
        <button className="btn" type="button" onClick={onEscalate}>
          Escalate to the CISO now
        </button>
        <button className="btn primary" type="button" data-autofocus onClick={() => go(next.id)}>
          {done ? "Continue" : "Start"} with {next.id}
          <Icon name="right" />
        </button>
      </footer>
    </Panel>
  );
}
