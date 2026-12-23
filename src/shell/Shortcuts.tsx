import { Panel } from "./Panel";

const shortcuts = [
  ["Search", "⌘ or Ctrl + K"],
  ["Previous or next finding", "↑ or ↓"],
  ["Close a panel", "Esc"],
  ["This list", "?"],
];

export function Shortcuts({ close }: { close: () => void }) {
  return (
    <Panel title="Keyboard shortcuts" close={close}>
      <dl className="keys">
        {shortcuts.map(([what, key]) => (
          <div key={what}>
            <dt>{what}</dt>
            <dd>
              <kbd>{key}</kbd>
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
