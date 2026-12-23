import type { KeyboardEvent } from "react";

export type Tab = "needs" | "cleared";
interface Props {
  tabs: { id: Tab; label: string; count: number }[];
  current: Tab;
  onChange: (tab: Tab) => void;
}

export function Tabs({ tabs, current, onChange }: Props) {
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const at = tabs.findIndex(t => t.id === current);
    const next = tabs[(at + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length]!;
    onChange(next.id);
    e.currentTarget.querySelector<HTMLElement>(`#tab-${next.id}`)?.focus();
  };
  return (
    <div className="tabs" role="tablist" aria-label="Assessment" onKeyDown={move}>
      {tabs.map(({ id, label, count }) => (
        <button
          key={id}
          id={`tab-${id}`}
          type="button"
          role="tab"
          aria-selected={current === id}
          aria-controls="frame"
          tabIndex={current === id ? 0 : -1}
          onClick={() => onChange(id)}
        >
          {label}
          <span className="tab-count num">{count}</span>
        </button>
      ))}
    </div>
  );
}
