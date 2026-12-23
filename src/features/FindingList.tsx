import { FindingRow } from "../components";
import { badgeFor, restsOn, type State } from "../lib/review";
import type { Finding } from "../lib/types";

export function FindingList({
  state,
  items,
  label,
  onSelect,
  note,
}: {
  state: State;
  items: Finding[];
  label: string;
  onSelect: (id: string) => void;
  note?: string;
}) {
  return (
    <nav className="list pane" aria-label={label}>
      <ul>
        {items.map(f => {
          const rests = restsOn(state, f);
          return (
            <li key={f.id}>
              <FindingRow
                finding={f}
                {...badgeFor(state, f)}
                review={state.reviews[f.id]?.kind}
                under={
                  rests && {
                    text: rests.confirmed
                      ? `${rests.id} confirmed by you`
                      : `Relies on ${rests.id}, not reviewed yet`,
                    hot: !rests.confirmed,
                  }
                }
                fresh={state.sentBack.includes(f.id)}
                selected={state.selected === f.id}
                onSelect={() => onSelect(f.id)}
              />
            </li>
          );
        })}
      </ul>
      {note && <p className="list-note">{note}</p>}
    </nav>
  );
}
